from django.urls import path
from .views import FollowersListView, FollowingListView, ToggleFollowView

urlpatterns = [
    path("toggle/<str:username>/", ToggleFollowView.as_view(), name="toggle-follow"),
    path("<str:username>/followers/", FollowersListView.as_view(), name="user-followers"),
    path("<str:username>/following/", FollowingListView.as_view(), name="user-following"),
]
