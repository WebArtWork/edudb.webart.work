import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import type { EduApp } from '../../feature/edudb/edudb.data';
import { appPhoto, cardPhotoSizes, catalogPhotoLoader } from '../../feature/edudb/edudb.media';
import { AppUsersComponent } from '../app-users/app-users.component';

@Component({
	selector: 'app-app-card',
	imports: [AppUsersComponent, NgOptimizedImage, RouterLink, TranslateDirective],
	providers: [catalogPhotoLoader],
	template: `
		<a class="catalog-card theme-interactive theme-focus" [routerLink]="['/apps', app().slug]">
			<img
				class="catalog-card-photo" [ngSrc]="photo().src" [ngSrcset]="photo().srcset"
				[width]="photo().width" [height]="photo().height" [sizes]="photoSizes" alt=""
			/>
			<div class="catalog-card-body">
				<div class="catalog-card-heading">
					<h3 class="catalog-card-title" [translate]="app().name">{{ app().name }}</h3>
					<span class="catalog-card-arrow material-symbols-outlined" aria-hidden="true"
						>arrow_forward</span
					>
				</div>
				<p class="catalog-card-copy" [translate]="app().tagline">{{ app().tagline }}</p>
				<app-app-users [slug]="app().slug" />
				<p class="catalog-card-meta" [translate]="app().platforms">{{ app().platforms }}</p>
			</div>
		</a>
	`,
})
export class AppCardComponent {
	readonly app = input.required<EduApp>();
	protected readonly photo = computed(() => appPhoto(this.app().slug));
	protected readonly photoSizes = cardPhotoSizes;
}
