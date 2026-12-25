import { inject, Service, signal, Signal } from '@angular/core';
import { environment } from '../../../environments/environment';
import { demoTeachers } from '../edudb/demo.data';
import type { Teacher } from '../edudb/edudb.data';
import { TeachersService } from './teachers.service';

/**
 * The teachers the public pages show: the sample ones in demo mode, else the real ones. Pages that write, or
 * decide what a person may do, use `TeachersService`.
 */
@Service()
export class PublicTeachersService {
	private readonly _real = inject(TeachersService);

	readonly teachers: Signal<Teacher[]> = environment.demo
		? signal(demoTeachers)
		: this._real.teachers;
	readonly loaded: Signal<boolean> = environment.demo ? signal(true) : this._real.loaded;
	readonly failed: Signal<boolean> = environment.demo ? signal(false) : this._real.failed;

	async load(): Promise<void> {
		if (!environment.demo) await this._real.load();
	}
}
