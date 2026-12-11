import { useEffect, useState } from 'react';
import { getComments, updateComment, deleteComment } from '../api.js';

export default function CommentManager({ postId }) {
  const [comments, setComments] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    let cancelled = false;
    getComments(postId)
      .then((data) => { if (!cancelled) setComments(data); })
      .catch((err) => { if (!cancelled) setError(err.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [postId]);

  function startEdit(comment) {
    setEditingId(comment.id);
    setDraft(comment.content);
  }

  async function saveEdit(id) {
    setError(null);
    try {
      const updated = await updateComment(id, draft);
      setComments((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setEditingId(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!window.confirm('Delete this comment?')) return;
    setError(null);
    try {
      await deleteComment(id);
      setComments((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="comments">
      <h3>Comments ({comments.length})</h3>
      {loading && <p>Loading comments…</p>}
      {error && <p className="error">{error}</p>}
      {!loading && comments.length === 0 && <p>No comments on this post.</p>}

      {comments.map((c) => (
        <div key={c.id} className="comment">
          <strong>{c.name}</strong>{' '}
          <small>{new Date(c.createdAt).toLocaleString()}</small>

          {editingId === c.id ? (
            <>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} />
              <div className="actions">
                <button onClick={() => saveEdit(c.id)}>Save</button>
                <button onClick={() => setEditingId(null)}>Cancel</button>
              </div>
            </>
          ) : (
            <>
              <p>{c.content}</p>
              <div className="actions">
                <button onClick={() => startEdit(c)}>Edit</button>
                <button className="danger" onClick={() => remove(c.id)}>Delete</button>
              </div>
            </>
          )}
        </div>
      ))}
    </section>
  );
}