// src/pages/PostEdit.jsx
import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import { fetchPostDetail, updatePost } from '../apis/postService';

export default function PostEdit() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageUrl: ''
  });
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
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
    if (!postId) {
      alert('잘못된 접근입니다.');
      navigate('/posts');
      return;
    }
    loadPostData();
  }, [user, postId, navigate]);

  const loadPostData = async () => {
    try {
      const res = await fetchPostDetail(postId);

      if (res.status === 401) {
        alert('로그인이 만료되었습니다.');
        navigate('/login');
        return;
      }

      const post = res.data || res?.data;

      if (!post) {
        alert('게시글 정보를 불러오지 못했습니다.');
        navigate('/posts');
        return;
      }

      setFormData({
        title: post.title || '',
        content: post.content || '',
        imageUrl: post.image || post.imageUrl || ''
      });
    } catch (error) {
      console.error(error);
      alert('게시글 정보를 불러오는 중 오류가 발생했습니다.');
      navigate('/posts');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    let valid = true;

    const title = formData.title.trim();
    const content = formData.content.trim();

    if (!title) {
      newErrors.title = '*제목을 입력해주세요.';
      valid = false;
    } else if (title.length > 26) {
      newErrors.title = '*제목은 26자 이내로 입력해주세요.';
      valid = false;
    }

    if (!content) {
      newErrors.content = '*내용을 입력해주세요.';
      valid = false;
    }

    setErrors(newErrors);
    setIsValid(valid);
    return valid;
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  useEffect(() => {
    if (!loading) {
      validateForm();
    }
  }, [formData.title, formData.content, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const res = await updatePost(postId, {
        title: formData.title.trim(),
        content: formData.content.trim(),
        image: formData.imageUrl.trim() || null,
      });

      if (res.status === 401) {
        alert('로그인이 만료되었습니다. 다시 로그인해주세요.');
        navigate('/login');
        return;
      }

      if (!res.ok) {
        alert('게시글 수정에 실패했습니다.');
        return;
      }

      alert('게시글이 수정되었습니다.');
      navigate(`/posts/${postId}`);
    } catch (error) {
      console.error(error);
      alert('게시글 수정 중 오류가 발생했습니다.');
    }
  };

  if (loading) {
    return <div className="loading">로딩 중...</div>;
  }

  return (
    <div className="board-bg">
      <div className="board-wrapper detail-wrapper">
        <Header showBack={true} />

        <div className="board-divider"></div>

        <main className="new-main">
          <form id="editPostForm" className="new-post-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="title">여행 제목</label>
              <input
                id="title"
                type="text"
                maxLength="26"
                placeholder="예: 상하이 2박 3일, 부산 해운대 당일치기 (최대 26자)"
                value={formData.title}
                onChange={handleChange}
                required
              />
              <div id="titleHelper" className={`helper-text ${errors.title ? 'error' : ''}`}>
                {errors.title || ''}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="content">여행 내용 / 후기</label>
              <textarea
                id="content"
                rows="8"
                placeholder="여행 일정, 기억에 남는 순간, 다시 가고 싶은지 등을 적어주세요."
                value={formData.content}
                onChange={handleChange}
                required
              ></textarea>
              <div id="contentHelper" className={`helper-text ${errors.content ? 'error' : ''}`}>
                {errors.content || ''}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="imageUrl">이미지 URL (선택)</label>
              <input
                id="imageUrl"
                type="text"
                placeholder="여행 사진이 있다면 이미지 URL을 입력하거나 비워두셔도 됩니다."
                value={formData.imageUrl}
                onChange={handleChange}
              />
            </div>

            <div className="new-actions">
              <button 
                type="button" 
                className="cancel-btn"
                onClick={() => {
                  if (confirm('수정을 취소하시겠습니까?')) {
                    navigate(`/posts/${postId}`);
                  }
                }}
              >
                취소
              </button>
              <button
                type="submit"
                id="submitBtn"
                className={`edit-submit-btn ${isValid ? 'active' : ''}`}
                disabled={!isValid}
              >
                수정하기
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}