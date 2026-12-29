import { Component, computed, inject, input, resource, signal } from '@angular/core';
import { TranslateDirective, TranslateService } from '@wawjs/ngx-translate';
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

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const emptyDraft = (category: string): GroupDraft => ({
	title: '',
	category,
	level: levelsOf(category)[0],
	format: 'online',
	days: [],
	time: '17:00',
	duration: 60,
	startsOn: '',
	endsOn: '',
	seats: 8,
	open: true,
});

/** The teacher's group classes: create, change, delete, and answer the requests to join. */
@Component({
	selector: 'app-own-groups',
	imports: [GroupFactsComponent, TranslateDirective],
	template: `
		<h2 class="page-section-title mb-3 text-2xl font-bold" translate>Your group classes</h2>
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
								<h4 class="mt-5 font-bold text-[var(--c-text-strong)]" translate>Students</h4>
								<ul class="mt-2 grid gap-2">
									@for (person of people; track person.uid) {
										<li class="flex flex-wrap items-center gap-2">
											<span class="mr-auto min-w-0 break-words text-[var(--c-text)]">
												{{ person.name }}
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
													[disabled]="busy() || group.taken >= group.seats"
													(click)="answer(person, 'accepted')"
													translate
												>
													Accept
												</button>
											}
											@if (person.status !== 'declined') {
												<button
													type="button"
													class="group-button theme-focus"
													[disabled]="busy()"
													(click)="answer(person, 'declined')"
													[translate]="person.status === 'accepted' ? 'Remove from the group' : 'Decline'"
												>
													{{ person.status === 'accepted' ? 'Remove from the group' : 'Decline' }}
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
								(click)="confirming() === group.id ? remove(group) : confirming.set(group.id)"
								[translate]="confirming() === group.id ? 'Confirm delete' : 'Delete'"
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
							<span translate>You have no group classes yet.</span>
						}
					</li>
				}
			</ul>
		}
		@if (error()) {
			<p class="mt-3 font-semibold text-red-600 dark:text-red-400" role="alert" translate>
				Something went wrong. Please try again.
			</p>
		}

		@if (draft(); as value) {
			<form class="group-card mt-6 grid gap-4 sm:grid-cols-2" (submit)="save($event)">
				<h3
					class="text-lg font-bold text-[var(--c-text-strong)] sm:col-span-2"
					[translate]="editing() ? 'Edit the group' : 'New group'"
				>
					{{ editing() ? 'Edit the group' : 'New group' }}
				</h3>
				<label class="form-field sm:col-span-2">
					<span translate>Title</span>
					<input
						class="theme-focus"
						required
						maxlength="120"
						autocomplete="off"
						[value]="value.title"
						(input)="set({ title: $any($event.target).value })"
					/>
				</label>
				<label class="form-field">
					<span translate>Category</span>
					<select class="theme-focus" (change)="setCategory($any($event.target).value)">
						@for (category of categoryOptions(); track category.value) {
							<option [value]="category.value" [selected]="category.value === value.category">
								{{ category.label }}
							</option>
						}
					</select>
				</label>
				<label class="form-field">
					<span translate>Level</span>
					<select class="theme-focus" (change)="set({ level: $any($event.target).value })">
						@for (level of levelOptions(); track level.value) {
							<option [value]="level.value" [selected]="level.value === value.level">
								{{ level.label }}
							</option>
						}
					</select>
				</label>
				<fieldset class="sm:col-span-2">
					<legend class="mb-2 text-sm font-semibold text-[var(--c-text-strong)]" translate>
						Days
					</legend>
					<div class="flex flex-wrap gap-2">
						@for (day of weekdays; track day; let index = $index) {
							<label class="group-button theme-interactive flex items-center gap-2">
								<input
									type="checkbox"
									[checked]="value.days.includes(index + 1)"
									(change)="toggleDay(index + 1)"
								/>
								<span [translate]="day">{{ day }}</span>
							</label>
						}
					</div>
				</fieldset>
				<label class="form-field">
					<span translate>Starts at (Kyiv time)</span>
					<input
						class="theme-focus"
						type="time"
						required
						[value]="value.time"
						(input)="set({ time: $any($event.target).value })"
					/>
				</label>
				<label class="form-field">
					<span translate>Length of a lesson, minutes</span>
					<input
						class="theme-focus"
						type="number"
						required
						min="15"
						max="300"
						[value]="value.duration"
						(input)="set({ duration: $any($event.target).valueAsNumber })"
					/>
				</label>
				<label class="form-field">
					<span translate>First day</span>
					<input
						class="theme-focus"
						type="date"
						required
						[value]="value.startsOn"
						(input)="set({ startsOn: $any($event.target).value })"
					/>
				</label>
				<label class="form-field">
					<span translate>Last day</span>
					<input
						class="theme-focus"
						type="date"
						required
						[min]="value.startsOn"
						[value]="value.endsOn"
						(input)="set({ endsOn: $any($event.target).value })"
					/>
				</label>
				<label class="form-field">
					<span translate>Format</span>
					<select class="theme-focus" (change)="set({ format: $any($event.target).value })">
						<option value="online" [selected]="value.format === 'online'" translate>Online</option>
						<option value="place" [selected]="value.format === 'place'" translate>In person</option>
					</select>
				</label>
				<label class="form-field">
					<span translate>Seats</span>
					<input
						class="theme-focus"
						type="number"
						required
						[min]="minSeats()"
						max="100"
						[value]="value.seats"
						(input)="set({ seats: $any($event.target).valueAsNumber })"
					/>
				</label>
				<label class="form-field sm:col-span-2">
					<span translate>How to attend</span>
					<textarea
						class="theme-focus"
						rows="3"
						maxlength="1000"
						[value]="details()"
						(input)="details.set($any($event.target).value)"
					></textarea>
					<span class="text-xs font-normal text-[var(--c-text-muted)]" translate>
						The link to the lesson or the address. Only the students you accept see it.
					</span>
				</label>
				<label class="flex min-h-11 items-center gap-2 text-[var(--c-text)] sm:col-span-2">
					<input
						type="checkbox"
						[checked]="value.open"
						(change)="set({ open: $any($event.target).checked })"
					/>
					<span translate>Take new students</span>
				</label>
				<div class="flex flex-wrap gap-2 sm:col-span-2">
					<button
						type="submit"
						class="action-link theme-focus cursor-pointer disabled:cursor-default disabled:opacity-60"
						[disabled]="!valid() || busy()"
						translate
					>
						Save
					</button>
					<button type="button" class="group-button theme-focus" (click)="draft.set(null)" translate>
						Cancel
					</button>
				</div>
			</form>
		} @else {
			<button type="button" class="action-link theme-focus mt-6 cursor-pointer" (click)="add()" translate>
				Add a group
			</button>
		}
	`,
	host: { class: 'block' },
})
export class OwnGroupsComponent {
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
	protected readonly requests = resource({ loader: () => this._groups.requests() });
	protected readonly list = computed(() => (this.groups.hasValue() ? this.groups.value() : []));

