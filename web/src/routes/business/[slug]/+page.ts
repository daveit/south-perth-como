import { error } from '@sveltejs/kit';
import type { Directory } from '#lib/types.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const { directory, gated } = (await parent()) as { directory: Directory; gated: boolean };
	if (gated) return {} as never; // layout shows the coming-soon screen instead
	const business = directory.businesses.find((b) => b.slug === params.slug);
	if (!business) error(404, 'Business not found');
	return {
		business,
		precinct: directory.precincts.find((p) => p.id === business.precinct),
		categories: directory.categories.filter((c) => business.categories?.includes(c.id))
	};
};
