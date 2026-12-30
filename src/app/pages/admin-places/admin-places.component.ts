import { Component, computed, inject, signal } from '@angular/core';
import {
	applyEach,
	form,
	FormField,
	max,
	maxLength,
	min,
	pattern,
	readonly,
	required,
	validate,
} from '@angular/forms/signals';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TranslateService } from '@wawjs/ngx-translate';
import { AdminNavComponent } from '../../components/admin-nav/admin-nav.component';
import { CityEmptyComponent } from '../../components/city-empty/city-empty.component';
import { AcademiesService } from '../../feature/academies/academies.service';
import { cities, cityName } from '../../feature/edudb/cities.data';
import { CityService } from '../../feature/edudb/city.service';
import { categories } from '../../feature/edudb/edudb.data';
import type { Academy, Course, Place, PlaceKind, School, Student } from '../../feature/edudb/edudb.models';
import { SLUG_PATTERN, slugify } from '../../feature/edudb/slug';
import { levelNames, levelsOf } from '../../feature/groups/group.models';
import { TranslateDirective } from '../../feature/i18n/translate.directive';
import type { PlaceList } from '../../feature/places/place-list';
import { SchoolsService } from '../../feature/schools/schools.service';
import { UniversitiesService } from '../../feature/universities/universities.service';

type CourseForm = Omit<Course, 'weeks' | 'price'> & { weeks: number | null; price: number | null };

interface PlaceForm extends Required<Place> {
	/** Schools only. */
	directorUid: string;
	/** Academies only. */
	courses: CourseForm[];
}

const emptyForm = (): PlaceForm => ({
	slug: '',
	name: '',
	city: '',
	description: '',
	directorUid: '',
	courses: [],
});

const emptyCourse = (): CourseForm => ({
	name: '',
	category: '',
	level: 'beginner',
	weeks: 8,
	price: 0,
	description: '',
});

const kindTexts: Record<PlaceKind, { title: string; add: string; edit: string; none: string; noneInCity: string }> = {
	schools: {
		title: 'Schools',
		add: 'Add a school',
		edit: 'Edit school',
		none: 'No schools yet.',
		noneInCity: 'No schools in this city yet.',
	},
	universities: {
		title: 'Universities',
		add: 'Add a university',
		edit: 'Edit university',
		none: 'No universities yet.',
		noneInCity: 'No universities in this city yet.',
	},
	academies: {
		title: 'Academies',
		add: 'Add an academy',
		edit: 'Edit academy',
		none: 'No academies yet.',
		noneInCity: 'No academies in this city yet.',
	},
};

/** The rules accept as many. */
const MAX_COURSES = 50;

const wholeNumber = (value: number | null) =>
	Number.isInteger(value) ? undefined : { kind: 'wholeNumber' };

/**
 * Admin: create, edit and delete the schools, universities or academies (with their courses). The kind comes from
 * the route. The slug is the page address, for example `/schools#kp-7`.
 */
@Component({
	imports: [AdminNavComponent, CityEmptyComponent, FormField, RouterLink, TranslateDirective],
	templateUrl: './admin-places.component.html',
})
export class AdminPlacesComponent {
	private readonly _schools = inject(SchoolsService);
	private readonly _city = inject(CityService);
	private readonly _translate = inject(TranslateService);

	protected readonly kind = inject(ActivatedRoute).snapshot.data['kind'] as PlaceKind;
	protected readonly texts = kindTexts[this.kind];
	/** The lists differ only in the fields they keep; the form has all of them. */
	protected readonly list = {
		schools: this._schools,
		universities: inject(UniversitiesService),
		academies: inject(AcademiesService),
	}[this.kind] as unknown as PlaceList<Place>;
	protected readonly inCity = computed(() =>
		this.list.items().filter(({ city }) => this._city.matches(city)),
	);

	protected readonly cities = cities;
	protected readonly maxCourses = MAX_COURSES;
	protected readonly categoryOptions = computed(() =>
		categories.map(({ slug, name }) => ({ value: slug, label: this._translate.translate(name)() })),
	);

