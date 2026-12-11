import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts, updatePost, deletePost } from '../api.js';

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getPosts()
      .then((data) => { if (!cancelled) setPosts(data); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  async function togglePublish(post) {
    setError(null);
    try {
      const updated = await updatePost(post.id, { published: !post.published });
      // merge so we keep fields the update response doesn't include (author, comment count)
      setPosts((prev) => prev.map((p) => (p.id === updated.id ? { ...p, ...updated } : p)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(post) {
    if (!window.confirm(`Delete "${post.title}" and all its comments?`)) return;
    setError(null);
    try {
      await deletePost(post.id);
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <p>Loading posts…</p>;

  return (
    <>
      <div className="toolbar">
        <h2>All posts</h2>
        <Link to="/posts/new" className="button">+ New post</Link>
      </div>

      {error && <p className="error">{error}</p>}
      {posts.length === 0 && <p>No posts yet. Create your first one!</p>}

      {posts.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Status</th>
              <th>Comments</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td>{post.title}</td>
                <td>
                  <span className={post.published ? 'badge published' : 'badge draft'}>
                    {post.published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td>{post._count.comments}</td>
                <td>{new Date(post.createdAt).toLocaleDateString()}</td>
                <td className="actions">
                  <button onClick={() => togglePublish(post)}>
                    {post.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <Link to={`/posts/${post.id}/edit`} className="button">Edit</Link>
                  <button className="danger" onClick={() => handleDelete(post)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}