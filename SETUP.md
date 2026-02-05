# GymApp - Guía de Instalación y Configuración

Esta guía te ayudará a configurar y ejecutar todo el sistema GymApp.

## 📋 Requisitos Previos

### Hardware
- **Mi Band 9** (modelo l66-l66a)
- **Pixel 6 Pro** o cualquier dispositivo móvil con navegador moderno
- Cable USB para conectar la Mi Band (para desarrollo)

### Software
- **Node.js** 18+ y npm
- **Zepp OS IDE** (para desarrollo de la app de Mi Band)
- Navegador web moderno (Chrome, Firefox, Safari, Edge)

## 🚀 Instalación Paso a Paso

### 1️⃣ Side Service (Backend)

El Side Service es el corazón del sistema - maneja la comunicación Bluetooth y la persistencia de datos.

```bash
# Navegar al directorio del side service
cd side-service

# Instalar dependencias
npm install

# Crear archivo de configuración (opcional)
cp .env.example .env

# Iniciar el servicio
npm start
```

El servicio estará disponible en:
- **API REST:** `http://localhost:3001`
- **WebSocket:** `ws://localhost:3002`

**Endpoints principales:**
- `GET /health` - Verificar estado del servicio
- `GET /api/workouts` - Obtener entrenamientos
- `POST /api/workouts` - Agregar nuevo entrenamiento
- `GET /api/profile` - Obtener perfil de usuario
- `PUT /api/profile` - Actualizar perfil

### 2️⃣ Mobile Companion (Frontend Web)

La aplicación web que visualiza y analiza tus datos de entrenamiento.

```bash
# Navegar al directorio del mobile companion
cd mobile-companion

# Instalar dependencias
npm install

# (Opcional) Configurar URL del API
# Edita .env y ajusta VITE_API_URL si es necesario
cp .env.example .env

# Iniciar en modo desarrollo
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

**Para producción:**
```bash
npm run build
# Los archivos estarán en mobile-companion/dist/
```

### 3️⃣ Device App (Mi Band 9)

La aplicación que corre en la Mi Band 9 para monitorear actividad física.

#### Usando Zepp OS IDE

1. **Descargar e instalar Zepp OS IDE**
   - Visita: https://docs.zepp.com/
   - Descarga el IDE para tu sistema operativo

2. **Abrir el proyecto**
   - Abre Zepp OS IDE
   - File → Open Project
   - Selecciona la carpeta `device-app`

3. **Configurar el dispositivo**
   - Conecta tu Mi Band 9 via USB o WiFi
   - En el IDE, selecciona el dispositivo en la lista

4. **Compilar y desplegar**
   - Build → Build Project
   - Deploy → Deploy to Device

5. **Probar la aplicación**
   - La app aparecerá en tu Mi Band 9
   - Ábrela y comienza a entrenar

## 🔄 Flujo de Comunicación

```
┌─────────────┐         ┌──────────────┐         ┌──────────────────┐
│  Mi Band 9  │ ──BT──► │ Side Service │ ◄─HTTP─ │ Mobile Companion │
│ (Device App)│         │   (Node.js)  │         │   (React Web)    │
└─────────────┘         └──────────────┘         └──────────────────┘
                              │
                              ▼
                        ┌──────────┐
                        │ SQLite DB│
                        └──────────┘
