// src/components/Header.jsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Header({ showBack = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const menuRef = useRef(null);

  const fallback = "https://i.pravatar.cc/80?u=fallback";
  const profileUrl = user?.profileImageUrl || fallback;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener('click', handleClickOutside);
    }

    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    await logout();
    alert('로그아웃되었습니다.');
    navigate('/login');
  };

  const handleBack = () => {
    if (document.referrer && document.referrer.includes('/posts')) {
      navigate(-1);
    } else {
      navigate('/posts');
    }
  };

  return (
    <header className="board-header">
      <div className="board-logo">여기어땠어?</div>

      {showBack ? (
        <div className="board-title-with-back">
          <button
            className="back-arrow"
            type="button"
            aria-label="목록으로"
            onClick={handleBack}
          >
            &lt;
          </button>
          <span className="board-title">여행 예산 & 후기 기록 보드</span>
        </div>
      ) : (
        <div className="board-title">여행 예산 & 후기 기록 보드</div>
      )}

      <div className="board-profile">
        <div 
          className="profile-circle" 
          id="profileIcon"
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen(!menuOpen);
          }}
        >
          <img 
            src={profileUrl} 
            alt="profile"
            onError={(e) => { e.target.src = fallback; }}
          />
        </div>

        <div 
          ref={menuRef}
          className={`profile-menu ${menuOpen ? 'open' : ''}`}
          id="profileMenu"
        >
          <button 
            type="button" 
            onClick={() => {
              setMenuOpen(false);
              navigate('/profile');
            }}
          >
            회원정보 수정
          </button>
          <button 
            type="button"
            onClick={() => {
              setMenuOpen(false);
              navigate('/password-edit');
            }}
          >
            비밀번호 변경
          </button>
          <button 
            type="button"
            onClick={handleLogout}
          >
            로그아웃
          </button>
        </div>
      </div>
    </header>
  );
}