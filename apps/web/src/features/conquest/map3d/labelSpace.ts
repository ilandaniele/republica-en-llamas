import { createContext } from 'react';
import type { Object3D } from 'three';
import { labelTransform } from './labelElement.js';
import { layoutPlaces } from './labelLayout.js';
import type { LabelBox, PlaceCandidate, Viewport } from './labelLayout.js';
import type { PlaceRank } from './placeRanks.js';

interface PlaceEntry extends PlaceRank {
  name: string;
  anchor: Object3D;
  /** Pixels it hangs below its anchor, clear of what it names. */
  drop: number;
  /** Moves with the map; its only child, the text, fades. */
  holder: HTMLElement;
  text: HTMLElement;
}

interface Place extends PlaceEntry {
  candidate: PlaceCandidate;
  /** When it stopped being wanted, so it keeps its place on the map until it has faded out. */
  hiddenAt: number;
}

type Project = (anchor: Object3D) => { x: number; y: number; depth: number; distance: number };

/** Longer than the fade in conquest.css. */
const FADE_MS = 260;

/** Every label on the 3D map: place names, and the badges they must not cover. */
export class LabelRegistry {
  private places: Place[] = [];
  private readonly badges = new Set<() => LabelBox | null>();

  addPlace(entry: PlaceEntry): () => void {
    const { name, rank, reach } = entry;
    const place: Place = {
      ...entry,
      hiddenAt: -Infinity,
      candidate: { name, rank, reach, x: 0, y: 0, depth: 2, width: 0, height: 0, distance: 0, shown: false },
    };
    this.places = [...this.places, place].sort((a, b) => b.rank - a.rank);
    return () => {
      this.places = this.places.filter((other) => other !== place);
    };
  }

  /** A badge that names keep clear of; it returns no box while it is hidden. */
  addBadge(box: () => LabelBox | null): () => void {
    this.badges.add(box);
    return () => this.badges.delete(box);
  }

  update(project: Project, viewport: Viewport, now: number) {
    for (const { candidate, text, anchor, drop } of this.places) {
      if (!candidate.width) {
        candidate.width = text.offsetWidth;
        candidate.height = text.offsetHeight;
      }
      Object.assign(candidate, project(anchor));
      candidate.y += drop;
    }
    const badges = [...this.badges].map((box) => box()).filter((box) => box !== null);
    const shown = layoutPlaces(
      this.places.map(({ candidate }) => candidate),
      badges,
      viewport,
    );
    for (const place of this.places) this.apply(place, shown.has(place.candidate), now);
  }

  private apply(place: Place, shown: boolean, now: number) {
    const { candidate, holder, text } = place;
    if (shown !== candidate.shown) {
      candidate.shown = shown;
      text.dataset.shown = String(shown);
      if (!shown) place.hiddenAt = now;
    }
    if (!shown && now - place.hiddenAt > FADE_MS) return;
    holder.style.transform = labelTransform(candidate.x, candidate.y);
  }
}

export const LabelSpace = createContext(new LabelRegistry());
