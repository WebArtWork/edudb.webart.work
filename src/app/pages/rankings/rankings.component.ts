import { Location } from '@angular/common';
import {
	afterNextRender,
	Component,
	computed,
	DestroyRef,
	ElementRef,
	inject,
	Injector,
	signal,
	viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateDirective, TranslateService } from '@wawjs/ngx-translate';
import { RatingTableComponent } from '../../components/rating-table/rating-table.component';
import { TagLinksComponent, type TagLink } from '../../components/tag-links/tag-links.component';
import { cities } from '../../feature/edudb/cities.data';
import { apps, categories } from '../../feature/edudb/edudb.data';
import { buildRating, ratingKinds, type RatingKind } from '../../feature/edudb/rating.data';

const kindTexts: Record<RatingKind, { tab: string; name: string; caption: string }> = {
	teachers: {
		tab: 'Teachers',
		name: 'Teacher',
		caption: 'Teachers by the points of their students',
	},
	schools: {
		tab: 'Schools',
		name: 'School',
		caption: 'Schools by the points of all their students',
	},
	students: { tab: 'Students', name: 'Student', caption: 'Students by their points in the apps' },
};

/** The rating of teachers, schools or students. The choices stay in the address: `?tab=schools&city=Lviv`. */
@Component({
	imports: [RatingTableComponent, RouterLink, TagLinksComponent, TranslateDirective],
	template: `
		<div class="directory-page">
			<h1
				class="text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--c-text-strong)] sm:text-5xl"
				translate
			>
				Rating
			</h1>
			<p class="mt-4 max-w-[60ch] text-xl text-[var(--c-text-muted)]" translate>
				Every app awards points. Points add up in the category of the app and in the overall
				ranking.
			</p>
			<p class="mt-3">
				<a
					class="font-semibold text-[var(--c-primary)] underline underline-offset-4"
					routerLink="/ranking-rules"
					translate
				>
					How we calculate the ranking
				</a>
			</p>

			<div class="mt-8 flex flex-wrap items-center justify-between gap-3">
				<div
					class="flex rounded-xl border border-[var(--c-border)] bg-[var(--c-bg-secondary)] p-1"
					role="group"
					[attr.aria-label]="tabsLabel()"
				>
					@for (item of kinds; track item) {
						<button
							type="button"
							class="rating-tab theme-interactive theme-focus"
							[attr.aria-pressed]="kind() === item"
							[translate]="texts[item].tab"
							(click)="choose({ kind: item })"
						>
							{{ texts[item].tab }}
						</button>
					}
				</div>
				<select
					class="rating-city theme-focus min-h-11 rounded-xl border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-3 text-sm font-semibold text-[var(--c-text-strong)]"
					[attr.aria-label]="cityLabel()"
					(change)="choose({ city: $any($event.target).value })"
				>
					<option value="" [selected]="!city()" translate>All cities</option>
					@for (item of cityOptions(); track item.value) {
						<option [value]="item.value" [selected]="item.value === city()">
							{{ item.label }}
						</option>
					}
				</select>
			</div>

			<div
				#strip
				class="rating-categories mt-3"
				role="group"
				[attr.aria-label]="categoriesLabel()"
			>
				<button
					type="button"
					class="rating-category theme-interactive theme-focus"
					[attr.aria-pressed]="!category()"
					(click)="choose({ category: '' })"
					translate
				>
					All
				</button>
				@for (item of categories; track item.slug) {
					<button
						type="button"
						class="rating-category theme-interactive theme-focus"
						[attr.aria-pressed]="category() === item.slug"
						[translate]="item.name"
						(click)="choose({ category: item.slug })"
					>
						{{ item.name }}
					</button>
				}
			</div>

			<div class="mt-5">
				@if (rows().length) {
					<app-rating-table
						[rows]="rows()"
						[caption]="texts[kind()].caption"
						[nameLabel]="texts[kind()].name"
					/>
				} @else {
					<div
						class="rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-5 py-8 text-center"
						role="status"
					>
						<p class="text-[var(--c-text)]" translate>
							Nobody is in the rating for this city and category yet.
						</p>
						<button
							type="button"
							class="text-link theme-focus mt-3 min-h-11 cursor-pointer"
							(click)="choose({ city: '', category: '' })"
							translate
						>
							Show all cities and categories
						</button>
					</div>
				}
			</div>

			<h2
				class="page-section-title mb-3 mt-10 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
				translate
			>
				Rankings by app
			</h2>
			<app-tag-links [items]="appLinks" />
		</div>
	`,
})
export class RankingsComponent {
	private readonly _location = inject(Location);
	private readonly _router = inject(Router);
	private readonly _translate = inject(TranslateService);
	private readonly _injector = inject(Injector);
	private readonly _strip = viewChild.required<ElementRef<HTMLElement>>('strip');

	protected readonly kinds = ratingKinds;
	protected readonly texts = kindTexts;
	protected readonly categories = categories;
	protected readonly appLinks: TagLink[] = apps.map((app) => ({
		label: app.name,
		path: `/apps/${app.slug}`,
	}));

	protected readonly kind = signal<RatingKind>('teachers');
	protected readonly city = signal('');
	protected readonly category = signal('');
	protected readonly rows = computed(() =>
		buildRating(this.kind(), { city: this.city(), category: this.category() }),
	);

	protected readonly tabsLabel = this._translate.translate('Who to compare');
	protected readonly cityLabel = this._translate.translate('City');
	protected readonly categoriesLabel = this._translate.translate('Categories');
	/** In the alphabetical order of the language on screen. */
	protected readonly cityOptions = computed(() =>
		cities
			.map((value) => ({ value, label: this._translate.translate(value)() }))
			.sort((a, b) => a.label.localeCompare(b.label, 'uk')),
	);

	constructor() {
		const route = inject(ActivatedRoute);
		const destroyRef = inject(DestroyRef);

		// the page is prerendered without a query, so the choices from the address apply after hydration
		afterNextRender(() => {
			route.queryParamMap.pipe(takeUntilDestroyed(destroyRef)).subscribe((query) => {
				const kind = ratingKinds.find((item) => item === query.get('tab'));
				const city = query.get('city') ?? '';
				const category = query.get('category') ?? '';

				this.kind.set(kind ?? 'teachers');
				this.city.set(cities.includes(city) ? city : '');
				this.category.set(categories.some(({ slug }) => slug === category) ? category : '');
				afterNextRender(() => this._showCategory(), { injector: this._injector });
			});
		});
	}

	protected choose(choice: { kind?: RatingKind; city?: string; category?: string }) {
		if (choice.kind !== undefined) this.kind.set(choice.kind);
		if (choice.city !== undefined) this.city.set(choice.city);
		if (choice.category !== undefined) this.category.set(choice.category);

		// written without a navigation, which would scroll the page to the top
		const queryParams = {
			tab: this.kind() === 'teachers' ? null : this.kind(),
			city: this.city() || null,
			category: this.category() || null,
		};

		this._location.replaceState(
			this._router.serializeUrl(this._router.createUrlTree(['/rankings'], { queryParams })),
		);
	}

	/** On a phone the categories are one long row: brings the chosen one to its middle. */
	private _showCategory() {
		const strip = this._strip().nativeElement;
		const chosen = strip.querySelector<HTMLElement>('[aria-pressed="true"]');

		if (chosen) {
			strip.scrollLeft =
				chosen.offsetLeft - (strip.clientWidth - chosen.offsetWidth) / 2;
		}
	}
}
