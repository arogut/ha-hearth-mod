# Tasks

## 1. Settings button and menu

- [x] 1.1 In `EditToggle.svelte`, replace the two floating buttons with one settings icon button that opens the phone's menu, and remove styles that are no longer used. Verify with new component tests in `EditToggle.svelte.test.ts`: both entries sit behind Settings, `aria-expanded` follows the menu, and no entry shows before it opens
- [x] 1.2 Update the existing floating-button tests to open the menu first, and verify that they pass for no lock, hold by pointer and keyboard, hold released early, PIN, newer revision, failed load of edit mode and configuration load error
- [x] 1.3 Verify that the phone menu tests and `PhoneBar.svelte.test.ts` pass unchanged
- [x] 1.4 Remove `hearth_edit_configuration` from `static/translations/hearth/en.json` and prune it with the translation script. Verify with `pnpm check:translations` and a search that finds no use of the key
- [x] 1.5 Update `docs/configuration.md` (`?menu=false`, This screen, Edit lock) to describe the Settings button and its menu. Verify that no page under `docs/` names the old buttons

## 2. Pixel shifting and browser tests

- [x] 2.1 Make `clickEditEntry` and `clickScreenEntry` open the menu on every width, and use them wherever a test in `e2e/`, including `e2e/matrix/`, clicks the old buttons. Verify that a search for "Edit Hearth configuration" in `e2e/` finds nothing
- [x] 2.2 Add a browser test for the menu at tablet width: open, Escape returns focus to the button, a tap outside closes it, and both entries work by keyboard. Verify that it passes
- [x] 2.3 Add browser checks that the button is at least 44 px and the menu is fully inside the screen, with the sidebar left and right. Verify that they pass
- [x] 2.4 Add a browser test that opens the menu with pixel shifting on, at tablet and phone width, and checks that it sits next to its button inside the screen; run it before the fix to confirm the problem. Then shift `.edit-entry` and `.phone-bar` with margins instead of `translate` in `HearthDashboard.svelte`. Verify that the new test and `e2e/pixel-shift.spec.ts` pass
- [x] 2.5 Update the `?menu=false` tests to expect no Settings or More button, with the corner hold still opening This screen. Verify that they pass

## 3. Integration checks

- [x] 3.1 Run `pnpm check`, `pnpm lint`, `pnpm check:boundaries`, `pnpm check:style`, `pnpm check:hearth-a11y`, `pnpm check:translations` and `pnpm test`, and verify that all pass
- [x] 3.2 Run `pnpm build`, then `pnpm check:bundle` and `pnpm test:e2e`, and verify that all pass
- [x] 3.3 Run `pnpm matrix` and verify in `matrix-output/index.html` that the button looks right in day and night themes at tablet width and that phones are unchanged
