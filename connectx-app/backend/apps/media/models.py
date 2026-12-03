from django.core.exceptions import ValidationError
from django.db import models
from apps.core.models import TimeStampedModel


def validate_media_extension(value):
    allowed = (".jpg", ".jpeg", ".png", ".gif", ".webp", ".mp4", ".mov", ".webm")
    name = (value.name or "").lower()
    if not any(name.endswith(ext) for ext in allowed):
        raise ValidationError(f"Unsupported file format. Allowed: {', '.join(allowed)}")


class PostMedia(TimeStampedModel):
    class MediaType(models.TextChoices):
        IMAGE = "image", "Image"
        VIDEO = "video", "Video"

    post = models.ForeignKey(
        "posts.Post",
        on_delete=models.CASCADE,
        related_name="media",
    )
    file = models.FileField(upload_to="posts/media/", validators=[validate_media_extension])
    media_type = models.CharField(max_length=10, choices=MediaType.choices, default=MediaType.IMAGE)
    order = models.PositiveSmallIntegerField(default=0)
    size_bytes = models.PositiveBigIntegerField(default=0)

    class Meta:
        ordering = ["order", "created_at"]
        indexes = [
            models.Index(fields=["post", "order"]),
        ]

    def __str__(self):
        return f"PostMedia({self.media_type}) for Post({self.post_id})"
