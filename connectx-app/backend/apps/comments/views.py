from django.db import transaction
from django.db.models import F
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied
from apps.core.permissions import IsOwnerOrReadOnly
from apps.notifications.services import create_notification
from apps.posts.models import Post
from .models import Comment
from .serializers import CommentSerializer


class PostCommentListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = CommentSerializer

    def get_queryset(self):
        return (
            Comment.objects.filter(post_id=self.kwargs["post_id"])
            .select_related("author", "author__profile")
            .order_by("created_at")
        )

    @transaction.atomic
    def perform_create(self, serializer):
        post = get_object_or_404(Post, pk=self.kwargs["post_id"])
        author_profile = getattr(post.author, "profile", None)
        if post.author != self.request.user and author_profile and not author_profile.allow_comments:
            raise PermissionDenied("Comments are disabled for this post's author.")
        comment = serializer.save(author=self.request.user, post=post)
        Post.objects.filter(pk=post.pk).update(comments_count=F("comments_count") + 1)
        if post.author != self.request.user:
            create_notification(
                recipient=post.author,
                actor=self.request.user,
                notification_type="comment",
                post=post,
                message=f"{self.request.user.username} commented on your post: {comment.content[:50]}",
            )


class CommentDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnly]
    serializer_class = CommentSerializer
    queryset = Comment.objects.select_related("author", "author__profile", "post")

    @transaction.atomic
    def perform_destroy(self, instance):
        post_id = instance.post_id
        instance.delete()
        Post.objects.filter(pk=post_id, comments_count__gt=0).update(comments_count=F("comments_count") - 1)
