import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import PostsList from './pages/PostsList';
import PostDetail from './pages/PostDetail';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('auth_token');
  return token ? <>{children}</> : <Navigate to="/login" />;
}

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/posts"
        element={
          <PrivateRoute>
            <PostsList />
          </PrivateRoute>
        }
      />
      <Route
        path="/posts/:id"
        element={
          <PrivateRoute>
            <PostDetail />
          </PrivateRoute>
        }
      />
      <Route path="/" element={<Navigate to="/posts" />} />
    </Routes>
  );
}

export default App;
