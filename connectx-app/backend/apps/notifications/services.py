"""Notification creation helper with real-time WebSocket push."""
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from .models import Notification


def create_notification(*, recipient, actor, notification_type, message, post=None):
    if recipient == actor:
        return None

    profile = getattr(recipient, "profile", None)
    if profile:
        pref_map = {
            "like": profile.notify_likes,
            "comment": profile.notify_comments,
            "follow": profile.notify_follows,
            "message": profile.notify_messages,
        }
        if not pref_map.get(notification_type, True):
            return None

    notif = Notification.objects.create(
        recipient=recipient,
        actor=actor,
        notification_type=notification_type,
        post=post,
        message=message[:255],
    )

    try:
        channel_layer = get_channel_layer()
        if channel_layer:
            async_to_sync(channel_layer.group_send)(
                f"notifications_{recipient.id}",
                {
                    "type": "notify",
                    "notification": {
                        "id": str(notif.id),
                        "actor": {"id": str(actor.id), "username": actor.username},
                        "notification_type": notif.notification_type,
                        "post": str(post.id) if post else None,
                        "message": notif.message,
                        "is_read": notif.is_read,
                        "created_at": notif.created_at.isoformat(),
                    },
                },
            )
    except Exception:
        pass

    return notif
