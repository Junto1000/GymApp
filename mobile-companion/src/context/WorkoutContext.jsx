import { createContext, useContext, useState, useEffect } from 'react'
import { workoutAPI } from '../services/api'

const WorkoutContext = createContext()

export function WorkoutProvider({ children }) {
  const [workouts, setWorkouts] = useState([])
  const [stats, setStats] = useState(null)
  const [profile, setProfile] = useState(null)
  const [schedule, setSchedule] = useState([])
  const [loading, setLoading] = useState(true)
  const [ws, setWs] = useState(null)

  // Fetch initial data
  useEffect(() => {
    loadData()
    connectWebSocket()
    
    return () => {
      if (ws) {
        ws.close()
      }
    }
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const [workoutsRes, statsRes, profileRes, scheduleRes] = await Promise.all([
        workoutAPI.getWorkouts(),
        workoutAPI.getStats(),
        workoutAPI.getProfile(),
        workoutAPI.getSchedule()
      ])
      
      setWorkouts(workoutsRes.data || [])
      setStats(statsRes.data || null)
      setProfile(profileRes.data || null)
      setSchedule(scheduleRes.data || [])
    } catch (error) {
      console.error('Error loading data:', error)
    } finally {
      setLoading(false)
    }
  }

  const connectWebSocket = () => {
    const websocket = new WebSocket('ws://localhost:3002')
    
    websocket.onopen = () => {
      console.log('WebSocket connected')
    }
    
    websocket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        console.log('WebSocket message:', data)
        
        // Handle different message types
        if (data.type === 'workout_added') {
          loadData() // Reload all data
        } else if (data.type === 'profile_updated') {
          loadData()
        } else if (data.type === 'schedule_added' || data.type === 'schedule_deleted') {
          loadData()
        }
      } catch (error) {
        console.error('WebSocket error:', error)
      }
    }
    
    websocket.onerror = (error) => {
      console.error('WebSocket error:', error)
    }
    
    websocket.onclose = () => {
      console.log('WebSocket disconnected, reconnecting...')
      setTimeout(connectWebSocket, 3000)
    }
    
    setWs(websocket)
  }

  const addWorkout = async (workout) => {
    try {
      const response = await workoutAPI.addWorkout(workout)
      if (response.success) {
        await loadData()
        return response
      }
    } catch (error) {
      console.error('Error adding workout:', error)
      throw error
    }
  }

  const updateProfile = async (profileData) => {
    try {
      const response = await workoutAPI.updateProfile(profileData)
      if (response.success) {
        await loadData()
        return response
      }
    } catch (error) {
      console.error('Error updating profile:', error)
      throw error
    }
  }

  const addScheduledWorkout = async (workout) => {
    try {
      const response = await workoutAPI.addSchedule(workout)
      if (response.success) {
        await loadData()
        return response
      }
    } catch (error) {
      console.error('Error adding scheduled workout:', error)
      throw error
    }
  }

  const deleteScheduledWorkout = async (id) => {
    try {
      const response = await workoutAPI.deleteSchedule(id)
      if (response.success) {
        await loadData()
        return response
      }
    } catch (error) {
      console.error('Error deleting scheduled workout:', error)
      throw error
    }
  }

  const value = {
    workouts,
    stats,
    profile,
    schedule,
    loading,
    addWorkout,
    updateProfile,
    addScheduledWorkout,
    deleteScheduledWorkout,
    refreshData: loadData
  }

  return (
    <WorkoutContext.Provider value={value}>
      {children}
    </WorkoutContext.Provider>
  )
}

export function useWorkout() {
  const context = useContext(WorkoutContext)
  if (!context) {
    throw new Error('useWorkout must be used within WorkoutProvider')
  }
  return context
}
