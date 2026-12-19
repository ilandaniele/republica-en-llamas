# Art style guide (December 2026)

One visual direction for every illustration in República en Llamas. New art and regenerated art must follow it. Prompt packs (`art/*.json`) supply the subject; this guide supplies everything else.

## Direction in one line

Clean 16-bit console pixel art (SNES / Mega Drive era), warm editorial satire, readable at card size: few colours, hard pixels, dark outlines, one joke per image.

## Audit summary (what goes wrong today)

Findings from a December 2026 review of scenarios, portraits, president scenes, top event scenes, characters and the Casa Rosada diorama:

1. **Pixel art that is really a downsampled painting.** Most images are detailed painterly renders quantized to 64 colours. Up close, pixel clusters are noisy, there are no deliberate outlines, and edges are blurry steps. Faces in portraits look like photos with a mosaic filter, not like sprites.
2. **Too much detail for the display size.** Event scenes pack 30 to 60 figures. Shown on a phone card, crowds, desks and papers blur into texture, and the focal point gets lost (for example `event_soc_006`, `event_cri_social_001`, `pol_congress`).
3. **Inconsistent finish across sets.** Saturation, outline weight and pixel scale vary by pack: `scenario_commodity_boom` is saturated and sunny, `scenario_austerity` is muted; diorama actors such as `cr_citizen_walk_*` use chunky pixels next to finely detailed vehicles.
4. **Realism instead of caricature.** Portraits and president scenes use a straight, flattering, almost photographic look. The game is satire, but the cast has no exaggeration (big heads, signature features pushed).
5. **Repetitive president scenes.** All 60 `president_<id>_<setting>` scenes share one composition: the president centred behind a desk with two flags. Only the face changes.
6. **Generic scenes show a specific president.** `int_imf`, `pol_scandal` and `eco_dollar_blue` feature Milei. They are fallbacks shown to every president, so a Massa or Cristina run sees Milei in its own scandal.
7. **Real tragedies drawn literally.** `event_malvinas_004` shows a sinking warship next to grieving officers, which reads as the ARA General Belgrano. `event_hist_mal_001` shows a combat landing. `cr_graves` is a row of graves. These conflict with the satire tone.
8. **Prompt id and subject mismatches.** In `art/prompts.json`, `char_gobernadora` is described as a man and `char_embajador` as a woman, so the art contradicts the id and card text. Fix the prompt wording when that file is next edited (with owner approval).
9. **Text-like artifacts.** A few boards and screens show glyph-like marks. Nothing legible, but they break the no-text rule.

## Palette

Use one shared 32-colour master palette. Every image picks from it. Scenes may use up to 64 colours only by adding shades of these hues, not new hues.

| Role | Hex | Use |
| --- | --- | --- |
| Night navy | `#1A1A2E` | Backgrounds, portrait backdrop, outlines on light areas |
| Outline | `#14101E` | 1-px outlines (never pure black) |
| Ink shadow | `#2E2A4A` | Deepest shadow ramp |
| Celeste | `#74ACDF` | Flags, sky, government blue |
| Celeste light | `#B8D8F2` | Sky highlight |
| Flag white | `#F4F1E8` | Flags, shirts, paper |
| Sol de Mayo gold | `#F6B40E` | Sun, coins, highlights, victory glow |
| Casa Rosada pink | `#E3A1A0` | Palace, warm walls |
| Pink shadow | `#B06A72` | Palace shadow |
| Peronist navy | `#23395B` | Suits, uniforms |
| Crisis red | `#C62828` | Alarms, fire core, inflation arrows |
| Ember orange | `#F57C00` | Fire, sunset |
| Dollar green | `#4C8C4A` | Dollars, fields |
| Pampa ochre | `#C9A24A` | Wheat, soy, dust |
| Skin ramp | `#F2C9A0`, `#D99E78`, `#A8694A`, `#6E3F2C` | Four tones; mix for diverse skin |
| Hair ramp | `#2B1D16`, `#5A3A22`, `#9A9A9A`, `#E0C27A` | Black, brown, grey, blonde |
| Concrete | `#8C8C9A`, `#5C5C6E` | Streets, buildings |
| Smoke | `#6A6470`, `#3C3844` | Smoke, riot gear |

Category accents: political celeste, economic gold, social ember, international green, crisis red. Each scene leans on its category accent for the focal object.

## Pixel density

| Type | Logical grid | Exported by `pixel-art.py` | Figure size |
| --- | --- | --- | --- |
| Scenario cards (`scenario_*`) | 320×180 | 480×270 min grid, 1920×1080 | Focal figure 48 to 64 px tall |
| Event scenes (`event_*`, `eco_*`, `pol_*`, `soc_*`, `int_*`, `arg_*`, `guerra_*`) | 320×180 | 480×270 min grid, 1920×1080 | Focal figure 48 to 64 px; background figures 16 to 24 px |
| President scenes (`president_*`) | 320×180 | same as scenes | President 64 to 80 px, rest 24 to 40 px |
| Portraits (`portrait_*`) | 100×120 | 400×480 | Head fills 55 to 65 % of the height |
| Characters (`char_*`) | as in the prompt pack | ×4 | Same framing as portraits |
| Diorama sprites (`cr_*`) | as in the pack | ×3 or ×2 then ×4 | Actors 32 to 48 px tall, one scale for all actors |

Rules:

- Draw for the logical grid. A detail smaller than 2 logical pixels disappears; leave it out.
- Scenes: at most 12 readable figures. Crowds are a silhouette mass with 3 to 5 detailed faces in front.
- Diorama actors share one pixel scale. Do not mix chunky and fine actors in the same layer.