	protected readonly model = signal<PlaceForm>(emptyForm());
	protected readonly placeForm = form(this.model, (place) => {
		required(place.slug);
		pattern(place.slug, SLUG_PATTERN);
		// it is the id of the document and the page address
		readonly(place.slug, () => this.editing());
		required(place.name);
		pattern(place.name, /\S/);
		maxLength(place.name, 120);
		required(place.city);
		pattern(place.city, /\S/);
		maxLength(place.city, 120);
		maxLength(place.description, 2000);
		applyEach(place.courses, (course) => {
			required(course.name);
			pattern(course.name, /\S/);
			maxLength(course.name, 120);
			required(course.category);
			min(course.weeks, 1);
			max(course.weeks, 200);
			validate(course.weeks, ({ value }) => wholeNumber(value()));
			min(course.price, 0);
			max(course.price, 1_000_000);
			validate(course.price, ({ value }) => wholeNumber(value()));
			maxLength(course.description, 500);
		});
	});

	protected readonly editing = signal(false);
	protected readonly busy = signal(false);
	protected readonly error = signal(false);
	protected readonly confirming = signal('');
	/** The slug a new entry was saved under when the one typed was taken, or empty. */
	protected readonly renamed = signal('');
	/** The people who chose the school being edited: one of them can be made its director. */
	protected readonly candidates = signal<Student[]>([]);

	/** While it is false, the slug of a new place follows its name. */
	private _slugTyped = false;

	constructor() {
		void this.list.load();
	}

	protected coursesOf(place: Place): number {
		return (place as Academy).courses?.length ?? 0;
	}

	protected levelsOf(category: string) {
		return levelsOf(category).map((value) => ({
			value,
			label: this._translate.translate(levelNames[value])(),
		}));
	}

	protected nameTyped() {
		if (!this.editing() && !this._slugTyped) this._patch({ slug: slugify(this.model().name) });
	}

	protected slugTyped() {
		this._slugTyped = !!this.model().slug;
	}

	/** Languages have their own levels. */
	protected fitLevel(index: number) {
		this._patch({
			courses: this.model().courses.map((course, i) => {
				const levels = levelsOf(course.category);

				return i !== index || levels.includes(course.level)
					? course
					: { ...course, level: levels[0] };
			}),
		});
	}

	protected addCourse() {
		this._patch({ courses: [...this.model().courses, emptyCourse()] });
	}

	protected removeCourse(index: number) {
		this._patch({ courses: this.model().courses.filter((_, i) => i !== index) });
	}

	protected edit(place: Place, heading: HTMLElement) {
		const { directorUid = '' } = place as School;
		const { courses = [] } = place as Academy;

		this.model.set({
			slug: place.slug,
			name: place.name,
			city: place.city,
			description: place.description ?? '',
			directorUid,
			courses: courses.map((course) => ({ ...course })),
		});
		this.editing.set(true);
		this.error.set(false);
		this.renamed.set('');
		this.candidates.set([]);
		// on a phone the form is below the list
		heading.scrollIntoView({ block: 'center' });
		heading.focus({ preventScroll: true });

		if (this.kind === 'schools') {
			void this._schools
				.students(place.slug)
				.then((people) => {
					if (this.model().slug === place.slug) this.candidates.set(people);
				})
				.catch(() => {
					if (this.model().slug === place.slug) this.error.set(true);
				});
		}
	}

	protected reset() {
		this.model.set(emptyForm());
		this.editing.set(false);
		this.candidates.set([]);
		this.error.set(false);
		this._slugTyped = false;
	}

	protected async save(event: Event) {
		event.preventDefault();

		if (this.placeForm().invalid() || this.busy()) return;

		const draft = this.model();
		const creating = !this.editing();
		const place = {
			...draft,
			name: draft.name.trim(),
			city: cityName(draft.city.trim()),
			description: draft.description.trim(),
			courses: draft.courses.map((course) => ({
				...course,
				name: course.name.trim(),
				description: course.description.trim(),
			})),
		};

		await this._run(async () => {
			const slug = await this.list.save(place, creating);

			this.reset();
			this.renamed.set(creating && slug !== draft.slug ? slug : '');
			// what was just saved must not be hidden by the city of the top bar
			if (!this._city.matches(place.city)) this._city.choose('');
		});
	}

	protected async remove(place: Place) {
		await this._run(async () => {
			await this.list.remove(place.slug);
			if (this.editing() && this.model().slug === place.slug) this.reset();
		});
		this.confirming.set('');
	}

	private _patch(part: Partial<PlaceForm>) {
		this.model.update((place) => ({ ...place, ...part }));
	}

	private async _run(action: () => Promise<void>) {
		this.busy.set(true);
		this.error.set(false);
		this.renamed.set('');

		try {
			await action();
		} catch {
			this.error.set(true);
		} finally {
			this.busy.set(false);
		}
	}
}
