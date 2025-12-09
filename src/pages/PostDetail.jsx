// src/pages/PostDetail.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import { 
  fetchComments, 
  createComment, 
  updateComment, 
  deleteComment,
  likePost,
  unlikePost,
  increasePostView
} from '../apis/postService';
import { API_BASE_URL } from '../apis/constants';
import { formatDate, formatCount, escapeHtml, escapeAttr } from '../utils/formatters';

export default function PostDetail() {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentInput, setCommentInput] = useState('');
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingContent, setEditingContent] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const { id: postId } = useParams();
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.userId) {
      alert('로그인이 필요합니다.');
      navigate('/login');
      return;
    }
    
    if (!postId || postId === 'undefined') {
      console.error('Invalid postId:', postId);
      alert('잘못된 접근입니다.');
      navigate('/posts');
      return;
    }
    
    loadPostDetail();
    loadComments();
    increaseView();
  }, [postId, user]);

  const loadPostDetail = async () => {
    if (!postId) {
      console.error('loadPostDetail: postId is undefined');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      
      const res = await fetch(`${API_BASE_URL}/posts/${postId}`, { headers });

      if (!res.ok) {
        if (res.status === 404) {
          alert('게시글을 찾을 수 없습니다.');
          navigate('/posts');
          return;
        }
        throw new Error('게시글 조회 실패');
      }

      const body = await res.json();
      const postData = body?.data ?? {};
      
      console.log('Post data loaded:', postData);
      
      setPost(postData);
      setLikeCount(postData.likes ?? 0);
      
      // 좋아요 상태 복원
      const likedKey = `liked:${user.userId}:${postId}`;
      const isLiked = localStorage.getItem(likedKey) === '1';
      setLiked(isLiked);
    } catch (err) {
      console.error('loadPostDetail error:', err);
      alert('게시글을 불러오는 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async () => {
    if (!postId) return;

    try {
      const data = await fetchComments(postId);
      const commentList = Array.isArray(data?.data) ? data.data : [];
      setComments(commentList);
    } catch (err) {
      console.error('loadComments error:', err);
    }
  };

  const increaseView = async () => {
    if (!postId) return;

    try {
      await increasePostView(postId);
    } catch (err) {
      // 조회수 증가 실패는 무시
    }
  };

  const handleCommentSubmit = async () => {
    const content = commentInput.trim();
    if (!content) {
      alert('댓글 내용을 입력해주세요.');
      return;
    }

    try {
      const res = await createComment(postId, content);

      if (res.status === 401) {
        alert('로그인이 만료되었습니다.');
        navigate('/login');
        return;
      }

      if (!res.ok) {
        alert('댓글 작성에 실패했습니다.');
        return;
      }

      setCommentInput('');
      await loadComments();
      alert('댓글이 등록되었습니다.');
    } catch (err) {
      console.error(err);
      alert('댓글 작성 중 오류가 발생했습니다.');
    }
  };

  const handleCommentDelete = async (commentId) => {
    if (!confirm('이 댓글을 삭제하시겠습니까?')) return;

    try {
      const res = await deleteComment(postId, commentId);
      
      if (res.status === 401) {
        alert('로그인이 만료되었습니다.');
        navigate('/login');
        return;
      }

      if (res.status === 204) {
        await loadComments();
      } else {
        alert('댓글 삭제에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('댓글 삭제 중 오류가 발생했습니다.');
    }
  };

  const handleCommentEdit = (commentId, content) => {
    setEditingCommentId(commentId);
    setEditingContent(content);
  };

  const handleCommentUpdate = async (commentId) => {
    const newText = editingContent.trim();
    if (!newText) {
      alert('내용을 입력해주세요.');
      return;
    }

    try {
      const res = await updateComment(postId, commentId, newText);
      
      if (res.status === 401) {
        alert('로그인이 만료되었습니다.');
        navigate('/login');
        return;
      }

      if (!res.ok) {
        alert('댓글 수정에 실패했습니다.');
        return;
      }

      setEditingCommentId(null);
      setEditingContent('');
      await loadComments();
    } catch (err) {
      console.error(err);
      alert('댓글 수정 중 오류가 발생했습니다.');
    }
  };

  const handleLike = async () => {
    try {
      if (!liked) {
        const res = await likePost(postId);
        if (!res.ok) {
          alert('좋아요 처리에 실패했습니다.');
          return;
        }
        setLiked(true);
        setLikeCount(prev => prev + 1);
        localStorage.setItem(`liked:${user.userId}:${postId}`, '1');
      } else {
        const res = await unlikePost(postId);
        if (!res.ok) {
          alert('좋아요 취소에 실패했습니다.');
          return;
        }
        setLiked(false);
        setLikeCount(prev => Math.max(0, prev - 1));
        localStorage.removeItem(`liked:${user.userId}:${postId}`);
      }
    } catch (err) {
      console.error(err);
      alert('좋아요 처리 중 오류가 발생했습니다.');
    }
  };

  const handleDelete = async () => {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    try {
      const token = localStorage.getItem('token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      
      const res = await fetch(`${API_BASE_URL}/posts/${postId}`, {
        method: 'DELETE',
        headers,
      });
      
      if (res.status === 204) {
        alert('삭제되었습니다.');
        navigate('/posts');
      } else {
        alert('삭제에 실패했습니다.');
      }
    } catch (err) {
      console.error(err);
      alert('삭제 중 오류가 발생했습니다.');
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  if (!post) {
    return <div className="loading">게시글을 찾을 수 없습니다.</div>;
  }

  // ★★★ 백엔드 응답 필드명에 맞춰 수정 ★★★
  const isOwner = post.is_author || post.isOwner || false;
  const images = Array.isArray(post.images) ? post.images : [];

  return (
    <div className="board-bg">
      <div className="board-wrapper detail-wrapper">
        <Header showBack={true} />

        <div className="board-divider"></div>

        <main id="postDetail" className="post-detail">
          <section className="detail-header">
            <h2 className="detail-title">{escapeHtml(post.title || '(제목 없음)')}</h2>
            <div className="detail-user-row">
              <div className="writer-avatar"></div>
              <div className="detail-user-info">
                <div className="detail-writer">{escapeHtml(post.author || '작성자')}</div>
                <div className="detail-date">{formatDate(post.created_at || post.createdAt)}</div>
              </div>
            </div>
            {isOwner && (
              <div className="detail-actions">
                <button 
                  id="editBtn" 
                  className="detail-edit-btn" 
                  type="button"
                  onClick={() => navigate(`/posts/${postId}/edit`)}
                >
                  수정
                </button>
                <button 
                  id="deleteBtn" 
                  className="detail-delete-btn" 
                  type="button"
                  onClick={handleDelete}
                >
                  삭제
                </button>
              </div>
            )}
          </section>

          {images.length > 0 && (
            <section className="detail-image-area">
              {images.map((src, idx) => (
                <img 
                  key={idx}
                  className="detail-image" 
                  src={escapeAttr(src)} 
                  alt="post image" 
                />
              ))}
            </section>
          )}

          <section className="detail-content">
            <p dangerouslySetInnerHTML={{ 
              __html: escapeHtml(post.content || '').replace(/\n/g, '<br>') 
            }}></p>
          </section>

          <section className="detail-stats">
            <div className="stat-box">
              <button 
                id="likeBtn" 
                className={`like-btn ${liked ? 'enabled' : 'disabled'}`}
                type="button"
                onClick={handleLike}
              >
                좋아요
              </button>
              <div className="stat-number" id="likeCount">{formatCount(likeCount)}</div>
              <div className="stat-label">좋아요수</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">{formatCount(post.views || 0)}</div>
              <div className="stat-label">조회수</div>
            </div>
            <div className="stat-box">
              <div className="stat-number">{formatCount(comments.length)}</div>
              <div className="stat-label">댓글</div>
            </div>
          </section>

          <div className="detail-actions-row">
            <button 
              type="button" 
              id="backBtnList" 
              className="small-action-btn"
              onClick={() => navigate('/posts')}
            >
              목록으로
            </button>
          </div>
        </main>

        {/* 댓글 입력 */}
        <section className="comment-input-area">
          <textarea
            id="commentInput"
            className="comment-input"
            placeholder="이 여행은 어땠었는지 한 줄 후기를 남겨주세요."
            value={commentInput}
            onChange={(e) => setCommentInput(e.target.value)}
          ></textarea>
          <button
            id="commentSubmitBtn"
            className="comment-submit-btn"
            type="button"
            onClick={handleCommentSubmit}
          >
            댓글 등록
          </button>
        </section>

        {/* 댓글 리스트 */}
        <section id="commentList" className="comment-list">
          {comments.length === 0 ? (
            <p className="empty">댓글이 없습니다.</p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="comment-item" data-id={comment.id}>
                {editingCommentId === comment.id ? (
                  <>
                    <textarea
                      className="comment-edit-textarea"
                      style={{ width: '100%', minHeight: '60px' }}
                      value={editingContent}
                      onChange={(e) => setEditingContent(e.target.value)}
                    ></textarea>
                    <div className="comment-actions" style={{ marginTop: '6px' }}>
                      <button 
                        className="comment-save-btn"
                        onClick={() => handleCommentUpdate(comment.id)}
                      >
                        저장
                      </button>
                      <button 
                        className="comment-cancel-btn"
                        onClick={() => {
                          setEditingCommentId(null);
                          setEditingContent('');
                        }}
                      >
                        취소
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="comment-header">
                      <span className="comment-author">{escapeHtml(comment.author)}</span>
                      <span className="comment-date">{formatDate(comment.created_at || comment.createdAt)}</span>
                    </div>
                    <div className="comment-content">{escapeHtml(comment.content)}</div>
                    {comment.is_owner && (
                      <div className="comment-actions">
                        <button 
                          className="comment-edit-btn"
                          onClick={() => handleCommentEdit(comment.id, comment.content)}
                        >
                          수정
                        </button>
                        <button 
                          className="comment-delete-btn"
                          onClick={() => handleCommentDelete(comment.id)}
                        >
                          삭제
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}