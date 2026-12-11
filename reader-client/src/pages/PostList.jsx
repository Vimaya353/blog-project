import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts } from '../api.js';

export default function PostList() {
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

  if (loading) return <p>Loading posts…</p>;
  if (error) return <p className="error">Could not load posts: {error}</p>;
  if (posts.length === 0) return <p>No posts yet.</p>;

  return (
    <ul className="post-list">
      {posts.map((post) => (
        <li key={post.id}>
          <h2><Link to={`/posts/${post.id}`}>{post.title}</Link></h2>
          <small>
            By {post.author.username} on {new Date(post.createdAt).toLocaleDateString()}
            {' · '}{post._count.comments} comment{post._count.comments === 1 ? '' : 's'}
          </small>
        </li>
      ))}
    </ul>
  );
}