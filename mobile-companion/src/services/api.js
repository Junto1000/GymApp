import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response.data
  },
  (error) => {
    console.error('API Error:', error)
    return Promise.reject(error)
  }
)

// Workout API
export const workoutAPI = {
  getWorkouts: () => api.get('/api/workouts'),
  addWorkout: (data) => api.post('/api/workouts', data),
  getStats: () => api.get('/api/workouts/stats'),
  
  getProfile: () => api.get('/api/profile'),
  updateProfile: (data) => api.put('/api/profile', data),
  
  getSchedule: () => api.get('/api/schedule'),
  addSchedule: (data) => api.post('/api/schedule', data),
  deleteSchedule: (id) => api.delete(`/api/schedule/${id}`)
}

export default api