## Outline and shading

- 1-px outline in `#14101E` around characters and key props. Interior lines use the darker shade of the local colour (selective outlining).
- 3-step ramps: shadow, base, highlight. Add a fourth step only for skin and the focal object.
- Light comes from the upper left. Night scenes use one warm practical light (lamp, fire, TV) as the key light.
- No gradients, glow blurs, motion blur or depth of field. Skies may use 2-colour ordered dithering.
- No anti-aliasing against the background. Sprites on magenta keep hard edges.

## Framing per type

- **Scenario cards:** establishing shot of the era. Place, crowd and prop tell the year. Horizon in the upper third, one focal group in the centre third, era-correct cars and clothes.
- **Event scenes:** medium shot, one action in progress (signing, shouting, queueing, running). The event's key prop is the largest object after the focal figure.
- **President scenes:** vary the composition by setting. Congress: low angle from the floor. Crisis: top-down over a map table. Diplomacy: two-shot with the foreign counterpart. Office: over-the-shoulder at the desk. Press: wide, from behind the cameras. Never two flags flanking a centred desk.
- **Portraits:** bust, three-quarter view, head and shoulders, plain `#1A1A2E` backdrop, same crop and eye line across `_neutral`, `_panic`, `_victory`. Panic adds sweat drops and a wide mouth; victory adds a raised fist or grin and a gold rim light.
- **Characters:** same as portraits; hands hold the role prop (gavel, microphone, calculator, wheat).
- **Diorama sprites:** side or three-quarter view on flat `#FF00FF`, no magenta inside the sprite, feet on the bottom edge, walk frames `_a` and `_b` mirror only the legs.

## Satire tone

- Caricature by proportion: heads about 1/3 of body height in scenes, signature features pushed (Milei's hair, Massa's jaw, Larreta's bald head) but faces stay recognisable and not grotesque.
- Mock institutions, power and absurd policy, not victims. The punchline sits on the powerful (sweating minister, burning price tag), never on the poor, the sick or the dead.
- Generic scenes (fallbacks shown to every president) show no identifiable politician. Use anonymous officials in suits.
- One joke per image. If the prompt needs two jokes, it is two images.

## Hard rules

- **No text:** no letters, numbers, logos, currency symbols, watermarks or readable signs. Banners, boards and screens show abstract shapes or bars.
- **No real tragedies depicted literally:** no corpses, graves, sinking ships with people, combat deaths, the 1976-1983 dictatorship's victims, AMIA, Cromañón, Once, the 2001 dead, or pandemic deaths. Show stakes symbolically: a war room map, an empty chair, smoke on the horizon, a worried face.
- **Formal settings get formal clothes** (see `art/README.md`, context corrections).
- **Era accuracy:** vehicles, phones, clothing and screens match the year of the card.
- **Diversity:** crowds mix ages, genders and skin tones from the palette ramps.

## Prompt templates

Fill the `{...}` slots from the prompt packs. Put the style first: FLUX-family models weight early tokens most.

### Scene, event and scenario

```text
16-bit SNES pixel art game scene, 320x180 logical pixels, crisp square pixels, 1-pixel dark outlines, 3-tone flat shading, limited 32-color palette of celeste, white, gold, rose pink and navy, light from upper left. Satirical Argentine political game, caricature characters with big heads. {era and place}. Focal point in the centre: {main action with key prop}. Background: {setting details, max 12 figures, crowd as silhouette}. {time of day and mood}. No text, no letters, no numbers, no logos, no watermark.
```

Size: 1536×864 (16:9).

### President scene

```text
16-bit SNES pixel art game scene, crisp square pixels, 1-pixel dark outlines, 3-tone flat shading, limited 32-color palette. Satirical caricature of {physical description, no name}, wearing {formal outfit for the setting}. Setting: {congress | crisis | diplomacy | office | press}. Composition: {low angle from the floor | top-down over a map table | two-shot with a foreign counterpart | over-the-shoulder at the desk | wide from behind press cameras}. {one comic action}. No text, no letters, no logos.
```

Size: 1536×864.

### Portrait (three moods)

```text
16-bit pixel art character portrait for a SNES political game, 100x120 logical pixels, crisp square pixels, 1-pixel dark outline, 3-tone shading, 32-color palette, plain dark navy #1A1A2E background. Bust in three-quarter view, head fills 60 percent of the frame. Gentle caricature of {physical description, no name}, {outfit}. Expression: {neutral confident | panicking with sweat drops and wide open mouth | triumphant grin with raised fist and gold rim light}. No text.
```

Size: 1024×1024. Generate `_neutral` first, then pass it as the reference image for `_panic` and `_victory`.

### Character

Same as portrait, with `holding {role prop}` after the outfit.

### Diorama sprite

```text
16-bit pixel art game sprite, side view, crisp square pixels, 1-pixel dark outline, 3-tone shading, 32-color palette, on a flat solid magenta #FF00FF background, no magenta inside the sprite, no shadow on the ground. {subject and pose}. Same scale and style as the Casa Rosada island sprite. No text.
```

Size: as in `art/diorama-animation-pack.json`.

## Acceptance checklist

Before an image replaces an existing one:

1. On-topic: it shows the card's event, era and key prop.
2. No text, logos or glyph-like marks.
3. Reads at 320×180: the focal action is clear in a thumbnail.
4. Palette and outline match this guide; no blur or gradients.
5. No literal tragedy; satire aimed at power.
6. Better than the current image side by side. If not clearly better, keep the current one.
