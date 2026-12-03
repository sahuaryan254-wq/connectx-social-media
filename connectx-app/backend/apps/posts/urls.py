from django.urls import path
from .views import (
    ExplorePostsView,
    PersonalizedFeedView,
    PostDetailView,
    PostListCreateView,
    SharePostView,
)

urlpatterns = [
    path("", PostListCreateView.as_view(), name="post-list-create"),
    path("feed/", PersonalizedFeedView.as_view(), name="post-feed"),
    path("explore/", ExplorePostsView.as_view(), name="post-explore"),
    path("<uuid:pk>/", PostDetailView.as_view(), name="post-detail"),
    path("<uuid:pk>/share/", SharePostView.as_view(), name="post-share"),
]
