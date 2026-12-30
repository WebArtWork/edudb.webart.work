import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { AuthService } from '../../feature/auth/auth.service';
import type { Teacher } from '../../feature/edudb/edudb.data';
import type { Group, MemberStatus } from '../../feature/groups/group.models';
import { GroupsService } from '../../feature/groups/groups.service';
import { todayIso } from '../../feature/profile/age';
import { GroupFactsComponent } from '../group-facts/group-facts.component';

/** The group classes of a teacher, with the button to ask for a seat. */
@Component({
	selector: 'app-teacher-groups',
	imports: [GroupFactsComponent, TranslateDirective],
	template: `
		<h2 class="page-section-title mb-3 text-2xl font-bold" translate>Group classes</h2>
		@if (groups.error()) {
			<p class="text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the list. Try again later.
			</p>
		} @else if (!groups.hasValue()) {
			<p class="text-[var(--c-text-muted)]" role="status" translate>Loading...</p>
		} @else {
			<ul class="grid gap-3">
				@for (group of current(); track group.id) {
					<li class="group-card">
						<app-group-facts [group]="group" />
						<div class="mt-4 flex flex-wrap items-center gap-3">
							@switch (statusOf(group)) {
								@case ('own') {
									<p class="text-sm text-[var(--c-text-muted)]" translate>
										This is your group.
									</p>
								}
								@case ('pending') {
									<p
										class="font-semibold text-[var(--c-text-strong)]"
										role="status"
										translate
									>
										Request sent. The teacher will answer it here.
									</p>
									<button
										type="button"
										class="group-button theme-focus"
										[disabled]="busy()"
										(click)="leave(group)"
										translate
									>
										Cancel the request
									</button>
								}
								@case ('accepted') {
									<p
										class="font-semibold text-[var(--c-primary)]"
										role="status"
										translate
									>
										You are in this group.
									</p>
									@if (details()[group.id]; as text) {
										<p
											class="w-full whitespace-pre-line break-words text-[var(--c-text)]"
										>
											{{ text }}
										</p>
									} @else {
										<button
											type="button"
											class="group-button theme-focus"
											[disabled]="busy()"
											(click)="showDetails(group)"
											translate
										>
											How to attend
										</button>
									}
									@if (leaving() === group.id) {
										<button
											type="button"
											class="group-button theme-focus"
											[disabled]="busy()"
											(click)="leave(group)"
											translate
										>
											Yes, leave the group
										</button>
									} @else {
										<button
											type="button"
											class="group-button theme-focus"
											(click)="leaving.set(group.id)"
											translate
										>
											Leave the group
										</button>
									}
								}
								@case ('checking') {
									<p class="text-[var(--c-text-muted)]" role="status" translate>
										Loading...
									</p>
								}
								@case ('unknown') {
									<p class="text-[var(--c-text-muted)]" role="alert" translate>
										Could not check your request.
									</p>
									<button
										type="button"
										class="group-button theme-focus"
										(click)="mine.reload()"
										translate
									>
										Try again
									</button>
								}
								@case ('declined') {
									<p class="text-[var(--c-text-muted)]" translate>
										The teacher could not take you into this group.
									</p>
								}
								@case ('full') {
									<p class="text-[var(--c-text-muted)]" translate>
										No seats left.
									</p>
								}
								@case ('closed') {
									<p class="text-[var(--c-text-muted)]" translate>
										This group is not taking new students.
									</p>
								}
								@default {
									<button
										type="button"
										class="action-link theme-focus cursor-pointer disabled:opacity-60"
										[disabled]="busy()"
										[attr.aria-describedby]="
											signedIn() ? null : 'group-sign-in'
										"
										(click)="join(group)"
										translate
									>
										Join the group
									</button>
								}
							}
						</div>
						@if (failed() === group.id) {
							<p
								class="mt-3 font-semibold text-red-600 dark:text-red-400"
								role="alert"
								translate
							>
								Something went wrong. Please try again.
							</p>
						}
					</li>
				} @empty {
					<li class="text-[var(--c-text-muted)]" translate>
						No group classes right now.
					</li>
				}
			</ul>
			@if (current().length && !signedIn()) {
				<p id="group-sign-in" class="mt-3 text-sm text-[var(--c-text-muted)]" translate>
					To join, you sign in with Google. The teacher sees your name and answers your
					request.
				</p>
			}
		}
	`,
	host: { class: 'block', '(document:visibilitychange)': 'refresh()' },
})
export class TeacherGroupsComponent {
	private readonly _auth = inject(AuthService);
	private readonly _document = inject(DOCUMENT);
	private readonly _groups = inject(GroupsService);

