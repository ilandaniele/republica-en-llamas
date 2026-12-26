"""Writes a model as a compact GLB: 16 bytes a vertex (20 when it has a texture), with the parts that only show up close at the end.

`extras.core` of the primitive is how many indices draw the model without them.
"""
import json
import struct

STRIDE = 16
SHORT, BYTE, UNSIGNED_BYTE, UNSIGNED_SHORT, UNSIGNED_INT = 5122, 5120, 5121, 5123, 5125


def pack_vertex(position, normal, colour, uv=None):
    x, y, z = position
    nx, ny, nz = normal
    if max(abs(x), abs(y), abs(z)) > 1:
        raise ValueError(f"vertex out of the unit box: {position}")
    # glTF is Y up: (x, y, z) in Blender is (x, z, -y).
    return struct.pack(
        "<4h4b4B",
        *(round(v * 32767) for v in (x, z, -y)), 0,
        *(round(v * 127) for v in (nx, nz, -ny)), 0,
        *(round(min(1.0, c) * 255) for c in colour), 255,
    ) + (struct.pack("<2H", *(round(v * 65535) for v in uv)) if uv else b"")


def write_glb(path, core, extra):
    """Each triangle is three (position, normal, linear colour) corners, with a place on the texture if it has one."""
    stride = STRIDE + 4 * (len((core or extra)[0][0]) == 4)
    table, indices = {}, []
    for triangle in core + extra:
        for corner in triangle:
            indices.append(table.setdefault(pack_vertex(*corner), len(table)))
    vertices = b"".join(table)
    wide = len(table) > 65535
    index_bytes = struct.pack(f"<{len(indices)}{'I' if wide else 'H'}", *indices)
    index_bytes += b"\0" * (-len(index_bytes) % 4)
    positions = [struct.unpack_from("<3h", vertices, i * stride) for i in range(len(table))]
    count = len(table)
    attribute = {"bufferView": 0, "count": count, "normalized": True}
    document = {
        "asset": {"version": "2.0", "generator": "art/blender/map_models.py"},
        "extensionsUsed": ["KHR_mesh_quantization"],
        "extensionsRequired": ["KHR_mesh_quantization"],
        "scene": 0,
        "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0}],
        "meshes": [{"primitives": [{
            "attributes": {"POSITION": 0, "NORMAL": 1, "COLOR_0": 2, **({"TEXCOORD_0": 4} if stride > STRIDE else {})},
            "indices": 3,
            "extras": {"core": len(core) * 3},
        }]}],
        "accessors": [
            {**attribute, "byteOffset": 0, "componentType": SHORT, "type": "VEC3",
             "min": [min(p[i] for p in positions) for i in range(3)],
             "max": [max(p[i] for p in positions) for i in range(3)]},
            {**attribute, "byteOffset": 8, "componentType": BYTE, "type": "VEC3"},
            {**attribute, "byteOffset": 12, "componentType": UNSIGNED_BYTE, "type": "VEC4"},
            {"bufferView": 1, "count": len(indices), "type": "SCALAR",
             "componentType": UNSIGNED_INT if wide else UNSIGNED_SHORT},
            *([{**attribute, "byteOffset": STRIDE, "componentType": UNSIGNED_SHORT, "type": "VEC2"}] if stride > STRIDE else []),
        ],
        "bufferViews": [
            {"buffer": 0, "byteOffset": 0, "byteLength": len(vertices), "byteStride": stride, "target": 34962},
            {"buffer": 0, "byteOffset": len(vertices), "byteLength": len(index_bytes), "target": 34963},
        ],
        "buffers": [{"byteLength": len(vertices) + len(index_bytes)}],
    }
    header = json.dumps(document, separators=(",", ":")).encode()
    header += b" " * (-len(header) % 4)
    body = vertices + index_bytes
    total = 12 + 8 + len(header) + 8 + len(body)
    with open(path, "wb") as file:
        file.write(struct.pack("<4sII", b"glTF", 2, total))
        file.write(struct.pack("<I4s", len(header), b"JSON") + header)
        file.write(struct.pack("<I4s", len(body), b"BIN\0") + body)
    return count, total
