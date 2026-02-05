# GymApp - Sistema de Monitoreo Fitness

App de interconexión con Mi Band 9 y celular Pixel 6 Pro para registro de actividad física.

## 📱 Estructura del Proyecto

### 🎯 Device App (Mi Band 9 - Zepp OS)
- **Resolución:** 192x490
- **Tecnología:** JavaScript (Zepp OS Mini Program)
- **Funcionalidades:**
  - Cronómetro de sesión
  - Visualización en tiempo real de pulsaciones (HRM)
  - Contador de pasos
  - Botón "Terminé" para finalizar rutina
  - Envío de datos via Bluetooth Messaging

### 📲 Mobile Companion (Pixel 6 Pro)
- **Tecnología:** React + Tailwind CSS
- **Secciones principales:**
  1. **Mi Rutina:** Calendario de entrenamientos programados
  2. **Promedios:** Gráficas históricas de pulsaciones y pasos
  3. **Calculadora Nutricional:** TMB y sugerencias calóricas
  4. **Registro:** Historial de rutinas completadas

### 🔧 Side Service
- **Tecnología:** Node.js
- **Funcionalidades:**
  - Recepción de datos via Bluetooth
  - Persistencia de datos
  - API REST para mobile companion

## 🚀 Instalación

### Device App
```bash
cd device-app
# Importar en Zepp OS IDE
```

### Mobile Companion
```bash
cd mobile-companion
npm install
npm run dev
```

### Side Service
```bash
cd side-service
npm install
npm start
```

## 📊 Cálculo de Calorías
Fórmula metabólica basada en:
- Pasos totales
- Pulsaciones promedio
- Datos físicos del usuario (peso, altura, edad, sexo)

## 🔗 Comunicación
- **Device → Side Service:** Bluetooth Messaging (Zepp OS)
- **Side Service → Mobile:** REST API / WebSocket
