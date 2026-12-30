import { DOCUMENT } from '@angular/common';
import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { form, FormField, max, maxLength, min, required, validate } from '@angular/forms/signals';
import { TranslateService } from '@wawjs/ngx-translate';
import { StudentLinkComponent } from '../student-link/student-link.component';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { GroupFactsComponent } from '../../components/group-facts/group-facts.component';
import { categories, type Teacher } from '../../feature/edudb/edudb.data';
import {
	levelNames,
	levelsOf,
	type Group,
	type GroupDraft,
	type GroupMember,
	type MemberStatus,
} from '../../feature/groups/group.models';
import { GroupsService } from '../../feature/groups/groups.service';
import { AwardsService } from '../../feature/work/awards.service';
import type { Award } from '../../feature/work/work.models';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const wholeNumber = (value: number | null) =>
	Number.isInteger(value) ? undefined : { kind: 'wholeNumber' };

/** The form: a box for each weekday from Monday, and the private text on how to attend. */
interface GroupForm extends Omit<GroupDraft, 'days' | 'duration' | 'seats'> {
	days: boolean[];
	duration: number | null;
	seats: number | null;
	details: string;
}

/** What each field needs, in the order of the form. */
const fieldProblems = [
	['title', 'The title is required, up to 120 characters.'],
	['days', 'Choose at least one day.'],
	['time', 'Set the time when a lesson starts.'],
	['duration', 'A lesson lasts from 15 to 300 minutes.'],
	['startsOn', 'Set the first day.'],
	['endsOn', 'Set the last day, not before the first one.'],
	['seats', 'Seats: not fewer than the accepted students, up to 100.'],
	['details', 'How to attend: up to 1000 characters.'],
] as const;

const emptyForm = (category: string): GroupForm => ({
	title: '',
	category,
	level: levelsOf(category)[0],
	format: 'online',
	days: weekdays.map(() => false),
	time: '17:00',
	duration: 60,
	startsOn: '',
	endsOn: '',
	seats: 8,
	open: true,
	details: '',
});

