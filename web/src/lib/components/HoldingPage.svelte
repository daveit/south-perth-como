<script lang="ts">
	import type { SiteSettings } from '#lib/types.ts';

	let { site }: { site: SiteSettings } = $props();

	const maintenance = $derived(site.mode === 'maintenance');
	const headline = $derived(
		site.headline?.trim() || (maintenance ? 'Back shortly' : 'Coming soon')
	);
	const message = $derived(
		site.message?.trim() ||
			(maintenance
				? "We're doing some maintenance. Please check back in a little while."
				: "A local directory of shops, cafés and services in South Perth and Como. We're adding businesses now, so check back soon.")
	);
</script>

<svelte:head>
	<title>{headline} · South Perth & Como</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="holding">
	<div class="card">
		<p class="logo">
			<span aria-hidden="true">◆</span> South Perth <span class="amp">&amp;</span> Como
		</p>
		<p class="kicker">{maintenance ? 'Maintenance' : 'southperthcomo.au'}</p>
		<h1>{headline}</h1>
		<p class="msg">{message}</p>
		<p class="streets">Angelo Street · Mends Street · Preston Street · Canning Highway</p>
	</div>
	<a class="admin" href="/admin">Admin</a>
</div>

<style>
	.holding {
		min-height: 100vh;
		min-height: 100dvh;
		display: grid;
		place-items: center;
		padding: 24px 16px;
		background:
			radial-gradient(circle at 20% 15%, rgb(232 131 58 / 0.25), transparent 45%),
			linear-gradient(160deg, var(--brand) 0%, var(--brand-dark) 100%);
		color: #fff;
		position: relative;
	}
	.card {
		max-width: 560px;
		text-align: center;
	}
	.logo {
		font-weight: 800;
		font-size: 1.15rem;
		margin: 0 0 2.5rem;
	}
	.logo span {
		color: var(--sunset);
	}
	.logo .amp {
		color: #bfe3dd;
	}
	.kicker {
		text-transform: uppercase;
		letter-spacing: 0.12em;
		font-size: 0.78rem;
		color: #bfe3dd;
		margin: 0;
	}
	h1 {
		font-size: clamp(2.2rem, 8vw, 3.6rem);
		margin: 0.3rem 0 1rem;
		line-height: 1.05;
	}
	.msg {
		font-size: 1.1rem;
		color: #e7f5f2;
		margin: 0 0 2rem;
		white-space: pre-line;
	}
	.streets {
		font-size: 0.85rem;
		color: #9fd0c8;
		margin: 0;
	}
	.admin {
		position: absolute;
		bottom: 12px;
		right: 16px;
		font-size: 0.75rem;
		color: rgb(255 255 255 / 0.45);
		text-decoration: none;
	}
	.admin:hover {
		color: #fff;
	}
</style>
