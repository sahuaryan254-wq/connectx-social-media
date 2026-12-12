from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.notifications.services import create_notification
from .models import Conversation
from .serializers import ConversationSerializer, MessageSerializer


class ConversationListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ConversationSerializer

    def get_queryset(self):
        user = self.request.user
        return (
            Conversation.objects.filter(Q(participant_one=user) | Q(participant_two=user))
            .select_related(
                "participant_one",
                "participant_one__profile",
                "participant_two",
                "participant_two__profile",
            )
            .order_by("-last_message_at")
        )


class StartConversationView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        username = request.data.get("username")
        if not username:
            return Response({"detail": "username is required."}, status=status.HTTP_400_BAD_REQUEST)
        target = get_object_or_404(User, username=username, is_active=True)
        if target == request.user:
            return Response(
                {"detail": "Cannot start a conversation with yourself."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        target_profile = getattr(target, "profile", None)
        if target_profile and not target_profile.allow_messages_from_everyone:
            from apps.followers.models import Follow
            is_follower = Follow.objects.filter(follower=request.user, following=target).exists()
            if not is_follower:
                return Response(
                    {"detail": "This user only accepts messages from followers."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        conv, _ = Conversation.get_or_create_between(request.user, target)
        return Response(ConversationSerializer(conv, context={"request": request}).data, status=status.HTTP_200_OK)


class MessageListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = MessageSerializer

    def get_conversation(self):
        conv = get_object_or_404(Conversation, id=self.kwargs["conversation_id"])
        if self.request.user.id not in (conv.participant_one_id, conv.participant_two_id):
            self.permission_denied(self.request, message="Not a participant in this conversation.")
        return conv

    def get_queryset(self):
        conv = self.get_conversation()
        conv.messages.filter(is_read=False).exclude(sender=self.request.user).update(is_read=True)
        return conv.messages.select_related("sender", "sender__profile").order_by("created_at")

    def perform_create(self, serializer):
        conv = self.get_conversation()
        msg = serializer.save(conversation=conv, sender=self.request.user)
        conv.last_message_at = timezone.now()
        conv.save(update_fields=["last_message_at"])

        recipient = conv.other_participant(self.request.user)
        create_notification(
            recipient=recipient,
            actor=self.request.user,
            notification_type="message",
            message=f"New message from {self.request.user.username}: {msg.content[:50]}",
        )

        # Broadcast to WebSocket room if channel layer is active
        try:
            channel_layer = get_channel_layer()
            if channel_layer:
                async_to_sync(channel_layer.group_send)(
                    f"chat_{conv.id}",
                    {
                        "type": "chat_message",
                        "message": {
                            "id": str(msg.id),
                            "conversation": str(conv.id),
                            "sender": {
                                "id": str(self.request.user.id),
                                "username": self.request.user.username,
                            },
                            "content": msg.content,
                            "is_read": msg.is_read,
                            "created_at": msg.created_at.isoformat(),
                        },
                    },
                )
        except Exception:
            pass