/** The group classes of a teacher, for the teacher or an admin: create, change, delete, and answer the requests to join. */
@Component({
	selector: 'app-own-groups',
	imports: [FormField, GroupFactsComponent, StudentLinkComponent, TranslateDirective],
	template: `
		<h2 class="page-section-title mb-3 text-2xl font-bold" translate>Group classes</h2>
		@if (groups.error() || requests.error()) {
			<p class="text-[var(--c-text-muted)]" role="alert" translate>
				Could not load the list. Try again later.
			</p>
		} @else {
			<ul class="grid gap-3">
				@for (group of list(); track group.id) {
					<li class="group-card">
						<app-group-facts [group]="group" />
						@if (!group.open) {
							<p class="mt-3 text-sm text-[var(--c-text-muted)]" translate>
								This group is not taking new students.
							</p>
						}
						@if (requestsOf(group.id); as people) {
							@if (people.length) {
								<h4 class="mt-5 font-bold text-[var(--c-text-strong)]" translate>
									Students
								</h4>
								<ul class="mt-2 grid gap-2">
									@for (person of people; track person.uid) {
										<li class="flex flex-wrap items-center gap-2">
											<span
												class="mr-auto min-w-0 break-words text-[var(--c-text)]"
											>
												<app-student-link
													[uid]="person.uid"
													[name]="person.name"
												/>
												<span
													class="text-sm text-[var(--c-text-muted)]"
													[translate]="statusNames[person.status]"
													>{{ statusNames[person.status] }}</span
												>
											</span>
											@if (person.status !== 'accepted') {
												<button
													type="button"
													class="group-button theme-focus"
													[disabled]="
														busy() || group.taken >= group.seats
													"
													(click)="answer(person, 'accepted')"
													translate
												>
													Accept
												</button>
											}
											@if (person.status === 'accepted' && group.category) {
												<button
													type="button"
													class="group-button theme-focus"
													[disabled]="busy() || !awards.hasValue()"
													(click)="confirmSkill(person, group)"
													[translate]="
														awardOf(person, group)
															? 'Take the achievement back'
															: 'Confirm the skill'
													"
												>
													{{
														awardOf(person, group)
															? 'Take the achievement back'
															: 'Confirm the skill'
													}}
												</button>
											}
											@if (person.status !== 'declined') {
												<button
													type="button"
													class="group-button theme-focus"
													[disabled]="busy()"
													(click)="answer(person, 'declined')"
													[translate]="
														person.status === 'accepted'
															? 'Remove from the group'
															: 'Decline'
													"
												>
													{{
														person.status === 'accepted'
															? 'Remove from the group'
															: 'Decline'
													}}
												</button>
											}
										</li>
									}
								</ul>
							}
						}
						<div class="mt-5 flex flex-wrap gap-2">
							<button
								type="button"
								class="group-button theme-focus"
								[disabled]="busy()"
								(click)="edit(group)"
								translate
							>
								Edit
							</button>
							<button
								type="button"
								class="group-button theme-focus"
								[disabled]="busy()"
								(click)="
									confirming() === group.id
										? remove(group)
										: confirming.set(group.id)
								"
								[translate]="
									confirming() === group.id ? 'Confirm delete' : 'Delete'
								"
							>
								{{ confirming() === group.id ? 'Confirm delete' : 'Delete' }}
							</button>
						</div>
					</li>
				} @empty {
					<li class="text-[var(--c-text-muted)]">
						@if (groups.isLoading()) {
							<span translate>Loading...</span>
						} @else {
							<span translate>No group classes yet.</span>
						}
					</li>
				}
			</ul>
		}
		@if (awards.error()) {
			<p class="mt-3 text-[var(--c-text-muted)]" role="alert">
				<span translate>Could not load the achievements.</span>
				<button
					type="button"
					class="text-link theme-focus ml-2 min-h-11 cursor-pointer"
					(click)="awards.reload()"
					translate
				>
					Try again
				</button>
			</p>
		}
		@if (error()) {
			<p class="mt-3 font-semibold text-red-600 dark:text-red-400" role="alert" translate>
				Something went wrong. Please try again.
			</p>
		}

		@if (editorOpen()) {
			<form class="group-card mt-6 grid gap-4 sm:grid-cols-2" (submit)="save($event)">
				<h3
					class="text-lg font-bold text-[var(--c-text-strong)] sm:col-span-2"
					[translate]="editing() ? 'Edit the group' : 'New group'"
				>
					{{ editing() ? 'Edit the group' : 'New group' }}
				</h3>
				<label class="form-field sm:col-span-2">
					<span translate>Title</span>
					<input class="theme-focus" autocomplete="off" [formField]="groupForm.title" />
				</label>
				<label class="form-field">
					<span translate>Category</span>
					<select
						class="theme-focus"
						[formField]="groupForm.category"
						(change)="fitLevel()"
					>
						@for (category of categoryOptions(); track category.value) {
							<option [value]="category.value">
								{{ category.label }}
							</option>
						}
					</select>
				</label>
				<label class="form-field">
					<span translate>Level</span>
					<select class="theme-focus" [formField]="groupForm.level">
						@for (level of levelOptions(); track level.value) {
							<option [value]="level.value">
								{{ level.label }}
							</option>
						}
					</select>
				</label>
				<fieldset class="sm:col-span-2">
					<legend
						class="mb-2 text-sm font-semibold text-[var(--c-text-strong)]"
						translate
					>
						Days
					</legend>
					<div class="flex flex-wrap gap-2">
						@for (day of weekdays; track day; let index = $index) {
							<label class="group-button theme-interactive flex items-center gap-2">
								<input type="checkbox" [formField]="groupForm.days[index]" />
								<span [translate]="day">{{ day }}</span>
							</label>
						}
					</div>
				</fieldset>
				<label class="form-field">
					<span translate>Starts at (Kyiv time)</span>
					<input class="theme-focus" type="time" [formField]="groupForm.time" />
				</label>
				<label class="form-field">
					<span translate>Length of a lesson, minutes</span>
					<input class="theme-focus" type="number" [formField]="groupForm.duration" />
				</label>
				<label class="form-field">
					<span translate>First day</span>
					<input class="theme-focus" type="date" [formField]="groupForm.startsOn" />
				</label>
				<label class="form-field">
					<span translate>Last day</span>
					<input
						class="theme-focus"
						type="date"
						[min]="model().startsOn"
						[formField]="groupForm.endsOn"
					/>
				</label>
				<label class="form-field">
					<span translate>Format</span>
					<select class="theme-focus" [formField]="groupForm.format">
						<option value="online" translate>Online</option>
						<option value="place" translate>In person</option>
					</select>
				</label>
				<label class="form-field">
					<span translate>Seats</span>
					<input class="theme-focus" type="number" [formField]="groupForm.seats" />
				</label>
				<label class="form-field sm:col-span-2">
					<span translate>How to attend</span>
					<textarea
						class="theme-focus"
						rows="3"
						[formField]="groupForm.details"
					></textarea>
					<span class="text-xs font-normal text-[var(--c-text-muted)]" translate>
						The link to the lesson or the address. Only the students you accept see it.
					</span>
				</label>
				<label class="flex min-h-11 items-center gap-2 text-[var(--c-text)] sm:col-span-2">
					<input type="checkbox" [formField]="groupForm.open" />
					<span translate>Take new students</span>
				</label>
				<ul
					class="grid gap-1 text-sm font-semibold text-red-600 empty:hidden dark:text-red-400 sm:col-span-2"
					aria-live="polite"
				>
					@for (problem of problems(); track problem) {
						<li [translate]="problem">{{ problem }}</li>
					}
				</ul>
				<div class="flex flex-wrap gap-2 sm:col-span-2">
					<button
						type="submit"
						class="action-link theme-focus cursor-pointer disabled:cursor-default disabled:opacity-60"
						[disabled]="groupForm().invalid() || busy()"
						translate
					>
						Save
					</button>
					<button
						type="button"
						class="group-button theme-focus"
						[disabled]="busy()"
						(click)="editorOpen.set(false)"
						translate
					>
						Cancel
					</button>
				</div>
			</form>
		} @else {
			<button
				type="button"
				class="action-link theme-focus mt-6 cursor-pointer disabled:cursor-default disabled:opacity-60"
				[disabled]="busy()"
				(click)="add()"
				translate
			>
				Add a group
			</button>
		}
	`,
	host: { class: 'block', '(document:visibilitychange)': 'refresh()' },
})
export class OwnGroupsComponent {
	private readonly _document = inject(DOCUMENT);
	private readonly _awards = inject(AwardsService);
	private readonly _groups = inject(GroupsService);
	private readonly _translate = inject(TranslateService);

