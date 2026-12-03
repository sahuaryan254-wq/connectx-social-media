from django.shortcuts import get_object_or_404
from rest_framework import parsers, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.posts.models import Post
from .models import PostMedia
from .serializers import PostMediaSerializer


class MediaUploadView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]

    def post(self, request):
        post_id = request.data.get("post_id")
        file_obj = request.FILES.get("file")
        if not post_id or not file_obj:
            return Response(
                {"detail": "Both post_id and file are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        post = get_object_or_404(Post, id=post_id, author=request.user)
        content_type = getattr(file_obj, "content_type", "") or ""
        media_type = PostMedia.MediaType.VIDEO if content_type.startswith("video/") else PostMedia.MediaType.IMAGE
        media = PostMedia.objects.create(
            post=post,
            file=file_obj,
            media_type=media_type,
            order=post.media.count(),
            size_bytes=getattr(file_obj, "size", 0) or 0,
        )
        return Response(PostMediaSerializer(media, context={"request": request}).data, status=status.HTTP_201_CREATED)
