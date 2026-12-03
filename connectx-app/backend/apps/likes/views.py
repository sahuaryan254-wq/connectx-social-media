from django.db import transaction
from django.db.models import F
from django.shortcuts import get_object_or_404
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.notifications.services import create_notification
from apps.posts.models import Post
from .models import Like


class ToggleLikeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request, post_id):
        post = get_object_or_404(Post, pk=post_id)
        existing = Like.objects.filter(user=request.user, post=post).first()
        if existing:
            existing.delete()
            Post.objects.filter(pk=post.pk, likes_count__gt=0).update(likes_count=F("likes_count") - 1)
            post.refresh_from_db(fields=["likes_count"])
            return Response({"liked": False, "likes_count": post.likes_count}, status=status.HTTP_200_OK)

        Like.objects.create(user=request.user, post=post)
        Post.objects.filter(pk=post.pk).update(likes_count=F("likes_count") + 1)
        post.refresh_from_db(fields=["likes_count"])

        if post.author != request.user:
            create_notification(
                recipient=post.author,
                actor=request.user,
                notification_type="like",
                post=post,
                message=f"{request.user.username} liked your post.",
            )
        return Response({"liked": True, "likes_count": post.likes_count}, status=status.HTTP_201_CREATED)