```

## 📱 Uso del Sistema

### En la Mi Band 9

1. **Iniciar sesión:**
   - Abre la app GymApp Fitness
   - Presiona "Iniciar"
   - La banda comenzará a monitorear pulsaciones y pasos

2. **Durante el entrenamiento:**
   - Visualiza en tiempo real: cronómetro, pulsaciones, pasos
   - Puedes pausar y continuar cuando quieras

3. **Finalizar:**
   - Presiona el botón "Terminé" (naranja en la parte inferior)
   - Los datos se enviarán automáticamente al Side Service

### En el Mobile Companion

#### 🗓️ Mi Rutina
- Visualiza el calendario mensual
- Los puntos verdes indican entrenamientos completados
- Los puntos naranjas indican entrenamientos programados
- Toca una fecha para ver detalles o programar entrenamientos

#### 📊 Promedios
- Revisa tus estadísticas generales
- Observa la evolución de tus pulsaciones
- Analiza tendencias en pasos y calorías
- Compara tu rendimiento actual vs anterior

#### 🧮 Calculadora Nutricional
1. Ingresa tus datos físicos (peso, altura, edad, sexo)
2. Selecciona tu nivel de actividad
3. Presiona "Calcular TMB y Calorías"
4. Revisa tu TMB y calorías diarias recomendadas
5. Establece un objetivo (perder/mantener/ganar peso)
6. Obtén tu plan de macronutrientes personalizado

#### 📋 Registro
- Consulta el historial completo de entrenamientos
- Filtra por período (semana, mes, 3 meses, todo)
- Ordena por fecha, duración, calorías o pasos
- Toca un entrenamiento para ver detalles completos

## 🔧 Solución de Problemas

### El Side Service no inicia

```bash
# Verifica que el puerto 3001 no esté ocupado
lsof -i :3001

# Si está ocupado, puedes cambiar el puerto en .env
PORT=3002 npm start
```

### La Mobile Companion no se conecta al API

1. Verifica que el Side Service esté ejecutándose
2. Abre las DevTools del navegador (F12)
3. Revisa la consola para errores
4. Verifica la URL del API en `.env`

### La Mi Band no envía datos

1. Verifica que el Side Service esté ejecutándose
2. Asegúrate de que el Bluetooth esté activado
3. En la banda, verifica que haya conexión Bluetooth activa
4. Los datos se guardan localmente como respaldo

## 📊 Estructura de la Base de Datos

El Side Service usa SQLite con tres tablas principales:

### workouts
- Almacena todos los entrenamientos completados
- Incluye timestamp, duración, pulsaciones, pasos, calorías

### user_profile
- Guarda datos físicos del usuario
- Un solo registro (id = 1)
- Incluye peso, altura, edad, sexo, nivel de actividad

### scheduled_workouts
- Entrenamientos programados en el calendario
- Incluye fecha, título, descripción, duración

## 🎨 Personalización

### Cambiar colores del tema

Edita `mobile-companion/tailwind.config.js`:

```javascript
theme: {
  extend: {
    colors: {
      primary: '#00aa00',    // Verde principal
      secondary: '#ff6600',  // Naranja secundario
      accent: '#44aaff',     // Azul acento
      danger: '#ff4444',     // Rojo peligro
    }
  }
}
```

### Ajustar fórmulas de calorías

Edita `side-service/src/calculations.js` para modificar las fórmulas de cálculo.

## 🔒 Seguridad

- **Producción:** Usa HTTPS para el API
- **CORS:** Configura adecuadamente en el Side Service
- **Datos:** La base de datos SQLite es local, considera backups regulares
- **Autenticación:** Para uso compartido, implementa autenticación JWT

## 📈 Próximas Mejoras

- [ ] Autenticación de usuarios
- [ ] Múltiples perfiles
- [ ] Exportar datos (CSV, JSON)
- [ ] Integración con otras apps (Google Fit, Apple Health)
- [ ] Notificaciones push
- [ ] Modo offline con sincronización
- [ ] Comparación con amigos
- [ ] Logros y medallas
- [ ] Planes de entrenamiento predefinidos

## 🆘 Soporte

Para problemas o preguntas:
1. Revisa los logs del Side Service
2. Verifica la consola del navegador
3. Consulta la documentación de Zepp OS
4. Abre un issue en el repositorio

## 📄 Licencia

MIT License - Siéntete libre de usar y modificar el código.

---

¡Disfruta de tus entrenamientos con GymApp! 💪🏃‍♂️
