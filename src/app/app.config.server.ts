import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { provideTranslate } from '@wawjs/ngx-translate';
import ukrainian from '../i18n/ua.json';
import { appConfig, translateConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

const serverConfig: ApplicationConfig = {
	providers: [
		provideServerRendering(withRoutes(serverRoutes)),
		// The published pages are in Ukrainian: that is what search engines read. A visitor who has
		// picked English gets it after the startup screen, see index.html.
		provideTranslate({ ...translateConfig, language: 'ua', translations: { ua: ukrainian } }),
	],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