	readonly teacher = input.required<Teacher>();

	protected readonly signedIn = computed(() => !!this._auth.user());
	protected readonly groups = resource({
		params: () => this.teacher(),
		loader: ({ params }) => this._groups.ofTeacher(params),
	});
	private readonly _today = signal(todayIso());
	/** The groups that have not ended. */
	protected readonly current = computed(() =>
		this.groups.hasValue()
			? this.groups.value().filter(({ endsOn }) => endsOn >= this._today())
			: [],
	);
	protected readonly mine = resource({
		params: () => this._auth.user()?.uid,
		loader: () => this._groups.mine(),
	});
	/** The answers to requests for sample groups: they are not saved. */
	private readonly _sampled = signal<Record<string, MemberStatus>>({});

	/** The id of the group whose last action failed. */
	protected readonly failed = signal('');
	protected readonly busy = signal(false);
	private _refreshLater = false;
	/** The id of the group the person is about to leave. */
	protected readonly leaving = signal('');
	protected readonly details = signal<Record<string, string>>({});

	constructor() {
		// load Firebase before the click: the sign-in popup must open right away, or the browser blocks it
		void this._auth.whenReady();
	}

	protected statusOf(
		group: Group,
	): MemberStatus | 'own' | 'checking' | 'unknown' | 'full' | 'closed' | 'free' {
		const user = this._auth.user();
		const mine = this.mine.hasValue() ? this.mine.value() : {};

		if (group.ownerUid === user?.uid) return 'own';
		if (user && !this._groups.isSample(group.ownerUid) && !this.mine.hasValue())
			return this.mine.error() ? 'unknown' : 'checking';

		return (
			this._sampled()[group.id] ??
			mine[group.id] ??
			(!group.open ? 'closed' : group.taken >= group.seats ? 'full' : 'free')
		);
	}

	protected join(group: Group) {
		return this._run(group, async () => {
			if (this._groups.isSample(group.ownerUid)) {
				this._sampled.update((all) => ({ ...all, [group.id]: 'pending' }));

				return;
			}

			if (!this._auth.user()) {
				await this._auth.signInWithGoogle();

				// they may have asked before, or this may be their own group
				const signedInUid = this._auth.user()?.uid;
				const mine = await this._groups.mine();

				this._changeMine(signedInUid, () => mine);
				if (mine[group.id] || group.ownerUid === signedInUid) return;
			}

			const uid = this._auth.user()?.uid;

			await this._groups.join(group);
			// not a reload: one that already runs could bring the list from before the request
			this._changeMine(uid, (mine) => ({ ...mine, [group.id]: 'pending' }));
		});
	}

	/** The person is back on the page: the teacher may have answered, seats and dates may have changed. */
	protected refresh() {
		if (this._document.hidden) return;

		this._today.set(todayIso());
		// a running action comes first: a list read before it ends could hide its result
		this._refreshLater = this.busy();
		if (this._refreshLater) return;

		this.groups.reload();
		this.mine.reload();
	}

	protected leave(group: Group) {
		return this._run(group, async () => {
			if (this._groups.isSample(group.ownerUid)) {
				this._sampled.update(({ [group.id]: _, ...rest }) => rest);

				return;
			}

			const uid = this._auth.user()?.uid;

			await this._groups.leave(group.id);
			this.leaving.set('');
			this._changeMine(uid, ({ [group.id]: _, ...rest }) => rest);
			this.groups.reload();
		});
	}

	protected showDetails(group: Group) {
		return this._run(group, async () => {
			const text = await this._groups.howToAttend(group.id);

			this.details.update((all) => ({ ...all, [group.id]: text }));
		});
	}

	/** Only while the person who asked is still the one signed in. */
	private _changeMine(
		uid: string | undefined,
		change: (mine: Record<string, MemberStatus>) => Record<string, MemberStatus>,
	) {
		if (uid && uid === this._auth.user()?.uid)
			this.mine.set(change(this.mine.hasValue() ? this.mine.value() : {}));
	}

	private async _run(group: Group, action: () => Promise<void>) {
		this.busy.set(true);
		this.failed.set('');

		try {
			await action();
		} catch (error) {
			const code = (error as { code?: string }).code ?? '';

			// closing the sign-in window is not an error
			if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request')
				this.failed.set(group.id);
		} finally {
			this.busy.set(false);
			if (this._refreshLater) this.refresh();
		}
	}
}
