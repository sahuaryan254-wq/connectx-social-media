from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.accounts.serializers import UserSummarySerializer
from apps.notifications.services import create_notification
from .models import Follow


class ToggleFollowView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, username):
        target = get_object_or_404(User, username=username, is_active=True)
        if target == request.user:
            return Response({"detail": "You cannot follow yourself."}, status=status.HTTP_400_BAD_REQUEST)

        existing = Follow.objects.filter(follower=request.user, following=target).first()
        if existing:
            existing.delete()
            return Response(
                {
                    "following": False,
                    "followers_count": Follow.objects.filter(following=target).count(),
                },
                status=status.HTTP_200_OK,
            )

        Follow.objects.create(follower=request.user, following=target)
        create_notification(
            recipient=target,
            actor=request.user,
            notification_type="follow",
            message=f"{request.user.username} started following you.",
        )
        return Response(
            {
                "following": True,
                "followers_count": Follow.objects.filter(following=target).count(),
            },
            status=status.HTTP_201_CREATED,
        )


class FollowersListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSummarySerializer

    def get_queryset(self):
        user = get_object_or_404(User, username=self.kwargs["username"], is_active=True)
        follower_ids = Follow.objects.filter(following=user).values_list("follower_id", flat=True)
        return User.objects.filter(id__in=follower_ids).select_related("profile")


class FollowingListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSummarySerializer

    def get_queryset(self):
        user = get_object_or_404(User, username=self.kwargs["username"], is_active=True)
        following_ids = Follow.objects.filter(follower=user).values_list("following_id", flat=True)
        return User.objects.filter(id__in=following_ids).select_related("profile")
