import { browser } from '$app/env';
import { emptyDirectory, getPb, loadDirectory, loadSettings } from '#lib/pb.ts';
import type { LayoutLoad } from './$types';

export const load: LayoutLoad = async ({ fetch }) => {
	const site = await loadSettings(fetch);
	// Logged-in admins can still browse the real site while it's hidden from the public.
	const preview = browser && getPb().authStore.isSuperuser;
	const gated = site.mode !== 'live' && !preview;
	return {
		site,
		gated,
		directory: gated ? emptyDirectory : await loadDirectory(fetch)
	};
};
