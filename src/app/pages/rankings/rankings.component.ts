import { Location } from '@angular/common';
import {
	afterNextRender,
	afterRenderEffect,
	Component,
	computed,
	DestroyRef,
	effect,
	ElementRef,
	inject,
	resource,
	signal,
	viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateService } from '@wawjs/ngx-translate';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { CategorySelectComponent } from '../../components/category-select/category-select.component';
import { RatingTableComponent } from '../../components/rating-table/rating-table.component';
import { CityService } from '../../feature/edudb/city.service';
import { categoriesOfBusiness } from '../../feature/edudb/business-people';
import { businesses } from '../../feature/edudb/businesses.data';
import { injectText } from '../../feature/edudb/businesses.queries';
import { categories } from '../../feature/edudb/edudb.data';
import { placeKinds } from '../../feature/edudb/edudb.models';
import { buildRating, type RatingKind, type RatingRow } from '../../feature/edudb/rating.data';
import { WorkService } from '../../feature/work/work.service';

/** In the order of the tabs. Businesses have no points: their open jobs are compared. */
const tabs = ['teachers', ...placeKinds, 'businesses', 'students'] as const;

type Tab = RatingKind | 'businesses';

const kindTexts: Record<Tab, { tab: string; name: string; caption: string }> = {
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
	universities: {
		tab: 'Universities',
		name: 'University',
		caption: 'Universities by the points of all their students',
	},
	academies: {
		tab: 'Academies',
		name: 'Academy',
		caption: 'Academies by the points of all their students',
	},
	businesses: {
		tab: 'Businesses',
		name: 'Company',
		caption: 'Companies by the number of open jobs',
	},
	students: { tab: 'Students', name: 'Student', caption: 'Students by their points in the apps' },
};

/**
 * The rating of teachers, schools, universities, academies, companies or students. The choices, with the city of
 * the top bar, stay in the address: `?tab=schools&city=Lviv`.
 */
@Component({
	imports: [CategorySelectComponent, RatingTableComponent, RouterLink, TranslateDirective],
	template: `
		<div class="directory-page">
			<h1 class="sr-only" translate>Rankings</h1>
			<div class="flex flex-wrap items-center gap-3">
				<div #tabs class="tab-row" role="group" [attr.aria-label]="tabsLabel()">
					@for (item of kinds; track item) {
						<button
							type="button"
							class="rating-tab theme-interactive theme-focus"
							[attr.aria-pressed]="kind() === item"
							[translate]="texts[item].tab"
							(click)="kind.set(item)"
						>
							{{ texts[item].tab }}
						</button>
					}
				</div>
				<app-category-select [(value)]="category" />
			</div>

			<div class="mt-5">
				@if (rows().length) {
					<app-rating-table
						[rows]="rows()"
						[caption]="texts[kind()].caption"
						[nameLabel]="texts[kind()].name"
						[scoreLabel]="kind() === 'businesses' ? 'Open jobs' : 'Points'"
					/>
				} @else if (kind() === 'businesses' && companies.isLoading()) {
					<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
				} @else if (kind() === 'businesses' && companies.error()) {
					<p class="text-[var(--c-text)]" role="alert" translate>
						Could not load the list. Try again later.
					</p>
				} @else if (kind() === 'businesses' && !companies.value()?.length) {
					<div
						class="rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-5 py-8 text-center"
						role="status"
					>
						<p class="text-[var(--c-text)]" translate>No companies here yet.</p>
						<a
							class="text-link theme-focus mt-3 inline-block"
							routerLink="/profile"
							translate
						>
							Add yours
						</a>
					</div>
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
							(click)="showAll()"
							translate
						>
							Show all cities and categories
						</button>
					</div>
				}
			</div>

			<p class="mt-4">
				<a class="text-link theme-focus" routerLink="/ranking-rules" translate>
					How we calculate the ranking
				</a>
			</p>
		</div>
	`,
})
export class RankingsComponent {
	private readonly _location = inject(Location);
	private readonly _router = inject(Router);
	private readonly _translate = inject(TranslateService);
	private readonly _cityService = inject(CityService);

	private readonly _text = injectText();
	private readonly _work = inject(WorkService);

	protected readonly kinds = tabs;
	protected readonly texts = kindTexts;

	protected readonly kind = signal<Tab>('teachers');
	protected readonly category = signal('');
	/** The choices from the address are applied. */
	private readonly _ready = signal(false);
	/** Read when the tab is opened. */
	protected readonly companies = resource({
		params: () => (this._ready() && this.kind() === 'businesses') || undefined,
		loader: () => this._work.rankedCompanies(),
	});
	protected readonly rows = computed(() => {
		const kind = this.kind();
		const city = this._cityService.city();
		const category = this.category();

		return kind === 'businesses'
			? this._companyRows(city, category)
			: buildRating(kind, { city, category });
	});

	private readonly _tabs = viewChild.required<ElementRef<HTMLElement>>('tabs');
	protected readonly tabsLabel = this._translate.translate('Who to compare');

	constructor() {
		const route = inject(ActivatedRoute);
		const destroyRef = inject(DestroyRef);

		// the page is prerendered without a query, so the choices from the address apply after hydration
		afterNextRender(() => {
			route.queryParamMap.pipe(takeUntilDestroyed(destroyRef)).subscribe((query) => {
				const kind = tabs.find((item) => item === query.get('tab'));
				const category = query.get('category') ?? '';

				this.kind.set(kind ?? 'teachers');
				this.category.set(categories.some(({ slug }) => slug === category) ? category : '');
				// Back to a rating of another city; without one in the address the choice stays
				this._cityService.show(query.get('city') ?? '');
				this._ready.set(true);
			});
		});

		effect(() => {
			if (this._ready()) this._writeAddress();
		});

		// on a phone the tabs scroll sideways: the chosen one stays in view
		afterRenderEffect(() => {
			const row = this._tabs().nativeElement;
			const tab = row.children[tabs.indexOf(this.kind())] as HTMLElement;

			row.scrollLeft = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
		});
	}

	/** With a category: the companies whose roles need it. */
	private _companyRows(city: string, category: string): RatingRow[] {
		if (!this.companies.hasValue()) return [];

		return this.companies
			.value()
			.filter(
				(company) =>
					(!city || company.city === city) &&
					(!category || categoriesOfBusiness(company.business).includes(category)),
			)
			.slice(0, 50)
			.map((company) => {
				const kind = businesses.find(({ slug }) => slug === company.business);

				return {
					id: company.uid,
					name: company.name,
					details: [kind ? this._text()(kind.name) : '', company.city].filter(Boolean),
					points: company.jobs,
					link: { path: `/business/${company.business}`, fragment: company.slug },
				};
			});
	}

	protected showAll() {
		this.category.set('');
		this._cityService.choose('');
	}

	/**
	 * Written without a navigation, which would scroll the page to the top. The state stays: with it the router
	 * returns to the old position on Back.
	 */
	private _writeAddress() {
		const queryParams = {
			tab: this.kind() === 'teachers' ? null : this.kind(),
			city: this._cityService.forAddress(),
			category: this.category() || null,
		};

		this._location.replaceState(
			this._router.serializeUrl(this._router.createUrlTree(['/rankings'], { queryParams })),
			'',
			this._location.getState(),
		);
	}
}
