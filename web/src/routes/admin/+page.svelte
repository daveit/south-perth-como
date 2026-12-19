<script lang="ts">
	import { getPb, photoUrl } from '#lib/pb.ts';
	import type { Business, Precinct } from '#lib/types.ts';
	import SiteStatus from '#lib/components/SiteStatus.svelte';
	import { Input } from '#lib/components/ui/input/index.ts';
	import * as Select from '#lib/components/ui/select/index.ts';
	import CameraIcon from '@lucide/svelte/icons/camera';

	const pb = getPb();
	type Row = Business & { collectionId: string; updated: string };
	let rows = $state<Row[]>([]);
	let precincts = $state<Precinct[]>([]);
	let loading = $state(true);
	let error = $state('');
	let q = $state('');
	let show = $state<'all' | 'sample' | 'hidden'>('all');

	async function load() {
		loading = true;
		try {
			[rows, precincts] = await Promise.all([
				pb.collection('businesses').getFullList<Row>({ sort: '-updated' }),
				pb.collection('precincts').getFullList<Precinct>({ sort: 'sort,name' })
			]);
		} catch (e) {
			error = `Couldn't load listings: ${(e as Error).message}`;
		} finally {
			loading = false;
		}
	}
	load();

	const list = $derived(
		rows.filter((r) => {
			if (show === 'sample' && !r.is_sample) return false;
			if (show === 'hidden' && r.published) return false;
			return !q || `${r.name} ${r.address}`.toLowerCase().includes(q.toLowerCase());
		})
	);
	const precinctName = (id: string) => precincts.find((p) => p.id === id)?.name ?? '';
	const showLabels = { all: 'All', sample: 'Sample only', hidden: 'Unpublished only' };
	const sampleCount = $derived(rows.filter((r) => r.is_sample).length);
</script>

<SiteStatus />

<h1 class="m-0">Listings</h1>
<p class="mt-1 text-muted-foreground">
	{rows.length} businesses. {sampleCount} still marked as sample (unverified). Open one to check it on
	the street, add a photo, and untick "Sample".
</p>

<div class="my-4 flex gap-2">
	<Input type="search" class="flex-1" placeholder="Search" aria-label="Search" bind:value={q} />
	<Select.Root type="single" bind:value={() => show, (v) => (show = v as typeof show)}>
		<Select.Trigger class="w-44" aria-label="Show">{showLabels[show]}</Select.Trigger>
		<Select.Content>
			{#each Object.entries(showLabels) as [value, label] (value)}
				<Select.Item {value} {label}>{label}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
</div>

{#if loading}
	<p class="text-muted-foreground">Loading…</p>
{:else if error}
	<p class="text-bad">{error}</p>
{:else}
	<ul class="m-0 grid list-none gap-2 p-0">
		{#each list as r (r.id)}
			<li>
				<a
					class="grid grid-cols-[56px_1fr_auto] items-center gap-3 rounded-xl border bg-card p-2 text-foreground no-underline shadow-xs transition-colors hover:border-brand/40 hover:bg-brand-soft/40"
					href="/admin/edit/{r.id}"
				>
					{#if r.photo}
						<img class="h-11 w-14 rounded-md object-cover" src={photoUrl(r, '400x300')} alt="" />
					{:else}
						<span class="grid h-11 w-14 place-items-center rounded-md bg-brand-soft text-brand/60">
							<CameraIcon class="size-5" />
						</span>
					{/if}
					<span class="grid min-w-0">
						<strong>{r.name}</strong>
						<small class="truncate text-muted-foreground">
							{r.address} · {precinctName(r.precinct)}
						</small>
					</span>
					<span class="flex gap-1">
						{#if r.is_sample}<span class="badge sample">Sample</span>{/if}
						{#if !r.published}<span class="badge closed">Hidden</span>{/if}
					</span>
				</a>
			</li>
		{/each}
	</ul>
{/if}
