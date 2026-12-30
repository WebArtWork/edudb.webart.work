import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { CompanyJobsComponent } from '../../components/company-jobs/company-jobs.component';
import { getBusiness, injectText } from '../../feature/edudb/businesses.queries';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { OwnersService } from '../../feature/work/owners.service';
import type { Company } from '../../feature/work/work.models';

/**
 * Admin: /admin/owners has the requests to become a business owner and the owners, /admin/owners/<uid> the jobs of
 * one of them.
 */
@Component({
	imports: [AdminNavComponent, CompanyJobsComponent, RouterLink, TranslateDirective],
	template: `
		<div class="directory-page">
			<app-admin-nav />
			@if (uid) {
				<div class="mt-8 max-w-3xl">
					@if (company(); as company) {
						<h1 class="page-section-title text-2xl font-bold">
							<a
								class="theme-focus underline-offset-4 hover:underline"
								[routerLink]="['/business', company.business]"
								[fragment]="company.slug"
								>{{ company.name }}</a
							>
						</h1>
						<p class="mb-8 mt-1 text-[var(--c-text-muted)]">
							{{ businessName(company) }},
							<span [translate]="company.city">{{ company.city }}</span>
						</p>
						<app-company-jobs [company]="company" />
						<h2 class="page-section-title mb-3 mt-12 text-2xl font-bold" translate>
							Remove from owners
						</h2>
						<p class="mb-4 text-[var(--c-text-muted)]" translate>
							Deletes the company and its jobs with their applications. The account
							stays, and you can approve the request again.
						</p>
						<button
							type="button"
							class="group-button theme-focus"
							[disabled]="busy()"
							(click)="confirming() ? remove(company) : confirming.set(true)"
							[translate]="confirming() ? 'Confirm delete' : 'Remove from owners'"
						>
							{{ confirming() ? 'Confirm delete' : 'Remove from owners' }}
						</button>
					} @else if (owners.loaded() && !owners.failed()) {
						<p class="text-[var(--c-text-muted)]" translate>
							This owner was not found.
						</p>
					}
				</div>
			} @else {
				<h1 class="sr-only" translate>Business owners</h1>
				<h2 class="page-section-title mb-4 mt-8 text-2xl font-bold" translate>
					Owner requests
				</h2>
				<ul class="grid gap-3">
					@for (request of owners.requests(); track request.uid) {
						<li class="group-card flex flex-wrap items-center justify-between gap-3">
							<div class="min-w-0 max-w-[60ch]">
								<p class="font-semibold text-[var(--c-text-strong)]">
									{{ request.name }}
								</p>
								<p class="text-sm text-[var(--c-text-muted)]">
									{{ businessName(request) }},
									<span [translate]="request.city">{{ request.city }}</span>.
									{{ request.displayName }}, {{ request.email }}
								</p>
								@if (request.about) {
									<p class="mt-2 break-words text-[var(--c-text)]">
										{{ request.about }}
									</p>
								}
							</div>
							<div class="flex flex-wrap items-center gap-2">
								@if (request.status !== 'pending') {
									<span
										class="text-sm font-semibold text-[var(--c-text-muted)]"
										[translate]="
											request.status === 'approved' ? 'Approved' : 'Ignored'
										"
										>{{
											request.status === 'approved' ? 'Approved' : 'Ignored'
										}}</span
									>
								}
								@if (request.status !== 'approved') {
									<button
										type="button"
										class="action-link theme-focus cursor-pointer disabled:opacity-60"
										[disabled]="busy()"
										(click)="run(owners.approve(request))"
										translate
									>
										Approve
									</button>
								}
								@if (request.status === 'pending') {
									<button
										type="button"
										class="group-button theme-focus"
										[disabled]="busy()"
										(click)="run(owners.ignore(request))"
										translate
									>
										Ignore
									</button>
								}
							</div>
						</li>
					} @empty {
						@if (owners.loaded() && !owners.failed()) {
							<li class="text-[var(--c-text-muted)]" translate>No requests yet.</li>
						}
					}
				</ul>
				<h2 class="page-section-title mb-4 mt-12 text-2xl font-bold" translate>
					Business owners
				</h2>
				<ul class="grid gap-3">
					@for (item of owners.companies(); track item.uid) {
						<li class="group-card flex flex-wrap items-center justify-between gap-3">
							<div>
								<p class="font-semibold text-[var(--c-text-strong)]">
									{{ item.name }}
								</p>
								<p class="text-sm text-[var(--c-text-muted)]">
									{{ businessName(item) }},
									<span [translate]="item.city">{{ item.city }}</span>
								</p>
							</div>
							<a
								class="text-link theme-focus"
								[routerLink]="['/admin/owners', item.uid]"
								translate
								>Manage</a
							>
						</li>
					} @empty {
						@if (owners.loaded() && !owners.failed()) {
							<li class="text-[var(--c-text-muted)]" translate>No owners yet.</li>
						}
					}
				</ul>
			}
			@if (owners.failed()) {
				<p class="mt-8 text-[var(--c-text-muted)]" role="alert" translate>
					Could not load the list. Try again later.
				</p>
			} @else if (!owners.loaded()) {
				<p class="mt-8 text-[var(--c-text-muted)]" translate>Loading...</p>
			}
			@if (error()) {
				<p class="mt-4 font-semibold text-red-600 dark:text-red-400" role="alert" translate>
					Something went wrong. Please try again.
				</p>
			}
		</div>
	`,
})
export class AdminOwnersComponent {
	private readonly _router = inject(Router);
	private readonly _text = injectText();

	protected readonly owners = inject(OwnersService);
	/** `null` on the list. */
	protected readonly uid = inject(ActivatedRoute).snapshot.paramMap.get('uid');
	protected readonly company = computed(() =>
		this.owners.companies().find(({ uid }) => uid === this.uid),
	);
	protected readonly confirming = signal(false);
	protected readonly busy = signal(false);
	protected readonly error = signal(false);

	constructor() {
		void this.owners.load();
	}

	protected businessName({ business }: Pick<Company, 'business'>): string {
		const found = getBusiness(business);

		return found ? this._text()(found.name) : business;
	}

	protected async remove(company: Company) {
		await this.run(
			this.owners.remove(company).then(() => this._router.navigateByUrl('/admin/owners')),
		);
		this.confirming.set(false);
	}

	protected async run(action: Promise<unknown>) {
		this.busy.set(true);
		this.error.set(false);

		try {
			await action;
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}
}
