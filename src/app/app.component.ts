import { DOCUMENT, isPlatformBrowser, ViewportScroller } from '@angular/common';
import { Component, effect, inject, PLATFORM_ID } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterOutlet, Scroll } from '@angular/router';
import { CanonicalService } from '@wawjs/ngx-default';
import { LanguageService } from '@wawjs/ngx-translate';
import { ThemeService } from '@wawjs/ngx-ui';
import { environment } from '../environments/environment';
import { CompanySeoService } from './feature/company/company-seo.service';
import { PageMetaService } from './feature/seo/page-meta.service';
import { FooterComponent } from './layouts/footer/footer.component';
import { TopbarComponent } from './layouts/topbar/topbar.component';

@Component({
	selector: 'app-root',
	imports: [RouterOutlet, TopbarComponent, FooterComponent],
	template: `
		<div class="site-shell">
			<app-topbar (skipRequested)="mainContent.focus()" />
			<main #mainContent id="main-content" class="site-main" tabindex="-1">
				<router-outlet />
			</main>
			<app-footer />
		</div>
	`,
})
export class App {
	private readonly _canonicalService = inject(CanonicalService);
	private readonly _companySeoService = inject(CompanySeoService);
	private readonly _document = inject(DOCUMENT);
	private readonly _languageService = inject(LanguageService);
	private readonly _themeService = inject(ThemeService);
	private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

	constructor() {
		const scroller = inject(ViewportScroller);

		// The router opens a page at the top, but not one with a fragment that is no element on it, such as
		// /teachers#<slug>. Going back still returns to the old position.
		inject(Router)
			.events.pipe(takeUntilDestroyed())
			.subscribe((event) => {
				if (
					event instanceof Scroll &&
					event.anchor &&
					!event.position &&
					!this._document.getElementById(event.anchor)
				)
					scroller.scrollToPosition([0, 0]);
			});

		this._canonicalService.initialize();
		this._companySeoService.apply();
		inject(PageMetaService);

		// Browser chrome color follows the active mode (not the OS), using the page background.
		effect(() => {
			this._themeService.mode();

			if (!this._isBrowser) {
				return;
			}

			const color = getComputedStyle(this._document.documentElement)
				.getPropertyValue('--c-bg-primary')
				.trim();
			const meta = this._document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');

			if (color && meta) {
				meta.content = color;
			}
		});

		effect(() => {
			const language = this._languageService.language();
			const htmlLang =
				environment.languages.find((item) => item.code === language)?.htmlLang ?? language;

			if (htmlLang) {
				this._document.documentElement.lang = htmlLang;
			}
		});
	}
}
