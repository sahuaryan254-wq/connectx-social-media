from django.contrib import admin
from .models import PostMedia


@admin.register(PostMedia)
class PostMediaAdmin(admin.ModelAdmin):
    list_display = ("id", "post", "media_type", "order", "size_bytes", "created_at")
