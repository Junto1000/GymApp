import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import { initDatabase, addWorkout, getWorkouts, getUserProfile, updateUserProfile, getScheduledWorkouts, addScheduledWorkout, deleteScheduledWorkout } from './database.js';
import { calculateBMR, calculateDailyCalories, calculateWorkoutCalories } from './calculations.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// WebSocket server for real-time updates
const wss = new WebSocketServer({ port: 3002 });

wss.on('connection', (ws) => {
  console.log('WebSocket client connected');
  
  ws.on('message', (message) => {
    console.log('Received WebSocket message:', message.toString());
  });
  
  ws.on('close', () => {
    console.log('WebSocket client disconnected');
  });
});

// Broadcast to all connected WebSocket clients
function broadcast(data) {
  wss.clients.forEach((client) => {
    if (client.readyState === 1) { // OPEN
      client.send(JSON.stringify(data));
    }
  });
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'GymApp Side Service is running' });
});

// ==================== WORKOUT ENDPOINTS ====================

// Get all workouts
app.get('/api/workouts', (req, res) => {
  try {
    const workouts = getWorkouts();
    res.json({ success: true, data: workouts });
  } catch (error) {
    console.error('Error getting workouts:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add a new workout (from device or manual entry)
app.post('/api/workouts', (req, res) => {
  try {
    const { timestamp, duration, avgHeartRate, totalSteps, calories, heartRateData } = req.body;
    
    // Get user profile for better calorie calculation
    const userProfile = getUserProfile();
    
    // Recalculate calories with user profile if available
    let finalCalories = calories;
    if (userProfile) {
      const durationMinutes = duration / 60000;
      finalCalories = calculateWorkoutCalories(
        avgHeartRate,
        totalSteps,
        durationMinutes,
        userProfile.weight,
        userProfile.height,
        userProfile.age,
        userProfile.sex
      );
    }
    
    const workoutId = addWorkout({
      timestamp: timestamp || Date.now(),
      duration,
      avgHeartRate,
      totalSteps,
      calories: finalCalories,
      heartRateData: JSON.stringify(heartRateData || [])
    });
    
    // Broadcast update to connected clients
    broadcast({
      type: 'workout_added',
      data: { id: workoutId, timestamp, duration, avgHeartRate, totalSteps, calories: finalCalories }
    });
    
    res.json({ success: true, message: 'Workout saved', id: workoutId });
  } catch (error) {
    console.error('Error adding workout:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Get workout statistics
app.get('/api/workouts/stats', (req, res) => {
  try {
    const workouts = getWorkouts();
    
    if (workouts.length === 0) {
      return res.json({
        success: true,
        data: {
          totalWorkouts: 0,
          totalDuration: 0,
          totalSteps: 0,
          totalCalories: 0,
          avgHeartRate: 0,
          avgSteps: 0,
          avgCalories: 0
        }
      });
    }
    
    const stats = {
      totalWorkouts: workouts.length,
      totalDuration: workouts.reduce((sum, w) => sum + w.duration, 0),
      totalSteps: workouts.reduce((sum, w) => sum + w.totalSteps, 0),
      totalCalories: workouts.reduce((sum, w) => sum + w.calories, 0),
      avgHeartRate: Math.round(workouts.reduce((sum, w) => sum + w.avgHeartRate, 0) / workouts.length),
      avgSteps: Math.round(workouts.reduce((sum, w) => sum + w.totalSteps, 0) / workouts.length),
      avgCalories: Math.round(workouts.reduce((sum, w) => sum + w.calories, 0) / workouts.length)
    };
    
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('Error calculating stats:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==================== USER PROFILE ENDPOINTS ====================

// Get user profile
app.get('/api/profile', (req, res) => {
  try {
    const profile = getUserProfile();
    if (profile) {
      // Calculate BMR and daily calories
      const bmr = calculateBMR(profile.weight, profile.height, profile.age, profile.sex);
      const dailyCalories = calculateDailyCalories(bmr, profile.activityLevel || 'moderate');
      
      res.json({
        success: true,
        data: {
          ...profile,
          bmr,
          dailyCalories
        }
      });
    } else {
      res.json({ success: true, data: null });
    }
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Update user profile
app.put('/api/profile', (req, res) => {
  try {
    const { weight, height, age, sex, activityLevel } = req.body;
    
    updateUserProfile({ weight, height, age, sex, activityLevel });
    
    const bmr = calculateBMR(weight, height, age, sex);
    const dailyCalories = calculateDailyCalories(bmr, activityLevel || 'moderate');
    
    broadcast({
      type: 'profile_updated',
      data: { weight, height, age, sex, activityLevel, bmr, dailyCalories }
    });
    
    res.json({
      success: true,
      message: 'Profile updated',
      data: { bmr, dailyCalories }
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ==================== SCHEDULED WORKOUTS ENDPOINTS ====================

// Get scheduled workouts
app.get('/api/schedule', (req, res) => {
  try {
    const scheduled = getScheduledWorkouts();
    res.json({ success: true, data: scheduled });
  } catch (error) {
    console.error('Error getting scheduled workouts:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Add scheduled workout
app.post('/api/schedule', (req, res) => {
  try {
    const { date, title, description, duration } = req.body;
    
    const id = addScheduledWorkout({ date, title, description, duration });
    
    broadcast({
      type: 'schedule_added',
      data: { id, date, title, description, duration }
    });
    
    res.json({ success: true, message: 'Workout scheduled', id });
  } catch (error) {
    console.error('Error scheduling workout:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Delete scheduled workout
app.delete('/api/schedule/:id', (req, res) => {
  try {
    const { id } = req.params;
    
    deleteScheduledWorkout(id);
    
    broadcast({
      type: 'schedule_deleted',
      data: { id }
    });
    
    res.json({ success: true, message: 'Scheduled workout deleted' });
  } catch (error) {
    console.error('Error deleting scheduled workout:', error);
    res.status(500).json({ success: false, message: error.message });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 GymApp Side Service running on port ${PORT}`);
  console.log(`📡 WebSocket server running on port 3002`);
  console.log(`💾 Database initialized`);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gracefully...');
  process.exit(0);
});
