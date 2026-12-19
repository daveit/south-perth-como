<script lang="ts">
	import { onMount } from 'svelte';
	import 'leaflet/dist/leaflet.css';
	import type { Business, Category } from '#lib/types.ts';
	import type * as Leaflet from 'leaflet';

	let {
		businesses,
		categories,
		selectedId = $bindable(null),
		center = [-31.9845, 115.861] as [number, number],
		zoom = 15,
		height = '100%'
	}: {
		businesses: Business[];
		categories: Category[];
		selectedId?: string | null;
		center?: [number, number];
		zoom?: number;
		height?: string;
	} = $props();

	let el: HTMLDivElement;
	let L: typeof Leaflet | undefined = $state();
	let map: Leaflet.Map | undefined;
	let layer: Leaflet.LayerGroup | undefined;
	const markers = new Map<string, Leaflet.Marker>();

	const iconFor = (b: Business) => categories.find((c) => c.id === b.categories?.[0])?.icon ?? '📍';

	onMount(() => {
		let destroyed = false;
		import('leaflet').then((mod) => {
			if (destroyed) return;
			L = mod.default ?? mod;
			map = L.map(el, { scrollWheelZoom: false, zoomControl: true }).setView(center, zoom);
			L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
				maxZoom: 19,
				attribution:
					'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
			}).addTo(map);
			layer = L.layerGroup().addTo(map);
			map.on('focus', () => map?.scrollWheelZoom.enable());
			map.on('blur', () => map?.scrollWheelZoom.disable());
		});
		return () => {
			destroyed = true;
			map?.remove();
		};
	});

	// Redraw markers whenever the filtered list changes.
	$effect(() => {
		const list = businesses;
		if (!L || !map || !layer) return;
		layer.clearLayers();
		markers.clear();
		const pts: [number, number][] = [];
		for (const b of list) {
			if (!b.lat || !b.lng) continue;
			const icon = L.divIcon({
				className: 'pin-wrap',
				html: `<div class="pin"><span>${iconFor(b)}</span></div>`,
				iconSize: [34, 34],
				iconAnchor: [17, 34],
				popupAnchor: [0, -30]
			});
			const m = L.marker([b.lat, b.lng], { icon, title: b.name, riseOnHover: true })
				.bindPopup(
					`<strong><a href="/business/${b.slug}">${escapeHtml(b.name)}</a></strong><br>${escapeHtml(b.address ?? '')}`
				)
				.on('click', () => (selectedId = b.id));
			m.addTo(layer);
			markers.set(b.id, m);
			pts.push([b.lat, b.lng]);
		}
		if (pts.length === 1) map.setView(pts[0], 18);
		else if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 18 });
	});

	// Highlight + open the selected marker.
	$effect(() => {
		const id = selectedId;
		if (!L || !map) return;
		for (const [bid, m] of markers) {
			m.getElement()?.classList.toggle('selected', bid === id);
		}
		if (id && markers.has(id)) {
			const m = markers.get(id)!;
			m.setZIndexOffset(1000);
			m.openPopup();
			if (!map.getBounds().contains(m.getLatLng())) map.panTo(m.getLatLng());
		}
	});

	function escapeHtml(s: string) {
		return s.replace(
			/[&<>"']/g,
			(c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
		);
	}
</script>

<div class="map" bind:this={el} style:height role="region" aria-label="Map of businesses"></div>

<style>
	.map {
		width: 100%;
		min-height: 260px;
		border-radius: var(--radius);
		overflow: hidden;
		background: #dfe9e4;
		z-index: 0;
	}
</style>
