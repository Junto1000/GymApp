import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom'
import { Calendar, BarChart3, Calculator, History, Activity } from 'lucide-react'
import MiRutina from './pages/MiRutina'
import Promedios from './pages/Promedios'
import CalculadoraNutricional from './pages/CalculadoraNutricional'
import Registro from './pages/Registro'
import { WorkoutProvider } from './context/WorkoutContext'
import './App.css'

function App() {
  return (
    <WorkoutProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
          {/* Header */}
          <header className="bg-gray-900/50 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <Activity className="w-8 h-8 text-primary" />
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    GymApp Fitness
                  </h1>
                </div>
                <div className="text-sm text-gray-400">
                  Pixel 6 Pro
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <Routes>
              <Route path="/" element={<MiRutina />} />
              <Route path="/promedios" element={<Promedios />} />
              <Route path="/calculadora" element={<CalculadoraNutricional />} />
              <Route path="/registro" element={<Registro />} />
            </Routes>
          </main>

          {/* Bottom Navigation */}
          <nav className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700 pb-safe">
            <div className="max-w-7xl mx-auto px-4">
              <div className="grid grid-cols-4 gap-1">
                <NavLink
                  to="/"
                  className={({ isActive }) =>
                    `flex flex-col items-center py-3 px-2 transition-colors ${
                      isActive
                        ? 'text-primary'
                        : 'text-gray-400 hover:text-gray-200'
                    }`
                  }
                >
                  <Calendar className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">Mi Rutina</span>
                </NavLink>

                <NavLink
                  to="/promedios"
                  className={({ isActive }) =>
                    `flex flex-col items-center py-3 px-2 transition-colors ${
                      isActive
                        ? 'text-primary'
                        : 'text-gray-400 hover:text-gray-200'
                    }`
                  }
                >
                  <BarChart3 className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">Promedios</span>
                </NavLink>

                <NavLink
                  to="/calculadora"
                  className={({ isActive }) =>
                    `flex flex-col items-center py-3 px-2 transition-colors ${
                      isActive
                        ? 'text-primary'
                        : 'text-gray-400 hover:text-gray-200'
                    }`
                  }
                >
                  <Calculator className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">Calculadora</span>
                </NavLink>

                <NavLink
                  to="/registro"
                  className={({ isActive }) =>
                    `flex flex-col items-center py-3 px-2 transition-colors ${
                      isActive
                        ? 'text-primary'
                        : 'text-gray-400 hover:text-gray-200'
                    }`
                  }
                >
                  <History className="w-6 h-6 mb-1" />
                  <span className="text-xs font-medium">Registro</span>
                </NavLink>
              </div>
            </div>
          </nav>
        </div>
      </Router>
    </WorkoutProvider>
  )
}

export default App
