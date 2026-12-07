import { ApplicationConfig, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';
import { providePrimeNG } from 'primeng/config';

import { routes } from './app.routes';

const RutaRetroPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#fdf7e7',
      100: '#f9ebc5',
      200: '#f2d98f',
      300: '#e7c15a',
      400: '#d9a441',
      500: '#253d36',
      600: '#1f332d',
      700: '#192a25',
      800: '#13201c',
      900: '#0d1614',
      950: '#080e0c'
    },
    colorScheme: {
      light: {
        surface: {
          0: '#f4e9d0',
          50: '#e9d8b5',
          100: '#dfd0ae',
          200: '#cdb98e',
          300: '#b29b70',
          400: '#8d7957',
          500: '#6e5e44',
          600: '#564a38',
          700: '#423b32',
          800: '#312b24',
          900: '#211d18',
          950: '#14110e'
        }
      }
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    providePrimeNG({
      theme: {
        preset: RutaRetroPreset,
        options: {
          darkModeSelector: false
        }
      }
    }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
};
