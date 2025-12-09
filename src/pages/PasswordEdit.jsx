// src/pages/PasswordEdit.jsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import { changePassword } from '../apis/userService';

export default function PasswordEdit() {
  const [formData, setFormData] = useState({
    password: '',
    passwordConfirm: ''
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ text: '', isError: false });
  const [isValid, setIsValid] = useState(false);

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    if (!user?.userId) {
      alert('로그인이 필요합니다.');
      navigate('/login');
    }
  }, [user, navigate]);

  const strongRule = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s]).{8,20}$/;

  const validateForm = () => {
    const newErrors = {};
    let valid = true;

    const pw = formData.password.trim();
    const pw2 = formData.passwordConfirm.trim();

    if (!strongRule.test(pw)) {
      newErrors.password = '8~20자, 대/소문자/숫자/특수문자 각 1자 이상이어야 합니다.';
      valid = false;
    }

    if (pw2 && pw !== pw2) {
      newErrors.passwordConfirm = '비밀번호가 일치하지 않습니다.';
      valid = false;
    }

    setErrors(newErrors);
    setIsValid(valid);
    return valid;
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
    setMessage({ text: '', isError: false });
  };

  useEffect(() => {
    validateForm();
  }, [formData.password, formData.passwordConfirm]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      const res = await changePassword({
        new_password: formData.password.trim(),
        new_password_confirm: formData.passwordConfirm.trim(),
      });

      if (res.status === 401) {
        alert('로그인이 만료되었습니다. 다시 로그인해주세요.');
        logout();
        navigate('/login');
        return;
      }

      if (res.ok) {
        setMessage({ 
          text: '비밀번호가 변경되었습니다. 다시 로그인해주세요.', 
          isError: false 
        });

        // 토큰과 사용자 정보 삭제
        localStorage.removeItem('token');
        logout();

        // 2초 후 로그인 페이지로 이동
        setTimeout(() => {
          navigate('/login');
        }, 2000);
        return;
      }

      // 실패 사유 출력
      let errorMessage = '';
      try {
        const ct = res.headers.get('content-type') || '';
        if (ct.includes('application/json')) {
          const j = await res.json();
          errorMessage = j?.message || JSON.stringify(j);
        } else {
          errorMessage = await res.text();
        }
      } catch {}

      setMessage({ 
        text: errorMessage || '비밀번호 변경에 실패했습니다.', 
        isError: true 
      });
    } catch (e) {
      console.error(e);
      setMessage({ 
        text: '네트워크 오류가 발생했습니다.', 
        isError: true 
      });
    }
  };

  return (
    <div className="board-bg">
      <div className="board-wrapper detail-wrapper">
        <Header showBack={true} />

        <div className="board-divider"></div>

        <main className="pw-main">
          <h2 className="pw-title">비밀번호 변경</h2>

          <form id="pwForm" className="pw-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="password">새 비밀번호</label>
              <input
                id="password"
                type="password"
                placeholder="새 비밀번호"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <div id="pwHelper" className={`helper-text ${errors.password ? 'error' : ''}`}>
                {errors.password || '8~20자, 대/소문자/숫자/특수문자 각 1자 이상'}
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="passwordConfirm">비밀번호 확인</label>
              <input
                id="passwordConfirm"
                type="password"
                placeholder="비밀번호 확인"
                value={formData.passwordConfirm}
                onChange={handleChange}
                required
              />
              <div id="pw2Helper" className={`helper-text ${errors.passwordConfirm ? 'error' : ''}`}>
                {errors.passwordConfirm || ''}
              </div>
            </div>

            {message.text && (
              <div 
                id="pwMessage" 
                className={`helper-text ${message.isError ? 'error' : 'success'}`}
                style={{ marginBottom: '16px' }}
              >
                {message.text}
              </div>
            )}

            <div className="new-actions">
              <button 
                type="button" 
                className="cancel-btn"
                onClick={() => navigate(-1)}
              >
                취소
              </button>
              <button
                type="submit"
                id="submitBtn"
                className={`edit-submit-btn ${isValid ? 'active' : ''}`}
                disabled={!isValid}
              >
                변경하기
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}