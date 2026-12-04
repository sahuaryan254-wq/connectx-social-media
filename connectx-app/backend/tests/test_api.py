"""End-to-end automated backend test suite for ConnectX."""
from io import BytesIO
from datetime import timedelta
import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone
from PIL import Image
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.stories.models import Story
from apps.stories.tasks import cleanup_expired_stories


def make_test_image(name="test.png"):
    buf = BytesIO()
    Image.new("RGB", (64, 64), color=(255, 102, 0)).save(buf, format="PNG")
    buf.seek(0)
    return SimpleUploadedFile(name, buf.read(), content_type="image/png")


@pytest.fixture
def api_client():
    return APIClient()


@pytest.fixture
def user_factory(db):
    def create_user(username="alice", email=None, password="StrongPassword123!", role="user"):
        return User.objects.create_user(
            username=username,
            email=email or f"{username}@connectx.test",
            password=password,
            role=role,
        )

    return create_user


@pytest.mark.django_db
def test_health_and_metrics_endpoints(api_client):
    res = api_client.get("/api/v1/health/")
    assert res.status_code == 200
    assert res.data["status"] == "ok"

    metrics_res = api_client.get("/metrics")
    assert metrics_res.status_code == 200


@pytest.mark.django_db
def test_register_login_and_me(api_client):
    reg = api_client.post(
        "/api/v1/auth/register/",
        {
            "username": "aryan",
            "email": "aryan@example.com",
            "password": "StrongPassword123!",
            "password_confirm": "StrongPassword123!",
            "display_name": "Aryan Dev",
        },
        format="json",
    )
    assert reg.status_code == 201
    assert "access" in reg.data
    assert reg.data["user"]["username"] == "aryan"

    api_client.credentials(HTTP_AUTHORIZATION=f"Bearer {reg.data['access']}")
    me = api_client.get("/api/v1/auth/me/")
    assert me.status_code == 200
    assert me.data["email"] == "aryan@example.com"


@pytest.mark.django_db
def test_posts_likes_comments_follow_and_notifications(api_client, user_factory):
    alice = user_factory(username="alice")
    bob = user_factory(username="bob")

    # Bob logs in and creates a post with image
    api_client.force_authenticate(user=bob)
    post_res = api_client.post(
        "/api/v1/posts/",
        {"caption": "Hello ConnectX DevOps!", "uploaded_media": [make_test_image()]},
        format="multipart",
    )
    assert post_res.status_code == 201
    post_id = post_res.data["id"]
    assert len(post_res.data["media"]) == 1

    # Alice follows Bob, likes post, and comments
    api_client.force_authenticate(user=alice)
    follow_res = api_client.post("/api/v1/followers/toggle/bob/")
    assert follow_res.status_code == 201
    assert follow_res.data["following"] is True

    like_res = api_client.post(f"/api/v1/likes/toggle/{post_id}/")
    assert like_res.status_code == 201
    assert like_res.data["likes_count"] == 1

    comment_res = api_client.post(
        f"/api/v1/comments/post/{post_id}/",
        {"content": "Awesome architecture!"},
        format="json",
    )
    assert comment_res.status_code == 201

    feed_res = api_client.get("/api/v1/posts/feed/")
    assert feed_res.status_code == 200
    assert feed_res.data["count"] >= 1

    # Bob checks notifications
    api_client.force_authenticate(user=bob)
    unread = api_client.get("/api/v1/notifications/unread-count/")
    assert unread.status_code == 200
    assert unread.data["unread_count"] == 3


@pytest.mark.django_db
def test_stories_expiration_and_cleanup(api_client, user_factory):
    alice = user_factory(username="alice")
    api_client.force_authenticate(user=alice)

    res = api_client.post(
        "/api/v1/stories/",
        {"media_file": make_test_image("story.png"), "caption": "24h story"},
        format="multipart",
    )
    assert res.status_code == 201

    Story.objects.create(
        author=alice,
        media_file=make_test_image("expired.png"),
        caption="Expired",
        expires_at=timezone.now() - timedelta(hours=1),
    )

    active = api_client.get("/api/v1/stories/")
    assert active.status_code == 200
    assert active.data["count"] == 1

    cleaned = cleanup_expired_stories()
    assert cleaned["deleted_stories"] == 1


@pytest.mark.django_db
def test_direct_messages_and_search(api_client, user_factory):
    alice = user_factory(username="alice")
    bob = user_factory(username="bob")

    api_client.force_authenticate(user=alice)
    conv_res = api_client.post("/api/v1/chat/conversations/start/", {"username": "bob"}, format="json")
    assert conv_res.status_code == 200
    conv_id = conv_res.data["id"]

    msg_res = api_client.post(
        f"/api/v1/chat/conversations/{conv_id}/messages/",
        {"content": "Hey Bob, check out Kubernetes GitOps!"},
        format="json",
    )
    assert msg_res.status_code == 201

    search_res = api_client.get("/api/v1/search/?q=bob")
    assert search_res.status_code == 200
    assert len(search_res.data["users"]) == 1


@pytest.mark.django_db
def test_seed_demo_account_login(api_client):
    from django.core.management import call_command

    call_command("seed_demo", "--force")
    login_res = api_client.post(
        "/api/v1/auth/login/",
        {"username_or_email": "sahuaryan254@123", "password": "12345678"},
        format="json",
    )
    assert login_res.status_code == 200
    assert login_res.data["user"]["username"] == "sahuaryan254@123"
    assert login_res.data["user"]["role"] == "user"
    assert "access" in login_res.data


@pytest.mark.django_db
def test_bookmarks_hashtags_and_post_edit(api_client, user_factory):
    alice = user_factory(username="alice")
    api_client.force_authenticate(user=alice)

    created = api_client.post(
        "/api/v1/posts/",
        {"caption": "Building #Kubernetes and #DevOps on ConnectX!"},
        format="json",
    )
    assert created.status_code == 201
    post_id = created.data["id"]
    assert "kubernetes" in created.data["hashtags"]

    # Bookmark toggle + saved list
    save_res = api_client.post(f"/api/v1/posts/{post_id}/save/")
    assert save_res.status_code == 201
    assert save_res.data["saved"] is True

    saved_list = api_client.get("/api/v1/posts/saved/")
    assert saved_list.status_code == 200
    assert saved_list.data["count"] == 1

    # Edit post caption
    patch_res = api_client.patch(
        f"/api/v1/posts/{post_id}/",
        {"caption": "Updated #Kubernetes #GitOps post!"},
        format="json",
    )
    assert patch_res.status_code == 200
    assert "gitops" in patch_res.data["hashtags"]

    # Trending hashtags
    trending = api_client.get("/api/v1/posts/trending-hashtags/")
    assert trending.status_code == 200
    assert any(item["tag"] == "kubernetes" for item in trending.data)


@pytest.mark.django_db
def test_instagram_settings_preferences(api_client, user_factory):
    alice = user_factory(username="alice")
    bob = user_factory(username="bob")

    api_client.force_authenticate(user=alice)
    pref_res = api_client.patch(
        "/api/v1/profiles/me/",
        {"is_private": True, "allow_comments": False, "notify_likes": False},
        format="json",
    )
    assert pref_res.status_code == 200
    assert pref_res.data["is_private"] is True
    assert pref_res.data["allow_comments"] is False

    post_res = api_client.post("/api/v1/posts/", {"caption": "Private post"}, format="json")
    post_id = post_res.data["id"]

    # Bob cannot comment when allow_comments=False
    api_client.force_authenticate(user=bob)
    blocked = api_client.post(f"/api/v1/comments/post/{post_id}/", {"content": "Hi"}, format="json")
    assert blocked.status_code == 403
