// src/apis/constants.js
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// Authorization 헤더 생성 함수
export const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    ...(token && { "Authorization": `Bearer ${token}` })
  };
};

// Content-Type 없는 헤더 (DELETE 등에 사용)
export const getAuthHeadersWithoutContentType = () => {
  const token = localStorage.getItem("token");
  if (token) {
    return { "Authorization": `Bearer ${token}` };
  }
  return {};
};
