import { useState, useEffect } from 'react'
import { User, Scale, Ruler, Calendar, Activity, Target, Apple } from 'lucide-react'
import { useWorkout } from '../context/WorkoutContext'

function CalculadoraNutricional() {
  const { profile, updateProfile } = useWorkout()
  const [formData, setFormData] = useState({
    weight: '',
    height: '',
    age: '',
    sex: 'male',
    activityLevel: 'moderate'
  })
  const [results, setResults] = useState(null)
  const [goal, setGoal] = useState('maintain')
  const [pace, setPace] = useState('moderate')

  useEffect(() => {
    if (profile) {
      setFormData({
        weight: profile.weight || '',
        height: profile.height || '',
        age: profile.age || '',
        sex: profile.sex || 'male',
        activityLevel: profile.activityLevel || 'moderate'
      })
      if (profile.bmr && profile.dailyCalories) {
        calculateResults(profile.bmr, profile.dailyCalories)
      }
    }
  }, [profile])

  const activityLevels = {
    sedentary: { label: 'Sedentario', desc: 'Poco o ningún ejercicio' },
    light: { label: 'Ligero', desc: 'Ejercicio ligero 1-3 días/semana' },
    moderate: { label: 'Moderado', desc: 'Ejercicio moderado 3-5 días/semana' },
    active: { label: 'Activo', desc: 'Ejercicio intenso 6-7 días/semana' },
    very_active: { label: 'Muy Activo', desc: 'Ejercicio muy intenso, trabajo físico' }
  }

  const calculateBMR = () => {
    const { weight, height, age, sex } = formData
    
    if (!weight || !height || !age) {
      alert('Por favor completa todos los campos')
      return
    }

    // Mifflin-St Jeor Equation
    const baseBMR = (10 * parseFloat(weight)) + (6.25 * parseFloat(height)) - (5 * parseFloat(age))
    const bmr = sex === 'male' ? Math.round(baseBMR + 5) : Math.round(baseBMR - 161)
    
    // Calculate daily calories based on activity level
    const multipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9
    }
    
    const dailyCalories = Math.round(bmr * multipliers[formData.activityLevel])
    
    calculateResults(bmr, dailyCalories)
    
    // Save to profile
    updateProfile(formData)
  }

  const calculateResults = (bmr, dailyCalories) => {
    // Calculate based on goal
    const deficits = {
      slow: 250,
      moderate: 500,
      fast: 750
    }
    
    let targetCalories = dailyCalories
    let weeklyWeightChange = 0
    
    if (goal === 'lose') {
      targetCalories = dailyCalories - deficits[pace]
      weeklyWeightChange = -(deficits[pace] * 7) / 7700 // 7700 cal = 1kg
    } else if (goal === 'gain') {
      targetCalories = dailyCalories + deficits[pace]
      weeklyWeightChange = (deficits[pace] * 7) / 7700
    }
    
    // Calculate macros
    const distributions = {
      maintain: { protein: 0.3, carbs: 0.4, fat: 0.3 },
      lose: { protein: 0.35, carbs: 0.35, fat: 0.3 },
      gain: { protein: 0.3, carbs: 0.45, fat: 0.25 }
    }
    
    const dist = distributions[goal]
    
    const macros = {
      protein: Math.round((targetCalories * dist.protein) / 4),
      carbs: Math.round((targetCalories * dist.carbs) / 4),
      fat: Math.round((targetCalories * dist.fat) / 9)
    }
    
    setResults({
      bmr,
      dailyCalories,
      targetCalories,
      weeklyWeightChange: Math.abs(weeklyWeightChange).toFixed(2),
      macros
    })
  }

  useEffect(() => {
    if (results) {
      calculateResults(results.bmr, results.dailyCalories)
    }
  }, [goal, pace])

  return (
    <div className="pb-24 fade-in">
      <div className="mb-6">
        <h2 className="text-3xl font-bold mb-2">Calculadora Nutricional</h2>
        <p className="text-gray-400">Calcula tu TMB y necesidades calóricas</p>
      </div>

      {/* Physical Data Form */}
      <div className="card mb-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          Datos Físicos
        </h3>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Scale className="w-4 h-4" />
                Peso (kg)
              </label>
              <input
                type="number"
                value={formData.weight}
                onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                className="input-field"
                placeholder="70"
                step="0.1"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                <Ruler className="w-4 h-4" />
                Altura (cm)
              </label>
              <input
                type="number"
                value={formData.height}
                onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                className="input-field"
                placeholder="175"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Edad (años)
            </label>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              className="input-field"
              placeholder="25"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Sexo</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setFormData({ ...formData, sex: 'male' })}
                className={`py-3 px-4 rounded-lg border-2 transition-colors ${
                  formData.sex === 'male'
                    ? 'border-primary bg-primary/20 text-white'
                    : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                Masculino
              </button>
              <button
                onClick={() => setFormData({ ...formData, sex: 'female' })}
                className={`py-3 px-4 rounded-lg border-2 transition-colors ${
                  formData.sex === 'female'
                    ? 'border-primary bg-primary/20 text-white'
                    : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                Femenino
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Nivel de Actividad
            </label>
            <select
              value={formData.activityLevel}
              onChange={(e) => setFormData({ ...formData, activityLevel: e.target.value })}
              className="input-field"
            >
              {Object.entries(activityLevels).map(([key, { label, desc }]) => (
                <option key={key} value={key}>
                  {label} - {desc}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={calculateBMR}
            className="btn-primary w-full py-3"
          >
            Calcular TMB y Calorías
          </button>
        </div>
      </div>

      {/* Results */}
      {results && (
        <>
          {/* BMR and Daily Calories */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="card bg-gradient-to-br from-green-900/30 to-green-900/10 border-green-500/20">
              <div className="text-sm text-gray-400 mb-1">TMB (Tasa Metabólica Basal)</div>
              <div className="text-3xl font-bold text-green-400">{results.bmr}</div>
              <div className="text-xs text-gray-500 mt-1">kcal/día en reposo</div>
            </div>

            <div className="card bg-gradient-to-br from-blue-900/30 to-blue-900/10 border-blue-500/20">
              <div className="text-sm text-gray-400 mb-1">Calorías Diarias</div>
              <div className="text-3xl font-bold text-blue-400">{results.dailyCalories}</div>
              <div className="text-xs text-gray-500 mt-1">kcal/día (con actividad)</div>
            </div>
          </div>

          {/* Goal Selection */}
          <div className="card mb-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-secondary" />
              Objetivo
            </h3>

            <div className="grid grid-cols-3 gap-3 mb-4">
              <button
                onClick={() => setGoal('lose')}
                className={`py-3 px-2 rounded-lg border-2 transition-colors text-sm ${
                  goal === 'lose'
                    ? 'border-secondary bg-secondary/20 text-white'
                    : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                Perder Peso
              </button>
              <button
                onClick={() => setGoal('maintain')}
                className={`py-3 px-2 rounded-lg border-2 transition-colors text-sm ${
                  goal === 'maintain'
                    ? 'border-secondary bg-secondary/20 text-white'
                    : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                Mantener
              </button>
              <button
                onClick={() => setGoal('gain')}
                className={`py-3 px-2 rounded-lg border-2 transition-colors text-sm ${
                  goal === 'gain'
                    ? 'border-secondary bg-secondary/20 text-white'
                    : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                }`}
              >
                Ganar Peso
              </button>
            </div>

            {goal !== 'maintain' && (
              <div>
                <label className="block text-sm font-medium mb-2">Ritmo</label>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    onClick={() => setPace('slow')}
                    className={`py-2 px-2 rounded-lg border-2 transition-colors text-sm ${
                      pace === 'slow'
                        ? 'border-primary bg-primary/20 text-white'
                        : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                    }`}
                  >
                    Lento
                  </button>
                  <button
                    onClick={() => setPace('moderate')}
                    className={`py-2 px-2 rounded-lg border-2 transition-colors text-sm ${
                      pace === 'moderate'
                        ? 'border-primary bg-primary/20 text-white'
                        : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                    }`}
                  >
                    Moderado
                  </button>
                  <button
                    onClick={() => setPace('fast')}
                    className={`py-2 px-2 rounded-lg border-2 transition-colors text-sm ${
                      pace === 'fast'
                        ? 'border-primary bg-primary/20 text-white'
                        : 'border-gray-600 bg-gray-700 text-gray-400 hover:border-gray-500'
                    }`}
                  >
                    Rápido
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Target Calories */}
          <div className="card mb-6 bg-gradient-to-br from-orange-900/30 to-orange-900/10 border-orange-500/20">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Apple className="w-5 h-5 text-orange-400" />
              Ingesta Recomendada
            </h3>

            <div className="text-center mb-4">
              <div className="text-sm text-gray-400 mb-2">Calorías Objetivo Diarias</div>
              <div className="text-4xl font-bold text-orange-400">{results.targetCalories}</div>
              <div className="text-xs text-gray-500 mt-1">kcal/día</div>
            </div>

            {goal !== 'maintain' && (
              <div className="text-center py-3 bg-gray-800/50 rounded-lg">
                <div className="text-sm text-gray-400 mb-1">
                  {goal === 'lose' ? 'Pérdida' : 'Ganancia'} de Peso Estimada
                </div>
                <div className="text-xl font-semibold text-white">
                  {results.weeklyWeightChange} kg/semana
                </div>
              </div>
            )}
          </div>

          {/* Macronutrients */}
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Distribución de Macronutrientes</h3>
            
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-400">Proteínas</span>
                  <span className="font-semibold">{results.macros.protein}g</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div 
                    className="bg-red-500 h-3 rounded-full transition-all"
                    style={{ width: `${(results.macros.protein * 4 / results.targetCalories) * 100}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {Math.round((results.macros.protein * 4 / results.targetCalories) * 100)}% ({results.macros.protein * 4} kcal)
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-400">Carbohidratos</span>
                  <span className="font-semibold">{results.macros.carbs}g</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div 
                    className="bg-blue-500 h-3 rounded-full transition-all"
                    style={{ width: `${(results.macros.carbs * 4 / results.targetCalories) * 100}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {Math.round((results.macros.carbs * 4 / results.targetCalories) * 100)}% ({results.macros.carbs * 4} kcal)
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-400">Grasas</span>
                  <span className="font-semibold">{results.macros.fat}g</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div 
                    className="bg-yellow-500 h-3 rounded-full transition-all"
                    style={{ width: `${(results.macros.fat * 9 / results.targetCalories) * 100}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  {Math.round((results.macros.fat * 9 / results.targetCalories) * 100)}% ({results.macros.fat * 9} kcal)
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-blue-900/20 border border-blue-500/30 rounded-lg">
              <div className="text-sm text-blue-300">
                <strong>Nota:</strong> Estos valores son estimaciones basadas en fórmulas estándar. 
                Consulta con un profesional de la salud para un plan personalizado.
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default CalculadoraNutricional
