<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import LocationPicker from '#lib/components/LocationPicker.svelte';
	import { DAYS } from '#lib/hours.ts';
	import { resizeImage } from '#lib/image.ts';
	import { getPb, photoUrl, slugify } from '#lib/pb.ts';
	import type { Business, Category, DayKey, Hours, Precinct, Suburb } from '#lib/types.ts';
	import { cn } from '#lib/utils.ts';
	import { Button, buttonVariants } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Textarea } from '#lib/components/ui/textarea/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import { Checkbox } from '#lib/components/ui/checkbox/index.ts';
	import { Switch } from '#lib/components/ui/switch/index.ts';
	import * as Select from '#lib/components/ui/select/index.ts';
	import CameraIcon from '@lucide/svelte/icons/camera';
	import ImageIcon from '@lucide/svelte/icons/image';
	import LocateIcon from '@lucide/svelte/icons/locate-fixed';
	import TrashIcon from '@lucide/svelte/icons/trash-2';

	const pb = getPb();
	const id = page.params.id!;
	const isNew = id === 'new';

	let precincts = $state<Precinct[]>([]);
	let categories = $state<Category[]>([]);
	let loading = $state(true);
	let saving = $state(false);
	let error = $state('');
	let gpsMsg = $state('');

	// form fields
	let name = $state('');
	let description = $state('');
	let precinct = $state('');
	let cats = $state<string[]>([]);
	let address = $state('');
	let suburb = $state<Suburb>('South Perth');
	let postcode = $state('6151');
	let phone = $state('');
	let email = $state('');
	let website = $state('');
	let facebook = $state('');
	let instagram = $state('');
	let lat = $state<number | null>(null);
	let lng = $state<number | null>(null);
	let published = $state(true);
	let isSample = $state(false);
	let existingPhoto = $state('');
	let photoFile = $state<File | null>(null);
	let photoPreview = $state('');
	let removePhoto = $state(false);
	let slug = '';

	type DayRow = { closed: boolean; open: string; close: string };
	let hoursKnown = $state(false);
	let days = $state<Record<DayKey, DayRow>>(
		Object.fromEntries(
			DAYS.map((d) => [d.key, { closed: false, open: '09:00', close: '17:00' }])
		) as Record<DayKey, DayRow>
	);

	async function load() {
		try {
			[precincts, categories] = await Promise.all([
				pb.collection('precincts').getFullList<Precinct>({ sort: 'sort,name' }),
				pb.collection('categories').getFullList<Category>({ sort: 'sort,name' })
			]);
			if (isNew) {
				const p = precincts.find((x) => x.slug === 'angelo-street') ?? precincts[0];
				if (p) pickPrecinct(p.id);
			} else {
				const r = await pb.collection('businesses').getOne<Business & { collectionId: string }>(id);
				name = r.name;
				slug = r.slug;
				description = r.description ?? '';
				precinct = r.precinct ?? '';
				cats = r.categories ?? [];
				address = r.address ?? '';
				suburb = r.suburb || 'South Perth';
				postcode = r.postcode ?? '';
				phone = r.phone ?? '';
				email = r.email ?? '';
				website = r.website ?? '';
				facebook = r.facebook ?? '';
				instagram = r.instagram ?? '';
				lat = r.lat || null;
				lng = r.lng || null;
				published = !!r.published;
				isSample = !!r.is_sample;
				existingPhoto = r.photo ? photoUrl(r, '800x600') : '';
				if (r.hours && Object.keys(r.hours).length) {
					hoursKnown = true;
					for (const d of DAYS) {
						const ranges = r.hours[d.key] ?? [];
						days[d.key] = ranges.length
							? { closed: false, open: ranges[0][0], close: ranges[0][1] }
							: { closed: true, open: '09:00', close: '17:00' };
					}
				}
			}
		} catch (e) {
			error = `Couldn't load: ${(e as Error).message}`;
		} finally {
			loading = false;
		}
	}
	load();

	function pickPrecinct(pid: string) {
		precinct = pid;
		const p = precincts.find((x) => x.id === pid);
		if (!p) return;
		suburb = p.suburb;
		postcode = p.suburb === 'Como' ? '6152' : '6151';
		if (!address) address = p.name;
	}

	function toggleCat(cid: string) {
		cats = cats.includes(cid) ? cats.filter((c) => c !== cid) : [...cats, cid];
	}

	async function onPhoto(e: Event) {
		const f = (e.currentTarget as HTMLInputElement).files?.[0];
		if (!f) return;
		photoFile = await resizeImage(f);
		photoPreview = URL.createObjectURL(photoFile);
		removePhoto = false;
	}

	function useMyLocation() {
		if (!('geolocation' in navigator)) {
			gpsMsg = 'This browser has no location access.';
			return;
		}
		gpsMsg = 'Finding you…';
		navigator.geolocation.getCurrentPosition(
			(pos) => {
				lat = Math.round(pos.coords.latitude * 1e7) / 1e7;
				lng = Math.round(pos.coords.longitude * 1e7) / 1e7;
				gpsMsg = `Got it (±${Math.round(pos.coords.accuracy)} m). Drag the pin if it's off.`;
			},
			(err) => {
				gpsMsg =
					err.code === err.PERMISSION_DENIED
						? 'Location was blocked. Phones only allow it on https:// or localhost.'
						: "Couldn't get a location fix.";
			},
			{ enableHighAccuracy: true, timeout: 15000 }
		);
	}

	function copyMonday(keys: DayKey[]) {
		for (const k of keys) days[k] = { ...days.mon };
	}

	function buildHours(): Hours | null {
		if (!hoursKnown) return null;
		const h: Hours = {};
		for (const d of DAYS) {
			const row = days[d.key];
			h[d.key] = row.closed || !row.open || !row.close ? [] : [[row.open, row.close]];
		}
		return h;
	}

	const normUrl = (u: string) => {
		u = u.trim();
		if (!u) return '';
		return /^https?:\/\//i.test(u) ? u : `https://${u}`;
	};

	async function save(e: SubmitEvent) {
		e.preventDefault();
		error = '';
		if (!name.trim()) return (error = 'Give the business a name.');
		if (!cats.length) return (error = 'Pick at least one category.');
		if (lat == null || lng == null) return (error = 'Set the location on the map.');
		saving = true;
		const fd = new FormData();
		const fields: Record<string, string> = {
			name: name.trim(),
			description: description.trim(),
			precinct,
			address: address.trim(),
			suburb,
			postcode: postcode.trim(),
			phone: phone.trim(),
			email: email.trim(),
			website: normUrl(website),
			facebook: normUrl(facebook),
			instagram: normUrl(instagram),
			lat: String(lat),
			lng: String(lng),
			published: String(published),
			is_sample: String(isSample),
			hours: JSON.stringify(buildHours())
		};
		for (const [k, v] of Object.entries(fields)) fd.append(k, v);
		for (const c of cats) fd.append('categories', c);
		if (isNew) fd.append('source', 'Added on site');
		if (photoFile) fd.append('photo', photoFile);
		else if (removePhoto) fd.append('photo', '');

		const base = slug || slugify(name);
		try {
			for (let attempt = 0; attempt < 5; attempt++) {
				const s = attempt === 0 ? base : `${base}-${attempt + 1}`;
				fd.set('slug', s);
				try {
					if (isNew) await pb.collection('businesses').create(fd);
					else await pb.collection('businesses').update(id, fd);
					await goto('/admin', { invalidateAll: true });
					return;
				} catch (err: unknown) {
					const data = (err as { response?: { data?: Record<string, unknown> } }).response?.data;
					if (data?.slug && attempt < 4) continue; // slug taken, try name-2, name-3…
					throw err;
				}
			}
		} catch (err: unknown) {
			const r = (
				err as { response?: { message?: string; data?: Record<string, { message: string }> } }
			).response;
			const details = r?.data
				? Object.entries(r.data)
						.map(([k, v]) => `${k}: ${v.message}`)
						.join('; ')
				: '';
			error = `Save failed. ${r?.message ?? (err as Error).message} ${details}`;
		} finally {
			saving = false;
		}
	}

	const selectedPrecinct = $derived(precincts.find((x) => x.id === precinct));
	const fieldsetClass = 'm-0 grid min-w-0 gap-4 rounded-xl border bg-card p-4 shadow-xs';
	const legendClass = 'float-left mb-1 w-full p-0 text-base font-bold';

	async function remove() {
		if (!confirm(`Delete ${name}? This can't be undone.`)) return;
		await pb.collection('businesses').delete(id);
		await goto('/admin', { invalidateAll: true });
	}
