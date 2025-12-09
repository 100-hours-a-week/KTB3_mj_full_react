// src/apis/authService.js
import { API_BASE_URL } from './constants.js';

export const login = async (email, password) => {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    console.log('[authService] Login response status:', res.status);

    if (res.ok) {
      const data = await res.json();
      console.log('[authService] Login response data:', data);
      
      // ★★★ 토큰 저장 ★★★
      const token = data?.data?.token;
      
      if (token) {
        console.log('[authService] Saving token:', token.substring(0, 20) + '...');
        localStorage.setItem("token", token);
      } else {
        console.error('[authService] No token in response!');
      }

      return { ok: true, status: res.status, data };
    }

    const errorData = await res.json().catch(() => ({}));
    return { ok: false, status: res.status, data: errorData };
  } catch (error) {
    console.error('[authService] Login error:', error);
    return { ok: false, status: 500, error: error.message };
  }
};

export const logout = async () => {
  try {
    const token = localStorage.getItem("token");
    
    if (token) {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        }
      });
    }
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    // 항상 로컬 토큰 삭제
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
  }
};

export const register = async (email, password, passwordConfirm, nickname, profileImage) => {
  try {
    const res = await fetch(`${API_BASE_URL}/users/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        password_confirm: passwordConfirm,
        nickname,
        profile_image: profileImage || null,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      return { ok: true, status: res.status, data };
    }

    const errorData = await res.json().catch(() => ({}));
    return { ok: false, status: res.status, data: errorData };
  } catch (error) {
    console.error('Register error:', error);
    return { ok: false, status: 500, error: error.message };
  }
};