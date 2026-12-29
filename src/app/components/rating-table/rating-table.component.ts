import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '@wawjs/ngx-translate';
import { hueOf } from '../../feature/edudb/edudb.queries';
import type { RatingRow } from '../../feature/edudb/rating.data';

@Component({
	selector: 'app-rating-table',
	imports: [RouterLink, TranslateDirective],
	template: `
		<div
			class="overflow-x-auto rounded-[var(--radius-card)] border border-[var(--c-border)] bg-[var(--c-bg-secondary)]"
		>
			<table class="rank-table w-full border-collapse text-sm tabular-nums">
				<caption
					class="border-b border-[var(--c-border)] px-4 py-3 text-left font-semibold text-[var(--c-text-strong)]"
					[translate]="caption()"
				>
					{{
						caption()
					}}
				</caption>
				<thead>
					<tr class="text-xs uppercase tracking-wider text-[var(--c-text-muted)]">
						<th scope="col" class="w-px px-4 py-2 text-left" translate>Rank</th>
						<th
							scope="col"
							class="px-4 py-2 text-left"
							[translate]="nameLabel()"
						>
							{{ nameLabel() }}
						</th>
						<th scope="col" class="px-4 py-2 text-right" translate>Points</th>
					</tr>
				</thead>
				<tbody>
					@for (row of rows(); track row.id; let i = $index) {
						<tr class="border-t border-[var(--c-border)]">
							<td
								class="px-4 py-2.5 font-extrabold"
								[class.text-[var(--c-primary)]]="i < 3"
							>
								{{ i + 1 }}
							</td>
							<th scope="row" class="px-4 py-2.5 text-left font-semibold">
								<span class="flex items-center gap-2.5">
									<span
										class="rank-avatar grid h-8 w-8 flex-none place-items-center rounded-full text-xs font-bold text-white"
										[style.background]="'hsl(' + hue(row.id) + ' 55% 38%)'"
										aria-hidden="true"
									>
										{{ row.name[0].toUpperCase() }}
									</span>
									<span class="min-w-0">
										@if (row.link; as link) {
											<a
												class="theme-focus text-[var(--c-text-strong)] underline-offset-4 hover:underline"
												[routerLink]="link.path"
												[fragment]="link.fragment"
												[translate]="row.name"
												>{{ row.name }}</a
											>
										} @else {
											<span class="text-[var(--c-text-strong)]">{{
												row.name
											}}</span>
										}
										<span
											class="flex flex-wrap gap-x-1.5 text-xs font-normal text-[var(--c-text-muted)]"
										>
											@for (detail of row.details; track $index) {
												<span [translate]="detail">{{ detail }}</span>
												@if (!$last) {
													<span aria-hidden="true">·</span>
												}
											}
										</span>
									</span>
								</span>
							</th>
							<td
								class="px-4 py-2.5 text-right font-bold text-[var(--c-text-strong)]"
							>
								{{ row.points }}
							</td>
						</tr>
					}
				</tbody>
			</table>
		</div>
		<p class="mt-2 text-sm text-[var(--c-text-muted)]" translate>Sample data and points.</p>
	`,
})
export class RatingTableComponent {
	readonly rows = input.required<RatingRow[]>();
	readonly caption = input.required<string>();
	/** The heading of the name column: Teacher, School or Student. */
	readonly nameLabel = input.required<string>();

	protected hue(value: string) {
		return hueOf(value);
	}
}
