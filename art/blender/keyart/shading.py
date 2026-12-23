"""Physically based materials."""

import bpy

_cache = {}


def linear(hex_colour):
    value = hex_colour.lstrip("#")
    channels = [int(value[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in channels), 1.0)


class Graph:
    """Small helper to wire nodes: graph.add("ShaderNodeX", {"Input": value or socket}, property=value)."""

    def __init__(self, tree):
        self.nodes, self.links = tree.nodes, tree.links

    def add(self, kind, inputs=None, **properties):
        node = self.nodes.new(kind)
        for name, value in properties.items():
            setattr(node, name, value)
        for name, value in (inputs or {}).items():
            socket = node.inputs[name]
            if isinstance(value, bpy.types.NodeSocket):
                self.links.new(value, socket)
            else:
                socket.default_value = value
        return node

    def ramp(self, factor, stops, interpolation="LINEAR"):
        node = self.add("ShaderNodeValToRGB", {"Fac": factor})
        ramp = node.color_ramp
        ramp.interpolation = interpolation
        while len(ramp.elements) < len(stops):
            ramp.elements.new(0.5)
        for element, (position, colour) in zip(ramp.elements, stops):
            element.position = position
            element.color = colour if isinstance(colour, tuple) else linear(colour)
        return node.outputs["Color"]

    def noise(self, scale, detail=6.0, vector=None, roughness=0.6):
        inputs = {"Scale": scale, "Detail": detail, "Roughness": roughness}
        if vector is not None:
            inputs["Vector"] = vector
        return self.add("ShaderNodeTexNoise", inputs).outputs[0]


def new(name):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    graph = Graph(material.node_tree)
    graph.nodes.clear()
    return material, graph


def surface(graph, shader):
    graph.links.new(shader.outputs[0], graph.add("ShaderNodeOutputMaterial").inputs["Surface"])


def grey(value):
    return (value, value, value, 1.0)


def solid(colour, roughness=0.6, metallic=0.0, grime=0.0, bump=0.0, scale=1.0, coat=0.0, sheen=0.0):
    """A painted, metal or stone surface; `grime` darkens it in patches and `bump` roughens it."""
    key = ("solid", colour, roughness, metallic, grime, bump, scale, coat, sheen)
    if key in _cache:
        return _cache[key]
    material, graph = new(f"solid {colour}")
    inputs = {"Base Color": linear(colour), "Roughness": roughness, "Metallic": metallic}
    inputs |= {"Coat Weight": coat, "Sheen Weight": sheen}
    if grime or bump:
        where = graph.add("ShaderNodeNewGeometry").outputs["Position"]
        patches = graph.noise(0.55 * scale, 9.0, where)
        if grime:
            dirt = graph.ramp(patches, [(0.32, grey(1 - grime)), (0.62, grey(1.0))])
            mix = graph.add("ShaderNodeMix", {"Factor": 1.0}, data_type="RGBA", blend_type="MULTIPLY")
            mix.inputs[6].default_value = linear(colour)
            graph.links.new(dirt, mix.inputs[7])
            inputs["Base Color"] = mix.outputs[2]
        if bump:
            grain = graph.noise(14 * scale, 8.0, where)
            inputs["Normal"] = graph.add(
                "ShaderNodeBump", {"Height": grain, "Strength": bump, "Distance": 0.03}
            ).outputs[0]
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", inputs))
    _cache[key] = material
    return material


def glow(colour, strength):
    key = ("glow", colour, strength)
    if key not in _cache:
        material, graph = new(f"glow {colour}")
        surface(graph, graph.add("ShaderNodeEmission", {"Color": linear(colour), "Strength": strength}))
        _cache[key] = material
    return _cache[key]


def window_pane(lit=0.6, colour="#FFAE66", strength=3.2, curtains=True):
    """Glass that is lit behind on a share of the windows, each with its own brightness."""
    key = ("pane", lit, colour, strength, curtains)
    if key in _cache:
        return _cache[key]
    material, graph = new("window pane")
    chance = graph.add("ShaderNodeObjectInfo").outputs["Random"]
    level = graph.ramp(chance, [(0.0, grey(0.02)), (1 - lit, grey(0.35)), (1.0, grey(1.0))], "CONSTANT")
    room = graph.add("ShaderNodeTexCoord")
    height = graph.add("ShaderNodeSeparateXYZ", {0: room.outputs["Generated"]})
    lamp = graph.ramp(height.outputs["Z"], [(0.0, grey(0.1)), (0.55, grey(0.32)), (0.92, grey(1.0))])
    folds = graph.ramp(height.outputs["X"], [(0.0, grey(0.25)), (0.2, grey(0.5)), (0.24, grey(1.0)), (0.76, grey(1.0)), (0.8, grey(0.5)), (1.0, grey(0.25))])
    inside = graph.add("ShaderNodeMath", {0: lamp, 1: folds}, operation="MULTIPLY").outputs[0] if curtains else 0.45
    shown = graph.add("ShaderNodeMath", {0: inside, 1: level}, operation="MULTIPLY").outputs[0]
    power = graph.add("ShaderNodeMath", {0: shown, 1: strength}, operation="MULTIPLY").outputs[0]
    light = graph.add("ShaderNodeEmission", {"Color": linear(colour), "Strength": power})
    glass = graph.add("ShaderNodeBsdfPrincipled", {"Base Color": linear("#0B1016"), "Roughness": 0.06})
    fresnel = graph.add("ShaderNodeFresnel", {"IOR": 1.45}).outputs[0]
    mix = graph.add("ShaderNodeMixShader", {0: fresnel})
    graph.links.new(light.outputs[0], mix.inputs[1])
    graph.links.new(glass.outputs[0], mix.inputs[2])
    surface(graph, mix)
    _cache[key] = material
    return material


def clothing(colours, roughness=0.85, salt=1.0):
    """Each person gets one of the colours; another `salt` makes an independent choice."""
    key = ("cloth", tuple(colours), salt)
    if key in _cache:
        return _cache[key]
    material, graph = new("clothing")
    drawn = graph.add("ShaderNodeObjectInfo").outputs["Random"]
    spread = graph.add("ShaderNodeMath", {0: drawn, 1: 13.0 * salt}, operation="MULTIPLY").outputs[0]
    chance = graph.add("ShaderNodeMath", {0: spread}, operation="FRACT").outputs[0]
    stops = [(index / len(colours), colour) for index, colour in enumerate(colours)]
    colour = graph.ramp(chance, stops, "CONSTANT")
    shader = graph.add("ShaderNodeBsdfPrincipled", {"Base Color": colour, "Roughness": roughness, "Sheen Weight": 0.3})
    surface(graph, shader)
    _cache[key] = material
    return material


def wet_paving(colour="#5C5A58", joint=1.2, wetness=0.55):
    """Stone slabs with rain left in the low spots."""
    material, graph = new("wet paving")
    where = graph.add("ShaderNodeNewGeometry").outputs["Position"]
    slabs = graph.add(
        "ShaderNodeTexBrick",
        {
            "Vector": where,
            "Scale": 1.0,
            "Brick Width": joint * 2,
            "Row Height": joint,
            "Mortar Size": 0.012,
            "Color1": linear(colour),
            "Color2": tuple(c * 0.78 for c in linear(colour)[:3]) + (1.0,),
            "Mortar": linear("#1D1C1B"),
        },
    )
    pools = graph.noise(0.16, 5.0, where)
    dry = graph.ramp(pools, [(wetness - 0.09, grey(0.05)), (wetness + 0.06, grey(0.55))])
    dark = graph.ramp(pools, [(wetness - 0.1, grey(0.42)), (wetness + 0.08, grey(1.0))])
    mix = graph.add("ShaderNodeMix", {"Factor": 1.0}, data_type="RGBA", blend_type="MULTIPLY")
    graph.links.new(slabs.outputs[0], mix.inputs[6])
    graph.links.new(dark, mix.inputs[7])
    grain = graph.noise(9.0, 8.0, where)
    bump = graph.add("ShaderNodeBump", {"Height": grain, "Strength": dry, "Distance": 0.012})
    inputs = {"Base Color": mix.outputs[2], "Roughness": dry, "Normal": bump.outputs[0]}
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", inputs))
    return material


def flag_cloth(stripes=("#8CBCE6", "#F4F6F8", "#8CBCE6"), thin=0.35):
    """Horizontal stripes read from the UV map; the light also shines through the cloth."""
    key = ("flag", stripes)
    if key in _cache:
        return _cache[key]
    material, graph = new("flag")
    split = graph.add("ShaderNodeSeparateXYZ", {0: graph.add("ShaderNodeTexCoord").outputs["UV"]})
    stops = [(index / len(stripes), colour) for index, colour in enumerate(stripes)]
    colour = graph.ramp(split.outputs["Y"], stops, "CONSTANT")
    front = graph.add("ShaderNodeBsdfPrincipled", {"Base Color": colour, "Roughness": 0.8, "Sheen Weight": 0.4})
    through = graph.add("ShaderNodeBsdfTranslucent", {"Color": colour})
    mix = graph.add("ShaderNodeMixShader", {0: thin})
    graph.links.new(front.outputs[0], mix.inputs[1])
    graph.links.new(through.outputs[0], mix.inputs[2])
    surface(graph, mix)
    _cache[key] = material
    return material


def picture(path, roughness=0.6):
    """An image laid on the UV map."""
    material, graph = new(f"picture {path}")
    texture = graph.add("ShaderNodeTexImage", image=bpy.data.images.load(path, check_existing=True))
    inputs = {"Base Color": texture.outputs["Color"], "Roughness": roughness}
    surface(graph, graph.add("ShaderNodeBsdfPrincipled", inputs))
    return material


def smoke(colour="#C9B8AE", density=0.05, scale=0.35, height=12.0, glow_colour=None, strength=0.0):
    """Drifting smoke for a volume box, thinner towards its top."""
    material, graph = new("smoke")
    where = graph.add("ShaderNodeTexCoord").outputs["Object"]
    billows = graph.ramp(graph.noise(scale, 8.0, where, 0.62), [(0.42, grey(0.0)), (0.72, grey(1.0))])
    z = graph.add("ShaderNodeSeparateXYZ", {0: where}).outputs["Z"]
    fade = graph.add("ShaderNodeMapRange", {"Value": z, "From Min": height, "From Max": 0.0})
    amount = graph.add("ShaderNodeMath", {0: billows, 1: fade.outputs[0]}, operation="MULTIPLY").outputs[0]
    thick = graph.add("ShaderNodeMath", {0: amount, 1: density}, operation="MULTIPLY").outputs[0]
    inputs = {"Color": linear(colour), "Density": thick, "Anisotropy": 0.35}
    if glow_colour:
        inputs |= {"Emission Color": linear(glow_colour), "Emission Strength": strength}
    shader = graph.add("ShaderNodeVolumePrincipled", inputs)
    graph.links.new(shader.outputs[0], graph.add("ShaderNodeOutputMaterial").inputs["Volume"])
    return material


def fire(height=3.0, strength=9.0):
    """Flames for a volume box that stands on z = 0: tall licks of light that thin out upwards."""
    material, graph = new("fire")
    where = graph.add("ShaderNodeTexCoord").outputs["Object"]
    stretch = graph.add("ShaderNodeMapping", {"Vector": where, "Scale": (1.5, 1.5, 0.55)}).outputs[0]
    licks = graph.noise(1.5, 6.0, stretch, 0.6)
    split = graph.add("ShaderNodeSeparateXYZ", {0: where}).outputs
    rise = graph.add("ShaderNodeMapRange", {"Value": split["Z"], "From Min": 0.0, "From Max": height, "To Max": 0.42}).outputs[0]
    across = graph.add("ShaderNodeMath", {0: split["X"], 1: split["X"]}, operation="MULTIPLY").outputs[0]
    edge = graph.add("ShaderNodeMath", {0: across, 1: 0.055}, operation="MULTIPLY").outputs[0]
    body = graph.add("ShaderNodeMath", {0: licks, 1: rise}, operation="SUBTRACT").outputs[0]
    body = graph.add("ShaderNodeMath", {0: body, 1: edge}, operation="SUBTRACT").outputs[0]
    heat = graph.ramp(body, [(0.3, grey(0.0)), (0.52, grey(1.0))])
    colour = graph.ramp(body, [(0.3, "#C81E04"), (0.42, "#FF5A0A"), (0.56, "#FFB040")])
    power = graph.add("ShaderNodeMath", {0: heat, 1: strength}, operation="MULTIPLY").outputs[0]
    inputs = {"Color": linear("#201510"), "Density": 0.0, "Emission Color": colour, "Emission Strength": power}
    shader = graph.add("ShaderNodeVolumePrincipled", inputs)
    graph.links.new(shader.outputs[0], graph.add("ShaderNodeOutputMaterial").inputs["Volume"])
    return material
