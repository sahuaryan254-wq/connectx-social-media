from django.contrib import admin
from .models import Post


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ("id", "author", "visibility", "likes_count", "comments_count", "created_at")
    list_filter = ("visibility", "created_at")
    search_fields = ("author__username", "caption")
