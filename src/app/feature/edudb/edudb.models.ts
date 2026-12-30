/** What a signed-in person can do on the site. */
export type Role = 'user' | 'owner' | 'teacher' | 'admin';

/** The places where people learn. Each kind has its own tab in the rankings and its own page address. */
export const placeKinds = ['schools', 'universities', 'academies'] as const;

export type PlaceKind = (typeof placeKinds)[number];

export interface Place {
	slug: string;
	name: string;
	city: string;
	/** Missing on the universities saved before they had a page. */
	description?: string;
}

/** A school (Firestore: edudb_schools/{slug}, for example `kp-7`). */
export interface School extends Place {
	description: string;
	/** The person who runs the school (an admin sets it). Missing when nobody does. */
	directorUid?: string;
}

/** A university (Firestore: edudb_universities/{slug}). An admin keeps the list. */
export type University = Place;

/** A course of an academy. */
export interface Course {
	name: string;
	/** The slug of a category. */
	category: string;
	/** One of `levelNames`. */
	level: string;
	weeks: number;
	/** In hryvnias, for the whole course. 0 is free. */
	price: number;
	description: string;
}

/** A private school for adults (Firestore: edudb_academies/{slug}). An admin keeps it with its courses. */
export interface Academy extends Place {
	courses: Course[];
}

/** How a place is shown in the lists: the city, then the name. */
export const placeLabel = (place: { city: string; name: string }): string =>
	place.city ? `${place.city} - ${place.name}` : place.name;

export type RequestStatus = 'pending' | 'approved' | 'ignored';

/** A request to become a teacher (Firestore: edudb_teacherRequests/{uid}). */
export interface TeacherRequest {
	uid: string;
	displayName: string;
	email: string;
	photoUrl: string;
	/** What they teach, and about their experience. The requests from before the form have neither. */
	categories?: string[];
	about?: string;
	status: RequestStatus;
}

/** A signed-in person who chose a school (Firestore: edudb_users/{uid}). */
export interface Student {
	uid: string;
	displayName: string;
	photoUrl: string;
	schoolSlug: string;
	/** Written by the apps, never by the person (see the rules). */
	points: number;
}
