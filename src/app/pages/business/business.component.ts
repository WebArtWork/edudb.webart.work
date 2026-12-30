import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { injectTranslated } from '../../feature/i18n/translated';
import { AppUsersComponent } from '../../components/app-users/app-users.component';
import { BusinessCardComponent } from '../../components/business-card/business-card.component';
import { BusinessWorkComponent } from '../../components/business-work/business-work.component';
import { CompanyProfileComponent } from '../../components/company-profile/company-profile.component';
import { TagLinksComponent, type TagLink } from '../../components/tag-links/tag-links.component';
import { businessApps } from '../../feature/edudb/business-apps.data';
import { businessRoles, type BusinessRole } from '../../feature/edudb/business-roles.data';
import { businesses, businessGroups } from '../../feature/edudb/businesses.data';
import { getBusiness, injectText } from '../../feature/edudb/businesses.queries';
import { subjectPhoto, catalogPhotoLoader, detailPhotoSizes } from '../../feature/edudb/edudb.media';
import { getCategory } from '../../feature/edudb/edudb.queries';

const categoryLinks = (slugs: readonly string[]): TagLink[] =>
	slugs.map((slug) => ({
		label: getCategory(slug)?.name ?? slug,
		path: `/category/${slug}`,
	}));

@Component({
	providers: [catalogPhotoLoader],
	imports: [AppUsersComponent, BusinessCardComponent, BusinessWorkComponent, CompanyProfileComponent, NgOptimizedImage, TagLinksComponent, TranslateDirective],
	template: `
		@if (business && company(); as slug) {
			<div class="directory-page">
				<app-company-profile [business]="business.slug" [slug]="slug" />
			</div>
		} @else if (business && details) {
			<article class="directory-page">
				<header class="detail-hero">
					<div>
						<p class="eyebrow">{{ text()(groups[business.group]) }}</p>
						<h1
							class="mt-2 text-4xl font-bold leading-[1.1] tracking-[-0.03em] text-[var(--c-text-strong)] sm:text-5xl"
						>
							{{ text()(business.name) }}
						</h1>
						<p class="mt-4 max-w-[60ch] text-xl text-[var(--c-text-muted)]">
							{{ text()(business.tagline) }}
						</p>
						<p class="mt-4 font-semibold text-[var(--c-text-strong)]">
							{{ text()(details.form) }}
						</p>
						@if (details.licence; as licence) {
							<p class="mt-2 max-w-[65ch] text-[var(--c-text)]">
								{{ text()(licence) }}
								<span translate
									>Check the current requirements before you open.</span
								>
							</p>
						}
					</div>
					<div class="detail-photo">
						<img
							[ngSrc]="photo.src" [ngSrcset]="photo.detailSrcset" [width]="photo.width"
							[height]="photo.height" [sizes]="photoSizes" alt="" priority
						/>
					</div>
				</header>

				@if (apps.length) {
					<h2
						class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
						translate
					>
						Apps for this business
					</h2>
					<ul class="grid gap-3 md:grid-cols-2">
						@for (app of apps; track app.slug) {
							<li>
								<a
									class="catalog-card theme-interactive theme-focus"
									[href]="app.url"
									rel="noopener"
								>
									<img
										class="catalog-card-photo"
										[src]="app.photo"
										width="1200"
										height="630"
										alt=""
										loading="lazy"
									/>
									<div class="catalog-card-body">
										<div class="catalog-card-heading">
											<h3 class="catalog-card-title">{{ app.name }}</h3>
											<span
												class="catalog-card-arrow material-symbols-outlined"
												aria-hidden="true"
												>open_in_new</span
											>
										</div>
										<p class="catalog-card-copy">{{ text()(app.tagline) }}</p>
										<app-app-users [slug]="app.slug" />
										<p class="catalog-card-meta">{{ app.platforms }}</p>
									</div>
								</a>
							</li>
						}
					</ul>
				}

				@for (section of sections; track section.title) {
					<h2
						class="page-section-title mb-2 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
						[translate]="section.title"
					>
						{{ section.title }}
					</h2>
					<p
						class="mb-4 max-w-[65ch] text-[var(--c-text-muted)]"
						[translate]="section.note"
					>
						{{ section.note }}
					</p>
					<ul class="grid gap-3 md:grid-cols-2">
						@for (role of section.roles; track role.name.en) {
							<li
								class="flex flex-col rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)] px-4 py-4"
							>
								<h3 class="text-lg font-bold text-[var(--c-text-strong)]">
									{{ text()(role.name) }}
								</h3>
								<p class="mt-1 text-[var(--c-text)]">{{ text()(role.does) }}</p>
								@if (role.education) {
									<p class="mt-2 text-sm text-[var(--c-text-muted)]" translate>
										This role needs professional education. Lessons on EduDB are
										only a start.
									</p>
								}
								<app-tag-links class="mt-auto block pt-3" [items]="role.links" />
							</li>
						}
					</ul>
				}
				@defer (on viewport; on idle; hydrate on viewport({ rootMargin: '600px' }); hydrate when translated()) {
					<app-business-work [business]="business.slug" />
				} @placeholder {
					<div class="home-later"></div>
				}

				@if (similar.length) {
					<h2
						class="page-section-title mb-4 mt-12 text-2xl font-bold tracking-[-0.02em] text-[var(--c-text-strong)]"
						translate
					>
						Similar businesses
					</h2>
					<ul class="catalog-grid">
						@for (item of similar; track item.slug) {
							<li><app-business-card [business]="item" /></li>
						}
					</ul>
				}
			</article>
		}
	`,
})
export class BusinessComponent {
	/** The people of the page start when they are scrolled to. */
	protected readonly translated = injectTranslated();
	/** `/business/<slug>` is a kind of business, `/business/<slug>#<company>` one company (a Firestore document). */
	protected readonly company = toSignal(inject(ActivatedRoute).fragment, { initialValue: null });
	protected readonly text = injectText();
	protected readonly groups = businessGroups;
	protected readonly business = getBusiness(inject(ActivatedRoute).snapshot.data['slug']);
	protected readonly similar = businesses.filter(
		({ slug, group }) => group === this.business?.group && slug !== this.business.slug,
	);
	protected readonly apps = businessApps.filter((app) => app.business === this.business?.slug);
	protected readonly details = this.business ? businessRoles[this.business.slug] : undefined;
	private readonly _roles = this.details?.roles ?? [];
	protected readonly photo = subjectPhoto(this.details?.photo ?? 'business');
	protected readonly photoSizes = detailPhotoSizes;
	protected readonly sections = [
		{
			title: 'Needed from the first day',
			note: 'In a small business one person often has several of these roles.',
			roles: this._rolesOf('core'),
		},
		{
			title: 'Can be combined or outsourced',
			note: 'Someone from the team can do this work, or you can pay for it as a service.',
			roles: this._rolesOf('shared'),
		},
	];

	private _rolesOf(need: BusinessRole['need']) {
		return this._roles
			.filter((role) => role.need === need)
			.map((role) => ({ ...role, links: categoryLinks(role.categories) }));
	}
}
