const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data;
}

export const getPosts = () => request('/posts');
export const getPost = (id) => request(`/posts/${id}`);
export const getComments = (id) => request(`/posts/${id}/comments`);
export const addComment = (id, name, content) =>
  request(`/posts/${id}/comments`, {
    method: 'POST',
    body: JSON.stringify({ name, content }),
  });