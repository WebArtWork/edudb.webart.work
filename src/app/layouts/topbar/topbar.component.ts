import { NgOptimizedImage } from '@angular/common';
import { Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { CitySelectComponent } from '../../components/city-select/city-select.component';
import { injectMenuLinks } from '../menu-links';

@Component({
	selector: 'app-topbar',
	imports: [CitySelectComponent, NgOptimizedImage, RouterLink, RouterLinkActive, TranslateDirective],
	templateUrl: './topbar.component.html',
})
export class TopbarComponent {
	readonly skipRequested = output<void>();

	protected readonly navLinks = injectMenuLinks();
}
