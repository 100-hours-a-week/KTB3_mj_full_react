// src/pages/Profile.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import { fetchMe, updateMe } from '../apis/userService';

export default function Profile() {
  const [formData, setFormData] = useState({
    nickname: '',
    profileImage: ''
  });
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();

  // ★★★ useEffect 의존성 배열 수정 ★★★
  useEffect(() => {
    if (!user?.userId) {
      alert('로그인이 필요합니다.');
      navigate('/login');
      return;
    }
    loadMe();
  }, []); // ← user, navigate 제거!

  const loadMe = async () => {
    try {
      const res = await fetchMe();

      if (res.status === 401) {
        alert('로그인이 필요합니다.');
        logout();
        navigate('/login');
        return;
      }

      if (!res.ok) {
        alert('내 정보를 불러오지 못했습니다.');
        navigate('/posts');
        return;
      }

      const body = await res.json();
      const me = body?.data;

      if (!me) {
        alert('응답에 data가 없습니다.');
        navigate('/posts');
        return;
      }

      setFormData({
        nickname: me.nickname ?? '',
        profileImage: me.profile_image ?? ''
      });

      // localStorage 업데이트
      updateUser({
        userId: me.id,
        email: me.email,
        nickname: me.nickname,
        profileImageUrl: me.profile_image
      });
    } catch (e) {
      console.error('[loadMe] error:', e);
      alert('내 정보를 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  // ★★★ validateForm을 별도로 호출하지 말고, formData 변경 시에만 실행 ★★★
  useEffect(() => {
    if (loading) return; // 로딩 중에는 검증하지 않음

    const nickname = formData.nickname.trim();
    const newErrors = {};
    let valid = true;

    if (!nickname) {
      newErrors.nickname = '*닉네임을 입력해주세요.';
      valid = false;
    } else if (nickname.length > 20) {
      newErrors.nickname = '*닉네임은 20자 이내로 입력해주세요.';
      valid = false;
    }

    setErrors(newErrors);
    setIsValid(valid);
  }, [formData.nickname, loading]); // ← 닉네임만 감시

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    console.log('[Profile] Submit clicked!');
    console.log('[Profile] formData:', formData);
    console.log('[Profile] isValid:', isValid);

    // 최종 검증
    const nickname = formData.nickname.trim();
    if (!nickname || nickname.length > 20) {
      alert('닉네임을 확인해주세요.');
      return;
    }

    const payload = {
      nickname: nickname,
      profile_image: formData.profileImage.trim() || null,
    };

    console.log('[Profile] Submitting payload:', payload);

    try {
      const res = await updateMe(payload);

      console.log('[Profile] Update response status:', res.status);

      if (res.status === 401) {
        alert('로그인이 만료되었습니다. 다시 로그인해주세요.');
        logout();
        navigate('/login');
        return;
      }

      if (res.status === 400) {
        const body = await res.json();
        console.log('[Profile] 400 error:', body);
        alert('입력값을 확인해주세요.');
        return;
      }

      if (!res.ok) {
        const errorText = await res.text();
        console.error('[Profile] Update failed:', errorText);
        alert('수정에 실패했습니다.');
        return;
      }

      const body = await res.json();
      const updated = body?.data;

      console.log('[Profile] Updated user:', updated);

      // Context 업데이트
      updateUser({
        userId: user.userId,
        email: user.email,
        nickname: updated?.nickname || nickname,
        profileImageUrl: updated?.profile_image || formData.profileImage.trim()
      });

      alert('수정되었습니다.');
      navigate('/posts');
    } catch (e) {
      console.error('[Profile] Submit error:', e);
      alert('수정 중 오류가 발생했습니다.');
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
          <form id="profileForm" className="new-post-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="nickname">닉네임</label>
              <input
                id="nickname"
                type="text"
                maxLength="20"
                placeholder="여기어땠어에서 사용할 닉네임 (최대 20자)"
                value={formData.nickname}
                onChange={handleChange}
                required
              />
              <div className={`helper-text ${errors.nickname ? 'error' : ''}`}>
                {errors.nickname || ''}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="profileImage">프로필 이미지 URL (선택)</label>
              <input
                id="profileImage"
                type="text"
                placeholder="https://..."
                value={formData.profileImage}
                onChange={handleChange}
              />
              <div className="helper-text">비워두면 기존 프로필 이미지를 그대로 사용합니다.</div>
            </div>

            <div className="new-actions">
              <button 
                type="button" 
                className="cancel-btn"
                onClick={() => navigate('/posts')}
              >
                취소
              </button>
              <button
                type="submit"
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