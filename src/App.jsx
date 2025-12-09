// src/App.jsx - 수정 필요!
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import PrivateRoute from './components/PrivateRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import PostList from './pages/PostList';
import PostDetail from './pages/PostDetail';
import PostCreate from './pages/PostCreate';
import PostEdit from './pages/PostEdit';
import Profile from './pages/Profile';
import PasswordEdit from './pages/PasswordEdit';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* 공개 라우트 */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* 보호된 라우트 */}
          <Route path="/posts" element={
            <PrivateRoute><PostList /></PrivateRoute>
          } />
          
          {/* ★★★ /posts/new를 먼저! ★★★ */}
          <Route path="/posts/new" element={
            <PrivateRoute><PostCreate /></PrivateRoute>
          } />
          
          {/* ★★★ /posts/:id/edit를 먼저! ★★★ */}
          <Route path="/posts/:id/edit" element={
            <PrivateRoute><PostEdit /></PrivateRoute>
          } />
          
          {/* ★★★ /posts/:id는 맨 마지막! ★★★ */}
          <Route path="/posts/:id" element={
            <PrivateRoute><PostDetail /></PrivateRoute>
          } />
          
          <Route path="/profile" element={
            <PrivateRoute><Profile /></PrivateRoute>
          } />
          
          <Route path="/password-edit" element={
            <PrivateRoute><PasswordEdit /></PrivateRoute>
          } />
          
          {/* 기본 경로 */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* 404 */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
