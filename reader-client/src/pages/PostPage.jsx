import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPost, getComments, addComment } from '../api.js';

export default function PostPage() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([getPost(id), getComments(id)])
      .then(([postData, commentData]) => {
        if (cancelled) return;
        setPost(postData);
        setComments(commentData);
      })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const newComment = await addComment(id, name, content);
      setComments((prev) => [...prev, newComment]);
      setContent(''); // keep the name so they can comment again
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p>Loading…</p>;
  if (error) {
    return (
      <>
        <p className="error">{error}</p>
        <Link to="/">← Back to all posts</Link>
      </>
    );
  }

  return (
    <article>
      <Link to="/">← Back to all posts</Link>
      <h2>{post.title}</h2>
      <small>
        By {post.author.username} on {new Date(post.createdAt).toLocaleDateString()}
      </small>
      <div className="post-content">{post.content}</div>

      <section className="comments">
        <h3>Comments ({comments.length})</h3>
        {comments.length === 0 && <p>No comments yet. Be the first!</p>}
        {comments.map((c) => (
          <div key={c.id} className="comment">
            <strong>{c.name}</strong>{' '}
            <small>{new Date(c.createdAt).toLocaleString()}</small>
            <p>{c.content}</p>
          </div>
        ))}

        <form onSubmit={handleSubmit}>
          <h4>Leave a comment</h4>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label>
            Comment
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              rows={4}
            />
          </label>
          {formError && <p className="error">{formError}</p>}
          <button type="submit" disabled={submitting}>
            {submitting ? 'Posting…' : 'Post comment'}
          </button>
        </form>
      </section>
    </article>
  );
}