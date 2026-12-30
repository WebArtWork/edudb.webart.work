import { ApplicationConfig, mergeApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { provideTranslate } from '@wawjs/ngx-translate';
import ukrainian from '../i18n/ua.json';
import { appConfig, translateConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

const serverConfig: ApplicationConfig = {
	providers: [
		provideServerRendering(withRoutes(serverRoutes)),
		// The published pages are in Ukrainian: that is what search engines read. A browser in another language
		// changes the text, see the startup screen in index.html.
		provideTranslate({ ...translateConfig, language: 'ua', translations: { ua: ukrainian } }),
	],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
