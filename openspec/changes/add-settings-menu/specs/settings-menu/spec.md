# Spec Delta

## Purpose

Gives the dashboard one small entry to its configuration: a button whose menu leads to edit mode and to the settings of this screen, without taking space or reacting to stray taps.

## ADDED Requirements

### Requirement: One settings button on wide screens

On screens wider than 900 px and outside edit mode, the dashboard SHALL show one icon button named Settings in place of separate edit and screen buttons.

#### Scenario: Sidebar on the left, on both sides or hidden

- **WHEN** the dashboard is open on a screen wider than 900 px with the sidebar on the left, on both sides or hidden
- **THEN** one button with a settings icon and no text label is shown at the bottom left
- **AND** no separate edit or screen button is shown

#### Scenario: Sidebar on the right

- **WHEN** the only sidebar is on the right
- **THEN** the button is shown at the bottom right

#### Scenario: Touch target

- **WHEN** the button is shown
- **THEN** it can be tapped in an area of at least 44 by 44 pixels

#### Scenario: Edit mode

- **WHEN** edit mode is on
- **THEN** the settings button is not shown, as before

### Requirement: Menu with both entries

The settings button SHALL open a menu with the entries Edit dashboard and Screen settings.

#### Scenario: Opening the menu

- **WHEN** the user activates the settings button
- **THEN** a menu with Edit dashboard and Screen settings opens next to the button, fully inside the screen
- **AND** the button reports to assistive technology that its menu is open

#### Scenario: Starting edit mode

- **WHEN** no edit lock is set and the user activates Edit dashboard
- **THEN** the menu closes and edit mode starts

#### Scenario: Newer configuration on the server

- **WHEN** another screen has saved a newer configuration and the user starts editing
- **THEN** the dashboard offers to reload first, as before

#### Scenario: Opening the screen settings

- **WHEN** the user activates Screen settings
- **THEN** the menu closes and the settings of this screen open

#### Scenario: Pixel shifting

- **WHEN** pixel shifting is on and the user opens the menu, on a wide screen or a phone
- **THEN** the menu opens next to the button that opened it, fully inside the screen

### Requirement: Closing the menu

The user SHALL be able to close the menu without choosing an entry.

#### Scenario: Tap outside

- **WHEN** the menu is open and the user taps outside it
- **THEN** the menu closes and the tap does not act on the dashboard behind it

#### Scenario: Keyboard

- **WHEN** the menu is open and the user presses Escape
- **THEN** the menu closes and keyboard focus returns to the settings button

### Requirement: Use without a touch screen

The button and its entries SHALL work with touch, mouse and keyboard.

#### Scenario: Keyboard only

- **WHEN** the user moves focus to the settings button, presses Enter, moves focus to an entry and presses Enter
- **THEN** the menu opens and the entry does the same as a tap

### Requirement: Edit lock on the edit entry

The edit lock SHALL apply to the Edit dashboard entry only. Opening the menu and Screen settings SHALL stay free of the lock.

#### Scenario: Hold lock

- **WHEN** the edit lock is a hold and the user presses Edit dashboard for 2 seconds with a finger, the mouse, Enter or Space
- **THEN** edit mode starts

#### Scenario: Hold released early

- **WHEN** the edit lock is a hold and the user only taps Edit dashboard
- **THEN** edit mode does not start, the menu stays open and the entry says "Hold for 2 seconds to edit"

#### Scenario: PIN lock

- **WHEN** the edit lock is a PIN and the user activates Edit dashboard
- **THEN** the menu closes and the PIN is asked for
- **AND** edit mode starts only after the right PIN

#### Scenario: Screen settings under a lock

- **WHEN** an edit lock is set and the user activates Screen settings
- **THEN** the settings of this screen open without a hold or a PIN

### Requirement: Dashboard that cannot be edited

When the configuration failed to load, the menu SHALL still lead to Screen settings but SHALL NOT offer editing.

#### Scenario: Configuration load error

- **WHEN** the configuration could not be loaded and the user opens the menu
- **THEN** it shows Screen settings and no Edit dashboard entry

#### Scenario: Edit mode cannot be loaded

- **WHEN** the user activates Edit dashboard and edit mode's code cannot be loaded
- **THEN** edit mode does not start, and the menu stays open and says that it could not be loaded

### Requirement: Hidden by a URL option

With `?menu=false` the settings button SHALL NOT be shown.

#### Scenario: Button hidden

- **WHEN** the dashboard is opened with `?menu=false`
- **THEN** neither the settings button nor the phone's More button is shown

#### Scenario: Corner hold

- **WHEN** the dashboard is opened with `?menu=false` and the user holds the bottom-left corner for 2 seconds
- **THEN** the settings of this screen open, as before

### Requirement: Phones stay as they are

On screens of 900 px and narrower, both entries SHALL stay behind the More button of the bottom bar.

#### Scenario: Phone

- **WHEN** the dashboard is open on a screen of 900 px or narrower
- **THEN** the bottom bar shows More, which opens the same menu with Edit dashboard and Screen settings
- **AND** no settings button floats over the page
