# 여기어땠어? (Here-How) — 여행 예산 & 후기 기록 보드

여행의 예산과 기록을 손쉽게 남기고 공유할 수 있는 **React 기반 여행 기록 플랫폼**입니다.  
사용자는 여행 후기를 작성하고, 다른 사람의 기록을 열람하며, 댓글과 좋아요를 통해 상호작용할 수 있습니다.

깔끔한 **라벤더 테마 UI**, 직관적인 인터페이스, 그리고 안정적인 인증 및 게시판 기능을 제공하는  
**프론트엔드 중심의 웹 애플리케이션**입니다.

---

## 🚀 주요 기능

### 🔐 **회원 관리**
- 이메일/비밀번호 기반 회원가입 및 로그인
- JWT 인증 토큰 기반 세션 유지
- 내 정보 조회 및 수정(닉네임, 프로필 이미지)
- 비밀번호 변경
- 로그아웃

### 📝 **게시글 기능**
- 게시글 목록 조회
- 게시글 상세 보기 + 조회수 증가
- 게시글 작성 / 수정 / 삭제
- 이미지 URL 연결 지원
- 좋아요 / 좋아요 취소
- 댓글 CRUD 기능 지원

### 💬 **댓글 기능**
- 댓글 작성/수정/삭제
- 작성자/작성일/내용 표시
- 실시간 반영되는 UI

### 🎨 **UI/UX 특징**
- 라벤더 계열의 부드러운 디자인 테마
- 반응형 카드 레이아웃
- 상단 프로필 드롭다운 메뉴
- 로그인/회원가입 전용 Split Layout 디자인

---

## 🛠 기술 스택

### **Frontend**
- React 18
- Vite
- React Router DOM
- Context API (AuthContext)
- Fetch API
- Vanilla CSS (Custom Lavender Theme)

### **Backend**
- Spring Boot 기반 REST API 서버와 통신 (JWT 인증)

---

## 📁 폴더 구조

```

src/
├─ apis/            # 인증/게시글/유저 API 요청 모음
├─ components/      # Header, PrivateRoute 등 공용 컴포넌트
├─ contexts/        # AuthContext (로그인 상태 전역 관리)
├─ pages/           # 로그인 / 회원가입 / 게시판 / 프로필 등 페이지 컴포넌트
├─ utils/           # 날짜/카운트 포맷터, escape 함수 등
├─ App.jsx          # 라우팅 구성
├─ main.jsx         # 엔트리 포인트
└─ style.css        # 전역 스타일 (라벤더 테마)

````

---

## ⚙️ 실행 방법

### 1. 프로젝트 설치

```bash
git clone https://github.com/100-hours-a-week/KTB3_mj_full_react.git
cd KTB3_mj_full_react
npm install
````

### 2. 환경 변수 설정

루트에 `.env` 파일 생성:

```
VITE_API_BASE_URL=/api
```

### 3. 개발 서버 실행

```bash
npm run dev
```

---

## 🔗 API 연동 (Vite Proxy 사용)

`vite.config.js`에서 `/api` 요청을 백엔드 서버로 전달하는 구조입니다.

```js
server: {
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:8080',
      changeOrigin: true,
    }
  }
}
```

프론트에서는:

```js
fetch('/api/posts')
```

처럼 호출하면 CORS 문제 없이 통신됩니다.

---

## ✨ 프로젝트 특징 요약

* 사용자 경험을 고려한 깔끔한 UI
* 상태 관리 및 인증 로직의 구조적 설계
* 페이지 전환과 인증 보호 라우팅 구현
* REST API와의 명확한 역할 분리
* 포트폴리오용 웹 서비스로 적합한 구조

---
