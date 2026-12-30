import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, maxLength } from '@angular/forms/signals';
import { TranslateService } from '@wawjs/ngx-translate';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { FilterSelectComponent } from '../../components/filter-select/filter-select.component';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { apps } from '../../feature/edudb/edudb.data';
import {
	type AppPerson,
	PERSON_ROLE_LABELS,
	PERSON_ROLES,
	type PersonRole,
} from '../../feature/reports/report.models';
import { ReportsService } from '../../feature/reports/reports.service';

const EMPTY = { uid: '', name: '', photoUrl: '', role: 'lead' as string };

/** Admin: who is responsible for each app. They read and answer the messages of its learners in the inbox. */
@Component({
	imports: [AdminNavComponent, FilterSelectComponent, FormField, TranslateDirective],
	templateUrl: './admin-people.component.html',
})
export class AdminPeopleComponent {
	private readonly _reports = inject(ReportsService);
	private readonly _translate = inject(TranslateService);

	protected readonly appLabel = this._translate.translate('App');
	protected readonly appOptions = computed(() =>
		apps.map(({ slug, name }) => ({ value: slug, label: this._translate.translate(name)() })),
	);
	protected readonly roles = PERSON_ROLES;
	protected readonly roleLabels = PERSON_ROLE_LABELS;
	protected readonly app = signal(apps[0].slug);
	protected readonly people = signal<AppPerson[]>([]);
	protected readonly loaded = signal(false);
	protected readonly failed = signal(false);
	protected readonly busy = signal(false);
	protected readonly error = signal(false);
	protected readonly draft = signal({ ...EMPTY });
	protected readonly personForm = form(this.draft, (fields) => {
		maxLength(fields.name, 120);
		maxLength(fields.photoUrl, 2048);
	});
	protected readonly valid = computed(() => {
		const { uid, name, photoUrl } = this.draft();

		return (
			/^[A-Za-z0-9]{10,128}$/.test(uid.trim()) &&
			!!name.trim() &&
			name.length <= 120 &&
			/^(https:\/\/\S{1,2000})?$/.test(photoUrl.trim())
		);
	});

	constructor() {
		void this._load();
	}

	protected choose(app: string) {
		this.app.set(app);
		this.people.set([]);
		this.draft.set({ ...EMPTY });
		void this._load();
	}

	protected edit({ uid, name, photoUrl, role }: AppPerson) {
		this.draft.set({ uid, name, photoUrl, role });
	}

	protected save(event: Event) {
		event.preventDefault();

		if (!this.valid()) return;

		const draft = this.draft();

		void this._run(async () => {
			await this._reports.savePerson(this.app(), {
				uid: draft.uid.trim(),
				name: draft.name.trim(),
				photoUrl: draft.photoUrl.trim(),
				role: draft.role as PersonRole,
			});
			this.draft.set({ ...EMPTY });
		});
	}

	protected remove(person: AppPerson) {
		void this._run(() => this._reports.removePerson(this.app(), person.uid));
	}

	private async _run(action: () => Promise<void>) {
		if (this.busy()) return;
		this.busy.set(true);
		this.error.set(false);

		try {
			await action();
			await this._load();
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}

	private async _load() {
		const app = this.app();

		this.loaded.set(false);

		try {
			const people = await this._reports.people(app);

			if (this.app() !== app) return;
			this.people.set(people);
			this.failed.set(false);
		} catch {
			if (this.app() === app) this.failed.set(true);
		} finally {
			if (this.app() === app) this.loaded.set(true);
		}
	}
}
