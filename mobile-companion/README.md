# GymApp Mobile Companion

Aplicación web companion para GymApp Fitness - visualización y análisis de datos de entrenamientos.

## 🚀 Tecnologías

- React 18
- Vite
- Tailwind CSS
- React Router DOM
- Recharts (gráficas)
- date-fns (manejo de fechas)
- Axios (peticiones HTTP)
- Lucide React (iconos)

## 📱 Características

### 1. Mi Rutina
- Calendario interactivo mensual
- Visualización de entrenamientos completados
- Programación de entrenamientos futuros
- Indicadores visuales de actividad

### 2. Promedios
- Gráficas de evolución de pulsaciones
- Gráficas de pasos por sesión
- Gráficas de calorías quemadas
- Estadísticas totales y tendencias

### 3. Calculadora Nutricional
- Cálculo de TMB (Tasa Metabólica Basal)
- Estimación de calorías diarias según actividad
- Objetivos personalizados (perder/mantener/ganar peso)
- Distribución de macronutrientes

### 4. Registro
- Historial completo de entrenamientos
- Filtros por período
- Ordenamiento por diferentes criterios
- Vista detallada expandible

## 🛠️ Instalación

```bash
npm install
```

## ⚙️ Configuración

Crea un archivo `.env` basado en `.env.example`:

```bash
cp .env.example .env
```

Edita las variables de entorno según tu configuración.

## 🚀 Desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🏗️ Build

```bash
npm run build
```

## 📡 Comunicación con Side Service

La aplicación se conecta al Side Service mediante:
- REST API en `http://localhost:3001`
- WebSocket en `ws://localhost:3002` para actualizaciones en tiempo real

## 🎨 Diseño

- Diseño responsivo optimizado para móviles
- Tema oscuro moderno
- Animaciones suaves
- Gradientes y efectos visuales

## 📊 Estructura de Datos

### Workout
```javascript
{
  id: number,
  timestamp: number,
  duration: number,
  avgHeartRate: number,
  totalSteps: number,
  calories: number,
  heartRateData: string (JSON)
}
```

### User Profile
```javascript
{
  weight: number,
  height: number,
  age: number,
  sex: 'male' | 'female',
  activityLevel: string,
  bmr: number,
  dailyCalories: number
}
```

### Scheduled Workout
```javascript
{
  id: number,
  date: string,
  title: string,
  description: string,
  duration: number
}
```
