import { inject, Service, signal, type Signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AcademiesService } from '../academies/academies.service';
import { demoPlaces, demoStudents } from '../edudb/demo.data';
import type { Place, PlaceKind, Student } from '../edudb/edudb.models';
import { SchoolsService } from '../schools/schools.service';
import { UniversitiesService } from '../universities/universities.service';

export interface PublicPlaces {
	items: Signal<Place[]>;
	loaded: Signal<boolean>;
	failed: Signal<boolean>;
	load(): Promise<void>;
}

/**
 * The places the public pages show: the sample ones in demo mode, else the real ones. Pages that write, or
 * decide what a person may do, use the services of the real lists.
 */
@Service()
export class PublicPlacesService {
	private readonly _schools = inject(SchoolsService);
	private readonly _lists: Record<PlaceKind, PublicPlaces> = environment.demo
		? { schools: demo('schools'), universities: demo('universities'), academies: demo('academies') }
		: {
				schools: this._schools,
				universities: inject(UniversitiesService),
				academies: inject(AcademiesService),
			};

	of(kind: PlaceKind): PublicPlaces {
		return this._lists[kind];
	}

	/** Real people only choose a school so far, so other places have no list of students. */
	hasStudents(kind: PlaceKind): boolean {
		return environment.demo || kind === 'schools';
	}

	async students(kind: PlaceKind, slug: string): Promise<Student[]> {
		if (environment.demo) return demoStudents(slug);

		return kind === 'schools' ? this._schools.students(slug) : [];
	}
}

function demo(kind: PlaceKind): PublicPlaces {
	return {
		items: signal(demoPlaces[kind]),
		loaded: signal(true),
		failed: signal(false),
		load: () => Promise.resolve(),
	};
}
