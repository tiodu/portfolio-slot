"""
Cabinet v2: the slot cabinet as a script.

Concept: procedural modelling plus baking. Every part below is built
from numbers (the same CORE numbers as js/machine/cabinet.js), so the
model is reviewable and re-runnable like any other code. Blender then
bakes ambient occlusion (how much light reaches each point) into one
texture, so the browser gets soft contact shadows in the seams and holes
for the price of an image.

Run headless (no Blender install needed, `pip install bpy`):
    python tools/blender/cabinet.py --out /tmp/cab [--stills] [--bake]

Writes cabinet.glb (static shell + a separate `lever` node pivoting at
the hub), cabinet-ao.png, and optional Cycles stills for review.
Reels, LEDs, glass and labels stay in three.js: they are live.

Coordinates: written in three.js space (x right, y up, z towards the
viewer) and converted with V(). The glTF exporter turns Blender's Z-up
back into Y-up, so numbers here match cabinet.js one to one.
"""
import argparse
import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector

# ---------- CORE (mirrors js/machine/cabinet.js) ----------
# The reel window, reels and indicators keep the CORE numbers (they are the
# zoom target). The body is a slot and grows: v1 at 3.0 wide left almost no
# margin round a 2.72 window, which is what made it read as a box.
W0, H0 = 3.0, 3.4                      # the frozen FIRST body the core came from
W, H, D, FEET = 3.4, 3.7, 1.7, 0.07
FACE_Z = D / 2
PLATE_BACK = FACE_Z - 0.02
PLATE_FRONT = PLATE_BACK + 0.24 + 0.04
R, REEL_W, GAP = 0.86, 0.8, 0.1
WIN_W, WIN_H = REEL_W * 3 + GAP * 2 + 0.12, 1.1
WIN_Y = FEET + H0 * 0.62 + (H - H0) * 0.5
LEVER = dict(x=W / 2 + 0.22, y=FEET + H0 * 0.42 + (H - H0) * 0.3, length=1.55, mount_x=W / 2 + 0.06)
IND_XS = [-0.54, -0.18, 0.18, 0.54]
IND_Y = WIN_Y - WIN_H / 2 - 0.3


def V(x, y, z):
    """three.js (x, y, z) -> Blender (x, -z, y)."""
    return Vector((x, -z, y))


# ---------- helpers ----------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def apply_mods(ob):
    bpy.context.view_layer.objects.active = ob
    for m in list(ob.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)


def box(name, cx, cy, cz, sx, sy, sz, bevel=0.0, seg=6, mat=None):
    """Box centred at three.js (cx, cy, cz) with sizes along x, y, z."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=V(cx, cy, cz))
    ob = bpy.context.active_object
    ob.name = name
    ob.scale = (sx, sz, sy)
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        m = ob.modifiers.new('bevel', 'BEVEL')
        m.width, m.segments, m.limit_method = bevel, seg, 'NONE'
        m.harden_normals = False
        apply_mods(ob)
    if mat:
        ob.data.materials.append(mat)
    return ob


def cyl_z(name, cx, cy, cz, r, depth, verts=48, bevel=0.0, seg=3, mat=None):
    """Cylinder whose axis points along three.js z (out of the fascia)."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=V(cx, cy, cz),
                                        rotation=(math.pi / 2, 0, 0))
    ob = bpy.context.active_object
    ob.name = name
    bpy.ops.object.transform_apply(rotation=True)
    if bevel:
        m = ob.modifiers.new('bevel', 'BEVEL')
        m.width, m.segments, m.limit_method = bevel, seg, 'ANGLE'
        apply_mods(ob)
    if mat:
        ob.data.materials.append(mat)
    return ob


def cyl_y(name, cx, cy, cz, r, depth, verts=48, bevel=0.0, mat=None):
    """Cylinder whose axis points along three.js y (up)."""
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=V(cx, cy, cz))
    ob = bpy.context.active_object
    ob.name = name
    if bevel:
        m = ob.modifiers.new('bevel', 'BEVEL')
        m.width, m.segments, m.limit_method = bevel, 3, 'ANGLE'
        apply_mods(ob)
    if mat:
        ob.data.materials.append(mat)
    return ob


def cyl_x(name, cx, cy, cz, r, depth, verts=48, bevel=0.0, mat=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=V(cx, cy, cz),
                                        rotation=(0, math.pi / 2, 0))
    ob = bpy.context.active_object
    ob.name = name
    bpy.ops.object.transform_apply(rotation=True)
    if bevel:
        m = ob.modifiers.new('bevel', 'BEVEL')
        m.width, m.segments, m.limit_method = bevel, 3, 'ANGLE'
        apply_mods(ob)
    if mat:
        ob.data.materials.append(mat)
    return ob


def cut(target, cutter, keep=False):
    m = target.modifiers.new('cut', 'BOOLEAN')
    m.operation, m.object, m.solver = 'DIFFERENCE', cutter, 'EXACT'
    apply_mods(target)
    if not keep:
        bpy.data.objects.remove(cutter, do_unlink=True)


def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    ob = bpy.context.active_object
    ob.name = name
    return ob


