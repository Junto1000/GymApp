# GymApp - Guía Rápida de Desarrollo

## 🚀 Inicio Rápido (3 minutos)

### Opción A: Desarrollo completo local

```bash
# Terminal 1 - Side Service
cd side-service
npm install
npm start

# Terminal 2 - Mobile Companion
cd mobile-companion
npm install
npm run dev

# Terminal 3 (Opcional) - Probar API
curl http://localhost:3001/health
```

Abre tu navegador en `http://localhost:5173` y listo! 🎉

### Opción B: Solo probar Mobile Companion

Si solo quieres ver la interfaz sin el backend:

```bash
cd mobile-companion
npm install
npm run dev
```

**Nota:** Algunos datos no funcionarán sin el Side Service, pero podrás ver toda la UI.

## 🧪 Datos de Prueba

Para probar el sistema sin la Mi Band, puedes agregar datos manualmente:

### Agregar un entrenamiento de prueba

```bash
curl -X POST http://localhost:3001/api/workouts \
  -H "Content-Type: application/json" \
  -d '{
    "timestamp": 1707150000000,
    "duration": 1800000,
    "avgHeartRate": 135,
    "totalSteps": 3500,
    "calories": 250,
    "heartRateData": [120, 125, 130, 135, 140, 138, 136, 134, 132, 130]
  }'
```

### Configurar perfil de usuario

```bash
curl -X PUT http://localhost:3001/api/profile \
  -H "Content-Type: application/json" \
  -d '{
    "weight": 70,
    "height": 175,
    "age": 25,
    "sex": "male",
    "activityLevel": "moderate"
  }'
```

### Programar un entrenamiento

```bash
curl -X POST http://localhost:3001/api/schedule \
  -H "Content-Type: application/json" \
  -d '{
    "date": "2026-02-10",
    "title": "Cardio Matutino",
    "description": "30 minutos de trote",
    "duration": 30
  }'
```

## 📁 Estructura del Proyecto

```
GymApp/
├── device-app/              # App para Mi Band 9 (Zepp OS)
│   ├── page/
│   │   └── index.js         # Pantalla principal
│   ├── utils/
│   │   └── messaging.js     # Bluetooth messaging
│   └── app.json             # Configuración
│
├── side-service/            # Backend (Node.js + SQLite)
│   └── src/
│       ├── index.js         # API REST + WebSocket
│       ├── database.js      # Operaciones DB
│       └── calculations.js  # Fórmulas BMR/calorías
│
├── mobile-companion/        # Frontend (React + Tailwind)
│   └── src/
│       ├── pages/          # 4 páginas principales
│       ├── context/        # Estado global
│       ├── services/       # API client
│       └── App.jsx         # Router principal
│
└── README.md               # Documentación principal
```

## 🔑 Endpoints Clave del API

### Workouts
- `GET /api/workouts` - Lista todos los entrenamientos
- `POST /api/workouts` - Crear entrenamiento
- `GET /api/workouts/stats` - Estadísticas generales

### Profile
- `GET /api/profile` - Obtener perfil
- `PUT /api/profile` - Actualizar perfil

### Schedule
- `GET /api/schedule` - Entrenamientos programados
- `POST /api/schedule` - Programar entrenamiento
- `DELETE /api/schedule/:id` - Eliminar programado

## 🎨 Componentes Principales del Frontend

### Context
- `WorkoutContext` - Estado global (workouts, stats, profile, schedule)

### Pages
- `MiRutina` - Calendario interactivo
- `Promedios` - Gráficas y estadísticas
- `CalculadoraNutricional` - BMR y macros
- `Registro` - Historial completo

## 💡 Tips de Desarrollo

### Hot Reload
- El Mobile Companion tiene hot reload automático
- El Side Service requiere reinicio manual (o usa `npm run dev` con nodemon)

