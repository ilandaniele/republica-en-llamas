# Visual design

República en Llamas looks like Plaza de Mayo after sunset: a dark sky, a lit palace, the flag and its sun. Photoreal
scenes carry the mood; the interface around them stays quiet.

The tokens live in `apps/web/src/styles/theme.css`. This file says how to use them.

## Colour

| Token | Value | Use |
|---|---|---|
| `--night` | `#0a101d` | Page background |
| `--panel`, `--raised` | `#131b2c`, `#1d283e` | Panels, controls inside a panel |
| `--white`, `--ink-soft`, `--ink-muted` | `#f3f5f9`, `#c4cfde`, `#a0aec2` | Titles, text, secondary text |
| `--gold` | `#f7b733` | The main action, scores and achievements |
| `--celeste` | `#8cbce6` | Argentine identity and government |
| `--crisis-red` | `#d63a2f` | Crisis and danger only, never decoration |

Tailwind's `navy-*`, `smoke-*`, `gold-*` and `crimson-*` map to the same palette. Never use colour alone: add an icon,
a sign or a word.

## Type

One family, Archivo (variable weight and width, self-hosted in `public/fonts`). Titles are heavy and wide, text is
regular. Body text is 16px or more. Sentence case everywhere: no all-caps labels and no wide letter spacing. Numbers
that change use tabular figures.

## Scenes

`SceneBackdrop` puts a scene behind a screen; `quiet` dims it for screens with a lot of text. Each scene has a `wide`
crop and a `tall` one, used below 900px.

| Scene | Screens |
|---|---|
| `plaza` | Home |
| `balcon` | Choosing a president, historical eras, ranking, history |
| `barrio` | Political career |
| `mesa` | Conquest and online rooms |
| `despacho` | Account screens |
| `estudio` | Debate |

`PlazaView` and `PlazaBackdrop` show the plaza as the country feels it: calm, a march, a cacerolazo, fires or a party.
`getPlazaPicture` chooses the picture. The game, the turn summary, the ending and the shared image all use it.

A button on `PlazaView` switches the picture for the animated pixel model of the Casa Rosada (`CasaRosadaScene`), and
the choice is remembered. The owner chose to keep the model: do not remove it.

All of them are rendered in Blender: see `art/README.md`.

## Components

- `.play-button`: the main action, one per screen. `data-tone="secondary"` and `.quiet-button` for the rest.
- `Icon`: every icon of the interface. No emoji and no text glyphs as icons.
- Panels have a 16px radius and controls 10px. Shadows are soft, never hard offsets.
- Cards of the game show the art first, then the category and the title, then white answers with a letter.

The portraits and the art of the event cards keep their illustrated pixel style on purpose: they are drawings inside
a photographic world, like the cards of a board game.

## Living world

- The map is the screen: the figures of the country above it, what is yours (money, fame, guards) at its foot, and the menu (a tab bar on phones). Everything else opens in a drawer.
- Gold confirms an order. Red is only for attacks and for ending the turn.
- Every figure over the map is a button that says what it is, what it is for and what moves it. A new figure needs its help text.
- What an order changes goes in `EffectChips`: green is good for the player, pink is bad, always with the sign and the name.
- Orders are grouped under the purpose they serve. "Your turn" says which step comes next.
- On a desk the map fills the window under the bar of figures. The menu and one panel lie on it at the left, and the right stays clear; the camera frames the part they leave free (`.conquest-map-free`). The panel is about what is picked: a place, a piece, or the player when nothing is.
- The game starts with nobody picked. With a mouse the left button shows and the right one orders, through a small notice with "Cancel" and "Go" beside the target.
- What the country is like has no window of its own: each coloured icon of the top bar opens a notice right under it, on hover or on a press.
- An enemy is marked on the map only, with a red ring that throbs (still with reduced motion). No list repeats it.
- The colours of the map can tell something else than who governs (`map/mapLens.ts`). Every colour is named in the legend, and a new one needs its steps in words.
- A figure that moved since last turn says how much with an arrow (`Trend`): green helps the player, pink hurts.
- On a desk only the left panel scrolls. On a phone the figures stay on top. A notice never covers the title of a drawer.
- The campaign shows one chapter: its goals, how far each one is, and a hint. A phone gets a bar in the top line that opens the rest.
- A met goal is a short notice. Only a closed chapter stops the game, with a dialog, confetti and what it paid.
- What a piece can reach is drawn on the ground: a bright edge, and darker land beyond it. Targets carry a red ring.
- An order always shows its route, how long it takes or the damage it expects, before it is confirmed.
- A part of the game shows up when the player has a say in it (`engine/world/areas.ts`): units for whoever commands people, science and decrees for a president. The drawer "Vos" says what is still closed and how to get to it.
- Everything an action can be spent on is in one deck, sorted by kind under icon tabs (`world/actions/`). On a desk it is on the card of the player; on a phone a gold button opens it. No other panel repeats it.
- Pictures before words: a choice is an icon, a short name and its effect chips. A hint is one line. A list that would need scrolling becomes tiles or tabs.
- Units are tiles with a photo and a life bar, and recruiting sits on the same screen. On the flat map they are metal tokens, like board game pieces.
- What is not a move (tutorial, help, sound, language, this save) goes in the options drawer, behind the gear.
- The tutorial (`guide/`) is played on the real screen: it lights up one part at a time and goes on by itself when the player does what it asks.
- A trip of several turns stays drawn in gold until it ends: the line, a ring where each day ends, and a label with the arrival. The card says the same and lets the player call it off.
- "End turn" is outlined while actions remain and filled when none do.
- Blue badges are the state, dark red the rebels, white a foreign force, and gold garrisons.

## Phone and desktop

- Every screen works from 360px. On a phone the scene goes on top and the main action stays in reach.
- Targets are at least 44px and inputs at least 16px.
- Hover styles go inside `@media (hover: hover) and (pointer: fine)`; pressing scales to 0.97.
- Use `dvh` or `svh`, never `vh`, for full-height layouts, and `env(safe-area-inset-*)` at the edges.
- Motion answers an action or marks a change of turn. It is short and stops with reduced motion.
