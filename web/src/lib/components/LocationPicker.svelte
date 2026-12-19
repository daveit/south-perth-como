<script lang="ts">
	import { onMount } from 'svelte';
	import 'leaflet/dist/leaflet.css';
	import type * as Leaflet from 'leaflet';

	let {
		lat = $bindable(),
		lng = $bindable(),
		fallback = [-31.98085, 115.8633] as [number, number]
	}: { lat: number | null; lng: number | null; fallback?: [number, number] } = $props();

	let el: HTMLDivElement;
	let L: typeof Leaflet | undefined = $state();
	let map: Leaflet.Map | undefined;
	let marker: Leaflet.Marker | undefined;

	const icon = () =>
		L!.divIcon({
			className: 'pin-wrap',
			html: '<div class="pin selected-pin"><span>🏪</span></div>',
			iconSize: [34, 34],
			iconAnchor: [17, 34]
		});

	onMount(() => {
		let destroyed = false;
		import('leaflet').then((mod) => {
			if (destroyed) return;
			L = mod.default ?? mod;
			const start: [number, number] = lat && lng ? [lat, lng] : fallback;
			map = L.map(el).setView(start, 18);
			L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
				maxZoom: 19,
				attribution: '&copy; OpenStreetMap contributors'
			}).addTo(map);
			marker = L.marker(start, { draggable: true, icon: icon() }).addTo(map);
			marker.on('dragend', () => {
				const p = marker!.getLatLng();
				lat = round(p.lat);
				lng = round(p.lng);
			});
			map.on('click', (e: Leaflet.LeafletMouseEvent) => {
				marker!.setLatLng(e.latlng);
				lat = round(e.latlng.lat);
				lng = round(e.latlng.lng);
			});
			if (!lat || !lng) {
				lat = round(start[0]);
				lng = round(start[1]);
			}
		});
		return () => {
			destroyed = true;
			map?.remove();
		};
	});

	// Keep the marker in sync when lat/lng change from outside (e.g. "use my location").
	$effect(() => {
		if (!L || !map || !marker || lat == null || lng == null) return;
		const cur = marker.getLatLng();
		if (Math.abs(cur.lat - lat) > 1e-7 || Math.abs(cur.lng - lng) > 1e-7) {
			marker.setLatLng([lat, lng]);
			map.setView([lat, lng], Math.max(map.getZoom(), 18));
		}
	});

	const round = (n: number) => Math.round(n * 1e7) / 1e7;
</script>

<div class="picker" bind:this={el}></div>
<p class="hint">Tap the map or drag the pin to the shop's front door.</p>

<style>
	.picker {
		height: 260px;
		border-radius: var(--radius);
		overflow: hidden;
		border: 1px solid var(--border);
		z-index: 0;
	}
	.hint {
		margin: 0.3rem 0 0;
		font-size: 0.8rem;
		color: var(--muted-foreground);
	}
	:global(.pin.selected-pin) {
		background: var(--sunset) !important;
		border-color: var(--sunset-dark) !important;
	}
</style>
