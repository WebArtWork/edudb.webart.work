import { mergeApplicationConfig } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideTranslate } from '@wawjs/ngx-translate';
import { App } from './app/app.component';
import { appConfig, translateConfig } from './app/app.config';

const config = mergeApplicationConfig(appConfig, {
	providers: [provideTranslate(translateConfig)],
});

bootstrapApplication(App, config).catch((err) => {
	console.error(err);
});