def material(name, color, rough=0.5, metal=0.0, coat=0.0):
    """Named by role. three.js swaps these for token-driven materials by name."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*srgb(color), 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    if name == 'body':
        nt = m.node_tree
        noise = nt.nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 900
        bump = nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = 0.06
        nt.links.new(noise.outputs['Fac'], bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return m


def srgb(hexstr):
    h = hexstr.lstrip('#')
    out = []
    for i in (0, 2, 4):
        c = int(h[i:i + 2], 16) / 255
        out.append(c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4)
    return out


def shade_smooth(ob, angle=35):
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.shade_auto_smooth(angle=math.radians(angle))
    ob.select_set(False)


FORM = 'block'   # block | capsule | rake (set from --form)
RAKE = math.radians(10)


def rrect(cx, cy, w, h, r_bottom, r_top, seg=16):
    """Rounded-rectangle outline (x, y) with separate bottom and top corner radii."""
    pts = []
    corners = [  # centre of each corner arc, radius, start angle
        (cx + w / 2 - r_bottom, cy - h / 2 + r_bottom, r_bottom, -90),
        (cx + w / 2 - r_top, cy + h / 2 - r_top, r_top, 0),
        (cx - w / 2 + r_top, cy + h / 2 - r_top, r_top, 90),
        (cx - w / 2 + r_bottom, cy - h / 2 + r_bottom, r_bottom, 180),
    ]
    for ox, oy, r, a0 in corners:
        for k in range(seg + 1):
            a = math.radians(a0 + 90 * k / seg)
            pts.append((ox + r * math.cos(a), oy + r * math.sin(a)))
    return pts


def prism(name, outline, z0, z1, soften=0.0, mat=None):
    """Extrude an (x, y) outline from z0 to z1 (three.js axes), then soften the edges."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    back = [bm.verts.new(V(x, y, z0)) for x, y in outline]
    front = [bm.verts.new(V(x, y, z1)) for x, y in outline]
    n = len(outline)
    bm.faces.new(back[::-1])
    bm.faces.new(front)
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new((back[i], back[j], front[j], front[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    bpy.context.view_layer.objects.active = ob
    if soften:
        m = ob.modifiers.new('bevel', 'BEVEL')
        m.width, m.segments, m.limit_method, m.angle_limit = soften, 6, 'ANGLE', math.radians(50)
        apply_mods(ob)
    if mat:
        ob.data.materials.append(mat)
    return ob


def outline_for(w, h, cy, shrink=0.0):
    r_top = {'capsule': 0.95}.get(FORM, 0.24) - shrink
    r_bot = 0.24 - shrink
    return rrect(0, cy, w, h, max(r_bot, 0.02), max(r_top, 0.02))


# ---------- the build ----------
def build():
    M = {
        'body': material('body', '#d8d3c7', rough=0.55, coat=0.15),   # powder-coat shell
        'seam': material('seam', '#121212', rough=0.7),
        'fascia': material('fascia', '#17171a', rough=0.32, metal=0.75),  # anodised front plate
        'cavity': material('cavity', '#0a0a0b', rough=0.9),
        'steel': material('steel', '#b9b9bd', rough=0.25, metal=1.0),
        'rubber': material('rubber', '#1b1b1b', rough=0.85),
        'accent': material('accent', '#d7ff3a', rough=0.28, coat=0.6),  # volt
        'accent2': material('accent2', '#2b3dff', rough=0.4, coat=0.3),  # ultramarine
    }

    top = FEET + H
    mid_y = FEET + H / 2

    # Shell: a front body and a back cap with a real gap between them.
    # The bevels on both sides of the gap make a clean parting line.
    split_z = -D / 2 + 0.34
    gap = 0.014
    front_d = FACE_Z - (split_z + gap / 2)
    shell = prism('shell', outline_for(W, H, mid_y), split_z + gap / 2, FACE_Z, soften=0.16, mat=M['body'])
    cap = prism('cap', outline_for(W, H, mid_y), -D / 2, split_z - gap / 2, soften=0.16, mat=M['body'])
    # Dark core filling the gap, so the seam reads as a line, not a slot of light.
    core = prism('seam', outline_for(W - 0.12, H - 0.12, mid_y, 0.06), split_z - gap * 1.5, split_z + gap * 1.5,
                 mat=M['seam'])

    # Fascia: the anodised front plate, standing proud of the shell.
    inset = 0.1
    fz0, fz1 = PLATE_BACK, PLATE_FRONT
    fascia = prism('fascia', outline_for(W - 2 * inset - 0.08, H - 2 * inset - 0.08, mid_y, inset + 0.04),
                   fz0, fz1, soften=0.05, mat=M['fascia'])

    # Reel window: through-cut with a chamfered lip.
    win = box('win', 0, WIN_Y, fz1, WIN_W, WIN_H, 0.7, bevel=0.06, seg=6)
    cut(fascia, win)
    lip = box('lip', 0, WIN_Y, fz1 + 0.006, WIN_W + 0.05, WIN_H + 0.05, 0.02, bevel=0.008, seg=3)
    lip_hole = box('lip_hole', 0, WIN_Y, fz1, WIN_W, WIN_H, 0.3, bevel=0.06, seg=6)
    cut(lip, lip_hole)
    lip.data.materials.append(M['steel'])
    cavity = box('cavity', 0, WIN_Y, FACE_Z - 0.01, WIN_W + 0.02, WIN_H + 0.02, 0.02, mat=M['cavity'])

    # Speaker grille, lower right: one boolean with a joined field of holes.
    holes = []
    gx0, gy0, cols, rows, pitch = 0.42, FEET + 0.5, 13, 8, 0.078
    for i in range(cols):
        for j in range(rows):
            holes.append(cyl_z(f'h{i}_{j}', gx0 + i * pitch, gy0 + j * pitch, fz1, 0.022, 0.12, verts=12))
    cut(fascia, join(holes, 'holes'))

    # Indicator wells: four recessed rings the LEDs sit in.
    wells = [cyl_z(f'w{i}', x, IND_Y, fz1, 0.06, 0.06, verts=32) for i, x in enumerate(IND_XS)]
    cut(fascia, join(wells, 'wells'))
    rings = []
    for i, x in enumerate(IND_XS):
        ring = cyl_z(f'ring{i}', x, IND_Y, fz1 + 0.004, 0.078, 0.012, verts=40, bevel=0.004, mat=M['steel'])
        hole = cyl_z(f'rh{i}', x, IND_Y, fz1, 0.06, 0.1, verts=32)
        cut(ring, hole)
        rings.append(ring)
    sockets = [cyl_z(f's{i}', x, IND_Y, fz1 - 0.04, 0.062, 0.01, verts=32, mat=M['cavity']) for i, x in enumerate(IND_XS)]

    # Screws: four domed heads with a hex recess at the fascia corners.
    screws = []
    spots = [(sx, FEET + 0.26) for sx in (-(W / 2 - 0.26), W / 2 - 0.26)]
    top_x = 0.62 if FORM == 'capsule' else W / 2 - 0.26
    spots += [(sx, top - 0.26) for sx in (-top_x, top_x)]
    for sx, sy in spots:
        if True:
            s = cyl_z('screw', sx, sy, fz1 + 0.008, 0.045, 0.02, verts=32, bevel=0.008, mat=M['steel'])
            bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.018, depth=0.05, location=V(sx, sy, fz1 + 0.02),
                                                rotation=(math.pi / 2, 0, 0))
            cut(s, bpy.context.active_object)
            screws.append(s)

    # Feet: rubber pucks.
    feet = []
    for fx in (-(W / 2 - 0.3), W / 2 - 0.3):
        for fzz in (-(D / 2 - 0.3), D / 2 - 0.3):
            feet.append(cyl_y('foot', fx, FEET / 2, fzz, 0.13, FEET, bevel=0.015, mat=M['rubber']))

    # Lever mount on the right side: a block and a hub.
    lx, ly = LEVER['x'], LEVER['y']
    mount = box('mount', (W / 2 + LEVER['mount_x']) / 2 + 0.02, ly, 0.1, LEVER['mount_x'] - W / 2 + 0.12, 0.62, 0.7,
                bevel=0.05, seg=5, mat=M['fascia'])
    hub = cyl_x('hub', lx - 0.04, ly, 0.1, 0.17, 0.16, bevel=0.03, mat=M['steel'])
    hub_cap = cyl_x('hub_cap', lx + 0.05, ly, 0.1, 0.11, 0.04, bevel=0.012, mat=M['accent2'])

    # Top: a shallow recessed handle slot, the "pick it up" detail of hardware.
    slot_cut = box('slot_cut', 0, top, -0.1, 1.2, 0.08, 0.22, bevel=0.04, seg=6)
    cut(shell, slot_cut, keep=False)

    static = [shell, cap, core, fascia, lip, cavity, *rings, *sockets, *screws, *feet, mount, hub, hub_cap]
    for o in static:
        shade_smooth(o)
    cabinet = join(static, 'cabinet')

    # Lever: a separate node, origin at the pivot so three.js rotates it about x.
    arm = cyl_y('arm', lx + 0.06, ly + LEVER['length'] / 2, 0.1, 0.042, LEVER['length'], verts=32, mat=M['steel'])
    collar = cyl_y('collar', lx + 0.06, ly + LEVER['length'] - 0.06, 0.1, 0.07, 0.16, verts=32, bevel=0.02, mat=M['rubber'])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.17,
                                         location=V(lx + 0.06, ly + LEVER['length'] + 0.08, 0.1))
    knob = bpy.context.active_object
    knob.data.materials.append(M['accent'])
    for o in (arm, collar, knob):
        shade_smooth(o, 60)
    lever = join([arm, collar, knob], 'lever')
    bpy.context.scene.cursor.location = V(lx, ly, 0.1)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    return cabinet, lever, M


# ---------- round 2: two directions ----------
def tilt(ob, deg, pivot):
    """Rotate about three.js x through a pivot (three coords)."""
    bpy.context.scene.cursor.location = V(*pivot)
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    ob.rotation_euler.x = math.radians(deg)
    bpy.ops.object.transform_apply(rotation=True)
    return ob


def ring(name, cx, cy, z0, z1, w, h, t, r_out, mat):
    """Rounded-rect frame: outer w x h, band thickness t."""
    outer = prism(name, rrect(cx, cy, w, h, r_out, r_out), z0, z1, soften=min(0.02, (z1 - z0) / 3), mat=mat)
    inner = prism(name + '_hole', rrect(cx, cy, w - 2 * t, h - 2 * t, max(r_out - t, 0.02), max(r_out - t, 0.02)),
                  z0 - 0.1, z1 + 0.1)
    cut(outer, inner)
    return outer


def lever_parts(M, x, y, z, length, arm_mat, knob_mat, square=False):
    if square:
        arm = box('arm', x, y + length / 2, z, 0.11, length, 0.11, bevel=0.01, seg=2, mat=arm_mat)
    else:
        arm = cyl_y('arm', x, y + length / 2, z, 0.045, length, verts=32, mat=arm_mat)
        shade_smooth(arm, 60)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.19 if not square else 0.22,
                                         location=V(x, y + length + 0.1, z))
    knob = bpy.context.active_object
    knob.data.materials.append(knob_mat)
    shade_smooth(knob, 60)
    lever = join([arm, knob], 'lever')
    bpy.context.scene.cursor.location = V(x, y, z)
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    return lever


