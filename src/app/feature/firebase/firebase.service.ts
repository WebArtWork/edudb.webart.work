import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID, Service } from '@angular/core';
import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';
import { environment } from '../../../environments/environment';

/**
 * Initializes Firebase lazily and in the browser only. The SDK is a separate chunk, so it stays out of
 * the initial bundle, and prerender never touches the network.
 */
@Service()
export class FirebaseService {
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

	private _app: Promise<FirebaseApp> | null = null;
	private _auth: Promise<Auth> | null = null;
	private _firestore: Promise<Firestore> | null = null;

	/** The shared Firebase app, with App Check started when a site key is set. `null` on the server. */
	async app(): Promise<FirebaseApp | null> {
		if (!this._isBrowser) return null;

		return this._getApp();
	}

	/** `null` on the server. */
	async auth(): Promise<Auth | null> {
		if (!this._isBrowser) return null;

		this._auth ??= (async () => {
			const { getAuth } = await import('firebase/auth');

			return getAuth(await this._getApp());
		})();

		return this._auth;
	}

	/** `null` on the server. */
	async firestore(): Promise<Firestore | null> {
		if (!this._isBrowser) return null;

		this._firestore ??= (async () => {
			const { getFirestore } = await import('firebase/firestore');

			return getFirestore(await this._getApp());
		})();

		return this._firestore;
	}

	private _getApp(): Promise<FirebaseApp> {
		this._app ??= (async () => {
			const { initializeApp } = await import('firebase/app');
			const app = initializeApp(environment.firebase);

			// App Check has to start before Auth, Firestore or AI Logic use the app.
			if (environment.appCheck.siteKey) {
				const appCheck = await import('firebase/app-check');

				if (!environment.production && ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) {
					// local runs print a debug token in the console: register it under App Check, Manage debug tokens
					const debug = globalThis as typeof globalThis & { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean | string };

					debug.FIREBASE_APPCHECK_DEBUG_TOKEN ??= true;
				}

				appCheck.initializeAppCheck(app, {
					provider: new appCheck.ReCaptchaEnterpriseProvider(environment.appCheck.siteKey),
					isTokenAutoRefreshEnabled: true,
				});
			}

			return app;
		})();

		return this._app;
	}
}
