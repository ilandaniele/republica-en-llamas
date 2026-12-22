# Image regeneration report, December 2026

## Result

**No illustration was replaced.** The free, no-account generators available today produce images clearly worse than the current art, so every existing file was kept. Deliverables are the style guide (`art/STYLE-GUIDE.md`) and a ready prompt list for the priority images (`art/REGEN-PROMPTS-2026-12.md`) to run with a better tool once the owner approves one.

## Tools tried

### Pollinations.ai (`image.pollinations.ai`), used by `scripts/generate-images.ts`

- `GET https://image.pollinations.ai/models` now returns only `["sana"]`. Requests with `model=flux` or `model=turbo` are silently served by Sana (EXIF `manufacturer=sana`).
- Anonymous limit: one image every 45 seconds per network. A second request returns HTTP 402 `FREE_LIMIT` and points to a paid/keyed tier at `enter.pollinations.ai`.
- `nologo=true` is ignored: the image carries a `pollinations.ai` watermark.
- Requested sizes are capped (1536×864 became 1024×576; 1024×1024 became 768×768).
- `gen.pollinations.ai` (the FLUX endpoint) returns HTTP 401 without an API key, which needs an account.
- Quality, two samples (seed 101 scene, seed 7 portrait): blurry, garbled text banner, not pixel art, off-subject (a generic long-haired man for the Milei-style prompt). **Unusable.**

### FLUX.1-schnell public Hugging Face Space (`black-forest-labs-flux-1-schnell.hf.space`, Gradio API, anonymous)

- Free and anonymous, but the anonymous ZeroGPU quota ran out after 3 images. Every later call returned `event: error` (retried 3 times with backoff, and again about 10 minutes later).
- Output (seeds 7, 11, 12): clean vector-comic look rather than pixel art, garbled English-like text on shop signs (against the no-text rule), modern cars in a 1989 scene, and no likeness for named politicians.
- Compared side by side with `scenario_hyperinflation`, both candidates are clearly worse. **Not used.**

Candidate files are in `art/raw/regen-2026-12/` (gitignored): `test1.jpg` and `test_portrait.jpg` (Pollinations), `test_hf.png`, `scenario_hyperinflation__s11.webp`, `scenario_hyperinflation__s12.webp` (FLUX.1-schnell).

## Prompts and seeds used

Scenario style prefix (FLUX):

```text
16-bit SNES pixel art game scene, crisp square pixels, bold dark outlines, flat cel shading, limited 32-color palette, satirical cartoon style with exaggerated big-head caricature characters. {scenario subject from the pack} Wide 16:9 shot, one clear focal point in the center, readable silhouettes. No text, no letters, no numbers, no logos.
```

| Id | Tool | Seed | Size | Verdict |
| --- | --- | --- | --- | --- |
| scenario_hyperinflation (test) | Pollinations (served by Sana) | 101 | 1536×864 asked, 1024×576 served | Blurry, watermark, text. Rejected |
| portrait test (Milei-style description, no name) | Pollinations (Sana) | 7 | 1024 asked, 768 served | Off-subject. Rejected |
| portrait test (same) | FLUX.1-schnell Space | 7 | 1024×1024 | Decent cartoon, no likeness, not pixel art. Rejected |
| scenario_hyperinflation | FLUX.1-schnell Space | 11 | 1536×864 | Garbled text, modern car, vector style. Kept current |
| scenario_hyperinflation | FLUX.1-schnell Space | 12 | 1536×864 | Garbled sign text, vector style. Kept current |
| scenario_convertibility, scenario_commodity_boom | FLUX.1-schnell Space | 11 | 1536×864 | Quota exhausted, not generated |

## Replaced / kept

- Replaced: **0**.
- Kept: **385 of 385** (all images in `apps/web/src/assets/image-manifest.json`). The manifest and `apps/web/public/illustrations/` are unchanged.

Why kept: the current images, though they have the problems listed in the style guide's audit, have better likeness, era accuracy and pixel-art look than anything the free tools produced. Swapping them would make the game look worse.

## Audit highlights (full list in `art/STYLE-GUIDE.md`)

- Painted renders downsampled and quantized, so pixels are noisy rather than deliberate pixel art.
- Event scenes are overcrowded and unreadable at card size.
- Finish and pixel scale vary by pack, including diorama actors.
- Portraits and president scenes are realistic, not satirical, and all 60 president scenes repeat one composition.
- Generic fallback scenes `int_imf`, `pol_scandal` and `eco_dollar_blue` show Milei, so every president sees him.
- `event_malvinas_004` (its card text names the ARA General Belgrano sinking) and `event_hist_mal_001` show the real war literally (a sinking warship, a combat landing); `cr_graves` shows graves.
- `art/prompts.json` describes `char_gobernadora` as a man and `char_embajador` as a woman (owner approval needed to edit that file).

## Next steps for the owner

1. Pick a generator that meets the guide. Free options are exhausted; any keyed or paid tier (Pollinations API key, Hugging Face login or PRO, or the image tool used for the current art) needs owner approval.
2. Run `art/REGEN-PROMPTS-2026-12.md` in priority order: 10 scenarios, then 18 portraits (Milei, Massa, Bullrich, Cristina, Macri, Néstor; there are no play-count stats in the repo, so this order is an assumption), then the 40 most frequent scenes by summed card weight.
3. First fixes regardless of tool: regenerate `int_imf`, `pol_scandal` and `eco_dollar_blue` with anonymous officials, and `event_malvinas_004` symbolically.
4. Pipeline idea, not implemented here: `scripts/pixel-art.py` downsamples with a BOX filter, which averages neighbouring colours and causes the mushy look. Locking to the guide's master palette would make the sets consistent.
