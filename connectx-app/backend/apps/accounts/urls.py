from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    AdminDashboardStatsView,
    AdminPostListView,
    AdminUserListView,
    AdminUserUpdateView,
    ChangePasswordView,
    CurrentUserView,
    DeactivateAccountView,
    LoginView,
    LogoutView,
    RegisterView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="auth-register"),
    path("login/", LoginView.as_view(), name="auth-login"),
    path("logout/", LogoutView.as_view(), name="auth-logout"),
    path("refresh/", TokenRefreshView.as_view(), name="auth-refresh"),
    path("me/", CurrentUserView.as_view(), name="auth-me"),
    path("change-password/", ChangePasswordView.as_view(), name="auth-change-password"),
    path("deactivate/", DeactivateAccountView.as_view(), name="auth-deactivate"),
    path("admin/stats/", AdminDashboardStatsView.as_view(), name="admin-stats"),
    path("admin/users/", AdminUserListView.as_view(), name="admin-users"),
    path("admin/users/<uuid:pk>/", AdminUserUpdateView.as_view(), name="admin-user-detail"),
    path("admin/posts/", AdminPostListView.as_view(), name="admin-posts"),
]
