import { Service } from '@angular/core';
import type { Academy } from '../edudb/edudb.models';
import { PlaceList } from '../places/place-list';

/** The academies with their courses (Firestore: edudb_academies). */
@Service()
export class AcademiesService extends PlaceList<Academy> {
	protected override readonly collection = 'edudb_academies';

	protected override fields({ name, city, description, courses }: Academy) {
		return { name, city, description: description ?? '', courses: courses ?? [] };
	}
}
