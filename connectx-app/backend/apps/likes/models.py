from django.conf import settings
from django.db import models
from apps.core.models import TimeStampedModel


class Like(TimeStampedModel):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="likes",
    )
    post = models.ForeignKey(
        "posts.Post",
        on_delete=models.CASCADE,
        related_name="likes",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "post"], name="unique_user_post_like"),
        ]
        indexes = [
            models.Index(fields=["post", "user"]),
        ]

    def __str__(self):
        return f"Like({self.user.username} -> {self.post_id})"
