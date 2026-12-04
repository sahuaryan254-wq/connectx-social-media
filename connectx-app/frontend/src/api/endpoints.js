import { api } from "./client";

export const authApi = {
  register: (data) => api.post("/auth/register/", data),
  login: (data) => api.post("/auth/login/", data),
  logout: (refresh) => api.post("/auth/logout/", { refresh }),
  me: () => api.get("/auth/me/"),
  changePassword: (data) => api.post("/auth/change-password/", data),
  deactivate: (password) => api.post("/auth/deactivate/", { password }),
  adminStats: () => api.get("/auth/admin/stats/"),
  adminUsers: (search = "") => api.get("/auth/admin/users/", { params: { search } }),
  adminUpdateUser: (id, data) => api.patch(`/auth/admin/users/${id}/`, data),
  adminPosts: () => api.get("/auth/admin/posts/"),
};

export const profileApi = {
  getMine: () => api.get("/profiles/me/"),
  updateMine: (formData) =>
    api.patch("/profiles/me/", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  updateSettings: (data) => api.patch("/profiles/me/", data),
  getByUsername: (username) => api.get(`/profiles/${username}/`),
  suggested: () => api.get("/profiles/suggested/"),
};

export const postApi = {
  feed: (page = 1) => api.get("/posts/feed/", { params: { page } }),
  explore: (page = 1, hashtag = "") =>
    api.get("/posts/explore/", { params: hashtag ? { page, hashtag } : { page } }),
  saved: (page = 1) => api.get("/posts/saved/", { params: { page } }),
  trendingHashtags: () => api.get("/posts/trending-hashtags/"),
  byUsername: (username, page = 1) => api.get("/posts/", { params: { username, page } }),
  create: (formData) =>
    api.post("/posts/", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id, data) => api.patch(`/posts/${id}/`, data),
  remove: (id) => api.delete(`/posts/${id}/`),
  share: (id, caption = "") => api.post(`/posts/${id}/share/`, { caption }),
  toggleSave: (id) => api.post(`/posts/${id}/save/`),
  toggleLike: (postId) => api.post(`/likes/toggle/${postId}/`),
  comments: (postId) => api.get(`/comments/post/${postId}/`),
  addComment: (postId, content, parent = null) =>
    api.post(`/comments/post/${postId}/`, { content, parent }),
  deleteComment: (commentId) => api.delete(`/comments/${commentId}/`),
};

export const followApi = {
  toggle: (username) => api.post(`/followers/toggle/${username}/`),
  followers: (username) => api.get(`/followers/${username}/followers/`),
  following: (username) => api.get(`/followers/${username}/following/`),
};

export const storyApi = {
  list: () => api.get("/stories/"),
  create: (formData) =>
    api.post("/stories/", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  markViewed: (id) => api.post(`/stories/${id}/view/`),
  remove: (id) => api.delete(`/stories/${id}/`),
};

export const chatApi = {
  conversations: () => api.get("/chat/conversations/"),
  startConversation: (username) => api.post("/chat/conversations/start/", { username }),
  messages: (conversationId) => api.get(`/chat/conversations/${conversationId}/messages/`),
  sendMessage: (conversationId, content) =>
    api.post(`/chat/conversations/${conversationId}/messages/`, { content }),
};

export const notificationApi = {
  list: () => api.get("/notifications/"),
  unreadCount: () => api.get("/notifications/unread-count/"),
  markRead: (id) => api.post(`/notifications/${id}/read/`),
  markAllRead: () => api.post("/notifications/read-all/"),
};

export const searchApi = {
  search: (q) => api.get("/search/", { params: { q } }),
};