def build_realistic():
    """A classic upright, scaled to the core: topper with a lit marquee,
    chrome-bezelled reel door, a button deck, a lit belly panel, a plinth."""
    M = {
        'body': material('body', '#2b3dff', rough=0.3, coat=1.0),      # lacquered cabinet
        'door': material('door', '#141416', rough=0.35, metal=0.4, coat=0.6),
        'chrome': material('chrome', '#e6e6ea', rough=0.08, metal=1.0),
        'plinth': material('plinth', '#121212', rough=0.5, coat=0.3),
        'marquee': material('marquee', '#d7ff3a', rough=0.4),           # lit panel, emissive in three.js
        'belly': material('belly', '#d7ff3a', rough=0.4),
        'cavity': material('cavity', '#0a0a0b', rough=0.9),
        'deck': material('deck', '#141416', rough=0.4, coat=0.5),
    }
    LM = {'lever_chrome': material('lever_chrome', '#e6e6ea', rough=0.08, metal=1.0),
          'knob': material('knob', '#d7ff3a', rough=0.25, coat=1.0),
          'button': material('button', '#d7ff3a', rough=0.3, coat=1.0)}
    parts = []
    bw, fz = W, FACE_Z
    # Plinth with a chrome kick strip.
    parts.append(box('plinth', 0, 0.21, 0.02, bw + 0.12, 0.42, D + 0.12, bevel=0.04, seg=4, mat=M['plinth']))
    parts.append(box('kick', 0, 0.36, fz + 0.08, bw + 0.14, 0.05, 0.04, bevel=0.015, seg=3, mat=M['chrome']))
    # Main body.
    body_top = 3.1
    parts.append(box('body', 0, (0.42 + body_top) / 2, 0, bw, body_top - 0.42, D, bevel=0.07, seg=6, mat=M['body']))
    # Chrome side mouldings down the front edges.
    for sx in (-1, 1):
        parts.append(box('moulding', sx * (bw / 2 - 0.02), (0.42 + body_top) / 2, fz - 0.02, 0.07, body_top - 0.5, 0.08,
                         bevel=0.03, seg=4, mat=M['chrome']))
    # Belly panel: lit glass in a chrome frame.
    by0, by1 = 0.56, 1.06
    parts.append(ring('belly_frame', 0, (by0 + by1) / 2, fz - 0.01, fz + 0.06, WIN_W + 0.16, by1 - by0 + 0.16, 0.08, 0.06, M['chrome']))
    parts.append(prism('belly', rrect(0, (by0 + by1) / 2, WIN_W, by1 - by0, 0.03, 0.03), fz - 0.03, fz + 0.01, mat=M['belly']))
    # Button deck: a ledge sloping down towards the player.
    deck_y = 1.3
    deck = box('deck', 0, deck_y, fz + 0.22, bw - 0.24, 0.2, 0.5, bevel=0.05, seg=5, mat=M['deck'])
    tilt(deck, 10, (0, deck_y, fz))
    parts.append(deck)
    parts.append(box('deck_trim', 0, deck_y - 0.11, fz + 0.47, bw - 0.2, 0.04, 0.04, bevel=0.015, seg=3, mat=M['chrome']))
    # Reel door.
    dy0, dy1 = 1.46, body_top - 0.02
    door = prism('door', rrect(0, (dy0 + dy1) / 2, bw - 0.3, dy1 - dy0, 0.08, 0.08), fz - 0.02, PLATE_FRONT, soften=0.03, mat=M['door'])
    win = box('win', 0, WIN_Y, PLATE_FRONT, WIN_W, WIN_H, 0.7, bevel=0.05, seg=6)
    cut(door, win)
    parts.append(door)
    parts.append(ring('bezel', 0, WIN_Y, PLATE_FRONT - 0.01, PLATE_FRONT + 0.06, WIN_W + 0.26, WIN_H + 0.26, 0.14, 0.12, M['chrome']))
    parts.append(box('cavity', 0, WIN_Y, FACE_Z - 0.01, WIN_W + 0.02, WIN_H + 0.02, 0.02, mat=M['cavity']))
    # Topper: wider box with a rounded top and a lit marquee.
    ty0, ty1 = body_top + 0.04, body_top + 1.0
    parts.append(box('top_band', 0, body_top + 0.02, 0, bw + 0.1, 0.08, D + 0.1, bevel=0.03, seg=3, mat=M['chrome']))
    topper = prism('topper', rrect(0, (ty0 + ty1) / 2, bw, ty1 - ty0, 0.04, 0.42), -D / 2 + 0.2, fz + 0.08, soften=0.05, mat=M['body'])
    parts.append(topper)
    my0, my1 = ty0 + 0.14, ty1 - 0.14
    mq = prism('mq_cut', rrect(0, (my0 + my1) / 2, bw - 0.5, my1 - my0, 0.04, 0.3), fz, fz + 0.3)
    cut(topper, mq)
    parts.append(prism('marquee', rrect(0, (my0 + my1) / 2, bw - 0.5, my1 - my0, 0.04, 0.3), fz - 0.01, fz + 0.01, mat=M['marquee']))
    parts.append(ring('marquee_frame', 0, (my0 + my1) / 2, fz + 0.06, fz + 0.11, bw - 0.36, my1 - my0 + 0.14, 0.07, 0.36, M['chrome']))
    # Lever mount: a chrome escutcheon plate on the side, then the hub.
    lx, ly = LEVER['x'], LEVER['y']
    plate = prism('plate', rrect(0, 0, 0.5, 0.8, 0.12, 0.12), 0, 0.05, soften=0.015, mat=M['chrome'])
    plate.rotation_euler.z = math.pi / 2   # face +x
    plate.location = V(bw / 2 + 0.0, ly, 0.1)
    bpy.context.view_layer.objects.active = plate
    plate.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True)
    plate.select_set(False)
    parts.append(plate)
    parts.append(cyl_x('hub', lx - 0.1, ly, 0.1, 0.16, 0.24, bevel=0.03, mat=M['chrome']))
    for o in parts:
        shade_smooth(o)
    cabinet = join(parts, 'cabinet')
    lever = lever_parts(M, lx + 0.04, ly, 0.1, 1.7, LM['lever_chrome'], LM['knob'])
    buttons = []
    for i, x in enumerate(IND_XS):
        b = cyl_y(f'btn{i}', x * 1.6, deck_y + 0.13, fz + 0.24, 0.1, 0.07, verts=40, bevel=0.025, mat=LM['button'])
        tilt(b, 10, (x * 1.6, deck_y, fz))
        shade_smooth(b, 60)
        b.name = f'btn{i}'
        buttons.append(b)
    return cabinet, lever, buttons