### Debug del Side Service
```bash
# Agregar logs
console.log('Debug:', data)

# Ver logs en tiempo real
tail -f debug.log
```

### Debug del Mobile Companion
- Abre DevTools (F12)
- Ve a la pestaña Console
- Red (Network) para ver llamadas API

### Debug de la Mi Band
- Los logs de Zepp OS aparecen en el IDE
- Usa `console.log()` liberalmente
- El simulador de Zepp OS es útil para pruebas rápidas

## 🧩 Agregar Nueva Funcionalidad

### Ejemplo: Agregar "Zona de Frecuencia Cardíaca"

1. **Backend (side-service/src/calculations.js):**
```javascript
export function calculateHeartRateZone(heartRate, age) {
  const maxHR = 220 - age
  const percentage = (heartRate / maxHR) * 100
  
  if (percentage < 60) return 'reposo'
  if (percentage < 70) return 'quema_grasa'
  if (percentage < 80) return 'aerobico'
  if (percentage < 90) return 'anaerobico'
  return 'maximo'
}
```

2. **Frontend (mobile-companion/src/pages/Registro.jsx):**
```javascript
const zone = calculateZone(workout.avgHeartRate, profile?.age)
```

3. **Display:**
```jsx
<span className="text-sm text-blue-400">
  Zona: {zone}
</span>
```

## 🔄 Sincronización en Tiempo Real

El sistema usa WebSocket para actualizaciones automáticas:

```javascript
// En WorkoutContext.jsx
websocket.onmessage = (event) => {
  const data = JSON.parse(event.data)
  
  if (data.type === 'workout_added') {
    // Actualizar automáticamente la UI
    loadData()
  }
}
```

## 📊 Base de Datos

SQLite se crea automáticamente en `side-service/data/gymapp.db`

### Explorar la DB
```bash
# Instalar sqlite3
npm install -g sqlite3

# Abrir la DB
cd side-service/data
sqlite3 gymapp.db

# Consultas útiles
SELECT * FROM workouts LIMIT 5;
SELECT * FROM user_profile;
SELECT * FROM scheduled_workouts WHERE date >= date('now');
```

## 🎯 Casos de Uso Comunes

### Reset completo de datos
```bash
# Detener el Side Service
# Eliminar la base de datos
rm side-service/data/gymapp.db
# Reiniciar el Side Service (se crea nueva DB)
```

### Cambiar puerto del API
```bash
# En side-service/.env
PORT=8080

# En mobile-companion/.env
VITE_API_URL=http://localhost:8080
```

### Build para producción
```bash
# Side Service - ya está listo
cd side-service
npm start

# Mobile Companion - generar build estático
cd mobile-companion
npm run build
# Servir con cualquier servidor estático (nginx, Apache, etc.)
```

## 🐛 Problemas Comunes

### "Cannot connect to database"
```bash
# Crear directorio data si no existe
mkdir -p side-service/data
```

### "CORS error in browser"
El Side Service ya tiene CORS habilitado. Si sigue fallando:
```javascript
// side-service/src/index.js
app.use(cors({
  origin: ['http://localhost:5173', 'tu-dominio.com']
}))
```

### "Module not found" en Mobile Companion
```bash
# Reinstalar dependencias
cd mobile-companion
rm -rf node_modules package-lock.json
npm install
```

## 📚 Recursos Útiles

- **Zepp OS Docs:** https://docs.zepp.com/
- **React Router:** https://reactrouter.com/
- **Recharts:** https://recharts.org/
- **Tailwind CSS:** https://tailwindcss.com/
- **date-fns:** https://date-fns.org/

## ⚡ Atajos de Teclado (Mobile Companion)

- `Ctrl/Cmd + Shift + I` - DevTools
- `Ctrl/Cmd + R` - Recargar
- `Ctrl/Cmd + Shift + R` - Hard reload

---

¡Listo para desarrollar! 🚀 Si tienes dudas, revisa `SETUP.md` para más detalles.
