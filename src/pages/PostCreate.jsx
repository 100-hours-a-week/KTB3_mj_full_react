// src/pages/PostCreate.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import { createPost } from '../apis/postService';

export default function PostCreate() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageUrl: ''
  });
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  
  const navigate = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.userId) {
      alert('로그인이 필요합니다.');
      navigate('/login');
    }
  }, [user, navigate]);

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
    validateForm();
  }, [formData.title, formData.content]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const res = await createPost({
        title: formData.title.trim(),
        content: formData.content.trim(),
        image: formData.imageUrl.trim() || null,
      });

      if (res.status === 401) {
        alert('로그인이 만료되었습니다. 다시 로그인해주세요.');
        navigate('/login');
        return;
      }

      if (res.status === 201) {
        const data = await res.json();
        const newPostId = data?.data?.post_id || data?.data?.id || null;
        alert('게시글이 작성되었습니다.');

        if (newPostId) {
          navigate(`/posts/${newPostId}`);
        } else {
          navigate('/posts');
        }
        return;
      }

      alert('게시글 작성에 실패했습니다.');
    } catch (error) {
      console.error(error);
      alert('게시글 작성 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="board-bg">
      <div className="board-wrapper detail-wrapper">
        <Header showBack={true} />

        <div className="board-divider"></div>

        <main className="new-main">
          <form id="newPostForm" className="new-post-form" onSubmit={handleSubmit}>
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
                placeholder="여행 일정, 기억에 남는 순간, 예산 대비 만족도 등을 자유롭게 적어주세요."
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
                  if (confirm('작성을 취소하시겠습니까?')) {
                    navigate('/posts');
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
                작성하기
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}