def build_brutal():
    """Stacked raw masses: a wide slab base, a body block, a deep punched
    reel window in a coloured frame block, a cantilevered roof slab, side fins."""
    M = {
        'slab': material('slab', '#d9d4c8', rough=0.95),
        'mass': material('mass', '#e9e5dc', rough=0.95),
        'frame': material('frame', '#2b3dff', rough=0.8),
        'ledge': material('ledge', '#121212', rough=0.8),
        'bolt': material('bolt', '#121212', rough=0.6),
        'cavity': material('cavity', '#0a0a0b', rough=0.9),
    }
    LM = {'lever_ink': material('lever_ink', '#121212', rough=0.7),
          'knob': material('knob', '#d7ff3a', rough=0.6),
          'button': material('button', '#d7ff3a', rough=0.6)}
    parts = []
    e = 0.012                                  # almost-sharp edges: just enough to catch a highlight
    parts.append(box('base', 0, 0.16, 0.1, 3.9, 0.32, 2.2, bevel=e, seg=1, mat=M['slab']))
    parts.append(box('body', -0.05, 0.32 + 1.42, -0.05, 3.2, 2.84, 1.8, bevel=e, seg=1, mat=M['mass']))
    # Frame block: the reel window punched deep through a coloured mass.
    fz0, fz1 = FACE_Z - 0.06, PLATE_FRONT + 0.26
    frame = box('frame', 0, WIN_Y + 0.04, (fz0 + fz1) / 2, WIN_W + 0.5, WIN_H + 0.62, fz1 - fz0, bevel=e, seg=1, mat=M['frame'])
    cut(frame, box('win', 0, WIN_Y, fz1, WIN_W, WIN_H, 1.2, bevel=0.0))
    parts.append(frame)
    parts.append(box('cavity', 0, WIN_Y, FACE_Z - 0.07, WIN_W + 0.02, WIN_H + 0.02, 0.02, mat=M['cavity']))
    # Bolts on the frame.
    for bx in (-(WIN_W / 2 + 0.13), WIN_W / 2 + 0.13):
        for byy in (WIN_Y - WIN_H / 2 - 0.12, WIN_Y + WIN_H / 2 + 0.2):
            parts.append(cyl_z('bolt', bx, byy, fz1 + 0.02, 0.07, 0.05, verts=6, bevel=0.0, mat=M['bolt']))
    # Ledge under the window for the four buttons.
    ledge_y = WIN_Y - WIN_H / 2 - 0.55
    parts.append(box('ledge', 0, ledge_y, FACE_Z + 0.3, 2.6, 0.24, 0.66, bevel=e, seg=1, mat=M['ledge']))
    # Roof slab cantilevered forward over the window.
    parts.append(box('roof', 0, 3.16 + 0.24, 0.3, 3.8, 0.48, 2.5, bevel=e, seg=1, mat=M['slab']))
    # Fins down the left side.
    for k in range(6):
        parts.append(box('fin', -1.65 - 0.12, 0.32 + 1.42, -0.75 + k * 0.32, 0.24, 2.6, 0.07, bevel=0.006, seg=1, mat=M['mass']))
    # Lever pivot block.
    lx, ly = LEVER['x'], LEVER['y']
    parts.append(box('pivot', 1.55 + 0.2, ly, 0.1, 0.4, 0.5, 0.5, bevel=e, seg=1, mat=M['ledge']))
    cabinet = join(parts, 'cabinet')
    lever = lever_parts(M, lx + 0.12, ly, 0.1, 1.5, LM['lever_ink'], LM['knob'], square=True)
    buttons = []
    for i, x in enumerate(IND_XS):
        b = box(f'btn{i}', x * 1.5, ledge_y + 0.16, FACE_Z + 0.36, 0.26, 0.1, 0.26, bevel=0.01, seg=1, mat=LM['button'])
        b.name = f'btn{i}'
        buttons.append(b)
    return cabinet, lever, buttons


