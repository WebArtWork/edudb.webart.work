import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { AwardsService } from '../../feature/work/awards.service';
import type { Application, Award } from '../../feature/work/work.models';
import { WorkService } from '../../feature/work/work.service';

const statusTexts = {
	student: {
		'student-pending': 'You applied. The owner will answer here.',
		'student-accepted': 'The owner accepted you.',
		'student-declined': 'The owner chose someone else.',
		'owner-pending': 'The owner invites you to this job.',
		'owner-accepted': 'You accepted the proposal.',
		'owner-declined': 'You declined the proposal.',
	},
	owner: {
		'student-pending': 'Applied to this job.',
		'student-accepted': 'You accepted this person.',
		'student-declined': 'You declined this person.',
		'owner-pending': 'You sent a proposal. The student will answer it.',
		'owner-accepted': 'The student accepted your proposal.',
		'owner-declined': 'The student declined your proposal.',
	},
} as const;

/** One application or proposal: its state, the answer, and the contacts. What it is about goes in as content. */
@Component({
	selector: 'app-application-card',
	imports: [FormField, TranslateDirective],
	template: `
		<ng-content />
		<p
			class="mt-3 font-semibold text-[var(--c-text-strong)]"
			role="status"
			[translate]="status()"
		>
			{{ status() }}
		</p>
		@if (theirContact(); as contact) {
			<p class="mt-2 break-words text-[var(--c-text)]">
				<span translate>Contact</span>: <strong>{{ contact }}</strong>
			</p>
		} @else if (application().status !== 'declined') {
			<p
				class="mt-2 text-sm text-[var(--c-text-muted)]"
				[translate]="
					side() === 'owner'
						? 'The student has not shared a contact.'
						: 'The owner has not shared a contact.'
				"
			>
				{{
					side() === 'owner'
						? 'The student has not shared a contact.'
						: 'The owner has not shared a contact.'
				}}
			</p>
		}
		@if (application().status !== 'declined' || myContact()) {
			<form class="mt-3 flex flex-wrap items-end gap-2" (submit)="share($event)">
				<label class="form-field flex-1 basis-60">
					<span translate>My contact for them, only if you want to share it</span>
					<input class="theme-focus" autocomplete="off" [formField]="contactField" />
				</label>
				<button
					type="submit"
					class="group-button theme-focus"
					[disabled]="
						busy() || contactField().invalid() || contact().trim() === myContact()
					"
					translate
				>
					Save
				</button>
			</form>
		}
		<div class="mt-4 flex flex-wrap gap-2">
			@if (answers()) {
				@if (application().status !== 'accepted') {
					<button
						type="button"
						class="action-link theme-focus cursor-pointer disabled:opacity-60"
						[disabled]="busy()"
						(click)="answer('accepted')"
						translate
					>
						Accept
					</button>
				}
				@if (application().status !== 'declined') {
					<button
						type="button"
						class="group-button theme-focus"
						[disabled]="busy()"
						(click)="answer('declined')"
						translate
					>
						Decline
					</button>
				}
			} @else {
				<button
					type="button"
					class="group-button theme-focus"
					[disabled]="busy()"
					(click)="withdraw()"
					translate
				>
					Take back
				</button>
			}
			@if (side() === 'owner' && application().status === 'accepted') {
				@if (given(); as award) {
					<button
						type="button"
						class="group-button theme-focus"
						[disabled]="busy()"
						(click)="takeBack(award)"
						translate
					>
						Take the achievement back
					</button>
				} @else {
					<button
						type="button"
						class="group-button theme-focus"
						[disabled]="busy()"
						(click)="give()"
						translate
					>
						Confirm the practical skill
					</button>
				}
			}
		</div>
		@if (error()) {
			<p class="mt-3 font-semibold text-red-600 dark:text-red-400" role="alert" translate>
				Something went wrong. Please try again.
			</p>
		}
	`,
	host: { class: 'group-card block' },
})
export class ApplicationCardComponent {
	private readonly _work = inject(WorkService);
	private readonly _awards = inject(AwardsService);

	readonly application = input.required<Application>();
	/** Who looks at it. */
	readonly side = input.required<'student' | 'owner'>();
	/** For an owner: the business of the job, and the achievements of the student. */
	readonly business = input('');
	readonly awards = input<Award[]>([]);
	/** Something was saved: the lists have to be read again. */
	readonly changed = output<void>();

	protected readonly busy = signal(false);
	protected readonly error = signal(false);
	protected readonly status = computed(() => {
		const { from, status } = this.application();

		return statusTexts[this.side()][`${from}-${status}`];
	});
	/** The side that was asked answers. */
	protected readonly answers = computed(() => this.application().from !== this.side());
	protected readonly myContact = computed(() =>
		this.side() === 'student'
			? this.application().studentContact
			: this.application().ownerContact,
	);
	protected readonly theirContact = computed(() =>
		this.side() === 'student'
			? this.application().ownerContact
			: this.application().studentContact,
	);
	protected readonly contact = linkedSignal(() => this.myContact());
	protected readonly contactField = form(this.contact, (field) => maxLength(field, 200));
	/** The practical achievement this owner has given for this business. */
	protected readonly given = computed(() => {
		const id = this._awards.idOf(this._award());

		return this.awards().find((award) => award.id === id);
	});

	protected answer(status: 'accepted' | 'declined') {
		return this._run(() => this._work.change(this.application(), { status }));
	}

	protected share(event: Event) {
		event.preventDefault();

		if (this.contactField().invalid()) return;

		const contact = this.contact().trim();

		return this._run(() =>
			this._work.change(
				this.application(),
				this.side() === 'student' ? { studentContact: contact } : { ownerContact: contact },
			),
		);
	}

	protected withdraw() {
		return this._run(() => this._work.withdraw(this.application()));
	}

	protected give() {
		return this._run(() => this._awards.give(this._award(), this.application().jobId));
	}

	protected takeBack({ id }: Award) {
		return this._run(() => this._awards.takeBack(id));
	}

	private _award(): Omit<Award, 'id'> {
		const { uid, ownerUid } = this.application();

		return { uid, kind: 'owner', by: ownerUid, skill: this.business() };
	}

	private async _run(action: () => Promise<void>) {
		if (this.busy()) return;

		this.busy.set(true);
		this.error.set(false);

		try {
			await action();
			this.changed.emit();
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}
}
