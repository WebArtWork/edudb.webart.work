import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { form, FormField, maxLength, pattern, required, validate } from '@angular/forms/signals';
import type { Teacher } from '../../feature/edudb/edudb.data';
import { injectCategoryOptions } from '../../feature/edudb/options';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { TeachersService } from '../../feature/teachers/teachers.service';
import { CheckListComponent } from '../check-list/check-list.component';

/** The rules accept as many. */
const MAX_CATEGORIES = 20;

/** What each field needs, in the order of the form. */
const fieldProblems = [
	['name', 'The name is required, up to 120 characters.'],
	['categories', 'Choose from 1 to 20 categories.'],
	['short', 'In one sentence: up to 300 characters.'],
	['bio', 'About the teacher: up to 4000 characters.'],
] as const;

/** The categories and the public texts of a teacher. The teacher changes their own page, an admin any of them. */
@Component({
	selector: 'app-teacher-form',
	imports: [CheckListComponent, FormField, TranslateDirective],
	template: `
		<form class="group-card" (submit)="save($event)">
			<!-- closed while it saves: the saved texts replace what is in the form -->
			<fieldset class="grid min-w-0 gap-5" [disabled]="busy()">
				<label class="form-field">
					<span translate>Full name</span>
					<input class="theme-focus" autocomplete="off" [formField]="teacherForm.name" />
				</label>
				<fieldset>
					<legend class="text-sm font-semibold text-[var(--c-text-strong)]" translate>
						Categories
					</legend>
					<p class="mb-3 mt-1 text-sm text-[var(--c-text-muted)]" translate>
						The page and the group classes show in these categories.
					</p>
					<app-check-list
						[options]="categoryOptions()"
						[formField]="teacherForm.categories"
					/>
				</fieldset>
				<label class="form-field">
					<span translate>In one sentence</span>
					<input class="theme-focus" autocomplete="off" [formField]="teacherForm.short" />
				</label>
				<label class="form-field">
					<span translate>About the teacher</span>
					<textarea class="theme-focus" rows="6" [formField]="teacherForm.bio"></textarea>
				</label>
				<ul
					class="grid gap-1 text-sm font-semibold text-red-600 empty:hidden dark:text-red-400"
					aria-live="polite"
				>
					@for (problem of problems(); track problem) {
						<li [translate]="problem">{{ problem }}</li>
					}
				</ul>
				<div class="flex flex-wrap items-center gap-3">
					<button
						type="submit"
						class="action-link theme-focus cursor-pointer disabled:cursor-default disabled:opacity-60"
						[disabled]="teacherForm().invalid() || busy()"
						translate
					>
						Save
					</button>
					<span role="status">
						@if (saved()) {
							<span class="text-sm font-semibold text-[var(--c-text-muted)]" translate
								>Saved</span
							>
						}
					</span>
				</div>
				@if (error()) {
					<p class="font-semibold text-red-600 dark:text-red-400" role="alert" translate>
						Something went wrong. Please try again.
					</p>
				}
			</fieldset>
		</form>
	`,
	host: { class: 'block', '(input)': 'saved.set(false)' },
})
export class TeacherFormComponent {
	private readonly _teachers = inject(TeachersService);

	readonly teacher = input.required<Teacher>();

	protected readonly categoryOptions = injectCategoryOptions();
	protected readonly busy = signal(false);
	protected readonly saved = signal(false);
	protected readonly error = signal(false);

	protected readonly model = linkedSignal(() => {
		const { name, short, bio, categories } = this.teacher();

		return { name, short, bio, categories };
	});
	/** The rules of the database check the same. */
	protected readonly teacherForm = form(this.model, (fields) => {
		required(fields.name);
		pattern(fields.name, /\S/);
		maxLength(fields.name, 120);
		maxLength(fields.short, 300);
		maxLength(fields.bio, 4000);
		validate(fields.categories, ({ value }) => {
			const { length } = value();

			return length >= 1 && length <= MAX_CATEGORIES ? undefined : { kind: 'categories' };
		});
	});
	/** What to correct in the fields already changed or left. */
	protected readonly problems = computed(() =>
		fieldProblems
			.filter(([name]) => {
				const field = this.teacherForm[name]();

				return field.invalid() && (field.dirty() || field.touched());
			})
			.map(([, text]) => text),
	);

	protected async save(event: Event) {
		event.preventDefault();

		if (this.teacherForm().invalid() || this.busy()) return;

		const { name, short, bio, categories } = this.model();

		this.busy.set(true);
		this.error.set(false);
		this.saved.set(false);

		try {
			await this._teachers.save(this.teacher().slug, {
				name: name.trim(),
				short: short.trim(),
				bio: bio.trim(),
				categories,
			});
			this.teacherForm().reset();
			this.saved.set(true);
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}
}
