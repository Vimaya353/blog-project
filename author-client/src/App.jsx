import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import PostEditor from './pages/PostEditor.jsx';

function ProtectedRoute({ children }) {
  const { authed } = useAuth();
  return authed ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { authed, logout } = useAuth();

  return (
    <div className="container">
      <header>
        <h1><Link to="/">Blog Admin</Link></h1>
        {authed && <button onClick={logout}>Log out</button>}
      </header>
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/posts/new" element={<ProtectedRoute><PostEditor key="new" /></ProtectedRoute>} />
          <Route path="/posts/:id/edit" element={<ProtectedRoute><PostEditor key="edit" /></ProtectedRoute>} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}