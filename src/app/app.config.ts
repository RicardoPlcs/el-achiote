import { registerLocaleData } from '@angular/common';
import localeEsMx from '@angular/common/locales/es-MX';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { Almacen } from './servicios/almacen';
import { AlmacenLocal } from './servicios/almacen-local';

registerLocaleData(localeEsMx);

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: LOCALE_ID, useValue: 'es-MX' },
    // Con base de datos, aquí se cambia AlmacenLocal por la clase que llame a la API.
    { provide: Almacen, useClass: AlmacenLocal },
  ],
};
