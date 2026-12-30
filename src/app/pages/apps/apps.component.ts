import { Component, computed, inject } from '@angular/core';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { injectTranslated } from '../../feature/i18n/translated';
import { AppCardComponent } from '../../components/app-card/app-card.component';
import { CategorySelectComponent } from '../../components/category-select/category-select.component';
import { AppUsersService } from '../../feature/edudb/app-users.service';
import { injectCategoryQuery } from '../../feature/edudb/category-query';

/** All apps, with `?category=<slug>` those of one category. */
@Component({
	imports: [AppCardComponent, CategorySelectComponent, TranslateDirective],
	template: `
		<div class="directory-page">
			<h1 class="sr-only" translate>Education apps</h1>
			<div class="flex flex-wrap items-center gap-3">
				<app-category-select [value]="query.category()" (valueChange)="query.choose($event)" />
			</div>
			@if (apps().length) {
				<ul class="mt-5 catalog-grid">
					@for (app of apps(); track app.slug) {
						<li>
							@defer (on viewport; on idle; hydrate on viewport({ rootMargin: '600px' }); hydrate when translated()) {
								<app-app-card [app]="app" />
							} @placeholder {
								<div class="card-later"></div>
							}
						</li>
					}
				</ul>
			} @else {
				<p class="mt-8 text-[var(--c-text-muted)]" role="status" translate>No apps here yet.</p>
			}
		</div>
	`,
})
export class AppsComponent {
	private readonly _apps = inject(AppUsersService).apps;

	protected readonly query = injectCategoryQuery();
	protected readonly translated = injectTranslated();
	protected readonly apps = computed(() => {
		const category = this.query.category();

		return this._apps().filter((app) => !category || app.categories.includes(category));
	});
}
