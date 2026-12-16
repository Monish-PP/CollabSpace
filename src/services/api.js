const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/+$/, '');

export const TOKEN_KEY = 'collabspace_token';

const buildQuery = (params = {}) => {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.set(key, String(value));
    }
  });
  const qs = searchParams.toString();
  return qs ? `?${qs}` : '';
};

async function request(path, { method = 'GET', body, params } = {}) {
  const headers = {};
  const token = localStorage.getItem(TOKEN_KEY);

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${API_BASE_URL}${path}${buildQuery(params)}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const details = payload?.error?.details;
    const message =
      Array.isArray(details) && details.length > 0
        ? details.map((d) => d.message).join(', ')
        : payload?.message || `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.code = payload?.error?.code;
    throw err;
  }

  return payload;
}

export const authAPI = {
  register: (data) => request('/auth/register', { method: 'POST', body: data }),
  login: (data) => request('/auth/login', { method: 'POST', body: data }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  getMe: () => request('/auth/me'),
};

export const userAPI = {
  getMyProfile: () => request('/users/me'),
  updateMyProfile: (data) => request('/users/me', { method: 'PUT', body: data }),
  getUserById: (id) => request(`/users/${id}`),
  getMyBookmarks: (params) => request('/users/me/bookmarks', { params }),
};

export const postAPI = {
  getPosts: (params) => request('/posts', { params }),
  getTrending: (params) => request('/posts/trending', { params }),
  getUserPosts: (userId, params) => request(`/posts/user/${userId}`, { params }),
  getPostById: (id) => request(`/posts/${id}`),
  createPost: (data) => request('/posts', { method: 'POST', body: data }),
  updatePost: (id, data) => request(`/posts/${id}`, { method: 'PUT', body: data }),
  deletePost: (id) => request(`/posts/${id}`, { method: 'DELETE' }),
  likePost: (id) => request(`/posts/${id}/like`, { method: 'POST' }),
  unlikePost: (id) => request(`/posts/${id}/like`, { method: 'DELETE' }),
  getLikeStatus: (id) => request(`/posts/${id}/like-status`),
  bookmarkPost: (id) => request(`/posts/${id}/bookmark`, { method: 'POST' }),
  removeBookmark: (id) => request(`/posts/${id}/bookmark`, { method: 'DELETE' }),
};

export const commentAPI = {
  getPostComments: (postId) => request(`/posts/${postId}/comments`),
  addComment: (postId, content) =>
    request(`/posts/${postId}/comments`, { method: 'POST', body: { content } }),
  replyToComment: (commentId, content) =>
    request(`/comments/${commentId}/replies`, { method: 'POST', body: { content } }),
  updateComment: (commentId, content) =>
    request(`/comments/${commentId}`, { method: 'PUT', body: { content } }),
  deleteComment: (commentId) => request(`/comments/${commentId}`, { method: 'DELETE' }),
};

export const notificationAPI = {
  getNotifications: (params) => request('/notifications', { params }),
  markAsRead: (id) => request(`/notifications/${id}/read`, { method: 'PATCH' }),
  markAllAsRead: () => request('/notifications/read-all', { method: 'PATCH' }),
};

export const adminAPI = {
  getUsers: (params) => request('/admin/users', { params }),
  updateUserStatus: (id, isActive) =>
    request(`/admin/users/${id}/status`, { method: 'PATCH', body: { isActive } }),
  getPosts: (params) => request('/admin/posts', { params }),
  deletePost: (id) => request(`/admin/posts/${id}`, { method: 'DELETE' }),
  deleteComment: (id) => request(`/admin/comments/${id}`, { method: 'DELETE' }),
  getStatistics: () => request('/admin/statistics'),
};
