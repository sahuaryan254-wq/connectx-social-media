from datetime import timedelta
from django.conf import settings
from django.db import models
from django.utils import timezone
from apps.core.models import TimeStampedModel
from apps.media.models import validate_media_extension


def default_story_expiry():
    return timezone.now() + timedelta(hours=24)


class Story(TimeStampedModel):
    class MediaType(models.TextChoices):
        IMAGE = "image", "Image"
        VIDEO = "video", "Video"

    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="stories",
    )
    media_file = models.FileField(upload_to="stories/", validators=[validate_media_extension])
    media_type = models.CharField(max_length=10, choices=MediaType.choices, default=MediaType.IMAGE)
    caption = models.CharField(max_length=300, blank=True)
    expires_at = models.DateTimeField(default=default_story_expiry, db_index=True)
    views_count = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["author", "expires_at"]),
        ]

    @property
    def is_expired(self):
        return timezone.now() >= self.expires_at

    def __str__(self):
        return f"Story({self.author.username}, expires={self.expires_at})"
