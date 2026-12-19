<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { getPb, SETTINGS_ID } from '#lib/pb.ts';
	import type { SiteMode, SiteSettings } from '#lib/types.ts';
	import { cn } from '#lib/utils.ts';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';

	const pb = getPb();
	let loaded = $state(false);
	let missing = $state(false);
	let mode = $state<SiteMode>('live');
	let headline = $state('');
	let message = $state('');
	let saving = $state(false);
	let status = $state('');

	pb.collection('settings')
		.getOne<SiteSettings>(SETTINGS_ID)
		.then((s) => {
			mode = s.mode;
			headline = s.headline ?? '';
			message = s.message ?? '';
		})
		.catch(() => (missing = true))
		.finally(() => (loaded = true));

	const options: { value: SiteMode; label: string; hint: string }[] = [
		{ value: 'live', label: 'Live', hint: 'Everyone sees the directory.' },
		{
			value: 'coming_soon',
			label: 'Coming soon',
			hint: 'Visitors see a holding page. You still see the site while logged in.'
		},
		{
			value: 'maintenance',
			label: 'Maintenance',
			hint: 'Like coming soon, with a "back shortly" message.'
		}
	];

	async function save() {
		saving = true;
		status = '';
		try {
			await pb.collection('settings').update(SETTINGS_ID, { mode, headline, message });
			status = 'Saved.';
			await invalidateAll();
		} catch (e) {
			status = `Couldn't save: ${(e as Error).message}`;
		} finally {
			saving = false;
		}
	}
</script>

<section
	class={cn(
		'my-4 mb-6 grid gap-3 rounded-xl border border-l-[6px] bg-card p-4 shadow-xs',
		mode === 'live' ? 'border-l-ok' : 'border-l-sunset'
	)}
>
	<h2 class="m-0">Site status</h2>
	{#if !loaded}
		<p class="m-0 text-sm text-muted-foreground">Loading…</p>
	{:else if missing}
		<p class="m-0 text-sm text-muted-foreground">
			Settings not found. Restart PocketBase so it applies the new migration (<code>
				1764334000_site_settings.js
			</code>).
		</p>
	{:else}
		<div class="grid gap-1.5" role="radiogroup" aria-label="Site status">
			{#each options as o (o.value)}
				<label
					class={cn(
						'flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 transition-colors',
						mode === o.value ? 'border-brand bg-brand-soft' : 'hover:bg-muted'
					)}
				>
					<input
						class="mt-1 size-4 accent-brand"
						type="radio"
						name="mode"
						value={o.value}
						bind:group={mode}
					/>
					<span class="grid">
						<strong>{o.label}</strong>
						<small class="text-muted-foreground">{o.hint}</small>
					</span>
				</label>
			{/each}
		</div>
		{#if mode !== 'live'}
			<div class="grid gap-1.5">
				<Label for="headline">Headline (optional)</Label>
				<Input
					id="headline"
					type="text"
					bind:value={headline}
					placeholder={mode === 'maintenance' ? 'Back shortly' : 'Coming soon'}
				/>
			</div>
			<div class="grid gap-1.5">
				<Label for="message">Message</Label>
				<Textarea
					id="message"
					rows={3}
					bind:value={message}
					placeholder="Leave blank for the default wording"
				/>
			</div>
			<a href="/" target="_blank" class="text-sm">
				Open the site in a private window to see what visitors see
			</a>
		{/if}
		<div class="flex flex-wrap items-center gap-3">
			<Button onclick={save} disabled={saving}>{saving ? 'Saving…' : 'Save status'}</Button>
			<span class="text-sm text-muted-foreground">{status}</span>
		</div>
	{/if}
</section>
