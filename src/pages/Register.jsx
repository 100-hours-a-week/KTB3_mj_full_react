// src/pages/Register.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../apis/authService';
import { checkEmailExists, checkNicknameCount } from '../apis/userService';

export default function Register() {
  const [formData, setFormData] = useState({
    nickname: '',
    email: '',
    password: '',
    passwordConfirm: '',
    profileImage: ''
  });
  const [errors, setErrors] = useState({});
  const [isValid, setIsValid] = useState(false);
  const navigate = useNavigate();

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

    // 닉네임
    if (!formData.nickname) {
      newErrors.nickname = '닉네임을 입력해주세요.';
      valid = false;
    } else if (formData.nickname.length > 20) {
      newErrors.nickname = '닉네임은 20자 이내로 입력해주세요.';
      valid = false;
    }

    // 이메일
    if (!formData.email) {
      newErrors.email = '이메일을 입력해주세요.';
      valid = false;
    } else if (!validateEmail(formData.email)) {
      newErrors.email = '올바른 이메일 형식이 아닙니다.';
      valid = false;
    }

    // 비밀번호
    if (!formData.password) {
      newErrors.password = '비밀번호를 입력해주세요.';
      valid = false;
    } else if (!validatePassword(formData.password)) {
      newErrors.password = '8~20자, 대/소문자/숫자/특수문자 각 1자 이상';
      valid = false;
    }

    // 비밀번호 확인
    if (formData.password !== formData.passwordConfirm) {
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
  };

  const handleBlur = () => {
    validateForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      const res = await register(
        formData.email,
        formData.password,
        formData.passwordConfirm,
        formData.nickname,
        formData.profileImage
      );

      if (res.ok || res.status === 201) {
        alert('회원가입이 완료되었습니다!');
        navigate('/login');
      } else {
        alert('회원가입에 실패했습니다.');
      }
    } catch (error) {
      console.error('회원가입 에러:', error);
      alert('회원가입 중 오류가 발생했습니다.');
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
              여행의 예산과 감정을,<br />
              한 번에 기록하는 여행 노트.
            </p>
            <p className="auth-brand-desc">
              여행마다 예산과 실제 지출, 그리고 한 줄 후기를 남겨두면<br />
              다음 여행에서 더 똑똑하게 쓸 수 있어요.
            </p>
          </div>
        </section>

        {/* 오른쪽 회원가입 폼 패널 */}
        <section className="auth-form-panel">
          <div className="auth-form-card">
            <h1 className="auth-form-title">회원가입</h1>
            <p className="auth-form-subtitle">
              여기어땠어 계정을 만들고, 나만의 여행 기록 보드를 시작해보세요.
            </p>

            <form id="registerForm" onSubmit={handleSubmit}>
              {/* 닉네임 */}
              <div className="form-group">
                <label htmlFor="nickname">닉네임</label>
                <input
                  id="nickname"
                  type="text"
                  placeholder="여기어땠어에서 사용할 닉네임"
                  value={formData.nickname}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                />
                <div id="nicknameHelper" className={`helper-text ${errors.nickname ? 'error' : ''}`}>
                  {errors.nickname || ''}
                </div>
              </div>

              {/* 이메일 */}
              <div className="form-group">
                <label htmlFor="email">이메일</label>
                <input
                  id="email"
                  type="email"
                  placeholder="이메일을 입력해주세요"
                  value={formData.email}
                  onChange={handleChange}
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
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                />
                <div id="passwordHelper" className={`helper-text ${errors.password ? 'error' : ''}`}>
                  {errors.password || ''}
                </div>
              </div>

              {/* 비밀번호 확인 */}
              <div className="form-group">
                <label htmlFor="passwordConfirm">비밀번호 확인</label>
                <input
                  id="passwordConfirm"
                  type="password"
                  placeholder="비밀번호를 한 번 더 입력해주세요"
                  value={formData.passwordConfirm}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                />
                <div id="passwordConfirmHelper" className={`helper-text ${errors.passwordConfirm ? 'error' : ''}`}>
                  {errors.passwordConfirm || ''}
                </div>
              </div>

              {/* 프로필 이미지 (선택) */}
              <div className="form-group">
                <label htmlFor="profileImage">프로필 이미지 URL (선택)</label>
                <input
                  id="profileImage"
                  type="text"
                  placeholder="https://..."
                  value={formData.profileImage}
                  onChange={handleChange}
                />
                <div className="helper-text">
                  비워두면 기본 프로필 이미지가 사용됩니다.
                </div>
              </div>

              {/* 회원가입 버튼 */}
              <button
                id="registerBtn"
                type="submit"
                className="edit-submit-btn"
                disabled={!isValid}
              >
                회원가입
              </button>
            </form>

            <div className="auth-switch">
              <span>이미 계정이 있으신가요?</span>
              <button
                type="button"
                id="goLoginBtn"
                className="link-btn auth-switch-btn"
                onClick={() => navigate('/login')}
              >
                로그인
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}