def build_tabletop():
    """After a flat-illustration tabletop slot: a deep lower body with an open
    tray, a button deck, the reel face above, a slanted marquee header and a
    dome light on top. Lever on a round side hub."""
    cols = {'teal': '#6cbccb', 'teal_lt': '#94d6e3', 'slate': '#3e6e8e', 'slate_dk': '#2f4a66', 'yellow': '#ffcc5c',
            'orange': '#f25a0f', 'cavity': '#16202a', 'marquee': '#f25a0f', 'dome': '#ff7a3d'}
    M = {n: material(n, c, rough=0.8) for n, c in cols.items()}
    LM = {'lever_arm': material('lever_arm', '#3e6e8e'), 'knob': material('knob', '#f25a0f'),
          'button': material('button', '#f25a0f')}
    parts = []
    e = 0.02
    bw = 3.25
    # Lower body: deeper than the top, its top surface is the deck.
    low_top, low_front = 1.32, FACE_Z + 0.45
    parts.append(box('lower', 0, (FEET + low_top) / 2, (low_front - D / 2) / 2, bw, low_top - FEET, low_front + D / 2, bevel=e, seg=2, mat=M['teal']))
    # Deck lip: a lighter slab on the top front edge.
    parts.append(box('deck', 0, low_top - 0.04, low_front - 0.32, bw, 0.08, 0.64, bevel=e, seg=2, mat=M['teal_lt']))
    # Tray: an opening in the lower front, a dark well, and a sloped drawer lip.
    lower = parts[0]
    cut(lower, box('tray_cut', -0.25, 0.62, low_front, 2.3, 0.62, 0.9))
    parts.append(box('tray_well', -0.25, 0.62, low_front - 0.45, 2.3, 0.62, 0.02, mat=M['slate_dk']))
    lip = box('tray_lip', -0.25, 0.3, low_front + 0.2, 2.5, 0.14, 0.55, bevel=e, seg=2, mat=M['slate'])
    tilt(lip, -8, (0, 0.3, low_front))
    parts.append(lip)
    # Slot plate beside the tray (a decorative ticket slot, no money).
    parts.append(box('slot_plate', 1.2, 0.85, low_front + 0.02, 0.5, 0.3, 0.05, bevel=e, seg=2, mat=M['orange']))
    parts.append(box('slot', 1.2, 0.85, low_front + 0.05, 0.34, 0.06, 0.03, mat=M['cavity']))
    # Upper body with the reel face.
    up_top = 3.12
    parts.append(box('upper', 0, (low_top + up_top) / 2, 0, bw, up_top - low_top, D, bevel=e, seg=2, mat=M['teal']))
    face = box('face', 0, (low_top + up_top) / 2 + 0.05, FACE_Z + 0.13, bw - 0.3, up_top - low_top - 0.2, 0.28, bevel=e, seg=2, mat=M['teal_lt'])
    cut(face, box('win', 0, WIN_Y, PLATE_FRONT, WIN_W, WIN_H, 1.0))
    parts.append(face)
    parts.append(ring('win_frame', 0, WIN_Y, PLATE_FRONT - 0.02, PLATE_FRONT + 0.04, WIN_W + 0.2, WIN_H + 0.2, 0.1, 0.03, M['yellow']))
    parts.append(box('cavity', 0, WIN_Y, FACE_Z - 0.01, WIN_W + 0.02, WIN_H + 0.02, 0.02, mat=M['cavity']))
    # Header: a box whose front leans back, holding the marquee.
    hd0, hd1 = up_top, up_top + 0.78
    header = box('header', 0, (hd0 + hd1) / 2, 0.0, bw, hd1 - hd0, D, bevel=e, seg=2, mat=M['teal'])
    parts.append(header)
    mq = box('marquee_frame', 0, (hd0 + hd1) / 2 + 0.02, FACE_Z + 0.06, bw - 0.25, hd1 - hd0 - 0.08, 0.12, bevel=e, seg=2, mat=M['yellow'])
    tilt(mq, 12, (0, hd0, FACE_Z))
    parts.append(mq)
    panel = box('marquee', 0, (hd0 + hd1) / 2 + 0.02, FACE_Z + 0.13, bw - 0.55, hd1 - hd0 - 0.28, 0.02, mat=M['marquee'])
    tilt(panel, 12, (0, hd0, FACE_Z))
    parts.append(panel)
    # Dome light on a short drum.
    parts.append(cyl_y('dome_base', 0, hd1 + 0.07, -0.1, 0.36, 0.14, verts=48, bevel=0.02, mat=M['slate']))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.32, location=V(0, hd1 + 0.14, -0.1))
    dome = bpy.context.active_object
    cut(dome, box('dome_cut', 0, hd1 + 0.14 - 0.5, -0.1, 1, 1, 1))
    dome.data.materials.clear()          # the boolean leaves an empty slot behind
    dome.data.materials.append(M['dome'])
    for poly in dome.data.polygons:
        poly.material_index = 0
    bpy.context.view_layer.objects.active = dome
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    shade_smooth(dome, 60)
    parts.append(dome)
    # Lever hub: a round boss on the right side.
    lx, ly = LEVER['x'], LEVER['y']
    parts.append(cyl_x('boss', bw / 2 + 0.08, ly, 0.1, 0.28, 0.16, bevel=0.03, mat=M['slate']))
    parts.append(cyl_x('hub', lx - 0.05, ly, 0.1, 0.16, 0.2, bevel=0.03, mat=M['slate_dk']))
    for o in (dome,):
        pass
    cabinet = join(parts, 'cabinet')
    lever = lever_parts(M, lx + 0.02, ly, 0.1, 1.6, LM['lever_arm'], LM['knob'])
    buttons = []
    for i, x in enumerate(IND_XS):
        b = box(f'btn{i}', x * 1.55, low_top + 0.06, low_front - 0.3, 0.5, 0.1, 0.32, bevel=0.035, seg=3, mat=LM['button'])
        b.name = f'btn{i}'
        buttons.append(b)
    return cabinet, lever, buttons


