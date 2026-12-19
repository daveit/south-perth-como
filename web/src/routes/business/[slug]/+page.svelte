<script lang="ts">
	import DirectoryMap from '#lib/components/DirectoryMap.svelte';
	import { DAYS, formatDay, hasHours, isOpenNow, perthNow } from '#lib/hours.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const b = $derived(data.business);
	const open = $derived(isOpenNow(b.hours));
	const today = perthNow().day;
	const mapsUrl = $derived(`https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`);
	const jsonLd = $derived(
		JSON.stringify({
			'@context': 'https://schema.org',
			'@type': 'LocalBusiness',
			name: b.name,
			description: b.description,
			image: b.photoUrl || undefined,
			telephone: b.phone || undefined,
			email: b.email || undefined,
			url: b.website || undefined,
			address: {
				'@type': 'PostalAddress',
				streetAddress: b.address,
				addressLocality: b.suburb,
				postalCode: b.postcode,
				addressRegion: 'WA',
				addressCountry: 'AU'
			},
			geo: { '@type': 'GeoCoordinates', latitude: b.lat, longitude: b.lng },
			sameAs: [b.facebook, b.instagram].filter(Boolean)
		}).replace(/</g, '\\u003c')
	);
</script>

<svelte:head>
	<title>{b.name}, {b.address}, {b.suburb}</title>
	<meta
		name="description"
		content={b.description || `${b.name} on ${data.precinct?.name ?? b.address}`}
	/>
	{@html `<script type="application/ld+json">${jsonLd}</script>`}
</svelte:head>

<nav class="crumbs">
	<a href="/">Directory</a>
	{#if data.precinct}
		› <a href="/{data.precinct.slug}">{data.precinct.name}</a>
		{#if data.categories[0]}
			› <a href="/{data.precinct.slug}/{data.categories[0].slug}">{data.categories[0].name}</a>
		{/if}
	{/if}
</nav>

{#if b.is_sample}
	<div class="notice">
		This is a <strong>sample listing</strong> taken from OpenStreetMap and hasn't been checked yet. Details
		may be incomplete or out of date.
	</div>
{/if}

<article class="biz">
	<div class="hero">
		{#if b.photoUrl}
			<img src={b.photoUrl} alt="Shopfront of {b.name}" />
		{:else}
			<div class="ph">
				<span>{data.categories[0]?.icon ?? '🏪'}</span><small>No photo yet</small>
			</div>
		{/if}
	</div>

	<div class="info">
		<p class="cats">
			{#each data.categories as c (c.id)}<span>{c.icon} {c.name}</span>{/each}
		</p>
		<h1>{b.name}</h1>
		<p class="status">
			{#if open === true}<span class="badge open">Open now</span>{:else if open === false}<span
					class="badge closed"
				>
					Closed now
				</span>{/if}
		</p>
		{#if b.description}<p class="desc">{b.description}</p>{/if}

		<dl>
			<dt>Address</dt>
			<dd>
				{b.address}, {b.suburb} WA {b.postcode}<br /><a
					href={mapsUrl}
					target="_blank"
					rel="noopener"
				>
					Get directions
				</a>
			</dd>
			{#if b.phone}<dt>Phone</dt>
				<dd><a href="tel:{b.phone.replace(/\s+/g, '')}">{b.phone}</a></dd>{/if}
			{#if b.email}<dt>Email</dt>
				<dd><a href="mailto:{b.email}">{b.email}</a></dd>{/if}
			{#if b.website}<dt>Website</dt>
				<dd>
					<a href={b.website} target="_blank" rel="noopener">
						{b.website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}
					</a>
				</dd>{/if}
			{#if b.facebook || b.instagram}<dt>Social</dt>
				<dd class="social">
					{#if b.facebook}<a href={b.facebook} target="_blank" rel="noopener">Facebook</a>{/if}
					{#if b.instagram}<a href={b.instagram} target="_blank" rel="noopener">Instagram</a>{/if}
				</dd>{/if}
		</dl>

		<h2>Opening hours</h2>
		{#if hasHours(b.hours)}
			<table class="hours">
				<tbody>
					{#each DAYS as d (d.key)}
						<tr class:today={d.key === today}>
							<th>{d.label}</th>
							<td>{formatDay(b.hours?.[d.key])}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<p class="muted">Opening hours not added yet.</p>
		{/if}
	</div>

	<div class="mapbox">
		<DirectoryMap businesses={[b]} categories={data.categories} center={[b.lat, b.lng]} zoom={18} />
	</div>
</article>

<p class="claim muted">
	Is this your business? Owner updates are coming soon. In the meantime, details can be corrected by
	the site admin.
</p>

<style>
	.crumbs {
		font-size: 0.85rem;
		color: var(--muted-foreground);
		margin-bottom: 0.75rem;
	}
	.notice {
		background: #fff4d6;
		border: 1px solid #f0d58a;
		color: #6b5200;
		padding: 0.6rem 0.9rem;
		border-radius: var(--radius);
		margin-bottom: 1rem;
		font-size: 0.9rem;
	}
	.biz {
		display: grid;
		gap: 1.25rem;
	}
	.hero img,
	.ph {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--radius);
		background: var(--brand-soft);
	}
	.ph {
		display: grid;
		place-items: center;
		align-content: center;
		gap: 0.25rem;
		color: var(--muted-foreground);
	}
	.ph span {
		font-size: 4rem;
	}
	h1 {
		margin: 0.1rem 0 0.3rem;
	}
	.cats {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
		margin: 0;
		color: var(--muted-foreground);
		font-size: 0.9rem;
	}
	.status {
		margin: 0 0 0.5rem;
	}
	.desc {
		font-size: 1.05rem;
	}
	dl {
		display: grid;
		grid-template-columns: max-content 1fr;
		gap: 0.4rem 1rem;
		margin: 1rem 0;
	}
	dt {
		font-weight: 600;
		color: var(--muted-foreground);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.social {
		display: flex;
		gap: 1rem;
	}
	h2 {
		font-size: 1.1rem;
		margin: 1.25rem 0 0.4rem;
	}
	.hours {
		border-collapse: collapse;
		width: 100%;
		max-width: 380px;
	}
	.hours th,
	.hours td {
		text-align: left;
		padding: 0.25rem 0.5rem 0.25rem 0;
		font-weight: normal;
	}
	.hours tr.today {
		font-weight: 700;
		color: var(--brand-dark);
	}
	.mapbox {
		height: 320px;
	}
	.muted {
		color: var(--muted-foreground);
	}
	.claim {
		font-size: 0.85rem;
		margin-top: 2rem;
	}
	@media (min-width: 900px) {
		.biz {
			grid-template-columns: 1fr 1fr;
		}
		.mapbox {
			grid-column: 1 / -1;
		}
	}
</style>
