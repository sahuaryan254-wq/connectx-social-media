from django.urls import path
from .views import MyProfileView, ProfileDetailView, SuggestedProfilesView

urlpatterns = [
    path("me/", MyProfileView.as_view(), name="my-profile"),
    path("suggested/", SuggestedProfilesView.as_view(), name="suggested-profiles"),
    path("<str:username>/", ProfileDetailView.as_view(), name="profile-detail"),
]
