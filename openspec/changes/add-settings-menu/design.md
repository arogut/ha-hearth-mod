# Design

## Context

`shell/EditToggle.svelte` already has both forms. With the `menu` prop, `PhoneBar.svelte` shows a More button that opens an `AnchoredPopover` with the two entries. Without it, `HearthDashboard.svelte` shows the two floating buttons in `.edit-entry`. The component owns the edit lock, the revision check and the PIN prompt in both forms, so closing the menu loses none of them.

Two constraints come from the surroundings:

- With pixel shifting, `.edit-entry` and `.phone-bar` get a CSS `translate`. That makes an element the reference for `position: fixed` inside it, and `AnchoredPopover` is fixed and placed in viewport coordinates.
- `screen.ts` ignores a corner hold that starts in `.edit-entry`, so that class stays on the floating element.

## Goals / Non-Goals

**Goals:**

- One menu for wide screens and phones, so #15 adds its entry once
- The lock, revision check and PIN code stay as they are

**Non-Goals:**

- A general menu component
- A new place for the button (#24)

## Decisions

### Reuse the phone menu in the same component

Both forms render the same trigger and popover snippets. They differ only in the trigger's icon, name and wrapper: the floating form uses the `settings` icon and the existing Home Assistant text `settings`, and the phone form keeps `more_horiz` and More. The `menu` prop keeps its meaning, "placed in the phone bar", and nothing changes for `PhoneBar`.

Alternative: a separate `SettingsMenu` component around `EditToggle`. It would have to pass the lock, PIN and load error through for no gain.

### The phone's labels everywhere

The entries read Edit dashboard and Screen settings on all screens. Otherwise one menu would have two sets of names. `hearth_edit_configuration` is then unused and is removed from English and, with the documented `--prune`, from every locale. `hearth_this_screen` stays, because it titles the settings section.

### The lock sits on the entry

The menu opens with a tap even under a hold or PIN lock, as on phones. Locking the button as well would also lock Screen settings, which is free today.

### Shift the button and the phone bar with margins

`HearthDashboard.svelte` shifts both with `translate`. By the CSS rules for fixed positioning, the popover inside them is then placed from the button or the bar instead of the screen, so with pixel shifting on the menu lands in the wrong place. The phone menu should have this problem today; a browser test confirms it before the fix.

The shared rule changes from `translate` to margins with the same offsets: `margin: 0 calc(-1 * x) calc(-1 * y) x`. Both elements are absolutely positioned from the bottom, so they move by the same amount, keep their width and stay out of the popover's way. The layout itself already avoids `transform` for this reason.

Alternative: render the popover outside the shifted element. That needs a different structure for the button and leaves the phone menu as it is.

### One helper for browser tests

About 60 places in `e2e/` click the button by its old name. They move to `clickEditEntry` and `clickScreenEntry` in `e2e/edit-entry.ts`, which then open the menu on every width. Tests that only check whether the button is there look for Settings. Names are matched exactly or by class, because the edit bar has a Settings button as well.

## Risks / Trade-offs

- [Edit mode takes one more tap on desktops] → Accepted in the issue; the menu opens at once and the button still preloads edit mode.
- [The popover of a button at the right edge runs out of the screen] → `AnchoredPopover` already clamps to the viewport; a browser test covers the right sidebar.
- [Removing a text touches every locale file] → Done with the existing script, which changes nothing else, and reviewed as a generated diff.
- [Changing 60 test calls hides a real failure] → Only the way in changes; the assertions after it stay.
