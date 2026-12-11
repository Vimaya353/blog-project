const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const TOKEN_KEY = 'author_token';

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token) {
  try { localStorage.setItem(TOKEN_KEY, token); } catch { /* storage unavailable */ }
}
export function clearToken() {
  try { localStorage.removeItem(TOKEN_KEY); } catch { /* storage unavailable */ }
}

// The auth context registers a function here to run when the server says 401
let onUnauthorized = () => {};
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn;
}

async function request(path, { auth = true, ...options } = {}) {
  const token = auth ? getToken() : null;

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  if (res.status === 204) return null; // successful delete: no body

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    if (res.status === 401 && token) onUnauthorized(); // token expired or invalid
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const login = (email, password) =>
  request('/auth/login', { auth: false, method: 'POST', body: JSON.stringify({ email, password }) });

export const getPosts = () => request('/posts');
export const getPost = (id) => request(`/posts/${id}`);
export const createPost = (data) =>
  request('/posts', { method: 'POST', body: JSON.stringify(data) });
export const updatePost = (id, data) =>
  request(`/posts/${id}`, { method: 'PUT', body: JSON.stringify(data) });
export const deletePost = (id) => request(`/posts/${id}`, { method: 'DELETE' });

export const getComments = (postId) => request(`/posts/${postId}/comments`);
export const updateComment = (id, content) =>
  request(`/comments/${id}`, { method: 'PUT', body: JSON.stringify({ content }) });
export const deleteComment = (id) => request(`/comments/${id}`, { method: 'DELETE' });