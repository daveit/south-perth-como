import { error } from '@sveltejs/kit';
import type { Directory } from '#lib/types.ts';
import type { PageLoad } from './$types';

// /angelo-street  or  /cafes
export const load: PageLoad = async ({ params, parent }) => {
	const { directory, gated } = (await parent()) as { directory: Directory; gated: boolean };
	if (gated) return {} as never; // layout shows the coming-soon screen instead
	const precinct = directory.precincts.find((p) => p.slug === params.slug);
	const category = directory.categories.find((c) => c.slug === params.slug);
	if (!precinct && !category) error(404, 'Not found');
	return { precinct, category };
};
