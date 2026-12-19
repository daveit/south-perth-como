<script lang="ts">
	import Directory from '#lib/components/Directory.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();

	const title = $derived(
		data.precinct
			? `${data.precinct.name}, ${data.precinct.suburb}: shops & services`
			: `${data.category!.name} in South Perth & Como`
	);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content="{title}. Opening hours, map, phone and websites." />
</svelte:head>

{#key data.precinct?.id ?? data.category?.id}
	<Directory
		data={data.directory}
		heading={title}
		initialPrecinct={data.precinct?.id ?? ''}
		initialCategory={data.category?.id ?? ''}
	/>
{/key}
