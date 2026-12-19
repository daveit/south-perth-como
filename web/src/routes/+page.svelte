<script lang="ts">
	import Directory from '#lib/components/Directory.svelte';
	import type { PageProps } from './$types';
	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>South Perth & Como business directory</title>
	<meta
		name="description"
		content="Local shops, cafés and services in South Perth and Como, WA. Browse by street (Angelo Street, Mends Street, Preston Street) or by category."
	/>
</svelte:head>

<Directory data={data.directory} />
