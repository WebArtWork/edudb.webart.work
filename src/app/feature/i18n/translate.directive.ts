import { isPlatformBrowser } from '@angular/common';
import { Directive, effect, ElementRef, inject, PLATFORM_ID } from '@angular/core';
import { TranslateDirective as BaseTranslateDirective, TranslateService } from '@wawjs/ngx-translate';

/** Keeps the source text of a prerendered `<p translate>Text</p>`, which the browser looks the translations up by. */
const KEY_ATTRIBUTE = 'data-translate-key';

/**
 * The package translates in the browser only. This one also translates while the pages are prerendered, so the
 * published HTML is in Ukrainian. Use it in place of the directive of the package.
 */
@Directive({ selector: '[translate]' })
export class TranslateDirective extends BaseTranslateDirective {
	private readonly _host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
	private readonly _service = inject(TranslateService);

	constructor() {
		super();

		if (isPlatformBrowser(inject(PLATFORM_ID))) {
			this._restoreKey();
		} else {
			effect(() => this._prerender());
		}
	}

	/** Before the package reads the text of the element as the key. It is translated again in the same render. */
	private _restoreKey() {
		const key = this._host.getAttribute(KEY_ATTRIBUTE);

		if (key === null) return;

		this._host.removeAttribute(KEY_ATTRIBUTE);
		this._setText(key);
	}

	private _prerender() {
		const value = this.translate();

		if (value && typeof value === 'object') {
			for (const [name, text] of Object.entries(value)) {
				if (!text) continue;

				if (name === 'content') this._setText(this._text(text));
				else
					this._host.setAttribute(
						name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`),
						this._text(text),
					);
			}

			return;
		}

		let key = (value || '').trim();

		if (!key) {
			key = this._host.getAttribute(KEY_ATTRIBUTE) ?? (this._host.textContent ?? '').trim();

			if (!key) return;

			this._host.setAttribute(KEY_ATTRIBUTE, key);
		}

		this._setText(this._text(key));
	}

	private _text(key: string): string {
		return this._service.interpolate(this._service.translate(key)(), this.vars());
	}

	/** Hydration needs the text node that Angular made, so it is changed and not replaced. */
	private _setText(text: string) {
		const node = this._host.firstChild;

		if (node && node.nodeType === 3 && !node.nextSibling) node.nodeValue = text;
		else this._host.textContent = text;
	}
}
