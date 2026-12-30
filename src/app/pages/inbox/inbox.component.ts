import { Component, computed, inject, signal } from '@angular/core';
import { TranslateService } from '@wawjs/ngx-translate';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { FilterSelectComponent } from '../../components/filter-select/filter-select.component';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import { AuthService } from '../../feature/auth/auth.service';
import { apps } from '../../feature/edudb/edudb.data';
import {
	type AppPerson,
	type Report,
	REPORT_KIND_LABELS,
	REPORT_STATUS_LABELS,
} from '../../feature/reports/report.models';
import { ReportsService } from '../../feature/reports/reports.service';
import { ReportThreadComponent } from '../../shared/report-thread/report-thread.component';

/** The messages of learners, for the people responsible for an app. Everyone sees only their own apps. */
@Component({
	imports: [AdminNavComponent, FilterSelectComponent, ReportThreadComponent, TranslateDirective],
	templateUrl: './inbox.component.html',
})
export class InboxComponent {
	private readonly _reports = inject(ReportsService);
	private readonly _translate = inject(TranslateService);

	protected readonly kinds = REPORT_KIND_LABELS;
	protected readonly statuses = REPORT_STATUS_LABELS;
	/** The code an admin needs to make this person responsible for an app. */
	protected readonly uid = inject(AuthService).user()?.uid ?? '';
	protected readonly myApps = signal<typeof apps>([]);
	protected readonly app = signal('');
	protected readonly reports = signal<Report[]>([]);
	protected readonly people = signal<AppPerson[]>([]);
	protected readonly selectedId = signal('');
	/** Shows the answered and the closed ones too. */
	protected readonly all = signal(false);
	protected readonly loading = signal(true);
	protected readonly failed = signal(false);

	protected readonly appLabel = this._translate.translate('App');
	protected readonly appOptions = computed(() =>
		this.myApps().map(({ slug, name }) => ({
			value: slug,
			label: this._translate.translate(name)(),
		})),
	);
	protected readonly shown = computed(() =>
		this.all() ? this.reports() : this.reports().filter((report) => report.status === 'open'),
	);
	/** Stays open after it was answered, when the list no longer shows it. */
	protected readonly selected = computed(() =>
		this.reports().find((report) => report.id === this.selectedId()),
	);

	constructor() {
		void this._start();
	}

	protected choose(app: string) {
		this.app.set(app);
		this.selectedId.set('');
		this.reports.set([]);
		this.people.set([]);
		void this.load();
	}

	protected async load() {
		const app = this.app();

		this.loading.set(true);

		try {
			const [reports, people] = await Promise.all([
				this._reports.ofApp(app),
				this._reports.people(app),
			]);

			if (this.app() !== app) return;
			this.reports.set(reports);
			this.people.set(people);
			this.failed.set(false);
		} catch {
			if (this.app() === app) this.failed.set(true);
		} finally {
			if (this.app() === app) this.loading.set(false);
		}
	}

	private async _start() {
		try {
			const mine = await this._reports.myApps();

			this.myApps.set(apps.filter((app) => mine.includes(app.slug)));
			if (mine.length) this.choose(mine[0]);
			else this.loading.set(false);
		} catch {
			this.failed.set(true);
			this.loading.set(false);
		}
	}
}
