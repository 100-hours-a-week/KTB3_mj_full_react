// src/pages/PostList.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import { fetchPosts } from '../apis/postService';
import { formatDate, escapeHtml } from '../utils/formatters';

export default function PostList() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.userId) {
      alert('로그인이 필요합니다.');
      navigate('/login');
      return;
    }
    loadPosts();
  }, [user, navigate]);

  const loadPosts = async () => {
    try {
      const data = await fetchPosts();
      const list = data?.data?.content || [];
      
      console.log('Posts loaded:', list); // ← 디버깅
      
      setPosts(list);
    } catch (error) {
      console.error('게시글 로드 실패:', error);
      alert('게시글 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div className="board-bg">
      <div className="board-wrapper">
        <Header showBack={false} />

        <div className="board-divider"></div>

        <section className="board-intro">
          <p>여행이 끝나면, 여기는 어땠는지 기록해볼까요?</p>
          <p>예산과 실제 지출, 그리고 한 줄 후기를 남겨두는 &lt;여기어땠어?&gt; 보드입니다.</p>
        </section>

        <div className="board-actions">
          <button 
            id="writeBtn" 
            className="write-btn"
            onClick={() => navigate('/posts/new')}
          >
            여행 기록 작성
          </button>
        </div>

        <section id="postList" className="board-list">
          {posts.length === 0 ? (
            <p className="empty">게시글이 없습니다.</p>
          ) : (
            posts.map((post, idx) => {
              // ★★★ post.id 확인 ★★★
              const postId = post.id || post.postId || post.post_id;
              
              console.log('Rendering post:', { postId, post }); // ← 디버깅
              
              if (!postId) {
                console.error('Post missing ID:', post);
                return null;
              }

              return (
                <div
                  key={postId}
                  className={`post-card ${idx === 0 ? 'post-card-active' : ''}`}
                  onClick={() => {
                    console.log('Clicking post:', postId); // ← 디버깅
                    navigate(`/posts/${postId}`);
                  }}
                >
                  <div className="post-top">
                    <div className="post-title">
                      {escapeHtml(post.title || '(제목 없음)')}
                    </div>
                    <div className="post-date">
                      {formatDate(post.createdAt)}
                    </div>
                  </div>
                  <div className="post-meta">
                    <span>좋아요 {post.likesCount || post.likes || 0}</span>
                    <span>댓글 {post.commentsCount || post.comments || 0}</span>
                    <span>조회수 {post.views || 0}</span>
                  </div>
                  <div className="post-writer">
                    <div className="writer-avatar"></div>
                    <span>{escapeHtml(post.author || '작성자')}</span>
                  </div>
                </div>
              );
            })
          )}
        </section>
      </div>
    </div>
  );
}