import { NgOptimizedImage } from '@angular/common';
import { Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { CitySelectComponent } from '../../components/city-select/city-select.component';

@Component({
	selector: 'app-topbar',
	imports: [CitySelectComponent, NgOptimizedImage, RouterLink, RouterLinkActive, TranslateDirective],
	templateUrl: './topbar.component.html',
})
export class TopbarComponent {
	readonly skipRequested = output<void>();

	protected readonly navLinks = [
		{ label: 'Teachers', path: '/teachers' },
		{ label: 'Schools', path: '/schools' },
		{ label: 'Apps', path: '/apps' },
		{ label: 'Businesses', path: '/business' },
		{ label: 'Rating', path: '/rankings' },
	];
}
