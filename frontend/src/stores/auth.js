import { computed, reactive } from "vue";
import api from "../api/axios";

const STORAGE_TOKEN_KEY = "token";
const STORAGE_USER_KEY = "user";

const state = reactive({
  token: null,
  user: null,
  initialized: false,
});

let storageListenerAttached = false;

const readStoredUser = () => {
  const rawUser = localStorage.getItem(STORAGE_USER_KEY);

  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser);
  } catch (error) {
    console.error("Khong the doc user tu localStorage:", error);
    localStorage.removeItem(STORAGE_USER_KEY);
    return null;
  }
};

export const syncAuthFromStorage = () => {
  state.token = localStorage.getItem(STORAGE_TOKEN_KEY);
  state.user = readStoredUser();
};

export const setAuthSession = ({ token, user }) => {
  state.token = token;
  state.user = user;

  localStorage.setItem(STORAGE_TOKEN_KEY, token);
  localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
};

export const clearAuthSession = () => {
  state.token = null;
  state.user = null;

  localStorage.removeItem(STORAGE_TOKEN_KEY);
  localStorage.removeItem(STORAGE_USER_KEY);
};

export const initializeAuth = async () => {
  syncAuthFromStorage();

  if (!storageListenerAttached) {
    window.addEventListener("storage", syncAuthFromStorage);
    storageListenerAttached = true;
  }

  if (!state.token) {
    state.initialized = true;
    return;
  }

  try {
    const res = await api.get("/auth/me");
    state.user = res.data.user;
    localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(res.data.user));
  } catch (error) {
    console.error("Phien dang nhap khong con hop le:", error);
    clearAuthSession();
  } finally {
    state.initialized = true;
  }
};

export const authState = state;
export const isAuthenticated = computed(() => Boolean(state.token && state.user));
