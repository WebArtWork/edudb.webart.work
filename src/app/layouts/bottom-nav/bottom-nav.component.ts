import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { injectMenuLinks } from '../menu-links';

/** The menu of phones, at the bottom of the screen. On wider screens the top bar has the same links. */
@Component({
	selector: 'app-bottom-nav',
	imports: [RouterLink, TranslateDirective],
	template: `
		<nav
			class="bottom-nav"
			aria-label="Main navigation"
			[translate]="{ ariaLabel: 'Main navigation' }"
		>
			<ul>
				@for (link of links; track link.path) {
					<li>
						<a
							class="bottom-nav-link theme-interactive"
							[class.is-active]="link.active()"
							[attr.aria-current]="link.active() ? 'page' : null"
							[routerLink]="link.path"
						>
							<span class="material-symbols-outlined" aria-hidden="true">{{ link.icon }}</span>
							<span [translate]="link.label">{{ link.label }}</span>
						</a>
					</li>
				}
			</ul>
		</nav>
	`,
})
export class BottomNavComponent {
	/** The opposite order of the top bar. */
	protected readonly links = injectMenuLinks().reverse();
}
