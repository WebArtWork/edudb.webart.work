import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateDirective } from '../../feature/i18n/translate.directive';

@Component({
	imports: [RouterLink, TranslateDirective],
	templateUrl: './not-found.component.html',
})
export class NotFoundComponent {}
