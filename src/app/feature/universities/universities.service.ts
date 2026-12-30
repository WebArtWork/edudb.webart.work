import { Service } from '@angular/core';
import type { University } from '../edudb/edudb.models';
import { PlaceList } from '../places/place-list';

/** The universities (Firestore: edudb_universities), also the list people pick from in the onboarding. */
@Service()
export class UniversitiesService extends PlaceList<University> {
	protected override readonly collection = 'edudb_universities';

	readonly universities = this.items.asReadonly();

	protected override fields({ name, city, description }: University) {
		return { name, city, description: description ?? '' };
	}
}
