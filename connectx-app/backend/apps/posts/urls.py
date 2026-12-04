from django.urls import path
from .views import (
    ExplorePostsView,
    PersonalizedFeedView,
    PostDetailView,
    PostListCreateView,
    SavedPostsListView,
    SharePostView,
    ToggleSavePostView,
    TrendingHashtagsView,
)

urlpatterns = [
    path("", PostListCreateView.as_view(), name="post-list-create"),
    path("feed/", PersonalizedFeedView.as_view(), name="post-feed"),
    path("explore/", ExplorePostsView.as_view(), name="post-explore"),
    path("saved/", SavedPostsListView.as_view(), name="post-saved"),
    path("trending-hashtags/", TrendingHashtagsView.as_view(), name="trending-hashtags"),
    path("<uuid:pk>/", PostDetailView.as_view(), name="post-detail"),
    path("<uuid:pk>/share/", SharePostView.as_view(), name="post-share"),
    path("<uuid:pk>/save/", ToggleSavePostView.as_view(), name="post-save"),
]
