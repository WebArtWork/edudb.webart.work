import { computed, inject, Service, signal, Signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { CityService } from '../edudb/city.service';
import { demoSchools, demoStudents } from '../edudb/demo.data';
import type { School, Student } from '../edudb/edudb.models';
import { SchoolsService } from './schools.service';

/**
 * The schools the public pages show: the sample ones in demo mode, else the real ones. Pages that write, or
 * decide what a person may do, use `SchoolsService`.
 */
@Service()
export class PublicSchoolsService {
	private readonly _real = inject(SchoolsService);
	private readonly _city = inject(CityService);

	readonly schools: Signal<School[]> = environment.demo ? signal(demoSchools) : this._real.schools;
	/** The schools of the city chosen in the top bar. */
	readonly inCity: Signal<School[]> = computed(() =>
		this.schools().filter(({ city }) => this._city.matches(city)),
	);
	readonly loaded: Signal<boolean> = environment.demo ? signal(true) : this._real.loaded;
	readonly failed: Signal<boolean> = environment.demo ? signal(false) : this._real.failed;

	async load(): Promise<void> {
		if (!environment.demo) await this._real.load();
	}

	async students(slug: string): Promise<Student[]> {
		return environment.demo ? demoStudents(slug) : this._real.students(slug);
	}
}
