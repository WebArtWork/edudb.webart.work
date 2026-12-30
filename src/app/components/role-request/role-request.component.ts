import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { form, FormField, maxLength, pattern, required, validate } from '@angular/forms/signals';
import {
	injectBusinessOptions,
	injectCategoryOptions,
	injectCityOptions,
} from '../../feature/edudb/options';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { RoleService } from '../../feature/roles/role.service';
import { CheckListComponent } from '../check-list/check-list.component';

type Kind = 'teacher' | 'owner';

/** The button that opens the form to become a teacher or a business owner. An admin answers the request. */
@Component({
	selector: 'app-role-request',
	imports: [CheckListComponent, FormField, TranslateDirective],
	template: `
		@for (line of answers(); track line) {
			<p class="mb-2 text-[var(--c-text)]" [translate]="line">{{ line }}</p>
		}
		@if (loading()) {
			<p class="text-[var(--c-text-muted)]" translate>Loading...</p>
		}
		@if (kinds().length) {
			<button
				type="button"
				class="action-link theme-focus mt-2 cursor-pointer"
				(click)="open()"
				[translate]="buttonText()"
			>
				{{ buttonText() }}
			</button>
		}
		<dialog
			#dialog
			class="role-dialog"
			aria-labelledby="role-request-title"
			(cancel)="busy() && $event.preventDefault()"
		>
			<h2
				id="role-request-title"
				class="text-xl font-bold text-[var(--c-text-strong)]"
				translate
			>
				A new role
			</h2>
			@if (kinds().length > 1) {
				<div class="tab-row mt-4">
					@for (item of kinds(); track item) {
						<button
							type="button"
							class="rating-tab theme-focus cursor-pointer"
							[attr.aria-pressed]="kind() === item"
							[disabled]="busy()"
							(click)="kind.set(item)"
							[translate]="names[item]"
						>
							{{ names[item] }}
						</button>
					}
				</div>
			}
			<form class="mt-5 grid gap-4" (submit)="send($event)">
				@if (kind() === 'teacher') {
					<fieldset>
						<legend
							class="mb-2 text-sm font-semibold text-[var(--c-text-strong)]"
							translate
						>
							What do you teach?
						</legend>
						<app-check-list
							[options]="categoryOptions()"
							[formField]="teacherForm.categories"
						/>
					</fieldset>
					<label class="form-field">
						<span translate>About your experience</span>
						<textarea
							class="theme-focus"
							rows="4"
							[formField]="teacherForm.about"
						></textarea>
					</label>
				} @else {
					<label class="form-field">
						<span translate>Company name</span>
						<input
							class="theme-focus"
							autocomplete="organization"
							[formField]="ownerForm.name"
						/>
					</label>
					<label class="form-field">
						<span translate>Business</span>
						<select class="theme-focus" [formField]="ownerForm.business">
							<option value="" translate>Choose</option>
							@for (option of businessOptions(); track option.value) {
								<option [value]="option.value">{{ option.label }}</option>
							}
						</select>
					</label>
					<label class="form-field">
						<span translate>City</span>
						<select class="theme-focus" [formField]="ownerForm.city">
							<option value="" translate>Choose</option>
							@for (option of cityOptions(); track option.value) {
								<option [value]="option.value">{{ option.label }}</option>
							}
						</select>
					</label>
					<label class="form-field">
						<span translate>About the company</span>
						<textarea
							class="theme-focus"
							rows="4"
							[formField]="ownerForm.about"
						></textarea>
					</label>
				}
				<p class="text-sm text-[var(--c-text-muted)]" translate>
					An admin reads the request. The answer appears in your profile.
				</p>
				@if (error()) {
					<p class="font-semibold text-red-600 dark:text-red-400" role="alert" translate>
						Something went wrong. Please try again.
					</p>
				}
				<div class="flex flex-wrap gap-2">
					<button
						type="submit"
						class="action-link theme-focus cursor-pointer disabled:cursor-default disabled:opacity-60"
						[disabled]="busy() || invalid()"
						translate
					>
						Send the request
					</button>
					<button
						type="button"
						class="group-button theme-focus"
						[disabled]="busy()"
						(click)="dialog.close()"
						translate
					>
						Cancel
					</button>
				</div>
			</form>
		</dialog>
	`,
	host: { class: 'block' },
})
export class RoleRequestComponent {
	private readonly _roles = inject(RoleService);
	private readonly _dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

	protected readonly names: Record<Kind, string> = {
		teacher: 'Teacher',
		owner: 'Business owner',
	};
	protected readonly categoryOptions = injectCategoryOptions();
	protected readonly businessOptions = injectBusinessOptions();
	protected readonly cityOptions = injectCityOptions();

	protected readonly kind = signal<Kind>('teacher');
	protected readonly busy = signal(false);
	protected readonly error = signal(false);

	protected readonly loading = computed(() => this._roles.request() === undefined);
	/** The roles the person has not asked for yet. */
	protected readonly kinds = computed<Kind[]>(() => [
		...(this._roles.request() === null ? (['teacher'] as const) : []),
		...(this._roles.ownerRequest() === null ? (['owner'] as const) : []),
	]);
	protected readonly buttonText = computed(() =>
		this.kinds().length > 1
			? 'Become a teacher or a business owner'
			: this.kinds()[0] === 'teacher'
				? 'Become a teacher'
				: 'Become a business owner',
	);
	/** What is known about the requests already sent. An approved one shows as the role itself. */
	protected readonly answers = computed(() => {
		const texts = {
			teacher: {
				pending: 'Your request to be a teacher is waiting for approval.',
				ignored: 'Your request to be a teacher was not approved.',
			},
			owner: {
				pending: 'Your request to be a business owner is waiting for approval.',
				ignored: 'Your request to be a business owner was not approved.',
			},
		};

		return (['teacher', 'owner'] as const).flatMap((kind) => {
			const status = (kind === 'teacher' ? this._roles.request() : this._roles.ownerRequest())
				?.status;

			return status === 'pending' || status === 'ignored' ? [texts[kind][status]] : [];
		});
	});

	/** The rules of the database check the same. */
	protected readonly teacherForm = form(
		signal({ categories: [] as string[], about: '' }),
		(fields) => {
			validate(fields.categories, ({ value }) =>
				value().length >= 1 && value().length <= 20 ? undefined : { kind: 'categories' },
			);
			maxLength(fields.about, 2000);
		},
	);
	protected readonly ownerForm = form(
		signal({ name: '', business: '', city: '', about: '' }),
		(fields) => {
			required(fields.name);
			pattern(fields.name, /\S/);
			maxLength(fields.name, 120);
			required(fields.business);
			required(fields.city);
			maxLength(fields.about, 2000);
		},
	);
	protected readonly invalid = computed(() =>
		this.kind() === 'teacher' ? this.teacherForm().invalid() : this.ownerForm().invalid(),
	);

	protected open() {
		this.kind.set(this.kinds()[0]);
		this.error.set(false);
		this._dialog().nativeElement.showModal();
	}

	protected async send(event: Event) {
		event.preventDefault();

		if (this.invalid() || this.busy()) return;

		this.busy.set(true);
		this.error.set(false);

		try {
			if (this.kind() === 'teacher') {
				const { categories, about } = this.teacherForm().value();

				await this._roles.requestTeacher({ categories, about: about.trim() });
			} else {
				const { name, about, ...rest } = this.ownerForm().value();

				await this._roles.requestOwner({ ...rest, name: name.trim(), about: about.trim() });
			}
			this._dialog().nativeElement.close();
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}
}
