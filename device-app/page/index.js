import { createWidget, widget, prop, align, text_style } from '@zos/ui'
import { Vibrator } from '@zos/sensor'
import { HeartRate } from '@zos/sensor'
import { Step } from '@zos/sensor'
import { Time } from '@zos/sensor'
import { push } from '@zos/router'
import { LocalStorage } from '@zos/storage'
import { messageBuilder } from '../utils/messaging'

const vibrate = new Vibrator()
const localStorage = new LocalStorage()

// Constants for 192x490 display
const SCREEN_WIDTH = 192
const SCREEN_HEIGHT = 490
const PADDING = 16

// Session data
let sessionData = {
  startTime: 0,
  elapsedTime: 0,
  heartRates: [],
  startSteps: 0,
  currentSteps: 0,
  isRunning: false,
  intervalId: null,
  hrSensor: null,
  stepSensor: null
}

Page({
  state: {
    pageName: 'home'
  },

  build() {
    console.log('Building page...')
    
    // Title
    const titleText = createWidget(widget.TEXT, {
      x: PADDING,
      y: 40,
      w: SCREEN_WIDTH - (PADDING * 2),
      h: 40,
      text: 'GymApp Fitness',
      text_size: 24,
      color: 0xffffff,
      align_h: align.CENTER_H,
      text_style: text_style.WRAP
    })

    // Stopwatch display
    const stopwatchText = createWidget(widget.TEXT, {
      x: PADDING,
      y: 100,
      w: SCREEN_WIDTH - (PADDING * 2),
      h: 60,
      text: '00:00:00',
      text_size: 32,
      color: 0x00ff00,
      align_h: align.CENTER_H,
      text_style: text_style.NONE
    })

    // Heart Rate label
    createWidget(widget.TEXT, {
      x: PADDING,
      y: 180,
      w: SCREEN_WIDTH - (PADDING * 2),
      h: 30,
      text: 'Pulsaciones',
      text_size: 18,
      color: 0xaaaaaa,
      align_h: align.CENTER_H,
      text_style: text_style.NONE
    })

    // Heart Rate value
    const heartRateText = createWidget(widget.TEXT, {
      x: PADDING,
      y: 215,
      w: SCREEN_WIDTH - (PADDING * 2),
      h: 50,
      text: '-- bpm',
      text_size: 36,
      color: 0xff4444,
      align_h: align.CENTER_H,
      text_style: text_style.NONE
    })

    // Steps label
    createWidget(widget.TEXT, {
      x: PADDING,
      y: 285,
      w: SCREEN_WIDTH - (PADDING * 2),
      h: 30,
      text: 'Pasos',
      text_size: 18,
      color: 0xaaaaaa,
      align_h: align.CENTER_H,
      text_style: text_style.NONE
    })

    // Steps value
    const stepsText = createWidget(widget.TEXT, {
      x: PADDING,
      y: 320,
      w: SCREEN_WIDTH - (PADDING * 2),
      h: 50,
      text: '0',
      text_size: 36,
      color: 0x44aaff,
      align_h: align.CENTER_H,
      text_style: text_style.NONE
    })

    // Start/Stop Button
    const startStopButton = createWidget(widget.BUTTON, {
      x: (SCREEN_WIDTH - 140) / 2,
      y: 390,
      w: 140,
      h: 50,
      text: 'Iniciar',
      normal_color: 0x00aa00,
      press_color: 0x008800,
      radius: 25,
      text_size: 20,
      click_func: () => {
        if (sessionData.isRunning) {
          this.stopSession(stopwatchText, startStopButton)
        } else {
          this.startSession(stopwatchText, startStopButton, heartRateText, stepsText)
        }
      }
    })

    // Finish Button (initially hidden)
    const finishButton = createWidget(widget.BUTTON, {
      x: (SCREEN_WIDTH - 140) / 2,
      y: SCREEN_HEIGHT - 60,
      w: 140,
      h: 50,
      text: 'Terminé',
      normal_color: 0xff6600,
      press_color: 0xdd4400,
      radius: 25,
      text_size: 20,
      click_func: () => {
        this.finishWorkout()
      }
    })

    // Store widget references
    this.stopwatchText = stopwatchText
    this.heartRateText = heartRateText
    this.stepsText = stepsText
    this.startStopButton = startStopButton
    this.finishButton = finishButton
  },

  startSession(stopwatchText, startStopButton, heartRateText, stepsText) {
    console.log('Starting session...')
    vibrate.setMode(1)
    vibrate.start()

    // Initialize session
    sessionData.startTime = Date.now()
    sessionData.elapsedTime = 0
    sessionData.heartRates = []
    sessionData.isRunning = true

    // Initialize sensors
    sessionData.hrSensor = new HeartRate()
    sessionData.stepSensor = new Step()

    // Get initial step count
    sessionData.startSteps = sessionData.stepSensor.getCurrent()
    sessionData.currentSteps = 0

    // Update button
    startStopButton.setProperty(prop.TEXT, 'Pausar')
    startStopButton.setProperty(prop.MORE, {
      normal_color: 0xaa0000,
      press_color: 0x880000
    })

    // Start Heart Rate monitoring
    sessionData.hrSensor.onCurrentChange(() => {
      const currentHR = sessionData.hrSensor.getCurrent()
      if (currentHR > 0) {
        sessionData.heartRates.push(currentHR)
        heartRateText.setProperty(prop.TEXT, `${currentHR} bpm`)
      }
    })

    // Start Step monitoring
    sessionData.stepSensor.onCurrentChange(() => {
      const totalSteps = sessionData.stepSensor.getCurrent()
      sessionData.currentSteps = totalSteps - sessionData.startSteps
      stepsText.setProperty(prop.TEXT, `${sessionData.currentSteps}`)
    })

    // Start stopwatch interval
    sessionData.intervalId = setInterval(() => {
      sessionData.elapsedTime = Date.now() - sessionData.startTime
      const formatted = this.formatTime(sessionData.elapsedTime)
      stopwatchText.setProperty(prop.TEXT, formatted)
    }, 100)
  },

  stopSession(stopwatchText, startStopButton) {
    console.log('Stopping session...')
    vibrate.setMode(1)
    vibrate.start()

    sessionData.isRunning = false

    // Stop interval
    if (sessionData.intervalId) {
      clearInterval(sessionData.intervalId)
      sessionData.intervalId = null
    }

    // Update button
    startStopButton.setProperty(prop.TEXT, 'Continuar')
    startStopButton.setProperty(prop.MORE, {
      normal_color: 0x00aa00,
      press_color: 0x008800
    })
  },

  finishWorkout() {
    console.log('Finishing workout...')
    vibrate.setMode(2)
    vibrate.start()

    // Stop session if running
    if (sessionData.isRunning) {
      if (sessionData.intervalId) {
        clearInterval(sessionData.intervalId)
      }
      sessionData.isRunning = false
    }

    // Calculate averages
    const avgHeartRate = sessionData.heartRates.length > 0
      ? Math.round(sessionData.heartRates.reduce((a, b) => a + b, 0) / sessionData.heartRates.length)
      : 0

    // Calculate calories (basic formula)
    const durationMinutes = sessionData.elapsedTime / 60000
    const calories = this.calculateCalories(avgHeartRate, sessionData.currentSteps, durationMinutes)

    // Prepare data to send
    const workoutData = {
      timestamp: Date.now(),
      duration: sessionData.elapsedTime,
      avgHeartRate: avgHeartRate,
      totalSteps: sessionData.currentSteps,
      calories: calories,
      heartRateData: sessionData.heartRates
    }

    console.log('Workout data:', JSON.stringify(workoutData))

    // Send data via messaging
    messageBuilder.request({
      method: 'POST',
      data: workoutData
    })
      .then((response) => {
        console.log('Data sent successfully:', response)
        // Save locally as backup
        this.saveWorkoutLocally(workoutData)
        // Reset session
        this.resetSession()
      })
      .catch((error) => {
        console.log('Error sending data:', error)
        // Save locally
        this.saveWorkoutLocally(workoutData)
      })
  },

  calculateCalories(avgHeartRate, steps, durationMinutes) {
    // Basic formula: 
    // Calories = (avgHR × 0.1) × duration + (steps × 0.04)
    // This is a simplified formula, will be enhanced with user data later
    const hrCalories = (avgHeartRate * 0.1) * durationMinutes
    const stepCalories = steps * 0.04
    return Math.round(hrCalories + stepCalories)
  },

  saveWorkoutLocally(data) {
    try {
      const workouts = localStorage.getItem('workouts') || []
      workouts.push(data)
      localStorage.setItem('workouts', workouts)
      console.log('Workout saved locally')
    } catch (error) {
      console.log('Error saving locally:', error)
    }
  },

  resetSession() {
    // Clean up sensors
    if (sessionData.hrSensor) {
      sessionData.hrSensor.destroy()
    }
    if (sessionData.stepSensor) {
      sessionData.stepSensor.destroy()
    }

    // Reset data
    sessionData = {
      startTime: 0,
      elapsedTime: 0,
      heartRates: [],
      startSteps: 0,
      currentSteps: 0,
      isRunning: false,
      intervalId: null,
      hrSensor: null,
      stepSensor: null
    }

    // Reset UI
    this.stopwatchText.setProperty(prop.TEXT, '00:00:00')
    this.heartRateText.setProperty(prop.TEXT, '-- bpm')
    this.stepsText.setProperty(prop.TEXT, '0')
    this.startStopButton.setProperty(prop.TEXT, 'Iniciar')
    this.startStopButton.setProperty(prop.MORE, {
      normal_color: 0x00aa00,
      press_color: 0x008800
    })

    console.log('Session reset')
  },

  formatTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000)
    const hours = Math.floor(totalSeconds / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60

    return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`
  },

  pad(num) {
    return num.toString().padStart(2, '0')
  },

  onDestroy() {
    // Clean up on page destroy
    if (sessionData.intervalId) {
      clearInterval(sessionData.intervalId)
    }
    if (sessionData.hrSensor) {
      sessionData.hrSensor.destroy()
    }
    if (sessionData.stepSensor) {
      sessionData.stepSensor.destroy()
    }
  }
})