	readonly teacher = input.required<Teacher>();

	protected readonly weekdays = weekdays;
	protected readonly statusNames: Record<MemberStatus, string> = {
		pending: 'waits for your answer',
		accepted: 'in the group',
		declined: 'declined',
	};
	protected readonly groups = resource({
		params: () => this.teacher(),
		loader: ({ params }) => this._groups.ofTeacher(params),
	});
	protected readonly requests = resource({
		params: () => this.teacher(),
		loader: ({ params }) => this._groups.requests(params),
	});
	protected readonly list = computed(() => (this.groups.hasValue() ? this.groups.value() : []));

	/** The achievements the teacher gave. */
	protected readonly awards = resource({
		params: () => (this.requests.hasValue() ? this.requests.value() : undefined),
		loader: ({ params }) =>
			params.length ? this._awards.givenBy(params[0].ownerUid) : Promise.resolve([]),
	});

	protected readonly editorOpen = signal(false);
	protected readonly model = signal<GroupForm>(emptyForm(''));
	/** The group in the form, or `null` for a new one. */
	protected readonly editing = signal<Group | null>(null);
	protected readonly confirming = signal('');
	protected readonly busy = signal(false);
	protected readonly error = signal(false);

	/** The teacher's own categories, or all of them while the page has none. */
	protected readonly categoryOptions = computed(() => {
		const own = categories.filter(
			({ slug }) =>
				this.teacher().categories.includes(slug) || slug === this.editing()?.category,
		);

		return (own.length ? own : categories).map(({ slug, name }) => ({
			value: slug,
			label: this._translate.translate(name)(),
		}));
	});
	protected readonly levelOptions = computed(() =>
		levelsOf(this.model().category).map((value) => ({
			value,
			label: this._translate.translate(levelNames[value])(),
		})),
	);
	/** The accepted students keep their seats, also one accepted while the form is open. */
	protected readonly minSeats = computed(() => {
		const id = this.editing()?.id;

		return Math.max(1, this.list().find((group) => group.id === id)?.taken ?? 0);
	});
	/** The rules of the database check the same. */
	protected readonly groupForm = form(this.model, (fields) => {
		required(fields.title);
		validate(fields.title, ({ value }) => (value().trim() ? undefined : { kind: 'blank' }));
		maxLength(fields.title, 120);
		validate(fields.days, ({ value }) =>
			value().includes(true) ? undefined : { kind: 'noDays' },
		);
		required(fields.time);
		required(fields.duration);
		min(fields.duration, 15);
		max(fields.duration, 300);
		validate(fields.duration, ({ value }) => wholeNumber(value()));
		required(fields.startsOn);
		required(fields.endsOn);
		validate(fields.endsOn, ({ value, valueOf }) =>
			value() >= valueOf(fields.startsOn) ? undefined : { kind: 'endsBeforeStart' },
		);
		required(fields.seats);
		min(fields.seats, () => this.minSeats());
		max(fields.seats, 100);
		validate(fields.seats, ({ value }) => wholeNumber(value()));
		maxLength(fields.details, 1000);
	});

