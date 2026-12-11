import { Routes, Route, Link } from 'react-router-dom';
import PostList from './pages/PostList.jsx';
import PostPage from './pages/PostPage.jsx';

export default function App() {
  return (
    <div className="container">
      <header>
        <h1><Link to="/">My Blog</Link></h1>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<PostList />} />
          <Route path="/posts/:id" element={<PostPage />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </div>
  );
}