def build_poster():
    """After a screen-printed poster slot: front-on upright, a framed window
    per reel, studded strips above and below, a rayed marquee topper, a row
    of info panels, a flared foot. Built flat and chunky to be drawn in cel."""
    cols = {'shell': '#2f6b57', 'trim': '#e3a83b', 'frame': '#e9dcc0', 'accent': '#c8553d', 'cream': '#f6efe0',
            'stud': '#e3a83c', 'cavity': '#14140f', 'marquee': '#8db8c9', 'info': '#f6efe1', 'foot': '#1f3b33'}
    M = {n: material(n, c, rough=0.8) for n, c in cols.items()}
    LM = {'lever_arm': material('lever_arm', '#c8c8c8'), 'knob': material('knob', '#c8553d'),
          'button': material('button', '#e3a83b')}
    parts = []
    e = 0.03
    bw = 3.4
    # Flared foot and the body.
    parts.append(box('foot', 0, 0.12, 0.08, bw + 0.3, 0.24, D + 0.2, bevel=e, seg=3, mat=M['foot']))
    parts.append(box('foot_lip', 0, 0.3, FACE_Z + 0.12, bw - 0.4, 0.12, 0.3, bevel=e, seg=3, mat=M['trim']))
    body_top = 3.3
    parts.append(box('body', 0, (0.24 + body_top) / 2, 0, bw, body_top - 0.24, D, bevel=0.08, seg=4, mat=M['shell']))
    # Info row: three framed panels.
    iy = 0.78
    for k, (x, w) in enumerate(((-1.05, 0.9), (0, 1.0), (1.05, 0.9))):
        parts.append(ring(f'info_frame{k}', x, iy, FACE_Z - 0.01, FACE_Z + 0.06, w + 0.1, 0.62, 0.06, 0.05, M['trim']))
        parts.append(prism(f'info{k}', rrect(x, iy, w - 0.02, 0.52, 0.03, 0.03), FACE_Z - 0.02, FACE_Z + 0.02, mat=M['info']))
    # Reel door: a raised panel with one window per reel.
    dy0, dy1 = 1.3, body_top - 0.12
    door = prism('door', rrect(0, (dy0 + dy1) / 2, bw - 0.24, dy1 - dy0, 0.12, 0.12), FACE_Z - 0.02, PLATE_FRONT, soften=0.03, mat=M['frame'])
    for x in (-(REEL_W + GAP), 0, REEL_W + GAP):
        cut(door, box('win', x, WIN_Y, PLATE_FRONT, REEL_W + 0.04, WIN_H, 1.0, bevel=0.06, seg=4))
    parts.append(door)
    for k, x in enumerate((-(REEL_W + GAP), 0, REEL_W + GAP)):
        parts.append(ring(f'reel_frame{k}', x, WIN_Y, PLATE_FRONT - 0.01, PLATE_FRONT + 0.06, REEL_W + 0.16, WIN_H + 0.12, 0.07, 0.1, M['accent']))
    parts.append(box('cavity', 0, WIN_Y, FACE_Z - 0.01, WIN_W + 0.02, WIN_H + 0.02, 0.02, mat=M['cavity']))
    # Studded strips above and below the windows.
    for sy in (WIN_Y + WIN_H / 2 + 0.17, WIN_Y - WIN_H / 2 - 0.17):
        parts.append(prism('strip', rrect(0, sy, WIN_W - 0.1, 0.16, 0.08, 0.08), PLATE_FRONT - 0.01, PLATE_FRONT + 0.03, mat=M['cream']))
        for k in range(13):
            x = -WIN_W / 2 + 0.2 + k * (WIN_W - 0.4) / 12
            bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.035, location=V(x, sy, PLATE_FRONT + 0.03))
            st = bpy.context.active_object
            st.data.materials.append(M['stud'])
            parts.append(st)
    # Corner bolts on the door.
    for bx in (-(bw / 2 - 0.3), bw / 2 - 0.3):
        for byy in (dy0 + 0.17, dy1 - 0.17):
            parts.append(cyl_z('bolt', bx, byy, PLATE_FRONT + 0.01, 0.06, 0.04, verts=24, bevel=0.01, mat=M['cream']))
    # Topper with a rayed marquee.
    ty0, ty1 = body_top + 0.05, body_top + 1.15
    parts.append(box('top_band', 0, body_top + 0.02, 0, bw + 0.14, 0.1, D + 0.14, bevel=e, seg=3, mat=M['trim']))
    parts.append(box('topper', 0, (ty0 + ty1) / 2, -0.05, bw + 0.04, ty1 - ty0, D - 0.1, bevel=0.08, seg=4, mat=M['shell']))
    parts.append(ring('marquee_frame', 0, (ty0 + ty1) / 2, FACE_Z - 0.06, FACE_Z + 0.02, bw - 0.12, ty1 - ty0 - 0.12, 0.1, 0.1, M['accent']))
    parts.append(prism('marquee', rrect(0, (ty0 + ty1) / 2, bw - 0.32, ty1 - ty0 - 0.32, 0.04, 0.04), FACE_Z - 0.08, FACE_Z - 0.03, mat=M['marquee']))
    # Lever mount.
    lx, ly = LEVER['x'], LEVER['y']
    parts.append(box('mount', bw / 2 + 0.07, ly, 0.1, 0.16, 0.7, 0.4, bevel=0.04, seg=3, mat=M['trim']))
    parts.append(cyl_x('hub', lx - 0.06, ly, 0.1, 0.15, 0.18, bevel=0.03, mat=M['accent']))
    cabinet = join(parts, 'cabinet')
    lever = lever_parts(M, lx + 0.02, ly, 0.1, 1.6, LM['lever_arm'], LM['knob'])
    buttons = []
    for i, x in enumerate(IND_XS):
        b = cyl_z(f'btn{i}', x * 1.7, WIN_Y - WIN_H / 2 - 0.42, PLATE_FRONT + 0.02, 0.09, 0.08, verts=32, bevel=0.02, mat=LM['button'])
        b.name = f'btn{i}'
        buttons.append(b)
    return cabinet, lever, buttons


def side_decal(name, outline, y, z, mat, lift=0.0):
    """A thin flat shape stuck on the +x side of the body (outline in its own x, y)."""
    ob = prism(name, outline, 0, 0.012 + lift, mat=mat)
    ob.rotation_euler.z = math.pi / 2          # face +x
    ob.location = V(W / 2 + 0.002, y, z)
    bpy.context.view_layer.objects.active = ob
    ob.select_set(True)
    bpy.ops.object.transform_apply(location=True, rotation=True)
    ob.select_set(False)
    return ob


def star_pts(n, r_out, r_in, rot=0.0):
    return [((r_out if k % 2 == 0 else r_in) * math.cos(rot + k * math.pi / n),
             (r_out if k % 2 == 0 else r_in) * math.sin(rot + k * math.pi / n)) for k in range(2 * n)]


