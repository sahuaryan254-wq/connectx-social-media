from rest_framework import serializers
from apps.accounts.serializers import UserSummarySerializer
from .models import Comment


class CommentSerializer(serializers.ModelSerializer):
    author = UserSummarySerializer(read_only=True)
    replies_count = serializers.SerializerMethodField()

    class Meta:
        model = Comment
        fields = ["id", "post", "author", "parent", "content", "replies_count", "created_at", "updated_at"]
        read_only_fields = ["id", "post", "author", "created_at", "updated_at"]

    def get_replies_count(self, obj):
        return obj.replies.count()
