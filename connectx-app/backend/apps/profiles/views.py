from django.shortcuts import get_object_or_404
from rest_framework import generics, parsers, permissions
from apps.accounts.models import User
from .models import UserProfile
from .serializers import UserProfileSerializer


class MyProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserProfileSerializer
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def get_object(self):
        profile, _ = UserProfile.objects.get_or_create(
            user=self.request.user, defaults={"display_name": self.request.user.username}
        )
        return profile


class ProfileDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserProfileSerializer

    def get_object(self):
        username = self.kwargs["username"]
        user = get_object_or_404(User, username=username, is_active=True)
        profile, _ = UserProfile.objects.get_or_create(user=user, defaults={"display_name": user.username})
        return profile


class SuggestedProfilesView(generics.ListAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserProfileSerializer

    def get_queryset(self):
        following_ids = self.request.user.following.values_list("following_id", flat=True)
        return (
            UserProfile.objects.filter(user__is_active=True)
            .exclude(user=self.request.user)
            .exclude(user_id__in=following_ids)
            .select_related("user")
            .order_by("-created_at")[:10]
        )
