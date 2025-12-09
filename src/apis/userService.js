// src/apis/userService.js
import { API_BASE_URL, getAuthHeaders } from './constants.js';

export const fetchMe = async () => {
  const headers = getAuthHeaders();
  console.log('[fetchMe] headers =', headers);

  return fetch(`${API_BASE_URL}/users/me`, {
    headers
  });
};


export const updateMe = async ({ nickname, profile_image }) => {
  console.log('[userService] updateMe called with:', { nickname, profile_image });
  
  return fetch(`${API_BASE_URL}/users/me`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ nickname, profile_image })
  });
};

export const changePassword = async ({ new_password, new_password_confirm }) => {
  return fetch(`${API_BASE_URL}/users/me/password`, {
    method: "PATCH",
    headers: getAuthHeaders(),
    body: JSON.stringify({ new_password, new_password_confirm })
  });
};

export const checkEmailExists = async (email) => {
  const res = await fetch(`${API_BASE_URL}/users/exists/email?email=${encodeURIComponent(email)}`);
  return res.json();
};

export const checkNicknameCount = async (nickname) => {
  const res = await fetch(`${API_BASE_URL}/users/count/nickname?nickname=${encodeURIComponent(nickname)}`);
  return res.json();
};