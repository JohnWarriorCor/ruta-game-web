/**
 * Plantilla de configuración de entorno para RUTA.
 *
 * Copia este archivo como `src/environments/environment.ts` antes de compilar
 * o desplegar en Firebase Hosting. El archivo real está ignorado en `.gitignore`
 * para evitar subir claves o configuraciones de tu proyecto a GitHub.
 */
export const environment = {
  production: true,
  firebase: {
    apiKey: 'REEMPLAZAR_FIREBASE_API_KEY',
    authDomain: 'tu-proyecto.firebaseapp.com',
    projectId: 'tu-proyecto',
    databaseURL: 'https://tu-proyecto-default-rtdb.firebaseio.com',
    storageBucket: 'tu-proyecto.firebasestorage.app',
    messagingSenderId: '000000000000',
    appId: '1:000000000000:web:reemplazar',
    measurementId: 'G-REEMPLAZAR'
  }
};