	/** What to correct in the fields the teacher has already changed or left. */
	protected readonly problems = computed(() =>
		fieldProblems
			.filter(([name]) => {
				const field = this.groupForm[name]();

				return field.invalid() && (field.dirty() || field.touched());
			})
			.map(([, text]) => text),
	);

	/** The teacher is back on the page: new requests may have come. An action reloads both lists when it ends. */
	protected refresh() {
		if (this._document.hidden || this.busy()) return;

		this.groups.reload();
		this.requests.reload();
	}

	protected requestsOf(groupId: string): GroupMember[] {
		return this.requests.hasValue()
			? this.requests.value().filter((item) => item.groupId === groupId)
			: [];
	}

	/** Another category can have other levels. */
	protected fitLevel() {
		const levels = levelsOf(this.model().category);

		if (!levels.includes(this.model().level))
			this.model.update((model) => ({ ...model, level: levels[0] }));
	}

	protected add() {
		this.editing.set(null);
		this.model.set(emptyForm(this.categoryOptions()[0].value));
		this.groupForm().reset();
		this.editorOpen.set(true);
	}

	protected edit(group: Group) {
		return this._run(async () => {
			const {
				title,
				category,
				level,
				format,
				days,
				time,
				duration,
				startsOn,
				endsOn,
				seats,
				open,
			} = group;

			// read first: saving without it would erase the link
			const details = await this._groups.howToAttend(group.id);

			this.editing.set(group);
			this.model.set({
				title,
				category,
				level,
				format,
				days: weekdays.map((_, index) => days.includes(index + 1)),
				time,
				duration,
				startsOn,
				endsOn,
				seats,
				open,
				details,
			});
			this.groupForm().reset();
			this.editorOpen.set(true);
		});
	}

	protected save(event: Event) {
		event.preventDefault();

		if (this.groupForm().invalid()) return;

		const { details, days, duration, seats, title, ...rest } = this.model();
		const draft: GroupDraft = {
			...rest,
			title: title.trim(),
			days: weekdays.flatMap((_, index) => (days[index] ? [index + 1] : [])),
			duration: duration ?? 0,
			seats: seats ?? 0,
		};

		void this._run(async () => {
			await this._groups.save(this.teacher(), draft, details.trim(), this.editing()?.id);
			this.editorOpen.set(false);
		});
	}

	protected answer(member: GroupMember, status: MemberStatus) {
		return this._run(() => this._groups.answer(member, status));
	}

	/** The theoretical achievement this teacher has given for the category of the group. */
	protected awardOf(person: GroupMember, group: Group): Award | undefined {
		const id = this._awards.idOf(this._award(person, group));

		return this.awards.hasValue()
			? this.awards.value().find((award) => award.id === id)
			: undefined;
	}

	protected confirmSkill(person: GroupMember, group: Group) {
		const given = this.awardOf(person, group);

		return this._run(() =>
			given
				? this._awards.takeBack(given.id)
				: this._awards.give(this._award(person, group), group.id),
		);
	}

	private _award({ uid, ownerUid }: GroupMember, { category }: Group): Omit<Award, 'id'> {
		return { uid, kind: 'teacher', by: ownerUid, skill: category };
	}

	protected remove(group: Group) {
		return this._run(async () => {
			await this._groups.remove(group);
			this.confirming.set('');
			if (this.editing()?.id === group.id) this.editorOpen.set(false);
		});
	}

	private async _run(action: () => Promise<void>) {
		this.busy.set(true);
		this.error.set(false);

		try {
			await action();
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
			this.groups.reload();
			this.requests.reload();
		}
	}
}
