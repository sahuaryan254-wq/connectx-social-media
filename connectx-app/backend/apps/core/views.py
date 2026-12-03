"""Health, readiness, and global search endpoints."""
from django.core.cache import cache
from django.db import connection
from django.db.models import Q
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView


class HealthCheckView(APIView):
    """Lightweight liveness probe endpoint."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"status": "ok", "service": "connectx-backend"}, status=status.HTTP_200_OK)


class ReadinessCheckView(APIView):
    """Readiness probe verifying PostgreSQL and Redis connectivity."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def get(self, request):
        checks = {"database": "ok", "cache": "ok"}
        http_status = status.HTTP_200_OK
        try:
            with connection.cursor() as cursor:
                cursor.execute("SELECT 1")
                cursor.fetchone()
        except Exception as exc:
            checks["database"] = f"error: {exc}"
            http_status = status.HTTP_503_SERVICE_UNAVAILABLE

        try:
            cache.set("connectx_ready_probe", "1", timeout=5)
            if cache.get("connectx_ready_probe") != "1":
                raise RuntimeError("cache read mismatch")
        except Exception as exc:
            checks["cache"] = f"error: {exc}"
            http_status = status.HTTP_503_SERVICE_UNAVAILABLE

        overall = "ready" if http_status == status.HTTP_200_OK else "degraded"
        return Response({"status": overall, "checks": checks}, status=http_status)


class GlobalSearchView(APIView):
    """Unified search across users and public posts."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from apps.accounts.models import User
        from apps.accounts.serializers import UserSummarySerializer
        from apps.posts.models import Post
        from apps.posts.serializers import PostSerializer

        query = request.query_params.get("q", "").strip()
        if not query:
            return Response({"users": [], "posts": []})

        users = (
            User.objects.filter(is_active=True)
            .filter(
                Q(username__icontains=query)
                | Q(profile__display_name__icontains=query)
                | Q(profile__bio__icontains=query)
            )
            .select_related("profile")
            .distinct()[:15]
        )
        posts = (
            Post.objects.filter(visibility="public")
            .filter(Q(caption__icontains=query) | Q(author__username__icontains=query))
            .select_related("author", "author__profile", "shared_post", "shared_post__author")
            .prefetch_related("media")
            .order_by("-created_at")[:20]
        )

        return Response(
            {
                "users": UserSummarySerializer(users, many=True, context={"request": request}).data,
                "posts": PostSerializer(posts, many=True, context={"request": request}).data,
            }
        )
