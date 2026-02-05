import { useMemo } from 'react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { Heart, Footprints, Flame, TrendingUp } from 'lucide-react'
import { useWorkout } from '../context/WorkoutContext'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

function Promedios() {
  const { workouts, stats, loading } = useWorkout()

  // Prepare chart data
  const chartData = useMemo(() => {
    if (!workouts || workouts.length === 0) return []
    
    // Get last 10 workouts
    const recentWorkouts = [...workouts]
      .sort((a, b) => a.timestamp - b.timestamp)
      .slice(-10)
    
    return recentWorkouts.map(workout => ({
      date: format(new Date(workout.timestamp), 'dd/MM', { locale: es }),
      heartRate: workout.avgHeartRate,
      steps: workout.totalSteps,
      calories: workout.calories,
      duration: Math.round(workout.duration / 60000)
    }))
  }, [workouts])

  // Calculate trends
  const trends = useMemo(() => {
    if (workouts.length < 2) return { heartRate: 0, steps: 0, calories: 0 }
    
    const recent = workouts.slice(0, 5)
    const previous = workouts.slice(5, 10)
    
    if (previous.length === 0) return { heartRate: 0, steps: 0, calories: 0 }
    
    const recentAvg = {
      heartRate: recent.reduce((sum, w) => sum + w.avgHeartRate, 0) / recent.length,
      steps: recent.reduce((sum, w) => sum + w.totalSteps, 0) / recent.length,
      calories: recent.reduce((sum, w) => sum + w.calories, 0) / recent.length
    }
    
    const previousAvg = {
      heartRate: previous.reduce((sum, w) => sum + w.avgHeartRate, 0) / previous.length,
      steps: previous.reduce((sum, w) => sum + w.totalSteps, 0) / previous.length,
      calories: previous.reduce((sum, w) => sum + w.calories, 0) / previous.length
    }
    
    return {
      heartRate: ((recentAvg.heartRate - previousAvg.heartRate) / previousAvg.heartRate * 100).toFixed(1),
      steps: ((recentAvg.steps - previousAvg.steps) / previousAvg.steps * 100).toFixed(1),
      calories: ((recentAvg.calories - previousAvg.calories) / previousAvg.calories * 100).toFixed(1)
    }
  }, [workouts])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="pb-24 fade-in">
      <div className="mb-6">
        <h2 className="text-3xl font-bold mb-2">Promedios</h2>
        <p className="text-gray-400">Análisis de tu rendimiento</p>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="card bg-gradient-to-br from-red-900/30 to-red-900/10 border-red-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <Heart className="w-5 h-5 text-red-400" />
              </div>
              <div>
                <div className="text-sm text-gray-400">Pulsaciones Prom.</div>
                <div className="text-2xl font-bold">{stats.avgHeartRate}</div>
              </div>
            </div>
            {trends.heartRate !== 0 && (
              <div className={`flex items-center gap-1 text-sm ${trends.heartRate > 0 ? 'text-green-400' : 'text-red-400'}`}>
                <TrendingUp className={`w-4 h-4 ${trends.heartRate < 0 ? 'rotate-180' : ''}`} />
                <span>{Math.abs(trends.heartRate)}% vs anterior</span>
              </div>
            )}
          </div>

          <div className="card bg-gradient-to-br from-blue-900/30 to-blue-900/10 border-blue-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <Footprints className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <div className="text-sm text-gray-400">Pasos Prom.</div>
                <div className="text-2xl font-bold">{stats.avgSteps}</div>
              </div>
            </div>
            {trends.steps !== 0 && (
              <div className={`flex items-center gap-1 text-sm ${trends.steps > 0 ? 'text-green-400' : 'text-red-400'}`}>
                <TrendingUp className={`w-4 h-4 ${trends.steps < 0 ? 'rotate-180' : ''}`} />
                <span>{Math.abs(trends.steps)}% vs anterior</span>
              </div>
            )}
          </div>

          <div className="card bg-gradient-to-br from-orange-900/30 to-orange-900/10 border-orange-500/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-orange-500/20 rounded-lg">
                <Flame className="w-5 h-5 text-orange-400" />
              </div>
              <div>
                <div className="text-sm text-gray-400">Calorías Prom.</div>
                <div className="text-2xl font-bold">{stats.avgCalories}</div>
              </div>
            </div>
            {trends.calories !== 0 && (
              <div className={`flex items-center gap-1 text-sm ${trends.calories > 0 ? 'text-green-400' : 'text-red-400'}`}>
                <TrendingUp className={`w-4 h-4 ${trends.calories < 0 ? 'rotate-180' : ''}`} />
                <span>{Math.abs(trends.calories)}% vs anterior</span>
              </div>
            )}
          </div>

          <div className="card bg-gradient-to-br from-purple-900/30 to-purple-900/10 border-purple-500/20">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <div className="text-sm text-gray-400">Total Entrenamientos</div>
                <div className="text-2xl font-bold">{stats.totalWorkouts}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Heart Rate Chart */}
      {chartData.length > 0 && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-400" />
            Evolución de Pulsaciones
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="date" 
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
                labelStyle={{ color: '#F3F4F6' }}
              />
              <Line 
                type="monotone" 
                dataKey="heartRate" 
                stroke="#EF4444" 
                strokeWidth={2}
                dot={{ fill: '#EF4444', r: 4 }}
                name="Pulsaciones (bpm)"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Steps Chart */}
      {chartData.length > 0 && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Footprints className="w-5 h-5 text-blue-400" />
            Pasos por Sesión
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="date" 
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
                labelStyle={{ color: '#F3F4F6' }}
              />
              <Bar 
                dataKey="steps" 
                fill="#3B82F6" 
                radius={[8, 8, 0, 0]}
                name="Pasos"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Calories Chart */}
      {chartData.length > 0 && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-400" />
            Calorías Quemadas
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis 
                dataKey="date" 
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#9CA3AF"
                style={{ fontSize: '12px' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }}
                labelStyle={{ color: '#F3F4F6' }}
              />
              <Bar 
                dataKey="calories" 
                fill="#F97316" 
                radius={[8, 8, 0, 0]}
                name="Calorías"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Summary Stats */}
      {stats && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Resumen Total</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Duración Total</div>
              <div className="text-xl font-bold">
                {Math.round(stats.totalDuration / 3600000)}h {Math.round((stats.totalDuration % 3600000) / 60000)}m
              </div>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Pasos Totales</div>
              <div className="text-xl font-bold">{stats.totalSteps.toLocaleString()}</div>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Calorías Totales</div>
              <div className="text-xl font-bold">{stats.totalCalories.toLocaleString()}</div>
            </div>
            <div className="bg-gray-700/50 rounded-lg p-4">
              <div className="text-gray-400 text-sm mb-1">Entrenamientos</div>
              <div className="text-xl font-bold">{stats.totalWorkouts}</div>
            </div>
          </div>
        </div>
      )}

      {!stats || workouts.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-2">No hay datos disponibles</div>
          <p className="text-sm text-gray-500">Completa tu primer entrenamiento para ver tus estadísticas</p>
        </div>
      )}
    </div>
  )
}

export default Promedios
