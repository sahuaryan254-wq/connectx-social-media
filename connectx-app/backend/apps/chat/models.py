from django.conf import settings
from django.db import models
from django.utils import timezone
from apps.core.models import TimeStampedModel


class Conversation(TimeStampedModel):
    participant_one = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="conversations_as_one",
    )
    participant_two = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="conversations_as_two",
    )
    last_message_at = models.DateTimeField(default=timezone.now, db_index=True)

    class Meta:
        ordering = ["-last_message_at"]
        constraints = [
            models.UniqueConstraint(
                fields=["participant_one", "participant_two"],
                name="unique_conversation_participants",
            ),
        ]
        indexes = [models.Index(fields=["-last_message_at"])]

    def __str__(self):
        return f"Conversation({self.participant_one.username}, {self.participant_two.username})"

    @classmethod
    def get_or_create_between(cls, user_a, user_b):
        p1, p2 = (user_a, user_b) if str(user_a.id) < str(user_b.id) else (user_b, user_a)
        obj, created = cls.objects.get_or_create(participant_one=p1, participant_two=p2)
        return obj, created

    def other_participant(self, user):
        return self.participant_two if self.participant_one_id == user.id else self.participant_one


class Message(TimeStampedModel):
    conversation = models.ForeignKey(
        Conversation,
        on_delete=models.CASCADE,
        related_name="messages",
    )
    sender = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="sent_messages",
    )
    content = models.TextField(max_length=2000)
    is_read = models.BooleanField(default=False)

    class Meta:
        ordering = ["created_at"]
        indexes = [models.Index(fields=["conversation", "created_at"])]

    def __str__(self):
        return f"Message({self.sender.username}: {self.content[:30]})"