def build_googie():
    """After a 1950s countertop slot: a loaf-topped cream front on a teal body,
    a deep chrome bezel, a winged chrome badge with teal fins, a chrome coin
    tray, a big chrome hub and a red-ball lever, stickers on the side."""
    M = {
        'body': material('body', '#efe2c6', rough=0.25, coat=1.0),      # cream enamel front
        'side': material('side', '#2a9a9c', rough=0.25, coat=1.0),      # teal enamel body
        'chrome': material('chrome', '#e8e8ec', rough=0.06, metal=1.0),
        'cavity': material('cavity', '#0a0a0b', rough=0.9),
        'fin': material('fin', '#2fa3a2', rough=0.25, coat=1.0),
        'badge': material('badge', '#25888c', rough=0.3, coat=1.0),
        'sticker_o': material('sticker_o', '#f26b1d', rough=0.5),
        'sticker_p': material('sticker_p', '#e2187a', rough=0.5),
        'sticker_w': material('sticker_w', '#fbfbf7', rough=0.6),
        'foot': material('foot', '#1b1b1b', rough=0.6),
    }
    LM = {'lever_chrome': material('lever_chrome', '#e8e8ed', rough=0.06, metal=1.0),
          'knob': material('knob', '#d0141c', rough=0.15, coat=1.0),
          'button': material('button', '#f2a33a', rough=0.3, coat=1.0)}
    parts = []
    fz, y0, y1 = FACE_Z, FEET, H
    cy, h = (y0 + y1) / 2, y1 - y0
    split = fz - 0.2                               # where the cream front meets the teal body
    outline = rrect(0, cy, W, h, 0.2, 0.9)
    parts.append(prism('side', outline, -D / 2, split, soften=0.06, mat=M['side']))
    front = prism('front', outline, split, PLATE_FRONT, soften=0.07, mat=M['body'])
    # Window, and the hood seam across the front.
    cut(front, box('win', 0, WIN_Y, PLATE_FRONT, WIN_W, WIN_H, 0.9, bevel=0.08, seg=6))
    hood_y = WIN_Y + WIN_H / 2 + 0.55
    cut(front, box('seam', 0, hood_y, PLATE_FRONT, W + 0.2, 0.022, 0.03))
    # Coin tray mouth.
    tray_y = 0.42
    cut(front, box('mouth', 0, tray_y + 0.1, PLATE_FRONT, W - 0.7, 0.16, 0.24, bevel=0.03, seg=3))
    parts.append(front)
    parts.append(box('cavity', 0, WIN_Y, split + 0.02, WIN_W + 0.02, WIN_H + 0.02, 0.02, mat=M['cavity']))
    parts.append(box('mouth_back', 0, tray_y + 0.1, PLATE_FRONT - 0.12, W - 0.68, 0.18, 0.02, mat=M['cavity']))
    # Chrome: the seam band between front and body, the front edge, the deep window bezel.
    parts.append(ring('seam_band', 0, cy, split - 0.03, split + 0.03, W + 0.05, h + 0.05, 0.06, 0.9, M['chrome']))
    parts.append(ring('bezel', 0, WIN_Y, PLATE_FRONT - 0.1, PLATE_FRONT + 0.06, WIN_W + 0.3, WIN_H + 0.3, 0.16, 0.2, M['chrome']))
    parts.append(ring('bezel_in', 0, WIN_Y, split + 0.03, PLATE_FRONT - 0.05, WIN_W + 0.04, WIN_H + 0.04, 0.03, 0.08, M['chrome']))
    # Winged badge: a chrome medallion with chrome feathers, teal fins either side.
    by = 1.24
    ell = [(0.2 * math.cos(a / 32 * 2 * math.pi), by + 0.26 * math.sin(a / 32 * 2 * math.pi)) for a in range(32)]
    parts.append(prism('medallion', ell, PLATE_FRONT - 0.02, PLATE_FRONT + 0.09, soften=0.03, mat=M['chrome']))
    inner = [(0.1 * x / 0.2, by + (yy - by) * 0.62) for x, yy in ell]
    parts.append(prism('medallion_in', inner, PLATE_FRONT + 0.05, PLATE_FRONT + 0.1, soften=0.015, mat=M['badge']))
    for sx in (-1, 1):
        for k in range(4):
            yb = by + 0.11 - k * 0.07
            ln = 0.72 - k * 0.13
            pts = [(0.18, yb - 0.025), (0.18 + ln, yb + 0.03 - k * 0.012), (0.18 + ln - 0.03, yb + 0.055 - k * 0.012), (0.18, yb + 0.025)]
            pts = [(sx * x, y) for x, y in pts]
            if sx < 0:
                pts = pts[::-1]
            parts.append(prism(f'feather{k}', pts, PLATE_FRONT - 0.01, PLATE_FRONT + 0.05, soften=0.012, mat=M['chrome']))
        fin = [(0.62, 0.98), (0.95, 1.0), (1.25, 1.1), (1.48, 1.3), (1.6, 1.62), (1.4, 1.5), (1.12, 1.36), (0.85, 1.2), (0.66, 1.08)]
        fin = [(sx * x, y) for x, y in fin]
        if sx < 0:
            fin = fin[::-1]
        parts.append(prism('fin', fin, PLATE_FRONT - 0.02, PLATE_FRONT + 0.04, soften=0.015, mat=M['fin']))
    # Chrome coin tray, standing proud of the front.
    tw, td = W - 0.4, 0.6
    tray = box('tray', 0, tray_y, PLATE_FRONT + td / 2 - 0.05, tw, 0.22, td, bevel=0.05, seg=4, mat=M['chrome'])
    cut(tray, box('tray_in', 0, tray_y + 0.08, PLATE_FRONT + td / 2 - 0.05, tw - 0.16, 0.22, td - 0.14, bevel=0.03, seg=3))
    parts.append(tray)
    # Side: chrome louvres low down, a slot plate, stickers.
    for k in range(3):
        parts.append(box('louvre', W / 2 + 0.01, 0.3 + k * 0.08, -0.1, 0.03, 0.035, 1.1, bevel=0.012, seg=2, mat=M['chrome']))
    lx, ly = LEVER['x'], LEVER['y']
    parts.append(box('slot_plate', W / 2 + 0.02, ly + 0.95, -0.15, 0.04, 0.12, 0.6, bevel=0.02, seg=2, mat=M['chrome']))
    star = star_pts(6, 0.24, 0.09, math.pi / 2)
    parts.append(side_decal('sticker_w1', [(x, y) for x, y in star_pts(6, 0.29, 0.14, math.pi / 2)], 0.95, 0.38, M['sticker_w']))
    parts.append(side_decal('sticker_star', star, 0.95, 0.38, M['sticker_o'], lift=0.006))
    parts.append(side_decal('sticker_w2', star_pts(4, 0.27, 0.12), 2.45, 0.3, M['sticker_w']))
    parts.append(side_decal('sticker_spark', star_pts(4, 0.22, 0.07), 2.45, 0.3, M['sticker_p'], lift=0.006))
    # Hub: a big chrome boss.
    parts.append(cyl_x('hub_base', W / 2 + 0.04, ly, 0.1, 0.3, 0.08, bevel=0.03, mat=M['chrome']))
    parts.append(cyl_x('hub', lx - 0.08, ly, 0.1, 0.2, 0.26, bevel=0.05, mat=M['chrome']))
    # Feet.
    for fx in (-(W / 2 - 0.3), W / 2 - 0.3):
        for fzz in (-D / 2 + 0.25, fz - 0.05):
            parts.append(cyl_y('foot', fx, FEET / 2, fzz, 0.12, FEET, verts=24, mat=M['foot']))
    for o in parts:
        shade_smooth(o)
    cabinet = join(parts, 'cabinet')
    lever = lever_parts(M, lx + 0.06, ly, 0.1, 1.6, LM['lever_chrome'], LM['knob'])
    buttons = []
    for i, x in enumerate(IND_XS):
        b = cyl_z(f'btn{i}', x * 1.5, WIN_Y + WIN_H / 2 + 0.3, PLATE_FRONT + 0.01, 0.075, 0.06, verts=32, bevel=0.025, mat=LM['button'])
        b.name = f'btn{i}'
        shade_smooth(b, 60)
        buttons.append(b)
    return cabinet, lever, buttons


def unwrap(ob):
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.004)
    bpy.ops.object.mode_set(mode='OBJECT')


