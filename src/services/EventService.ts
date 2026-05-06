import axios from 'axios';
import type { AxiosInstance, AxiosResponse, AxiosRequestConfig } from 'axios';


const apiUrl = import.meta.env.VITE_DEVURL;
// 'http://172.105.252.127:8080'
const ApiClient: AxiosInstance = axios.create({
  baseURL: apiUrl,

});

// ✅ Request interceptor to always get the latest token
ApiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  if (config.data instanceof FormData) {
    config.headers['Content-Type'] = 'multipart/form-data'
  } else {
    config.headers['Content-Type'] = 'application/json; charset=UTF-8'
  }

  return config
});


// ✅ Response interceptor
ApiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {

    const isTokenExpired =
      error.response?.data?.message === 'token expired' ||
      error.response?.status === 401;

    if (isTokenExpired && error.config && !error.config.__isRetryRequest) {
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      localStorage.removeItem('isLoggedIn');
      window.location.href = '/login';
    }

    if (error.response?.status === 403) {
      // The permissions-bootstrap endpoint (/users/:id/permissions?role_id=...) is
      // expected to 403 for roles that lack "can list role permissions". authSlice
      // handles that failure gracefully, so we skip the redirect for that URL only.
      const url: string = error.config?.url ?? "";
      const isPermissionsBootstrap = /\/api\/v1\/users\/\d+\/permissions(\?|$)/.test(url);
      if (!isPermissionsBootstrap) {
        window.location.href = "/403";
      }
    }

    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
      console.error('Error: Server unreachable');
      return Promise.reject({ isNetworkError: true, ...error });
    }

    return Promise.reject(error);
  }
);

// ✅ API methods
const api = {
  getEvents(url: string, config?: AxiosRequestConfig) {
    return ApiClient.get(url, config);
  },
  postEvents(url: string, data: Record<string, unknown> | FormData | unknown[], config?: AxiosRequestConfig) {
    return ApiClient.post(url, data, config);
  },
  deleteEvents(url: string,config?:AxiosRequestConfig) {
    return ApiClient.delete(url,config);
  },
  patchEvent(url: string, data: Record<string, unknown> | FormData | unknown[], config?: AxiosRequestConfig) {
    return ApiClient.patch(url, data, config);
  },
  putEvent(url: string, data: Record<string, unknown> | FormData, config?: AxiosRequestConfig) {
    return ApiClient.put(url, data, config);
  },
};

export { ApiClient, api };