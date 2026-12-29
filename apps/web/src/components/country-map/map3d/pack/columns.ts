/** Whole numbers from 0 to 65535 written so that they compress well: small steps, and alike bytes together. */

const zigzag = (step: number) => {
  const signed = (step << 16) >> 16;
  return ((signed << 1) ^ (signed >> 15)) & 0xffff;
};
const unzigzag = (code: number) => (code >>> 1) ^ -(code & 1);

/** Each number as its step from the one before. */
export function packColumn(values: ArrayLike<number>): Uint8Array {
  const bytes = new Uint8Array(values.length * 2);
  for (let i = 0; i < values.length; i++) {
    const code = zigzag(values[i]! - (i ? values[i - 1]! : 0));
    bytes[i] = code & 0xff;
    bytes[values.length + i] = code >>> 8;
  }
  return bytes;
}

export function unpackColumn(bytes: Uint8Array): Uint16Array {
  const count = bytes.length / 2;
  const values = new Uint16Array(count);
  let value = 0;
  for (let i = 0; i < count; i++) {
    value += unzigzag(bytes[i]! | (bytes[count + i]! << 8));
    values[i] = value;
  }
  return values;
}
