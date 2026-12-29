/** Several named files in one: the length of the table of contents, the table, and the files one after another. */
export type Box = Map<string, Uint8Array<ArrayBuffer>>;

type Contents = Record<string, [start: number, length: number]>;
const LENGTH_BYTES = 4;

export function packBox(files: ReadonlyMap<string, Uint8Array>): Uint8Array {
  const contents: Contents = {};
  let size = 0;
  for (const [name, { length }] of files) {
    contents[name] = [size, length];
    size += length;
  }
  const table = new TextEncoder().encode(JSON.stringify(contents));
  const box = new Uint8Array(LENGTH_BYTES + table.length + size);
  new DataView(box.buffer).setUint32(0, table.length);
  box.set(table, LENGTH_BYTES);
  for (const [name, file] of files) box.set(file, LENGTH_BYTES + table.length + contents[name]![0]);
  return box;
}

export function openBox(box: ArrayBuffer): Box {
  const tableLength = new DataView(box).getUint32(0);
  const table = new Uint8Array(box, LENGTH_BYTES, tableLength);
  const contents = JSON.parse(new TextDecoder().decode(table)) as Contents;
  const first = LENGTH_BYTES + tableLength;
  return new Map(
    Object.entries(contents).map(([name, [start, length]]) => [
      name,
      new Uint8Array(box, first + start, length),
    ]),
  );
}
