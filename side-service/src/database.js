import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const db = new Database(join(__dirname, '../data/gymapp.db'));

// Initialize database tables
export function initDatabase() {
  // Workouts table
  db.exec(`
    CREATE TABLE IF NOT EXISTS workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp INTEGER NOT NULL,
      duration INTEGER NOT NULL,
      avgHeartRate INTEGER NOT NULL,
      totalSteps INTEGER NOT NULL,
      calories INTEGER NOT NULL,
      heartRateData TEXT,
      createdAt INTEGER DEFAULT (strftime('%s', 'now') * 1000)
    )
  `);

  // User profile table
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      weight REAL,
      height REAL,
      age INTEGER,
      sex TEXT CHECK(sex IN ('male', 'female')),
      activityLevel TEXT DEFAULT 'moderate',
      updatedAt INTEGER DEFAULT (strftime('%s', 'now') * 1000)
    )
  `);

  // Scheduled workouts table
  db.exec(`
    CREATE TABLE IF NOT EXISTS scheduled_workouts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      duration INTEGER,
      completed INTEGER DEFAULT 0,
      createdAt INTEGER DEFAULT (strftime('%s', 'now') * 1000)
    )
  `);

  console.log('✅ Database tables initialized');
}

// ==================== WORKOUTS ====================

export function addWorkout(workout) {
  const stmt = db.prepare(`
    INSERT INTO workouts (timestamp, duration, avgHeartRate, totalSteps, calories, heartRateData)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    workout.timestamp,
    workout.duration,
    workout.avgHeartRate,
    workout.totalSteps,
    workout.calories,
    workout.heartRateData
  );
  
  return result.lastInsertRowid;
}

export function getWorkouts(limit = 100) {
  const stmt = db.prepare(`
    SELECT * FROM workouts
    ORDER BY timestamp DESC
    LIMIT ?
  `);
  
  return stmt.all(limit);
}

export function getWorkoutById(id) {
  const stmt = db.prepare('SELECT * FROM workouts WHERE id = ?');
  return stmt.get(id);
}

export function deleteWorkout(id) {
  const stmt = db.prepare('DELETE FROM workouts WHERE id = ?');
  return stmt.run(id);
}

// ==================== USER PROFILE ====================

export function getUserProfile() {
  const stmt = db.prepare('SELECT * FROM user_profile WHERE id = 1');
  return stmt.get();
}

export function updateUserProfile(profile) {
  const existing = getUserProfile();
  
  if (existing) {
    const stmt = db.prepare(`
      UPDATE user_profile
      SET weight = ?, height = ?, age = ?, sex = ?, activityLevel = ?, updatedAt = ?
      WHERE id = 1
    `);
    
    return stmt.run(
      profile.weight,
      profile.height,
      profile.age,
      profile.sex,
      profile.activityLevel || 'moderate',
      Date.now()
    );
  } else {
    const stmt = db.prepare(`
      INSERT INTO user_profile (id, weight, height, age, sex, activityLevel, updatedAt)
      VALUES (1, ?, ?, ?, ?, ?, ?)
    `);
    
    return stmt.run(
      profile.weight,
      profile.height,
      profile.age,
      profile.sex,
      profile.activityLevel || 'moderate',
      Date.now()
    );
  }
}

// ==================== SCHEDULED WORKOUTS ====================

export function getScheduledWorkouts() {
  const stmt = db.prepare(`
    SELECT * FROM scheduled_workouts
    ORDER BY date ASC
  `);
  
  return stmt.all();
}

export function addScheduledWorkout(workout) {
  const stmt = db.prepare(`
    INSERT INTO scheduled_workouts (date, title, description, duration)
    VALUES (?, ?, ?, ?)
  `);
  
  const result = stmt.run(
    workout.date,
    workout.title,
    workout.description || '',
    workout.duration || 0
  );
  
  return result.lastInsertRowid;
}

export function updateScheduledWorkout(id, updates) {
  const stmt = db.prepare(`
    UPDATE scheduled_workouts
    SET completed = ?
    WHERE id = ?
  `);
  
  return stmt.run(updates.completed, id);
}

export function deleteScheduledWorkout(id) {
  const stmt = db.prepare('DELETE FROM scheduled_workouts WHERE id = ?');
  return stmt.run(id);
}

// Close database on process exit
process.on('exit', () => {
  db.close();
});
