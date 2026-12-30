import { Component, inject } from '@angular/core';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { AppCardComponent } from '../../components/app-card/app-card.component';
import { AppUsersService } from '../../feature/edudb/app-users.service';

@Component({
	imports: [AppCardComponent, TranslateDirective],
	template: `
		<div class="directory-page">
			<h1 class="sr-only" translate>Education apps</h1>
			<ul class="mt-8 catalog-grid">
				@for (app of apps(); track app.slug) {
					<li><app-app-card [app]="app" /></li>
				}
			</ul>
		</div>
	`,
})
export class AppsComponent {
	protected readonly apps = inject(AppUsersService).apps;
}
