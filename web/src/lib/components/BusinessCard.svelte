<script lang="ts">
	import type { Business, Category, Precinct } from '#lib/types.ts';
	import { isOpenNow, todayLabel } from '#lib/hours.ts';
	import { cn } from '#lib/utils.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import MapPinIcon from '@lucide/svelte/icons/map-pin';

	let {
		b,
		categories,
		selected = false,
		onselect
	}: {
		b: Business;
		categories: Category[];
		precincts?: Precinct[];
		selected?: boolean;
		onselect?: (id: string) => void;
	} = $props();

	const cats = $derived(categories.filter((c) => b.categories?.includes(c.id)));
	const open = $derived(isOpenNow(b.hours));
	const today = $derived(todayLabel(b.hours));
</script>

<article
	class={cn(
		'group relative grid grid-cols-[88px_1fr_auto] items-start gap-3 rounded-xl border bg-card p-2.5 shadow-xs transition-[border-color,box-shadow]',
		'hover:border-brand/40 hover:shadow-sm',
		selected && 'border-sunset ring-2 ring-sunset hover:border-sunset'
	)}
>
	<a
		class="grid h-[72px] w-[88px] place-items-center overflow-hidden rounded-lg bg-brand-soft"
		href="/business/{b.slug}"
		aria-hidden="true"
		tabindex="-1"
	>
		{#if b.photoUrl}
			<img class="size-full object-cover" src={b.photoUrl} alt="" loading="lazy" />
		{:else}
			<span class="text-3xl">{cats[0]?.icon ?? '🏪'}</span>
		{/if}
	</a>
	<div class="min-w-0">
		<h3 class="m-0 text-base leading-snug font-bold">
			<a
				class="text-foreground no-underline after:absolute after:inset-0 after:rounded-xl hover:underline"
				href="/business/{b.slug}"
			>
				{b.name}
			</a>
		</h3>
		{#if cats.length}
			<p class="mt-0.5 text-sm text-muted-foreground">
				{cats.map((c) => c.name).join(' · ')}
			</p>
		{/if}
		<p class="mt-0.5 text-sm text-muted-foreground">
			{b.address}{b.suburb ? `, ${b.suburb}` : ''}
		</p>
		<p class="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
			{#if open === true}<span class="badge open">Open now</span>{:else if open === false}<span
					class="badge closed"
				>
					Closed
				</span>{/if}
			{#if today && open !== null}<span>Today {today}</span>{/if}
			{#if b.is_sample}<span
					class="badge sample"
					title="Sample listing from OpenStreetMap, not yet verified"
				>
					Sample
				</span>{/if}
		</p>
	</div>
	<Button
		variant="outline"
		size="icon"
		class={cn('relative z-10 text-brand', selected && 'border-sunset bg-sunset text-white')}
		onclick={() => onselect?.(b.id)}
		aria-label="Show {b.name} on map"
		aria-pressed={selected}
	>
		<MapPinIcon />
	</Button>
</article>
