from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, parsers, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsOwnerOrReadOnly
from apps.notifications.services import create_notification
from .models import Post
from .serializers import PostSerializer


class PostListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def get_queryset(self):
        queryset = (
            Post.objects.filter(visibility="public")
            .select_related("author", "author__profile", "shared_post", "shared_post__author")
            .prefetch_related("media", "likes", "shares")
        )
        username = self.request.query_params.get("username")
        if username:
            queryset = queryset.filter(author__username=username)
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
            .prefetch_related("media", "likes", "shares")
            .order_by("-created_at")
            .distinct()
        )


class ExplorePostsView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = PostSerializer

    def get_queryset(self):
        return (
            Post.objects.filter(visibility="public", author__profile__is_private=False)
            .select_related("author", "author__profile", "shared_post", "shared_post__author")
            .prefetch_related("media", "likes", "shares")
            .order_by("-likes_count", "-comments_count", "-created_at")
        )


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
