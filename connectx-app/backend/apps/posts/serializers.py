import re
from rest_framework import serializers
from apps.accounts.serializers import UserSummarySerializer
from apps.media.models import PostMedia
from apps.media.serializers import PostMediaSerializer
from .models import Post

HASHTAG_RE = re.compile(r"#([A-Za-z0-9_]+)")


class SharedPostSerializer(serializers.ModelSerializer):
    author = UserSummarySerializer(read_only=True)
    media = PostMediaSerializer(many=True, read_only=True)

    class Meta:
        model = Post
        fields = ["id", "author", "caption", "media", "created_at"]


class PostSerializer(serializers.ModelSerializer):
    author = UserSummarySerializer(read_only=True)
    media = PostMediaSerializer(many=True, read_only=True)
    shared_post_detail = SharedPostSerializer(source="shared_post", read_only=True)
    is_liked = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()
    hashtags = serializers.SerializerMethodField()
    shares_count = serializers.SerializerMethodField()
    uploaded_media = serializers.ListField(
        child=serializers.FileField(),
        write_only=True,
        required=False,
    )

    class Meta:
        model = Post
        fields = [
            "id",
            "author",
            "caption",
            "visibility",
            "shared_post",
            "shared_post_detail",
            "media",
            "uploaded_media",
            "likes_count",
            "comments_count",
            "shares_count",
            "is_liked",
            "is_saved",
            "hashtags",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "author", "likes_count", "comments_count", "created_at", "updated_at"]

    def get_is_liked(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return obj.likes.filter(user=request.user).exists()

    def get_is_saved(self, obj):
        request = self.context.get("request")
        if not request or not request.user.is_authenticated:
            return False
        return obj.saved_by.filter(user=request.user).exists()

    def get_hashtags(self, obj):
        if not obj.caption:
            return []
        return list(dict.fromkeys(m.lower() for m in HASHTAG_RE.findall(obj.caption)))

    def get_shares_count(self, obj):
        return obj.shares.count()

    def validate(self, attrs):
        caption = attrs.get("caption", "").strip()
        uploaded_media = attrs.get("uploaded_media", [])
        shared_post = attrs.get("shared_post")
        if not self.instance and not caption and not uploaded_media and not shared_post:
            raise serializers.ValidationError("A post must include a caption, media, or a shared post.")
        return attrs

    def create(self, validated_data):
        uploaded_media = validated_data.pop("uploaded_media", [])
        post = Post.objects.create(**validated_data)
        for idx, file_obj in enumerate(uploaded_media):
            content_type = getattr(file_obj, "content_type", "") or ""
            media_type = PostMedia.MediaType.VIDEO if content_type.startswith("video/") else PostMedia.MediaType.IMAGE
            PostMedia.objects.create(
                post=post,
                file=file_obj,
                media_type=media_type,
                order=idx,
                size_bytes=getattr(file_obj, "size", 0) or 0,
            )
        return post
