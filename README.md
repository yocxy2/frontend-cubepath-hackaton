# AutoOps - Web (Frontend)

Este es el frontend del sistema de gestión de incidentes AutoOps, desarrollado para la Hackaton Cubepath. Proporciona un dashboard interactivo en tiempo real para visualizar eventos, tickets y logs del sistema.

## 🚀 Características Principales

- **Dashboard en Tiempo Real**: Conexión al backend mediante WebSockets (Socket.io) para recibir actualizaciones instantáneas de nuevos eventos y tickets.
- **Interfaz Moderna**: Diseño limpio y responsivo construido con Tailwind CSS.
- **Componentes UI**: Utiliza PrimeNG para tablas, diálogos, insignias (badges) y otros elementos interactivos.
- **Gestión de Estado**: Integración fluida entre los servicios de Angular y la API REST del backend.

## 🛠️ Tecnologías

- **Framework**: Angular 18
- **Estilos**: Tailwind CSS & SCSS
- **Librería de Componentes**: PrimeNG
- **Tiempo Real**: socket.io-client

## 📦 Instalación

1. Asegúrate de estar en el directorio `web`:
   ```bash
   cd web
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

## 🏃‍♂️ Ejecución

Para iniciar el servidor de desarrollo:

```bash
npm run start
```

La aplicación estará disponible en `http://localhost:4200/`. La aplicación se recargará automáticamente si cambias cualquiera de los archivos fuente.

## 🏗️ Comandos Útiles

- **Construcción (Build)**: Para compilar el proyecto para producción, ejecuta:
  ```bash
  npm run build
  ```
  Los artefactos de construcción se almacenarán en el directorio `dist/`.

- **Tests Unitarios**: Ejecuta `ng test` para correr las pruebas unitarias usando Karma (si están configuradas).

## 🔌 Conexión con el Backend

Por defecto, la aplicación espera que el backend esté corriendo en `http://localhost:3000`. Asegúrate de iniciar el proyecto `server` para que el frontend pueda cargar los datos y establecer la conexión WebSocket.
