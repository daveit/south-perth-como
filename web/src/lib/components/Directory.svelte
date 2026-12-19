<script lang="ts">
	import type { Directory, Suburb } from '#lib/types.ts';
	import { isOpenNow } from '#lib/hours.ts';
	import DirectoryMap from './DirectoryMap.svelte';
	import BusinessCard from './BusinessCard.svelte';
	import { cn } from '#lib/utils.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import * as Select from '#lib/components/ui/select/index.ts';
	import * as ToggleGroup from '#lib/components/ui/toggle-group/index.ts';
	import SearchIcon from '@lucide/svelte/icons/search';
	import XIcon from '@lucide/svelte/icons/x';
	import LinkIcon from '@lucide/svelte/icons/link';

	let {
		data,
		initialPrecinct = '',
		initialCategory = '',
		heading = 'Shops & services in South Perth and Como'
	}: {
		data: Directory;
		initialPrecinct?: string;
		initialCategory?: string;
		heading?: string;
	} = $props();

	// svelte-ignore state_referenced_locally
	let precinct = $state(initialPrecinct); // precinct id
	// svelte-ignore state_referenced_locally
	let category = $state(initialCategory); // category id
	let suburb = $state<'' | Suburb>('');
	let q = $state('');
	let openNow = $state(false);
	let selectedId = $state<string | null>(null);

	const visiblePrecincts = $derived(data.precincts.filter((p) => !suburb || p.suburb === suburb));

	const filtered = $derived.by(() => {
		const needle = q.trim().toLowerCase();
		return data.businesses.filter((b) => {
			if (suburb && b.suburb !== suburb) return false;
			if (precinct && b.precinct !== precinct) return false;
			if (category && !b.categories?.includes(category)) return false;
			if (openNow && isOpenNow(b.hours) !== true) return false;
			if (needle) {
				const hay = `${b.name} ${b.description} ${b.address}`.toLowerCase();
				if (!hay.includes(needle)) return false;
			}
			return true;
		});
	});

	// Category counts within the current place filters (ignoring the category filter itself)
	const catCounts = $derived.by(() => {
		const counts = new Map<string, number>();
		for (const b of data.businesses) {
			if (suburb && b.suburb !== suburb) continue;
			if (precinct && b.precinct !== precinct) continue;
			for (const c of b.categories ?? []) counts.set(c, (counts.get(c) ?? 0) + 1);
		}
		return counts;
	});
	const precinctCount = (id: string) => data.businesses.filter((b) => b.precinct === id).length;
	const selectedCat = $derived(data.categories.find((c) => c.id === category));
	const anyFilter = $derived(!!(suburb || precinct || category || q || openNow));

	const sel = $derived(data.precincts.find((p) => p.id === precinct));
	const mapCenter = $derived<[number, number]>(sel ? [sel.lat, sel.lng] : [-31.9845, 115.861]);

	function setSuburb(s: '' | Suburb) {
		suburb = s;
		if (sel && s && sel.suburb !== s) precinct = '';
	}
	function reset() {
		suburb = '';
		precinct = '';
		category = '';
		q = '';
		openNow = false;
	}
	function select(id: string) {
		selectedId = id;
		if (window.matchMedia('(max-width: 899px)').matches)
			document.querySelector('.map-col')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	// When a marker is clicked, scroll the matching card into view.
	$effect(() => {
		if (!selectedId) return;
		document
			.getElementById(`b-${selectedId}`)
			?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
	});

	const seoPath = $derived.by(() => {
		const p = data.precincts.find((x) => x.id === precinct)?.slug;
		const c = data.categories.find((x) => x.id === category)?.slug;
		return p && c ? `/${p}/${c}` : p ? `/${p}` : c ? `/${c}` : '/';
	});
</script>

{#if data.offline}
	<div class="mb-4 rounded-xl border border-[#f0d58a] bg-warn-soft px-3.5 py-2.5 text-sm text-warn">
		Can't reach the database right now, so you're seeing the built-in sample data.
	</div>
{/if}

<section class="mb-4">
	<h1 class="m-0 mb-1 text-[clamp(1.4rem,4vw,2rem)]">{heading}</h1>
	<p class="m-0 text-muted-foreground">
		Find local businesses by street and category. {data.businesses.length} listed so far.
	</p>
</section>

<section class="mb-4 grid gap-3 rounded-2xl border bg-card p-3 shadow-xs" aria-label="Filters">
	<div class="flex flex-wrap items-center gap-2.5">
		<ToggleGroup.Root
			type="single"
			spacing={1}
			aria-label="Suburb"
			class="rounded-full border bg-background p-1"
			bind:value={() => suburb || 'all', (v) => v && setSuburb(v === 'all' ? '' : (v as Suburb))}
		>
			{#each [['all', 'All'], ['South Perth', 'South Perth'], ['Como', 'Como']] as [val, label] (val)}
				<ToggleGroup.Item
					value={val}
					class="h-8 rounded-full px-3.5 data-[state=on]:bg-brand data-[state=on]:text-white"
				>
					{label}
				</ToggleGroup.Item>
			{/each}
		</ToggleGroup.Root>
		<div class="relative min-w-0 flex-[1_1_220px]">
			<SearchIcon
				class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
			/>
			<Input
				type="search"
				class="rounded-full pl-9"
				placeholder="Search name or description"
				aria-label="Search"
				bind:value={q}
			/>
		</div>
	</div>

	<div
		class="-mx-3 flex [scrollbar-width:thin] gap-1.5 overflow-x-auto px-3 pb-1"
		role="group"
		aria-label="Street or precinct"
	>
		{@render chip('All streets', !precinct, () => (precinct = ''))}
		{#each visiblePrecincts as p (p.id)}
			{@render chip(
				p.name,
				precinct === p.id,
				() => (precinct = precinct === p.id ? '' : p.id),
				precinctCount(p.id)
			)}
		{/each}
	</div>

	<div class="flex flex-wrap items-center gap-x-4 gap-y-2.5">
		<Select.Root
			type="single"
			bind:value={() => category || 'all', (v) => (category = v === 'all' ? '' : v)}
		>
			<Select.Trigger class="min-w-52" aria-label="Category">
				{selectedCat ? `${selectedCat.icon} ${selectedCat.name}` : 'All categories'}
			</Select.Trigger>
			<Select.Content>
				<Select.Item value="all" label="All categories">All categories</Select.Item>
				{#each data.categories as c (c.id)}
					<Select.Item
						value={c.id}
						label={c.name}
						disabled={!catCounts.get(c.id) && category !== c.id}
					>
						<span>{c.icon}</span>
						<span class="flex-1">{c.name}</span>
						<span class="text-muted-foreground">{catCounts.get(c.id) ?? 0}</span>
					</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
		<div class="flex items-center gap-2">
			<Switch id="open-now" bind:checked={openNow} />
			<Label for="open-now" class="text-[0.95rem] font-normal">Open now</Label>
		</div>
		<div class="ml-auto flex flex-wrap items-center gap-1">
			{#if seoPath !== '/'}
				<Button variant="ghost" size="sm" href={seoPath} data-sveltekit-noscroll>
					<LinkIcon /> Link to this list
				</Button>
			{/if}
			{#if anyFilter}
				<Button variant="ghost" size="sm" onclick={reset}><XIcon /> Clear filters</Button>
			{/if}
		</div>
	</div>
</section>

{#snippet chip(label: string, active: boolean, onclick: () => void, count?: number)}
	<button
		type="button"
		class={cn(
			'h-9 flex-none cursor-pointer rounded-full border bg-card px-3.5 text-sm text-foreground transition-colors',
			'hover:border-brand/50 hover:bg-brand-soft',
			active && 'border-brand bg-brand text-white hover:border-brand hover:bg-brand-dark'
		)}
		aria-pressed={active}
		{onclick}
	>
		{label}
		{#if count !== undefined}
			<small class={cn('ml-0.5', active ? 'text-white/75' : 'text-muted-foreground')}>
				{count}
			</small>
		{/if}
	</button>
{/snippet}

<div class="grid gap-4 min-[900px]:grid-cols-[minmax(340px,1fr)_1.3fr] min-[900px]:items-start">
	<section class="grid content-start gap-2.5" aria-live="polite">
		<p class="m-0 text-sm text-muted-foreground">
			{filtered.length}
			{filtered.length === 1 ? 'business' : 'businesses'}
		</p>
		{#each filtered as b (b.id)}
			<div id="b-{b.id}" class="scroll-mt-20">
				<BusinessCard
					{b}
					categories={data.categories}
					selected={selectedId === b.id}
					onselect={select}
				/>
			</div>
		{:else}
			<div class="rounded-xl border border-dashed bg-card p-6 text-center text-muted-foreground">
				<p class="m-0">
					Nothing matches yet. {#if precinct && precinctCount(precinct) === 0}This street hasn't
						been added yet.{/if}
				</p>
				<Button variant="link" onclick={reset}>Clear filters</Button>
			</div>
		{/each}
	</section>
	<section
		class="map-col -order-1 h-[42vh] scroll-mt-[4.5rem] min-[900px]:sticky min-[900px]:top-[4.5rem] min-[900px]:order-none min-[900px]:h-[calc(100vh-6rem)]"
	>
		<DirectoryMap
			businesses={filtered}
			categories={data.categories}
			bind:selectedId
			center={mapCenter}
			zoom={sel?.zoom ?? 15}
		/>
	</section>
</div>
