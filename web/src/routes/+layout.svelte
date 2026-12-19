<script lang="ts">
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { onMount } from 'svelte';
	import { invalidateAll } from '$app/navigation';
	import { page } from '$app/state';
	import HoldingPage from '#lib/components/HoldingPage.svelte';
	import { getPb } from '#lib/pb.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	const isAdminRoute = $derived(page.url.pathname.startsWith('/admin'));
	const showHolding = $derived(data.gated && !isAdminRoute);
	const modeLabel = $derived(data.site.mode === 'maintenance' ? 'Maintenance' : 'Coming soon');

	// The server can't see the admin login (it lives in this browser), so re-check once loaded.
	onMount(() => {
		if (data.gated && getPb().authStore.isSuperuser) invalidateAll();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="theme-color" content="#0f6e64" />
</svelte:head>

{#if showHolding}
	<HoldingPage site={data.site} />
{:else}
	{#if data.site.mode !== 'live' && !data.gated}
		<div class="bg-warn-soft px-4 py-2 text-center text-sm text-warn">
			<strong>{modeLabel} mode is on.</strong> Visitors see the holding page; you're seeing the real
			site because you're logged in.
			<a class="font-bold text-inherit" href="/admin">Change</a>
		</div>
	{/if}
	<header class="sticky top-0 z-[1000] bg-brand text-white shadow-sm">
		<div class="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4">
			<a
				class="flex items-center gap-2 text-lg font-extrabold whitespace-nowrap text-white no-underline"
				href="/"
			>
				<span class="text-sunset" aria-hidden="true">◆</span>
				<span>South Perth <span class="text-[#bfe3dd]">&amp;</span> Como</span>
			</a>
			<nav class="flex gap-4 text-[0.95rem]">
				<a
					class="hidden text-[#e7f5f2] no-underline hover:text-white hover:underline min-[421px]:inline"
					href="/"
				>
					Directory
				</a>
				<a class="text-[#e7f5f2] no-underline hover:text-white hover:underline" href="/admin">
					Add a business
				</a>
			</nav>
		</div>
	</header>

	<main class="mx-auto min-h-[70vh] max-w-7xl px-4 pt-5 pb-8">
		{@render children()}
	</main>

	<footer class="mx-auto max-w-7xl px-4">
		<p class="m-0 border-t pt-4 pb-8 text-xs text-muted-foreground">
			southperthcomo.au, a local directory for South Perth and Como, Western Australia. Map data ©
			<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors.
		</p>
	</footer>
{/if}
