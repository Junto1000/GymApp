import { useState, useMemo } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Clock, Heart, Footprints, Flame, ChevronDown, ChevronUp, Filter } from 'lucide-react'
import { useWorkout } from '../context/WorkoutContext'

function Registro() {
  const { workouts, loading } = useWorkout()
  const [expandedId, setExpandedId] = useState(null)
  const [filterPeriod, setFilterPeriod] = useState('all')
  const [sortBy, setSortBy] = useState('date')

  // Filter workouts by period
  const filteredWorkouts = useMemo(() => {
    if (!workouts) return []
    
    const now = Date.now()
    let filtered = [...workouts]
    
    if (filterPeriod === 'week') {
      const weekAgo = now - (7 * 24 * 60 * 60 * 1000)
      filtered = filtered.filter(w => w.timestamp >= weekAgo)
    } else if (filterPeriod === 'month') {
      const monthAgo = now - (30 * 24 * 60 * 60 * 1000)
      filtered = filtered.filter(w => w.timestamp >= monthAgo)
    } else if (filterPeriod === '3months') {
      const threeMonthsAgo = now - (90 * 24 * 60 * 60 * 1000)
      filtered = filtered.filter(w => w.timestamp >= threeMonthsAgo)
    }
    
    // Sort
    if (sortBy === 'date') {
      filtered.sort((a, b) => b.timestamp - a.timestamp)
    } else if (sortBy === 'duration') {
      filtered.sort((a, b) => b.duration - a.duration)
    } else if (sortBy === 'calories') {
      filtered.sort((a, b) => b.calories - a.calories)
    } else if (sortBy === 'steps') {
      filtered.sort((a, b) => b.totalSteps - a.totalSteps)
    }
    
    return filtered
  }, [workouts, filterPeriod, sortBy])

  const formatDuration = (ms) => {
    const totalMinutes = Math.floor(ms / 60000)
    const hours = Math.floor(totalMinutes / 60)
    const minutes = totalMinutes % 60
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id)
  }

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
        <h2 className="text-3xl font-bold mb-2">Registro</h2>
        <p className="text-gray-400">Historial completo de entrenamientos</p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-400" />
          <h3 className="font-semibold">Filtros</h3>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Period Filter */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Período</label>
            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value)}
              className="input-field text-sm"
            >
              <option value="all">Todo el tiempo</option>
              <option value="week">Última semana</option>
              <option value="month">Último mes</option>
              <option value="3months">Últimos 3 meses</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-sm text-gray-400 mb-2">Ordenar por</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field text-sm"
            >
              <option value="date">Fecha</option>
              <option value="duration">Duración</option>
              <option value="calories">Calorías</option>
              <option value="steps">Pasos</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-400">
          Mostrando {filteredWorkouts.length} de {workouts?.length || 0} entrenamientos
        </div>
      </div>

      {/* Workouts List */}
      <div className="space-y-4">
        {filteredWorkouts.map((workout) => {
          const isExpanded = expandedId === workout.id
          const date = new Date(workout.timestamp)
          
          return (
            <div key={workout.id} className="card hover:border-primary/50 transition-colors">
              {/* Header */}
              <button
                onClick={() => toggleExpand(workout.id)}
                className="w-full text-left"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-semibold text-lg">
                      {format(date, "EEEE, d 'de' MMMM", { locale: es })}
                    </div>
                    <div className="text-sm text-gray-400">
                      {format(date, 'HH:mm', { locale: es })}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-primary font-semibold">
                      {workout.calories} kcal
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                    <Clock className="w-4 h-4 text-gray-400 mx-auto mb-1" />
                    <div className="text-sm font-semibold">{formatDuration(workout.duration)}</div>
                    <div className="text-xs text-gray-400">Duración</div>
                  </div>

                  <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                    <Heart className="w-4 h-4 text-red-400 mx-auto mb-1" />
                    <div className="text-sm font-semibold">{workout.avgHeartRate}</div>
                    <div className="text-xs text-gray-400">BPM prom.</div>
                  </div>

                  <div className="bg-gray-700/50 rounded-lg p-3 text-center">
                    <Footprints className="w-4 h-4 text-blue-400 mx-auto mb-1" />
                    <div className="text-sm font-semibold">{workout.totalSteps.toLocaleString()}</div>
                    <div className="text-xs text-gray-400">Pasos</div>
                  </div>
                </div>
              </button>

              {/* Expanded Details */}
              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-gray-700">
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-400" />
                    Detalles del Entrenamiento
                  </h4>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <div className="text-sm text-gray-400">Fecha y Hora</div>
                      <div className="font-medium">
                        {format(date, "dd/MM/yyyy 'a las' HH:mm", { locale: es })}
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-400">ID de Sesión</div>
                      <div className="font-medium text-sm text-gray-300">#{workout.id}</div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-400">Duración Total</div>
                      <div className="font-medium">{formatDuration(workout.duration)}</div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-400">Calorías Quemadas</div>
                      <div className="font-medium text-orange-400">{workout.calories} kcal</div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-400">Pulsaciones Promedio</div>
                      <div className="font-medium text-red-400">{workout.avgHeartRate} bpm</div>
                    </div>

                    <div>
                      <div className="text-sm text-gray-400">Total de Pasos</div>
                      <div className="font-medium text-blue-400">{workout.totalSteps.toLocaleString()}</div>
                    </div>
                  </div>

                  {/* Heart Rate Data Preview */}
                  {workout.heartRateData && (() => {
                    try {
                      const hrData = JSON.parse(workout.heartRateData)
                      if (hrData.length > 0) {
                        const min = Math.min(...hrData)
                        const max = Math.max(...hrData)
                        return (
                          <div className="mt-4 p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
                            <h5 className="text-sm font-semibold mb-2 text-red-400">Análisis de Pulsaciones</h5>
                            <div className="grid grid-cols-3 gap-3 text-sm">
                              <div>
                                <div className="text-gray-400">Mínima</div>
                                <div className="font-semibold">{min} bpm</div>
                              </div>
                              <div>
                                <div className="text-gray-400">Promedio</div>
                                <div className="font-semibold">{workout.avgHeartRate} bpm</div>
                              </div>
                              <div>
                                <div className="text-gray-400">Máxima</div>
                                <div className="font-semibold">{max} bpm</div>
                              </div>
                            </div>
                            <div className="mt-3 text-xs text-gray-400">
                              {hrData.length} lecturas durante la sesión
                            </div>
                          </div>
                        )
                      }
                    } catch (e) {
                      return null
                    }
                  })()}

                  {/* Workout Intensity Badge */}
                  <div className="mt-4">
                    {workout.avgHeartRate < 100 && (
                      <span className="inline-block px-3 py-1 bg-blue-900/30 text-blue-400 text-sm rounded-full">
                        Intensidad Baja
                      </span>
                    )}
                    {workout.avgHeartRate >= 100 && workout.avgHeartRate < 140 && (
                      <span className="inline-block px-3 py-1 bg-green-900/30 text-green-400 text-sm rounded-full">
                        Intensidad Moderada
                      </span>
                    )}
                    {workout.avgHeartRate >= 140 && (
                      <span className="inline-block px-3 py-1 bg-orange-900/30 text-orange-400 text-sm rounded-full">
                        Intensidad Alta
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredWorkouts.length === 0 && (
        <div className="card text-center py-12">
          <div className="text-gray-400 mb-2">No hay entrenamientos registrados</div>
          <p className="text-sm text-gray-500">
            {filterPeriod !== 'all' 
              ? 'Prueba cambiar el período de filtro'
              : 'Completa tu primer entrenamiento en la Mi Band 9'
            }
          </p>
        </div>
      )}
    </div>
  )
}

export default Registro
