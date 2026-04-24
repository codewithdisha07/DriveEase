import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Only redirect to login on 401 if NOT already on login/register page
    // and NOT the /auth/me check (which is expected to 401 when not logged in)
    if (err.response?.status === 401) {
      const url = err.config?.url || ''
      const isAuthCheck = url.includes('/auth/me') || url.includes('/auth/login') || url.includes('/auth/register')
      const isAuthPage = window.location.pathname === '/login' || window.location.pathname === '/register'
      if (!isAuthCheck && !isAuthPage) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(err)
  }
)

export default api
