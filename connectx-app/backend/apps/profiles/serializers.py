from rest_framework import serializers
from apps.followers.models import Follow
from .models import UserProfile


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    user_id = serializers.UUIDField(source="user.id", read_only=True)
    role = serializers.CharField(source="user.role", read_only=True)
    followers_count = serializers.SerializerMethodField()
    following_count = serializers.SerializerMethodField()
    posts_count = serializers.SerializerMethodField()
    is_following = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = [
            "id",
            "user_id",
            "username",
            "email",
            "role",
            "display_name",
            "bio",
            "avatar",
            "cover_image",
            "website",
            "location",
            "is_private",
            "show_activity_status",
            "allow_messages_from_everyone",
            "allow_comments",
            "notify_likes",
            "notify_comments",
            "notify_follows",
            "notify_messages",
            "followers_count",
            "following_count",
            "posts_count",
            "is_following",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def get_followers_count(self, obj):
        return Follow.objects.filter(following=obj.user).count()

    def get_following_count(self, obj):
        return Follow.objects.filter(follower=obj.user).count()

    def get_posts_count(self, obj):
        return obj.user.posts.count()

    def get_is_following(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated or request.user == obj.user:
            return False
        return Follow.objects.filter(follower=request.user, following=obj.user).exists()
