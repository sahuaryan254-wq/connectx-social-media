from django.urls import path
from .views import CommentDetailView, PostCommentListCreateView

urlpatterns = [
    path("post/<uuid:post_id>/", PostCommentListCreateView.as_view(), name="post-comments"),
    path("<uuid:pk>/", CommentDetailView.as_view(), name="comment-detail"),
]
