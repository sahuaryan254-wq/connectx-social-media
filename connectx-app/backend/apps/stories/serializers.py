from rest_framework import serializers
from apps.accounts.serializers import UserSummarySerializer
from .models import Story


class StorySerializer(serializers.ModelSerializer):
    author = UserSummarySerializer(read_only=True)
    media_url = serializers.SerializerMethodField()

    class Meta:
        model = Story
        fields = [
            "id",
            "author",
            "media_file",
            "media_url",
            "media_type",
            "caption",
            "views_count",
            "expires_at",
            "created_at",
        ]
        read_only_fields = ["id", "author", "views_count", "expires_at", "created_at"]
        extra_kwargs = {"media_file": {"write_only": True}}

    def get_media_url(self, obj):
        if not obj.media_file:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.media_file.url) if request else obj.media_file.url

    def create(self, validated_data):
        file_obj = validated_data.get("media_file")
        content_type = getattr(file_obj, "content_type", "") or ""
        if content_type.startswith("video/"):
            validated_data["media_type"] = Story.MediaType.VIDEO
        return super().create(validated_data)
