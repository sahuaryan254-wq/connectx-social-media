from django.urls import path
from .views import StoryDeleteView, StoryListCreateView, StoryViewRecordView

urlpatterns = [
    path("", StoryListCreateView.as_view(), name="story-list-create"),
    path("<uuid:pk>/view/", StoryViewRecordView.as_view(), name="story-view"),
    path("<uuid:pk>/", StoryDeleteView.as_view(), name="story-delete"),
]
