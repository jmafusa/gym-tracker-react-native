# Gym Tracker

Aplicación móvil de seguimiento de entrenamientos construida con **Expo + React Native + TypeScript**.

## Descripción

Gym Tracker permite al usuario registrar ejercicios, controlar el progreso corporal y gestionar entrenamientos con una interfaz moderna y componentes personalizados. Utiliza una base de datos local con **Expo SQLite** y cuenta con navegación nativa, temporizadores de descanso y gráficos de progreso.

## Características

- Registro de entrenamientos activos
- Control de mediciones corporales y historial de peso
- Gráficas de volumen y progreso
- Bottom sheets para interacción cómoda en móvil
- Soporte web mediante Expo Web
- Dark mode por defecto

## Tecnologías

- Expo
- React Native
- TypeScript
- React Navigation
- Expo SQLite
- react-native-gifted-charts
- @gorhom/bottom-sheet
- expo-linear-gradient
- expo-blur

## Estructura principal

- `App.tsx` - punto de entrada de la aplicación
- `src/navigation/` - definiciones de navegación y pantallas
- `src/screens/` - pantallas de la app
- `src/components/` - componentes UI reutilizables
- `src/context/` - contextos de estado global
- `src/database/` - configuración de SQLite y adaptadores
- `src/hooks/` - hooks personalizados

## Instalación

1. Clona el repositorio:

   ```bash
   git clone <repositorio>
   cd gym-tracker-react-native
   ```

2. Instala dependencias:
   ```bash
   npm install
   ```

## Ejecución

- Iniciar Expo:

  ```bash
  npm start
  ```

- Iniciar en Android:

  ```bash
  npm run android
  ```

- Iniciar en iOS:

  ```bash
  npm run ios
  ```

- Iniciar en web:
  ```bash
  npm run web
  ```

## Notas

- El proyecto está configurado para usar interfaz en modo oscuro.
- La base de datos local se maneja con `expo-sqlite`.
- Para pruebas en dispositivo real, usa la app Expo Go o configura un emulador.

## Licencia

Proyecto privado.
