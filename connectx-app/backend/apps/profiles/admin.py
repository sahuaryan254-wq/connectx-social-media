from django.contrib import admin
from .models import UserProfile


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "display_name", "location", "is_private", "created_at")
    search_fields = ("user__username", "display_name")
