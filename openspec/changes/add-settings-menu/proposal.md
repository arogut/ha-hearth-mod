# Proposal

GitHub issue: [#28 Put the configuration buttons under one settings button](https://github.com/arogut/ha-hearth-mod/issues/28)

## Why

On wide screens two buttons float at the foot of the sidebar: Edit Hearth configuration, with a long text label, and This screen. They take space that the dashboard needs, and the admin panel (#15) and the header layout (#24) both need one place to put configuration entries.

## What Changes

- On screens wider than 900 px, one icon button named Settings replaces the two buttons, in the same place.
- It opens a small menu with Edit dashboard and Screen settings, the same menu, with the same labels, that phones have behind More.
- The edit lock works on the Edit dashboard entry: a hold or the PIN is asked for there, not on the Settings button.
- `?menu=false` hides the Settings button. Holding the bottom-left corner still opens Screen settings directly.
- With pixel shifting on, the menu opens in the right place, also on phones, where it is probably misplaced today.
- The documentation describes the new button.

Out of scope:

- The edit lock itself, and the contents of Settings and This screen
- The phone's More button and its place in the bottom bar
- An admin panel entry, a dot or number on the button, and opening this menu with the corner hold (#15)
- Moving the button into a header (#24)

There is no change to `hearth.yaml`.

## Capabilities

### New Capabilities

- `settings-menu`: the button and menu that lead from the dashboard to edit mode and to this screen's settings, including how the edit lock and `?menu=false` apply to them

### Modified Capabilities

None.

## Impact

- `src/lib/Hearth/shell/EditToggle.svelte` and its tests
- The pixel shift style of the button and the phone bar in `src/lib/Hearth/HearthDashboard.svelte`
- Browser tests that open edit mode or This screen by button name
- The text `hearth_edit_configuration`, which nothing uses afterwards
- `docs/configuration.md`