</script>

<h1 class="m-0 mb-4">{isNew ? 'Add a business' : `Edit ${name}`}</h1>

{#if loading}
	<p class="text-muted-foreground">Loading…</p>
{:else}
	<form class="grid max-w-2xl gap-4" onsubmit={save}>
		<fieldset class={fieldsetClass}>
			<legend class={legendClass}>Shopfront photo</legend>
			{#if photoPreview || (existingPhoto && !removePhoto)}
				<img
					class="aspect-[4/3] w-full rounded-lg bg-brand-soft object-cover"
					src={photoPreview || existingPhoto}
					alt="Shopfront preview"
				/>
			{:else}
				<div
					class="grid aspect-[4/3] w-full place-items-center rounded-lg border-2 border-dashed border-brand/25 bg-brand-soft text-brand/60"
				>
					<CameraIcon class="size-12" />
				</div>
			{/if}
			<div class="flex flex-wrap items-center gap-2">
				<label class={cn(buttonVariants(), 'cursor-pointer')}>
					<CameraIcon /> Take photo
					<input
						class="sr-only"
						type="file"
						accept="image/*"
						capture="environment"
						onchange={onPhoto}
					/>
				</label>
				<label class={cn(buttonVariants({ variant: 'outline' }), 'cursor-pointer')}>
					<ImageIcon /> Choose from library
					<input class="sr-only" type="file" accept="image/*" onchange={onPhoto} />
				</label>
				{#if existingPhoto && !photoFile && !removePhoto}
					<Button variant="link" class="text-destructive" onclick={() => (removePhoto = true)}>
						Remove photo
					</Button>
				{/if}
			</div>
		</fieldset>

		<fieldset class={fieldsetClass}>
			<legend class={legendClass}>Basics</legend>
			<div class="grid gap-1.5">
				<Label for="name">Business name</Label>
				<Input id="name" type="text" bind:value={name} required autocapitalize="words" />
			</div>
			<div class="grid gap-2">
				<span class="text-sm font-medium" id="cats-label">Categories</span>
				<div class="flex flex-wrap gap-1.5" role="group" aria-labelledby="cats-label">
					{#each categories as c (c.id)}
						{@const on = cats.includes(c.id)}
						<button
							type="button"
							class={cn(
								'h-9 cursor-pointer rounded-full border bg-card px-3 text-sm text-foreground transition-colors',
								'hover:border-brand/50 hover:bg-brand-soft',
								on && 'border-brand bg-brand text-white hover:border-brand hover:bg-brand-dark'
							)}
							aria-pressed={on}
							onclick={() => toggleCat(c.id)}
						>
							{c.icon}
							{c.name}
						</button>
					{/each}
				</div>
			</div>
			<div class="grid gap-1.5">
				<Label for="desc">Short description</Label>
				<Textarea id="desc" rows={3} bind:value={description} />
			</div>
		</fieldset>

		<fieldset class={fieldsetClass}>
			<legend class={legendClass}>Where</legend>
			<div class="grid gap-1.5">
				<Label>Street / precinct</Label>
				<Select.Root type="single" value={precinct} onValueChange={pickPrecinct}>
					<Select.Trigger class="w-full" aria-label="Street or precinct">
						{selectedPrecinct
							? `${selectedPrecinct.name} (${selectedPrecinct.suburb})`
							: 'Choose a street'}
					</Select.Trigger>
					<Select.Content>
						{#each precincts as p (p.id)}
							<Select.Item value={p.id} label={p.name}>{p.name} ({p.suburb})</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</div>
			<div class="grid gap-1.5">
				<Label for="address">Street address</Label>
				<Input id="address" type="text" bind:value={address} placeholder="e.g. 72 Angelo Street" />
			</div>
			<div class="grid grid-cols-2 gap-3">
				<div class="grid gap-1.5">
					<Label>Suburb</Label>
					<Select.Root type="single" bind:value={() => suburb, (v) => (suburb = v as Suburb)}>
						<Select.Trigger class="w-full" aria-label="Suburb">{suburb}</Select.Trigger>
						<Select.Content>
							<Select.Item value="South Perth">South Perth</Select.Item>
							<Select.Item value="Como">Como</Select.Item>
						</Select.Content>
					</Select.Root>
				</div>
				<div class="grid gap-1.5">
					<Label for="postcode">Postcode</Label>
					<Input id="postcode" type="text" inputmode="numeric" bind:value={postcode} />
				</div>
			</div>
			<div class="flex flex-wrap items-center gap-3">
				<Button variant="outline" onclick={useMyLocation}><LocateIcon /> Use my location</Button>
				<span class="text-sm text-muted-foreground">{gpsMsg}</span>
			</div>
			<LocationPicker
				bind:lat
				bind:lng
				fallback={selectedPrecinct ? [selectedPrecinct.lat, selectedPrecinct.lng] : undefined}
			/>
		</fieldset>

		<fieldset class={fieldsetClass}>
			<legend class={legendClass}>Contact</legend>
			<div class="grid gap-4 sm:grid-cols-2">
				<div class="grid gap-1.5">
					<Label for="phone">Phone</Label>
					<Input id="phone" type="tel" bind:value={phone} placeholder="08 9367 0000" />
				</div>
				<div class="grid gap-1.5">
					<Label for="email">Email</Label>
					<Input id="email" type="email" bind:value={email} />
				</div>
			</div>
			<div class="grid gap-1.5">
				<Label for="website">Website</Label>
				<Input
					id="website"
					type="text"
					inputmode="url"
					autocapitalize="off"
					autocorrect="off"
					bind:value={website}
					placeholder="example.com.au"
				/>
			</div>
			<div class="grid gap-1.5">
				<Label for="facebook">Facebook</Label>
				<Input
					id="facebook"
					type="text"
					inputmode="url"
					autocapitalize="off"
					autocorrect="off"
					bind:value={facebook}
					placeholder="facebook.com/…"
				/>
			</div>
			<div class="grid gap-1.5">
				<Label for="instagram">Instagram</Label>
				<Input
					id="instagram"
					type="text"
					inputmode="url"
					autocapitalize="off"
					autocorrect="off"
					bind:value={instagram}
					placeholder="instagram.com/…"
				/>
			</div>
		</fieldset>

		<fieldset class={fieldsetClass}>
			<legend class={legendClass}>Opening hours</legend>
			<div class="flex items-center gap-2.5">
				<Switch id="hours-known" bind:checked={hoursKnown} />
				<Label for="hours-known" class="font-normal">I know the opening hours</Label>
			</div>
			{#if hoursKnown}
				<div class="grid gap-2">
					{#each DAYS as d (d.key)}
						<div class="grid grid-cols-[4.75rem_minmax(0,1fr)_minmax(0,1fr)] items-center gap-2">
							<div class="grid gap-1">
								<strong class="text-sm">{d.short}</strong>
								<label class="flex items-center gap-1.5 text-xs text-muted-foreground">
									<Checkbox bind:checked={days[d.key].closed} /> Closed
								</label>
							</div>
							<Input
								type="time"
								class="px-2"
								bind:value={days[d.key].open}
								disabled={days[d.key].closed}
								aria-label="{d.label} opens"
							/>
							<Input
								type="time"
								class="px-2"
								bind:value={days[d.key].close}
								disabled={days[d.key].closed}
								aria-label="{d.label} closes"
							/>
						</div>
					{/each}
				</div>
				<div class="flex flex-wrap gap-2">
					<Button
						variant="secondary"
						size="sm"
						onclick={() => copyMonday(['tue', 'wed', 'thu', 'fri'])}
					>
						Copy Monday to Tue–Fri
					</Button>
					<Button
						variant="secondary"
						size="sm"
						onclick={() => copyMonday(['tue', 'wed', 'thu', 'fri', 'sat', 'sun'])}
					>
						Copy Monday to every day
					</Button>
				</div>
			{/if}
		</fieldset>

		<fieldset class={fieldsetClass}>
			<legend class={legendClass}>Status</legend>
			<div class="flex items-center justify-between gap-4">
				<Label for="published" class="font-normal">Show on the public site</Label>
				<Switch id="published" bind:checked={published} />
			</div>
			<div class="flex items-center justify-between gap-4">
				<Label for="sample" class="font-normal">Sample / not yet verified</Label>
				<Switch id="sample" bind:checked={isSample} />
			</div>
		</fieldset>

		{#if error}
			<p
				class="m-0 rounded-lg border border-destructive/30 bg-bad-soft px-3 py-2 text-sm text-bad"
				role="alert"
			>
				{error}
			</p>
		{/if}

		<div
			class="sticky bottom-0 z-[1000] -mx-4 flex flex-wrap gap-2 border-t bg-background/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-t-xl sm:border-x"
		>
			<Button type="submit" size="lg" disabled={saving}>
				{saving ? 'Saving…' : isNew ? 'Add business' : 'Save changes'}
			</Button>
			<Button variant="outline" size="lg" href="/admin">Cancel</Button>
			{#if !isNew}
				<Button variant="destructive" size="lg" class="ml-auto" onclick={remove}>
					<TrashIcon /> Delete
				</Button>
			{/if}
		</div>
	</form>
{/if}
