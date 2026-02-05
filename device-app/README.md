# GymApp Device App (Mi Band 9)

Aplicación para Mi Band 9 que registra actividad física en tiempo real.

## 📱 Características

- ⏱️ Cronómetro de sesión en tiempo real
- ❤️ Monitoreo de pulsaciones (sensor HRM)
- 👣 Contador de pasos
- 🔘 Botón "Terminé" para finalizar rutina
- 📡 Sincronización via Bluetooth Messaging
- 💾 Almacenamiento local de respaldo

## 🎯 Especificaciones

- **Resolución:** 192x490 píxeles
- **Plataforma:** Zepp OS
- **Dispositivo:** Mi Band 9 (l66-l66a)
- **API Version:** 1.0.1

## 🏗️ Estructura del Proyecto

```
device-app/
├── app.json              # Configuración de la aplicación
├── page/
│   └── index.js          # Pantalla principal
├── utils/
│   └── messaging.js      # Comunicación Bluetooth
└── package.json
```

## 🔧 Instalación

1. Abre el proyecto en Zepp OS IDE
2. Conecta tu Mi Band 9 via USB o WiFi
3. Compila y despliega la aplicación

## 📊 Datos Recopilados

La aplicación recopila durante cada sesión:

- **Timestamp:** Marca de tiempo de inicio
- **Duration:** Duración total en milisegundos
- **avgHeartRate:** Promedio de pulsaciones (bpm)
- **totalSteps:** Total de pasos durante la sesión
- **calories:** Calorías calculadas
- **heartRateData:** Array con todas las lecturas de pulsaciones

## 🔄 Flujo de Trabajo

1. Usuario inicia sesión con botón "Iniciar"
2. App comienza a monitorear:
   - Cronómetro
   - Pulsaciones en tiempo real
   - Pasos acumulados
3. Usuario puede pausar/continuar la sesión
4. Al presionar "Terminé":
   - Se calculan promedios
   - Se estiman calorías
   - Se envía data via Bluetooth Messaging al Side Service
   - Se guarda backup local
   - Se resetea la sesión

## 📡 Comunicación Bluetooth

La app utiliza el `MessageBuilder` de Zepp OS para comunicarse con el Side Service:

```javascript
messageBuilder.request({
  method: 'POST',
  data: workoutData
})
```

## 🧮 Cálculo de Calorías

Fórmula básica implementada:
```
calories = (avgHR × 0.1 × durationMinutes) + (steps × 0.04)
```

Esta fórmula se refinará en el Side Service con datos físicos del usuario.

## ⚡ Sensores Utilizados

### Heart Rate Sensor
- Lecturas continuas durante la sesión
- Actualización en tiempo real
- Almacenamiento de todas las lecturas

### Step Sensor
- Contador diferencial (pasos de la sesión)
- Actualización automática al detectar movimiento

### Vibrator
- Feedback al iniciar/detener sesión
- Confirmación al finalizar rutina

## 🎨 Interfaz de Usuario

### Pantalla Principal (192x490)
- **Título:** "GymApp Fitness" (parte superior)
- **Cronómetro:** Formato HH:MM:SS (grande, verde)
- **Pulsaciones:** Valor en bpm (rojo, icono corazón)
- **Pasos:** Contador (azul, icono pasos)
- **Botón Iniciar/Pausar:** Control de sesión (verde/rojo)
- **Botón Terminé:** Finalizar y sincronizar (naranja)

## 🔐 Permisos Requeridos

- `device:os.bg_service` - Servicio en segundo plano
- `device:os.ble` - Comunicación Bluetooth
- `data:user.hd.heart_rate` - Lectura de pulsaciones
- `data:user.hd.steps` - Lectura de pasos

## 📝 Notas de Desarrollo

- Zepp OS usa JavaScript como lenguaje de programación
- Los módulos se importan desde `@zos/*`
- La interfaz se construye con widgets declarativos
- Los sensores tienen callbacks para actualizaciones automáticas
- El almacenamiento local usa `LocalStorage` de Zepp OS

## 🚀 Próximas Mejoras

- [ ] Tipos de entrenamiento (cardio, pesas, yoga)
- [ ] Zonas de frecuencia cardíaca
- [ ] Alertas de objetivos
- [ ] Gráficas en tiempo real
- [ ] GPS para rutas (si está disponible)
