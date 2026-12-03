from django.db.models.signals import post_save
from django.dispatch import receiver
from apps.accounts.models import User
from .models import UserProfile


@receiver(post_save, sender=User)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.get_or_create(user=instance, defaults={"display_name": instance.username})
