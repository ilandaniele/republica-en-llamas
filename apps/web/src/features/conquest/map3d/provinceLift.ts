/** How far each province is raised at this moment: the selected one stands above the rest. */
const lifts = new Map<string, number>();

export const setProvinceLift = (id: string, lift: number) => void lifts.set(id, lift);

/** Whatever stands on a province without being part of its block has to rise with it. */
export const provinceLift = (id: string | null | undefined): number => (id && lifts.get(id)) || 0;