def bake_ao(ob, out, size=2048, samples=96):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    img = bpy.data.images.new('cabinet-ao', size, size, alpha=False)
    for slot in ob.material_slots:
        if not slot.material:
            continue
        nt = slot.material.node_tree
        n = nt.nodes.new('ShaderNodeTexImage')
        n.image = img
        nt.nodes.active = n
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    sc.render.bake.margin = 8
    bpy.ops.object.bake(type='AO')
    img.scale(1024, 1024)
    img.filepath_raw = os.path.join(out, 'cabinet-ao.jpg')
    img.file_format = 'JPEG'
    bpy.context.scene.render.image_settings.quality = 85
    img.save()
    # The AO image must not ride along as base colour in the glb.
    for slot in ob.material_slots:
        if not slot.material:
            continue
        nt = slot.material.node_tree
        for n in [n for n in nt.nodes if n.type == 'TEX_IMAGE']:
            nt.nodes.remove(n)


def attach_ao(glb, jpg):
    """Wire the baked AO into the glb as every material's occlusionTexture.

    Pure glTF surgery on the binary: append the JPEG to the buffer, add an
    image, sampler and texture, and point the materials at it. Having a real
    texture reference also stops gltfpack from dropping the UVs."""
    import json
    import struct
    data = open(glb, 'rb').read()
    jlen = struct.unpack('<I', data[12:16])[0]
    j = json.loads(data[20:20 + jlen])
    bin_ = bytearray(data[20 + jlen + 8:])
    img = open(jpg, 'rb').read()
    while len(bin_) % 4:
        bin_.append(0)
    off = len(bin_)
    bin_ += img
    while len(bin_) % 4:
        bin_.append(0)
    j['buffers'][0]['byteLength'] = len(bin_)
    j.setdefault('bufferViews', []).append({'buffer': 0, 'byteOffset': off, 'byteLength': len(img)})
    j.setdefault('images', []).append({'bufferView': len(j['bufferViews']) - 1, 'mimeType': 'image/jpeg', 'name': 'cabinet-ao'})
    j.setdefault('samplers', []).append({'magFilter': 9729, 'minFilter': 9987})
    j.setdefault('textures', []).append({'source': len(j['images']) - 1, 'sampler': len(j['samplers']) - 1})
    tex = len(j['textures']) - 1
    lever_mats = {p['material'] for n in j['nodes'] if n.get('name') != 'cabinet' and 'mesh' in n
                  for p in j['meshes'][n['mesh']]['primitives'] if 'material' in p}
    for i, m in enumerate(j['materials']):
        if i not in lever_mats:
            m['occlusionTexture'] = {'index': tex, 'texCoord': 0}
    js = json.dumps(j, separators=(',', ':')).encode()
    while len(js) % 4:
        js += b' '
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bin_))
    out += struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(bin_), 0x004E4942) + bytes(bin_)
    open(glb, 'wb').write(out)


def stage_and_render(out, name, res=1200, samples=64, cam=(5.2, 2.2, 7.8)):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_denoising = True
    sc.render.resolution_x = sc.render.resolution_y = res
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Punchy'
    world = bpy.data.worlds.new('w')
    sc.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs['Color'].default_value = (*srgb('#f2f0ea'), 1)
    world.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.55

    target = V(0.15, 1.75, 0.1)
    if 'key' not in bpy.data.objects:
        bpy.ops.object.empty_add(location=target)
        aim = bpy.context.active_object
        aim.name = 'aim'

        def area(name, loc, size, power):
            bpy.ops.object.light_add(type='AREA', location=loc)
            l = bpy.context.active_object
            l.name = name
            l.data.size, l.data.energy = size, power
            c = l.constraints.new('TRACK_TO')
            c.target, c.track_axis, c.up_axis = aim, 'TRACK_NEGATIVE_Z', 'UP_Y'
            return l

        area('key', V(-5, 6, 6), 4, 1400)
        area('rim', V(6, 5, -4), 3, 1200)
        area('fill', V(5, 2, 6), 6, 400)
        bpy.ops.mesh.primitive_plane_add(size=60, location=V(0, 0, 0))
        floor = bpy.context.active_object
        floor.data.materials.append(material('floor', '#e8e5dd', rough=0.9))
        # Review-only reels so the stills read as a slot machine. Not exported.
        for i, x in enumerate((-(REEL_W + GAP), 0, REEL_W + GAP)):
            r = cyl_x(f'reel{i}', x, WIN_Y, PLATE_FRONT - 0.05 - R, R, REEL_W, verts=96, bevel=0.01,
                      mat=material(f'reelpaper{i}', '#f4f1ea', rough=0.6))
            shade_smooth(r, 30)
    cam_ob = bpy.data.objects.get('cam')
    if not cam_ob:
        bpy.ops.object.camera_add()
        cam_ob = bpy.context.active_object
        cam_ob.name = 'cam'
        cam_ob.data.lens = 70
    cam_ob.location = V(*cam)
    cam_ob.rotation_euler = (target - cam_ob.location).to_track_quat('-Z', 'Y').to_euler()
    sc.camera = cam_ob
    sc.render.filepath = os.path.join(out, f'{name}.png')
    bpy.ops.render.render(write_still=True)


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--stills', action='store_true')
    ap.add_argument('--bake', action='store_true')
    ap.add_argument('--samples', type=int, default=64)
    ap.add_argument('--form', default='block', choices=['block', 'capsule', 'rake'])
    ap.add_argument('--style', default='capsule', choices=['capsule', 'realistic', 'brutal', 'tabletop', 'poster', 'googie'])
    a = ap.parse_args(argv)
    os.makedirs(a.out, exist_ok=True)
    global FORM
    FORM = a.form

    reset()
    buttons = []
    if a.style == 'realistic':
        cabinet, lever, buttons = build_realistic()
    elif a.style == 'brutal':
        cabinet, lever, buttons = build_brutal()
    elif a.style == 'tabletop':
        cabinet, lever, buttons = build_tabletop()
    elif a.style == 'poster':
        cabinet, lever, buttons = build_poster()
    elif a.style == 'googie':
        cabinet, lever, buttons = build_googie()
    else:
        cabinet, lever, _ = build()
    unwrap(cabinet)
    if a.bake:
        bake_ao(cabinet, a.out)

    bpy.ops.object.select_all(action='DESELECT')
    cabinet.select_set(True)
    lever.select_set(True)
    for b in buttons:
        b.select_set(True)
    bpy.ops.export_scene.gltf(filepath=os.path.join(a.out, 'cabinet.glb'), use_selection=True,
                              export_format='GLB', export_apply=True, export_yup=True,
                              export_texcoords=True, export_normals=True, export_materials='EXPORT')
    if a.bake:
        attach_ao(os.path.join(a.out, 'cabinet.glb'), os.path.join(a.out, 'cabinet-ao.jpg'))
    print('triangles', sum(len(p.vertices) - 2 for o in (cabinet, lever, *buttons) for p in o.data.polygons))

    if a.stills:
        stage_and_render(a.out, 'still-front', samples=a.samples, cam=(0.6, 2.0, 9.5))
        stage_and_render(a.out, 'still-three-quarter', samples=a.samples, cam=(5.6, 3.0, 7.6))
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(a.out, 'cabinet.blend'))


if __name__ == '__main__':
    main()
