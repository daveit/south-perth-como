<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { getPb } from '#lib/pb.ts';
	import type { LayoutProps } from './$types';
	import { Button } from '#lib/components/ui/button/index.ts';
	import { Input } from '#lib/components/ui/input/index.ts';
	import { Label } from '#lib/components/ui/label/index.ts';
	import PlusIcon from '@lucide/svelte/icons/plus';

	let { children }: LayoutProps = $props();
	const pb = getPb();

	let authed = $state(pb.authStore.isValid && pb.authStore.isSuperuser);
	$effect(() =>
		pb.authStore.onChange(() => {
			authed = pb.authStore.isValid && pb.authStore.isSuperuser;
			invalidateAll(); // re-evaluate whether this browser may see the site while it's hidden
		})
	);

	let email = $state('');
	let password = $state('');
	let error = $state('');
	let busy = $state(false);

	async function login(e: SubmitEvent) {
		e.preventDefault();
		busy = true;
		error = '';
		try {
			await pb.collection('_superusers').authWithPassword(email, password);
			password = '';
		} catch (err: unknown) {
			const status = (err as { status?: number }).status;
			error =
				status === 0
					? "Can't reach PocketBase. Is it running?"
					: 'That email and password did not work.';
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head>
	<title>Admin · South Perth & Como</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if authed}
	<div class="mb-4 flex flex-wrap items-center gap-3">
		<a class="font-medium" href="/admin">All listings</a>
		<Button href="/admin/edit/new" size="sm"><PlusIcon /> Add business</Button>
		<Button variant="link" class="ml-auto" onclick={() => pb.authStore.clear()}>Log out</Button>
	</div>
	{@render children()}
{:else}
	<form
		class="mx-auto my-8 grid max-w-sm gap-4 rounded-xl border bg-card p-6 shadow-xs"
		onsubmit={login}
	>
		<h1 class="m-0 text-2xl">Admin login</h1>
		<p class="m-0 text-muted-foreground">Sign in with your PocketBase superuser account.</p>
		<div class="grid gap-1.5">
			<Label for="login-email">Email</Label>
			<Input id="login-email" type="email" autocomplete="username" bind:value={email} required />
		</div>
		<div class="grid gap-1.5">
			<Label for="login-password">Password</Label>
			<Input
				id="login-password"
				type="password"
				autocomplete="current-password"
				bind:value={password}
				required
			/>
		</div>
		{#if error}<p class="m-0 text-sm text-bad" role="alert">{error}</p>{/if}
		<Button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
	</form>
{/if}
