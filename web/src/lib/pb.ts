import PocketBase from 'pocketbase';
import type { Business, Category, Directory, Precinct, SiteSettings } from './types';
import sample from './sample-data.json';

export const PB_URL: string = import.meta.env.VITE_PB_URL || 'http://127.0.0.1:8090';

export function createPb() {
	const pb = new PocketBase(PB_URL);
	pb.autoCancellation(false);
	return pb;
}

let browserPb: PocketBase | null = null;
/** Shared client in the browser (keeps the admin login in localStorage). */
export function getPb() {
	if (typeof window === 'undefined') return createPb();
	browserPb ??= createPb();
	return browserPb;
}

export function photoUrl(
	rec: { id: string; collectionId?: string; photo?: string },
	thumb = '800x600'
) {
	if (!rec.photo) return '';
	if (/^https?:\/\//.test(rec.photo) || rec.photo.startsWith('/')) return rec.photo;
	return `${PB_URL}/api/files/${rec.collectionId ?? 'businesses'}/${rec.id}/${rec.photo}?thumb=${thumb}`;
}

function sampleDirectory(): Directory {
	return {
		precincts: sample.precincts as Precinct[],
		categories: sample.categories as Category[],
		businesses: (sample.businesses as Business[]).map((b) => ({ ...b, photoUrl: b.photo ?? '' })),
		offline: true
	};
}

/** Loads everything the public pages need. Falls back to bundled sample data if PocketBase is down. */
export async function loadDirectory(fetchFn: typeof fetch = fetch): Promise<Directory> {
	const pb = createPb();
	try {
		const [precincts, categories, businesses] = await Promise.all([
			pb.collection('precincts').getFullList<Precinct>({ sort: 'sort,name', fetch: fetchFn }),
			pb.collection('categories').getFullList<Category>({ sort: 'sort,name', fetch: fetchFn }),
			pb.collection('businesses').getFullList<Business & { collectionId: string }>({
				filter: 'published = true',
				sort: 'name',
				fetch: fetchFn
			})
		]);
		return {
			precincts,
			categories,
			businesses: businesses.map((b) => ({ ...b, photoUrl: photoUrl(b) })),
			offline: false
		};
	} catch (err) {
		console.warn(`PocketBase not reachable at ${PB_URL}, showing bundled sample data.`, err);
		return sampleDirectory();
	}
}

export const SETTINGS_ID = 'sitesettings000';

/** Site-wide switches. If PocketBase is unreachable (or the settings collection doesn't exist yet), assume live. */
export async function loadSettings(fetchFn: typeof fetch = fetch): Promise<SiteSettings> {
	try {
		return await createPb()
			.collection('settings')
			.getOne<SiteSettings>(SETTINGS_ID, { fetch: fetchFn });
	} catch {
		return { mode: 'live' };
	}
}

export const emptyDirectory: Directory = {
	precincts: [],
	categories: [],
	businesses: [],
	offline: false
};

export function slugify(s: string) {
	return s
		.toLowerCase()
		.normalize('NFKD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/&/g, ' and ')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}
