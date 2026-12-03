from celery import shared_task
from django.utils import timezone
from .models import Story


@shared_task
def cleanup_expired_stories():
    deleted_count, _ = Story.objects.filter(expires_at__lte=timezone.now()).delete()
    return {"deleted_stories": deleted_count}
