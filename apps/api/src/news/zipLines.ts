const END_OF_DIRECTORY = 0x06054b50;
const END_LENGTH = 22;
const LOCAL_HEADER = 30;
/** More than ten times the largest file seen; past this something is wrong with it. */
const MAX_UNZIPPED_CHARS = 200_000_000;

/** The compressed bytes of the only file inside a zip. */
function packedBytes(zip: ArrayBuffer): Uint8Array<ArrayBuffer> {
  const view = new DataView(zip);
  let end = zip.byteLength - END_LENGTH;
  while (end >= 0 && view.getUint32(end, true) !== END_OF_DIRECTORY) end--;
  if (end < 0) throw new Error('Not a zip file');
  const entry = view.getUint32(end + 16, true);
  const size = view.getUint32(entry + 20, true);
  const local = view.getUint32(entry + 42, true);
  const start = local + LOCAL_HEADER + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
  return new Uint8Array(zip, start, size);
}

/** Reads a zipped text line by line, without ever holding all of it in memory. */
export async function* zipLines(zip: ArrayBuffer): AsyncGenerator<string> {
  const text = new Blob([packedBytes(zip)])
    .stream()
    .pipeThrough(new DecompressionStream('deflate-raw'))
    .pipeThrough(new TextDecoderStream());
  let rest = '';
  let read = 0;
  for await (const chunk of text) {
    read += chunk.length;
    if (read > MAX_UNZIPPED_CHARS) throw new Error('Zip file too large');
    const lines = (rest + chunk).split('\n');
    rest = lines.pop()!;
    yield* lines;
  }
  if (rest) yield rest;
}
