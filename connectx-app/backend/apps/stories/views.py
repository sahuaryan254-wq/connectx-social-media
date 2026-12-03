from django.db.models import F, Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, parsers, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.permissions import IsOwnerOrReadOnly
from .models import Story
from .serializers import StorySerializer


class StoryListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = StorySerializer
    parser_classes = [parsers.MultiPartParser, parsers.FormParser]

    def get_queryset(self):
        following_ids = list(self.request.user.following.values_list("following_id", flat=True))
        following_ids.append(self.request.user.id)
        return (
            Story.objects.filter(expires_at__gt=timezone.now())
            .filter(Q(author_id__in=following_ids) | Q(author__profile__is_private=False))
            .select_related("author", "author__profile")
            .order_by("-created_at")
            .distinct()
        )

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)


class StoryViewRecordView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        story = get_object_or_404(Story, pk=pk, expires_at__gt=timezone.now())
        if story.author != request.user:
            Story.objects.filter(pk=story.pk).update(views_count=F("views_count") + 1)
            story.refresh_from_db(fields=["views_count"])
        return Response({"id": str(story.id), "views_count": story.views_count}, status=status.HTTP_200_OK)


class StoryDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated, IsOwnerOrReadOnly]
    queryset = Story.objects.all()
