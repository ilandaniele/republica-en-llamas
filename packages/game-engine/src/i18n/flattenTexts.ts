export interface TextTree {
  [key: string]: string | TextTree;
}

/** Joins the keys of nested texts with dots: `{ a: { b: 'x' } }` under `p` becomes `p.a.b`. */
export function flattenTexts(prefix: string, tree: TextTree): Record<string, string> {
  const entries = Object.entries(tree).flatMap(([key, value]) => {
    const path = `${prefix}.${key}`;
    return typeof value === 'string' ? [[path, value] as const] : Object.entries(flattenTexts(path, value));
  });
  return Object.fromEntries(entries);
}
