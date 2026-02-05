# GymApp Side Service

Backend service for GymApp Fitness - handles Bluetooth communication and data persistence.

## Features

- 📡 Bluetooth communication with Mi Band 9
- 💾 SQLite database for persistent storage
- 🔄 WebSocket support for real-time updates
- 🧮 Advanced calorie and BMR calculations
- 📊 REST API for mobile companion

## Installation

```bash
npm install
```

## Usage

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

### Workouts
- `GET /api/workouts` - Get all workouts
- `POST /api/workouts` - Add new workout
- `GET /api/workouts/stats` - Get workout statistics

### User Profile
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

### Scheduled Workouts
- `GET /api/schedule` - Get scheduled workouts
- `POST /api/schedule` - Add scheduled workout
- `DELETE /api/schedule/:id` - Delete scheduled workout

## WebSocket

Connect to `ws://localhost:3002` for real-time updates.

## Database

SQLite database stored in `data/gymapp.db`

### Tables
- `workouts` - Completed workout sessions
- `user_profile` - User physical data
- `scheduled_workouts` - Planned workout calendar
