"""Sky, lights, camera and the final render."""

import math

import bpy

from .shading import Graph, grey, linear


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def sky(stops, strength=1.0, clouds=0.0, cloud_colour="#F0956A", cloud_scale=2.2, sun_side=None, sun_glow="#FF9A50"):
    """Gradient from below the horizon (0.45) to the zenith (1.0), with stretched clouds and a glow at one side."""
    world = bpy.data.worlds.new("sky")
    bpy.context.scene.world = world
    world.use_nodes = True
    graph = Graph(world.node_tree)
    graph.nodes.clear()
    way = graph.add("ShaderNodeTexCoord").outputs["Generated"]
    z = graph.add("ShaderNodeSeparateXYZ", {0: way}).outputs["Z"]
    up = graph.add("ShaderNodeMapRange", {"Value": z, "From Min": -1.0, "From Max": 1.0}).outputs[0]
    colour = graph.ramp(up, stops)
    if sun_side is not None:
        angle = math.radians(sun_side)
        towards = (math.sin(angle), math.cos(angle), 0.02)
        near = graph.add("ShaderNodeVectorMath", {0: way, 1: towards}, operation="DOT_PRODUCT").outputs["Value"]
        halo = graph.ramp(near, [(0.55, grey(0.0)), (0.9, grey(0.25)), (1.0, grey(1.0))])
        colour = _blend(graph, "ADD", halo, colour, linear(sun_glow))
    if clouds:
        flat = graph.add("ShaderNodeMapping", {"Vector": way, "Scale": (1.0, 1.0, 5.5)}).outputs[0]
        billows = graph.noise(cloud_scale, 10.0, flat, 0.58)
        cover = graph.ramp(billows, [(0.48, grey(0.0)), (0.72, grey(clouds))])
        colour = _blend(graph, "MIX", cover, colour, linear(cloud_colour))
    background = graph.add("ShaderNodeBackground", {"Color": colour, "Strength": strength})
    graph.links.new(background.outputs[0], graph.add("ShaderNodeOutputWorld").inputs["Surface"])


def _blend(graph, kind, factor, base, top):
    mix = graph.add("ShaderNodeMix", {"Factor": factor}, data_type="RGBA", blend_type=kind)
    graph.links.new(base, mix.inputs[6])
    mix.inputs[7].default_value = top
    return mix.outputs[2]


def light(kind, location, colour, energy, target=None, size=0.3, angle=45.0, blend=0.6, visible=True):
    data = bpy.data.lights.new(kind, kind)
    data.color, data.energy = linear(colour)[:3], energy
    if kind == "SUN":
        data.angle = math.radians(size)
    elif kind == "AREA":
        data.shape, data.size = "DISK", size
    else:
        data.shadow_soft_size = size
    if kind == "SPOT":
        data.spot_size, data.spot_blend = math.radians(angle), blend
    obj = bpy.data.objects.new(kind, data)
    obj.location = location
    if target is not None:
        aim(obj, target)
    obj.visible_camera = visible
    bpy.context.collection.objects.link(obj)
    return obj


def aim(obj, target):
    from mathutils import Vector

    obj.rotation_euler = (Vector(target) - Vector(obj.location)).to_track_quat("-Z", "Y").to_euler()


def camera(location, target, lens=35.0, focus=None, aperture=2.8, shift=(0.0, 0.0)):
    data = bpy.data.cameras.new("camera")
    data.lens, data.clip_end = lens, 3000
    data.sensor_fit, data.sensor_width = "AUTO", 36
    data.shift_x, data.shift_y = shift
    if focus is not None:
        data.dof.use_dof = True
        data.dof.focus_distance = focus
        data.dof.aperture_fstop = aperture
    obj = bpy.data.objects.new("camera", data)
    obj.location = location
    aim(obj, target)
    bpy.context.collection.objects.link(obj)
    bpy.context.scene.camera = obj
    return obj


def render(path, width, height, samples=256, exposure=0.0, look="AgX - Medium High Contrast"):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    preferences = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "ONEAPI", "HIP"):
        try:
            preferences.compute_device_type = kind
        except TypeError:
            continue
        preferences.get_devices()
        if any(device.type == kind for device in preferences.devices):
            for device in preferences.devices:
                device.use = device.type == kind
            scene.cycles.device = "GPU"
            break
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.015
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces, scene.cycles.volume_bounces = 8, 1
    scene.cycles.sample_clamp_indirect = 6.0
    scene.render.resolution_x, scene.render.resolution_y = width, height
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = look
    scene.view_settings.exposure = exposure
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
