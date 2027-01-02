<script lang="ts">
	import { ICON } from '../iconSizes';
	import { lang } from '$lib/core/i18n';
	import { vibrate } from '$lib/core/app/haptics';
	import { reloadPage } from '$lib/core/app/reload';
	import { editLockOf, railPositionOf } from '../config';
	import {
		enterEditMode,
		fetchServerRevision,
		hearthConfig,
		hearthEditMode,
		hearthLoadError,
		hearthRevision,
		requestConfirmation
	} from '../store';
	import { HOLD_MS, screenSheetOpen } from '../screen';
	import AnchoredPopover from '../AnchoredPopover.svelte';
	import Icon from '../Icon.svelte';
	import { preloadEditMode } from '../editLoader';

	/*
	 * One button with a menu: Settings, floating at the rail's foot, or with
	 * `menu` More in the phone's bottom bar. This component owns the edit lock,
	 * the revision check and the PIN prompt, so closing the menu loses none of it.
	 */
	let { menu = false }: { menu?: boolean } = $props();
	let menuOpen = $state(false);
	let trigger = $state<HTMLButtonElement | undefined>();

	// the toggle sits at the rail's foot, so a lone right rail takes it along
	let toggleRight = $derived(railPositionOf($hearthConfig) === 'right');
	// edit_lock stops a stray tap on a wall tablet, not a person who means it
	let lock = $derived(editLockOf($hearthConfig));

	let holdTimer: ReturnType<typeof setTimeout> | undefined;
	let holding = $state(false);
	let hintTimer: ReturnType<typeof setTimeout> | undefined;
	let hint = $state(false);
	let pinOpen = $state(false);
	let checkingRevision = $state(false);
	let loadFailed = $state(false);
	let loadFailedTimer: ReturnType<typeof setTimeout> | undefined;

	function warmEditMode() {
		void preloadEditMode();
	}

	/*
	 * A wall tablet can keep a page open for weeks, and editing a revision that
	 * another screen has since replaced only ends in a conflict on save. Offer
	 * the newer one first; when the server cannot say, editing goes ahead.
	 * Runs once the lock, if any, has been passed. Edit mode's code loads
	 * alongside the check, so the bar is ready when edit mode turns on; edit
	 * mode without the bar would have no Save or Cancel, so a failed load
	 * keeps it closed.
	 */
	async function startEditing() {
		if (checkingRevision) return;
		checkingRevision = true;
		loadFailed = false;
		const [revision, loaded] = await Promise.all([fetchServerRevision(), preloadEditMode()]);
		checkingRevision = false;
		// the import wizard may have handed a failed save to edit mode meanwhile
		if ($hearthEditMode) return;
		if (!loaded) {
			loadFailed = true;
			// the PIN prompt closed the menu, and the error shows inside it
			menuOpen = true;
			clearTimeout(loadFailedTimer);
			loadFailedTimer = setTimeout(() => (loadFailed = false), 4000);
			return;
		}
		menuOpen = false;
		if (revision === undefined || revision <= $hearthRevision) {
			enterEditMode();
			return;
		}
		requestConfirmation({
			title: $lang('hearth_newer_config_title'),
			message: $lang('hearth_newer_config_message'),
			confirmLabel: $lang('hearth_reload'),
			action: reloadPage,
			cancelLabel: $lang('hearth_edit_anyway'),
			cancel: () => enterEditMode()
		});
	}

	function startHold() {
		if (lock !== 'hold' || holding || checkingRevision) return;
		holding = true;
		holdTimer = setTimeout(() => {
			holding = false;
			vibrate('commit');
			startEditing();
		}, HOLD_MS);
	}

	// let go early: say what the toggle wants instead of doing nothing silently
	function endHold() {
		if (!holding) return;
		clearTimeout(holdTimer);
		holding = false;
		hint = true;
		clearTimeout(hintTimer);
		hintTimer = setTimeout(() => (hint = false), 2500);
	}

	function handleClick() {
		if (lock === 'off') startEditing();
		else if (lock === 'pin') {
			menuOpen = false;
			pinOpen = true;
		}
	}

	function openScreenSheet() {
		menuOpen = false;
		screenSheetOpen.set(true);
	}

	function loadPinPrompt() {
		return import('./PinPrompt.svelte').catch((error) => {
			console.warn('PIN prompt unavailable', error);
			pinOpen = false;
			throw error;
		});
	}

	function isActivation(event: KeyboardEvent) {
		return event.key === 'Enter' || event.key === ' ';
	}

	$effect(() => () => {
		clearTimeout(holdTimer);
		clearTimeout(hintTimer);
		clearTimeout(loadFailedTimer);
	});
</script>

