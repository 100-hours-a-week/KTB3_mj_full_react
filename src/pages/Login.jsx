// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  
  const navigate = useNavigate();
  const { login } = useAuth();

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validatePassword = (pw) => {
    return pw.length >= 8 && pw.length <= 20 &&
           /[A-Z]/.test(pw) && /[a-z]/.test(pw) &&
           /[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw);
  };

  const validateForm = () => {
    const newErrors = {};
    let valid = true;

    if (!email) {
      newErrors.email = '이메일을 입력해주세요.';
      valid = false;
    } else if (!validateEmail(email)) {
      newErrors.email = '올바른 이메일 형식(예: a@b.com)으로 입력해주세요.';
      valid = false;
    }
    
    if (!password) {
      newErrors.password = '비밀번호를 입력해주세요.';
      valid = false;
    } else if (!validatePassword(password)) {
      newErrors.password = '8~20자, 대/소문자/숫자/특수문자 각 1자 이상 포함해야 합니다.';
      valid = false;
    }

    setErrors(newErrors);
    setIsValid(valid);
    return valid;
  };

  const handleChange = (e, field) => {
    const value = e.target.value;
    if (field === 'email') {
      setEmail(value);
    } else {
      setPassword(value);
    }
  };

  const handleBlur = () => {
    validateForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const result = await login(email, password);
      
      if (result.ok) {
        alert('로그인 성공!');
        navigate('/posts');
      } else {
        if (result.status === 401) {
          alert('이메일 또는 비밀번호를 확인해주세요.');
        } else {
          alert('로그인에 실패했습니다.');
        }
      }
    } catch (error) {
      console.error('로그인 에러:', error);
      alert('로그인 중 오류가 발생했습니다.');
    }
  };

  return (
    <div className="board-bg auth-split-bg">
      <div className="auth-split-wrapper">
        {/* 왼쪽 브랜드 패널 */}
        <section className="auth-brand-panel">
          <div className="auth-brand-inner">
            <div className="auth-logo">여기어땠어?</div>
            <p className="auth-brand-tagline">
              여행이 끝날 때마다,<br />
              예산과 추억을 함께 기록해보세요.
            </p>
            <p className="auth-brand-desc">
              여행별 예산과 실제 지출, 그리고 후기를 한 번에 모아볼 수 있는<br />
              나만의 여행 기록 보드입니다.
            </p>
          </div>
        </section>

        {/* 오른쪽 로그인 폼 패널 */}
        <section className="auth-form-panel">
          <div className="auth-form-card">
            <h1 className="auth-form-title">로그인</h1>
            <p className="auth-form-subtitle">
              여기어땠어 보드에 저장해 둔 여행 기록들을 다시 만나보세요.
            </p>

            <form id="loginForm" onSubmit={handleSubmit}>
              {/* 이메일 */}
              <div className="form-group">
                <label htmlFor="email">이메일</label>
                <input
                  id="email"
                  type="email"
                  placeholder="이메일을 입력해주세요"
                  value={email}
                  onChange={(e) => handleChange(e, 'email')}
                  onBlur={handleBlur}
                  required
                />
                <div id="emailHelper" className={`helper-text ${errors.email ? 'error' : ''}`}>
                  {errors.email || ''}
                </div>
              </div>

              {/* 비밀번호 */}
              <div className="form-group">
                <label htmlFor="password">비밀번호</label>
                <input
                  id="password"
                  type="password"
                  placeholder="비밀번호를 입력해주세요"
                  value={password}
                  onChange={(e) => handleChange(e, 'password')}
                  onBlur={handleBlur}
                  required
                />
                <div id="passwordHelper" className={`helper-text ${errors.password ? 'error' : ''}`}>
                  {errors.password || ''}
                </div>
              </div>

              {/* 로그인 버튼 */}
              <button
                id="loginBtn"
                type="submit"
                className={`edit-submit-btn ${isValid ? 'active' : ''}`}
                disabled={!isValid}
              >
                로그인
              </button>
            </form>

            {/* 회원가입 이동 */}
            <div className="auth-switch">
              <span>아직 계정이 없으신가요?</span>
              <button
                id="goRegisterBtn"
                type="button"
                className="link-btn auth-switch-btn"
                onClick={() => navigate('/register')}
              >
                회원가입
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}