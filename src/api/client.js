import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const client = axios.create({ baseURL: API_URL });
let refreshPromise = null;

export const getAccessToken = () => localStorage.getItem("tiendita_access");
const getRefreshToken = () => localStorage.getItem("tiendita_refresh");
const saveTokens = ({ access, refresh }) => {
  localStorage.setItem("tiendita_access", access);
  if (refresh) localStorage.setItem("tiendita_refresh", refresh);
};
export const clearTokens = () => {
  localStorage.removeItem("tiendita_access");
  localStorage.removeItem("tiendita_refresh");
};

client.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const url = original?.url || "";
    if (error.response?.status !== 401 || original?._retry || url.includes("/token")) {
      return Promise.reject(error);
    }
    const refresh = getRefreshToken();
    if (!refresh) {
      clearTokens();
      window.location.assign("/login");
      return Promise.reject(error);
    }
    original._retry = true;
    try {
      if (!refreshPromise) {
        refreshPromise = axios.post(`${API_URL}/token/refresh/`, { refresh })
          .then(({ data }) => {
            saveTokens(data);
            return data.access;
          })
          .finally(() => { refreshPromise = null; });
      }
      const access = await refreshPromise;
      original.headers.Authorization = `Bearer ${access}`;
      return client(original);
    } catch (refreshError) {
      clearTokens();
      window.location.assign("/login");
      return Promise.reject(refreshError);
    }
  },
);

export default client;
