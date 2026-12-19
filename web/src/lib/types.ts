export type Suburb = 'South Perth' | 'Como';

/** Opening hours: each day maps to a list of [open, close] pairs in 24h "HH:MM". Empty list = closed. */
export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type Hours = Partial<Record<DayKey, [string, string][]>>;

export interface Precinct {
	id: string;
	name: string;
	slug: string;
	suburb: Suburb;
	lat: number;
	lng: number;
	zoom?: number;
	sort?: number;
}

export interface Category {
	id: string;
	name: string;
	slug: string;
	icon?: string;
	sort?: number;
}

export interface Business {
	id: string;
	name: string;
	slug: string;
	description: string;
	precinct: string; // precinct id
	categories: string[]; // category ids
	address: string;
	suburb: Suburb;
	postcode?: string;
	phone?: string;
	email?: string;
	website?: string;
	facebook?: string;
	instagram?: string;
	hours?: Hours | null;
	lat: number;
	lng: number;
	photo?: string; // filename in PocketBase, or absolute URL
	photoUrl?: string; // resolved URL for display
	is_sample?: boolean;
	published?: boolean;
	source?: string;
}

export interface Directory {
	precincts: Precinct[];
	categories: Category[];
	businesses: Business[];
	/** true when PocketBase could not be reached and bundled sample data is shown instead */
	offline: boolean;
}

export type SiteMode = 'live' | 'coming_soon' | 'maintenance';

export interface SiteSettings {
	id?: string;
	mode: SiteMode;
	headline?: string;
	message?: string;
}
