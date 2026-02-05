import { useState } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { Plus, ChevronLeft, ChevronRight, Clock, X } from 'lucide-react'
import { useWorkout } from '../context/WorkoutContext'

function MiRutina() {
  const { schedule, workouts, addScheduledWorkout, deleteScheduledWorkout } = useWorkout()
  const [currentMonth, setCurrentMonth] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [newWorkout, setNewWorkout] = useState({
    title: '',
    description: '',
    duration: 60
  })

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const monthDays = eachDayOfInterval({ start: monthStart, end: monthEnd })

  // Get workouts for a specific date
  const getWorkoutsForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return workouts.filter(w => {
      const workoutDate = format(new Date(w.timestamp), 'yyyy-MM-dd')
      return workoutDate === dateStr
    })
  }

  // Get scheduled workouts for a specific date
  const getScheduledForDate = (date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return schedule.filter(s => s.date === dateStr)
  }

  const previousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))
  }

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))
  }

  const handleAddWorkout = async () => {
    if (!selectedDate || !newWorkout.title) return

    try {
      await addScheduledWorkout({
        date: format(selectedDate, 'yyyy-MM-dd'),
        title: newWorkout.title,
        description: newWorkout.description,
        duration: parseInt(newWorkout.duration)
      })
      
      setShowAddModal(false)
      setNewWorkout({ title: '', description: '', duration: 60 })
    } catch (error) {
      console.error('Error adding workout:', error)
    }
  }

  const handleDeleteScheduled = async (id) => {
    try {
      await deleteScheduledWorkout(id)
    } catch (error) {
      console.error('Error deleting workout:', error)
    }
  }

  return (
    <div className="pb-24 fade-in">
      <div className="mb-6">
        <h2 className="text-3xl font-bold mb-2">Mi Rutina</h2>
        <p className="text-gray-400">Planifica y visualiza tus entrenamientos</p>
      </div>

      {/* Calendar Header */}
      <div className="card mb-6">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={previousMonth}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <h3 className="text-xl font-semibold capitalize">
            {format(currentMonth, 'MMMM yyyy', { locale: es })}
          </h3>
          
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
            <div key={day} className="text-center text-sm font-semibold text-gray-400 py-2">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {monthDays.map((day) => {
            const dayWorkouts = getWorkoutsForDate(day)
            const dayScheduled = getScheduledForDate(day)
            const hasActivity = dayWorkouts.length > 0 || dayScheduled.length > 0

            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDate(day)}
                className={`
                  aspect-square p-2 rounded-lg text-sm transition-all relative
                  ${isToday(day) ? 'ring-2 ring-primary' : ''}
                  ${isSameDay(day, selectedDate || new Date(0)) ? 'bg-primary text-white' : 'hover:bg-gray-700'}
                  ${!isSameMonth(day, currentMonth) ? 'text-gray-600' : ''}
                `}
              >
                <div className="flex flex-col items-center justify-center h-full">
                  <span className="font-medium">{format(day, 'd')}</span>
                  {hasActivity && (
                    <div className="flex gap-1 mt-1">
                      {dayWorkouts.length > 0 && (
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                      )}
                      {dayScheduled.length > 0 && (
                        <div className="w-1.5 h-1.5 rounded-full bg-orange-500"></div>
                      )}
                    </div>
                  )}
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Selected Date Details */}
      {selectedDate && (
        <div className="card mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold">
              {format(selectedDate, "d 'de' MMMM, yyyy", { locale: es })}
            </h3>
            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Agregar
            </button>
          </div>

          {/* Completed Workouts */}
          {getWorkoutsForDate(selectedDate).map((workout) => (
            <div key={workout.id} className="bg-green-900/20 border border-green-500/30 rounded-lg p-4 mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-green-400 font-semibold">✓ Completado</span>
                <span className="text-sm text-gray-400">
                  {format(new Date(workout.timestamp), 'HH:mm')}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-gray-400">Duración</div>
                  <div className="font-semibold">{Math.round(workout.duration / 60000)} min</div>
                </div>
                <div>
                  <div className="text-gray-400">Pulsaciones</div>
                  <div className="font-semibold">{workout.avgHeartRate} bpm</div>
                </div>
                <div>
                  <div className="text-gray-400">Pasos</div>
                  <div className="font-semibold">{workout.totalSteps}</div>
                </div>
              </div>
            </div>
          ))}

          {/* Scheduled Workouts */}
          {getScheduledForDate(selectedDate).map((workout) => (
            <div key={workout.id} className="bg-orange-900/20 border border-orange-500/30 rounded-lg p-4 mb-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-orange-400 font-semibold">{workout.title}</span>
                <button
                  onClick={() => handleDeleteScheduled(workout.id)}
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {workout.description && (
                <p className="text-gray-400 text-sm mb-2">{workout.description}</p>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Clock className="w-4 h-4" />
                <span>{workout.duration} minutos</span>
              </div>
            </div>
          ))}

          {getWorkoutsForDate(selectedDate).length === 0 && getScheduledForDate(selectedDate).length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <p>No hay actividades programadas para este día</p>
            </div>
          )}
        </div>
      )}

      {/* Add Workout Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-800 rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold mb-4">Programar Entrenamiento</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Título</label>
                <input
                  type="text"
                  value={newWorkout.title}
                  onChange={(e) => setNewWorkout({ ...newWorkout, title: e.target.value })}
                  className="input-field"
                  placeholder="Ej: Cardio, Pesas, Yoga..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Descripción (opcional)</label>
                <textarea
                  value={newWorkout.description}
                  onChange={(e) => setNewWorkout({ ...newWorkout, description: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Detalles del entrenamiento..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Duración (minutos)</label>
                <input
                  type="number"
                  value={newWorkout.duration}
                  onChange={(e) => setNewWorkout({ ...newWorkout, duration: e.target.value })}
                  className="input-field"
                  min="1"
                />
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2 px-4 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAddWorkout}
                  className="flex-1 btn-primary"
                  disabled={!newWorkout.title}
                >
                  Agregar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div className="card">
        <h4 className="font-semibold mb-3">Leyenda</h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-gray-400">Entrenamiento completado</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
            <span className="text-gray-400">Entrenamiento programado</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg ring-2 ring-primary flex items-center justify-center text-xs">
              {format(new Date(), 'd')}
            </div>
            <span className="text-gray-400">Día actual</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MiRutina
