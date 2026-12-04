from collections import Counter
import re
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, parsers, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsOwnerOrReadOnly
from apps.notifications.services import create_notification
from .models import Post, SavedPost
from .serializers import PostSerializer

HASHTAG_RE = re.compile(r"#([A-Za-z0-9_]+)")


class PostListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def get_queryset(self):
        queryset = (
            Post.objects.filter(visibility="public")
            .select_related("author", "author__profile", "shared_post", "shared_post__author")
            .prefetch_related("media", "likes", "shares", "saved_by")
        )
        username = self.request.query_params.get("username")
        if username:
            queryset = queryset.filter(author__username=username)
        hashtag = self.request.query_params.get("hashtag", "").lstrip("#").strip()
        if hashtag:
            queryset = queryset.filter(caption__iregex=rf"#{re.escape(hashtag)}\b")
        return queryset.order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class PersonalizedFeedView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        following_ids = list(
            self.request.user.following.values_list("following_id", flat=True)
        )
        following_ids.append(self.request.user.id)
        return (
            Post.objects.filter(
                Q(author_id__in=following_ids) | Q(visibility="public")
            )
            .filter(
                Q(author_id__in=following_ids)
                | Q(author__profile__is_private=False)
            )
            .select_related("author", "author__profile", "shared_post", "shared_post__author")
            .prefetch_related("media", "likes", "shares", "saved_by")
            .order_by("-created_at")
            .distinct()
        )


class ExplorePostsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        qs = (
            Post.objects.filter(visibility="public", author__profile__is_private=False)
            .select_related("author", "author__profile", "shared_post", "shared_post__author")
            .prefetch_related("media", "likes", "shares", "saved_by")
        )
        hashtag = self.request.query_params.get("hashtag", "").lstrip("#").strip()
        if hashtag:
            qs = qs.filter(caption__iregex=rf"#{re.escape(hashtag)}\b")
        return qs.order_by("-likes_count", "-comments_count", "-created_at")


class SavedPostsListView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        saved_ids = SavedPost.objects.filter(user=self.request.user).values_list("post_id", flat=True)
        return (
            Post.objects.filter(id__in=saved_ids)
            .select_related("author", "author__profile", "shared_post", "shared_post__author")
            .prefetch_related("media", "likes", "shares", "saved_by")
            .order_by("-saved_by__created_at")
            .distinct()
        )


class ToggleSavePostView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        post = get_object_or_404(Post, pk=pk)
        existing = SavedPost.objects.filter(user=request.user, post=post).first()
        if existing:
            existing.delete()
            return Response({"saved": False}, status=status.HTTP_200_OK)
        SavedPost.objects.create(user=request.user, post=post)
        return Response({"saved": True}, status=status.HTTP_201_CREATED)


class TrendingHashtagsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        captions = (
            Post.objects.filter(visibility="public")
            .exclude(caption="")
            .order_by("-created_at")
            .values_list("caption", flat=True)[:200]
        )
        counts = Counter()
        for text in captions:
            for tag in set(m.lower() for m in HASHTAG_RE.findall(text)):
                counts[tag] += 1
        trending = [{"tag": tag, "count": count} for tag, count in counts.most_common(10)]
        return Response(trending)


class PostDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnly]
    serializer_class = PostSerializer
    queryset = Post.objects.select_related(
        "author", "author__profile", "shared_post", "shared_post__author"
    ).prefetch_related("media", "likes", "shares")


class SharePostView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        original = get_object_or_404(Post, pk=pk)
        caption = request.data.get("caption", "")
        shared = Post.objects.create(
            author=request.user,
            caption=caption,
            shared_post=original,
            visibility=Post.Visibility.PUBLIC,
        )
        if original.author != request.user:
            create_notification(
                recipient=original.author,
                actor=request.user,
                notification_type="share",
                post=original,
                message=f"{request.user.username} shared your post.",
            )
        return Response(
            PostSerializer(shared, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )
