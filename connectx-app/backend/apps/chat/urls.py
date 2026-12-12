from django.urls import path
from .views import ConversationListView, MessageListCreateView, StartConversationView

urlpatterns = [
    path("conversations/", ConversationListView.as_view(), name="conversation-list"),
    path("conversations/start/", StartConversationView.as_view(), name="conversation-start"),
    path(
        "conversations/<uuid:conversation_id>/messages/",
        MessageListCreateView.as_view(),
        name="conversation-messages",
    ),
]