{#snippet editButton()}
	<button
		type="button"
		class="edit-toggle pressable"
		class:held={lock === 'hold'}
		class:holding
		class:busy={checkingRevision}
		aria-busy={checkingRevision}
		aria-label={$lang('hearth_edit_dashboard')}
		onclick={handleClick}
		onpointerenter={warmEditMode}
		onfocus={warmEditMode}
		onpointerdown={(event) => {
			warmEditMode();
			if (event.button === 0) startHold();
		}}
		onpointerup={endHold}
		onpointerleave={endHold}
		onpointercancel={endHold}
		oncontextmenu={(event) => lock === 'hold' && event.preventDefault()}
		onkeydown={(event) => isActivation(event) && !event.repeat && startHold()}
		onkeyup={(event) => isActivation(event) && endHold()}
	>
		<Icon name="edit" size={ICON.control} />
		<span>{hint ? $lang('hearth_hold_to_edit') : $lang('hearth_edit_dashboard')}</span>
	</button>
{/snippet}

{#snippet settingsMenu(icon: string, label: string)}
	<button
		type="button"
		class="trigger pressable"
		aria-label={label}
		title={menu ? undefined : label}
		aria-haspopup="true"
		aria-expanded={menuOpen}
		bind:this={trigger}
		onpointerenter={warmEditMode}
		onfocus={warmEditMode}
		onclick={() => (menuOpen = !menuOpen)}
	>
		<Icon name={icon} size={ICON.control} />
	</button>
	{#if menuOpen && trigger}
		<AnchoredPopover anchor={trigger} onclose={() => (menuOpen = false)}>
			<div class="menu">
				{#if !$hearthLoadError}
					{@render editButton()}
				{/if}
				<button type="button" class="screen-toggle pressable" onclick={openScreenSheet}>
					<Icon name="display_settings" size={ICON.control} />
					<span>{$lang('hearth_screen_settings')}</span>
				</button>
				{#if loadFailed}
					<span class="load-error" role="alert">{$lang('hearth_could_not_load_component')}</span>
				{/if}
			</div>
		</AnchoredPopover>
	{/if}
{/snippet}

{#if menu}
	{@render settingsMenu('more_horiz', $lang('hearth_more'))}
{:else}
	<div class="edit-entry" class:right={toggleRight}>
		{@render settingsMenu('settings', $lang('settings'))}
	</div>
{/if}

{#if pinOpen}
	<!-- only a PIN-locked dashboard pays for the prompt -->
	{#await loadPinPrompt() then PinPrompt}
		<PinPrompt.default
			pin={$hearthConfig.edit_pin ?? ''}
			onunlock={() => {
				pinOpen = false;
				startEditing();
			}}
			onclose={() => (pinOpen = false)}
		/>
	{:catch}
		<!-- offline or a stale deploy: closed, so the next tap tries again -->
	{/await}
{/if}

<style>
	.edit-entry {
		position: absolute;
		/* the insets clear an installed app's home indicator and a landscape cutout */
		left: calc(14px + var(--h-pad-x) + var(--h-safe-left));
		bottom: calc(14px + var(--h-pad-y) + var(--h-safe-bottom));
		z-index: var(--h-layer-bar);
	}

	/* see breakpoints.ts: folded, there is no rail column to follow */
	@media (min-width: 901px) {
		.edit-entry.right {
			left: auto;
			right: calc(14px + var(--h-pad-x) + var(--h-safe-right));
		}
	}

	.trigger {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 52px;
		height: 52px;
		border: 0;
		border-radius: var(--h-radius-pill);
		background: none;
		color: var(--h-text-3);
		cursor: pointer;
	}

	/* over the page rather than in a bar, so it needs a surface of its own */
	.edit-entry .trigger {
		width: var(--h-touch-target);
		height: var(--h-touch-target);
		border-radius: var(--h-radius-sm);
		background: rgb(var(--h-surface-rgb) / calc(0.035 * var(--h-fill-scale)));
		color: var(--h-text-4);
	}

	.edit-toggle,
	.screen-toggle {
		position: relative;
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 48px;
		padding: 12px 16px;
		border-radius: var(--h-radius-sm);
		color: var(--h-text-2);
		font-size: var(--h-type-body);
		cursor: pointer;
		border: 0;
		background: none;
		font-family: inherit;
		overflow: hidden;
		-webkit-touch-callout: none;
	}

	.trigger[aria-expanded='true'],
	.edit-entry .trigger[aria-expanded='true'] {
		background: rgb(var(--h-surface-rgb) / calc(0.08 * var(--h-fill-scale)));
	}

	.menu {
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.load-error {
		font-size: var(--h-type-secondary);
		color: var(--h-bad-text);
	}

	/* a finger held still must not turn into a scroll or a text selection,
	   either of which cancels the hold */
	.edit-toggle.held {
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}

	/* waiting on the revision check; further taps are ignored */
	.edit-toggle.busy,
	.edit-toggle.busy:hover {
		cursor: progress;
		opacity: 0.45;
	}

	/* fills along the foot while a locked toggle is held */
	.edit-toggle::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 2px;
		background: var(--h-accent-text);
		transform: scaleX(0);
		transform-origin: left;
	}

	.edit-toggle.holding::after {
		transform: scaleX(1);
		transition: transform 2s linear; /* literal ok: matches HOLD_MS in screen.ts */
	}

	@media (hover: hover) {
		.edit-toggle:hover,
		.screen-toggle:hover,
		.edit-entry .trigger:hover {
			color: var(--h-text-3);
			background: rgb(var(--h-surface-rgb) / calc(0.06 * var(--h-fill-scale)));
		}
	}
</style>