	protected readonly draft = signal<GroupDraft | null>(null);
	protected readonly details = signal('');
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
		levelsOf(this.draft()?.category ?? '').map((value) => ({
			value,
			label: this._translate.translate(levelNames[value])(),
		})),
	);
	/** The accepted students keep their seats. */
	protected readonly minSeats = computed(() => Math.max(1, this.editing()?.taken ?? 0));
	protected readonly valid = computed(() => {
		const draft = this.draft();

		return (
			!!draft &&
			!!draft.title.trim() &&
			draft.days.length > 0 &&
			!!draft.time &&
			Number.isInteger(draft.duration) &&
			draft.duration >= 15 &&
			draft.duration <= 300 &&
			!!draft.startsOn &&
			draft.endsOn >= draft.startsOn &&
			Number.isInteger(draft.seats) &&
			draft.seats >= this.minSeats() &&
			draft.seats <= 100
		);
	});

	protected requestsOf(groupId: string): GroupMember[] {
		return this.requests.hasValue()
			? this.requests.value().filter((item) => item.groupId === groupId)
			: [];
	}

	protected set(change: Partial<GroupDraft>) {
		this.draft.update((draft) => draft && { ...draft, ...change });
	}

	protected setCategory(category: string) {
		const levels = levelsOf(category);
		const level = this.draft()?.level ?? '';

		this.set({ category, level: levels.includes(level) ? level : levels[0] });
	}

	protected toggleDay(day: number) {
		const days = this.draft()?.days ?? [];

		this.set({
			days: days.includes(day) ? days.filter((item) => item !== day) : [...days, day].sort(),
		});
	}

	protected add() {
		this.editing.set(null);
		this.details.set('');
		this.draft.set(emptyDraft(this.categoryOptions()[0].value));
	}

	protected edit(group: Group) {
		return this._run(async () => {
			const { title, category, level, format, days, time, duration, startsOn, endsOn, seats, open } =
				group;

			// read first: saving without it would erase the link
			this.details.set(await this._groups.howToAttend(group.id));
			this.editing.set(group);
			this.draft.set({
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
			});
		});
	}

	protected save(event: Event) {
		event.preventDefault();

		const draft = this.draft();

		if (!draft || !this.valid()) return;

		void this._run(async () => {
			await this._groups.save(
				this.teacher(),
				{ ...draft, title: draft.title.trim() },
				this.details().trim(),
				this.editing()?.id,
			);
			this.draft.set(null);
		});
	}

	protected answer(member: GroupMember, status: MemberStatus) {
		return this._run(() => this._groups.answer(member, status));
	}

	protected remove(group: Group) {
		return this._run(async () => {
			await this._groups.remove(group.id);
			this.confirming.set('');
			if (this.editing()?.id === group.id) this.draft.set(null);
		});
	}

	private async _run(action: () => Promise<void>) {
		this.busy.set(true);
		this.error.set(false);

		try {
			await action();
			this.groups.reload();
			this.requests.reload();
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}
}
