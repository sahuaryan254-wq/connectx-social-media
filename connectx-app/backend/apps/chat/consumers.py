import json
from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncWebsocketConsumer
from django.utils import timezone
from apps.notifications.services import create_notification
from .models import Conversation, Message


class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        user = self.scope.get("user")
        self.conversation_id = self.scope["url_route"]["kwargs"]["conversation_id"]
        if not user or not user.is_authenticated:
            await self.close(code=4001)
            return

        allowed = await self.is_participant(user.id, self.conversation_id)
        if not allowed:
            await self.close(code=4003)
            return

        self.room_group_name = f"chat_{self.conversation_id}"
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "room_group_name"):
            await self.channel_layer.group_discard(self.room_group_name, self.channel_name)

    async def receive(self, text_data=None, bytes_data=None):
        if not text_data:
            return
        data = json.loads(text_data)
        event_type = data.get("type", "message")
        if event_type == "typing":
            await self.channel_layer.group_send(
                self.room_group_name,
                {
                    "type": "typing_status",
                    "payload": {
                        "type": "typing",
                        "user_id": str(self.scope["user"].id),
                        "username": self.scope["user"].username,
                        "is_typing": bool(data.get("is_typing", False)),
                    },
                },
            )
            return

        content = (data.get("content") or "").strip()
        if not content:
            return

        payload = await self.save_message(self.scope["user"].id, self.conversation_id, content)
        await self.channel_layer.group_send(
            self.room_group_name,
            {"type": "chat_message", "message": payload},
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps({"type": "message", **event["message"]}))

    async def typing_status(self, event):
        await self.send(text_data=json.dumps(event["payload"]))

    @database_sync_to_async
    def is_participant(self, user_id, conversation_id):
        return Conversation.objects.filter(id=conversation_id).filter(
            participant_one_id=user_id
        ).exists() or Conversation.objects.filter(
            id=conversation_id, participant_two_id=user_id
        ).exists()

    @database_sync_to_async
    def save_message(self, user_id, conversation_id, content):
        conv = Conversation.objects.select_related("participant_one", "participant_two").get(id=conversation_id)
        sender = conv.participant_one if conv.participant_one_id == user_id else conv.participant_two
        recipient = conv.other_participant(sender)
        msg = Message.objects.create(conversation=conv, sender=sender, content=content)
        conv.last_message_at = timezone.now()
        conv.save(update_fields=["last_message_at"])

        create_notification(
            recipient=recipient,
            actor=sender,
            notification_type="message",
            message=f"New message from {sender.username}: {content[:50]}",
        )
        return {
            "id": str(msg.id),
            "conversation": str(conv.id),
            "sender": {
                "id": str(sender.id),
                "username": sender.username,
            },
            "content": msg.content,
            "is_read": msg.is_read,
            "created_at": msg.created_at.isoformat(),
        }
