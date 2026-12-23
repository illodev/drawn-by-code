# «Un año más»: the workshop's shelf and what stands on it. Cycles, through Blender's Python module.
# Metres; x right, z up, the viewer at -y. One stroke of the wordmark is .31 units, one unit is U metres.
import bpy, math, os, random, sys, json, re
import numpy as np
from mathutils import Vector
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__)); EXP = os.path.dirname(HERE); ROOT = os.path.dirname(os.path.dirname(EXP))
TEX = os.path.join(EXP, 'out/tex/')
C = bpy.context
U = .10 / 2.08                        # the arches stand 10 cm
W = .31 * U                           # the stroke of the word, and of every number
Y, TH = -.035, .0145                  # where the candles stand, and how thick they are
CLEAR = .0243 - W / 2                 # the air between a number and the arches: always the wordmark's own
CAM_D, CAM_Z, REF = 2.4, .24, -.0425  # one camera for the whole film; every framing is a crop of it (measured at y = REF)


# ── materials ────────────────────────────────────────────────────────────────────────────
def bsdf(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    return m, nt.nodes, nt.links, next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')


def plain(name, col, rough=.4, metal=0, coat=0, fine=0):
    m, N, L, b = bsdf(name); I = b.inputs
    I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .08
    if fine:                          # the orange peel of a sprayed lacquer
        tc = N.new('ShaderNodeTexCoord'); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 420; n.inputs['Detail'].default_value = 2
        L.new(tc.outputs['Object'], n.inputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = fine
        L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], I['Normal'])
    return m


def oak(name, img='oakR', tint=(1, 1, 1), size=(.16, .8), off=(.13, .37), rough=.45, h=.0001):
    m, N, L, b = bsdf(name); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .4
    tc = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], s.inputs[0])
    ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(s.outputs['Z'], ad.inputs[0]); L.new(s.outputs['Y'], ad.inputs[1])
    c = N.new('ShaderNodeCombineXYZ'); L.new(ad.outputs[0], c.inputs[0]); L.new(s.outputs['X'], c.inputs[1])
    mp = N.new('ShaderNodeMapping'); L.new(c.outputs[0], mp.inputs[0]); mp.inputs['Scale'].default_value = (1 / size[0], 1 / size[1], 1); mp.inputs['Location'].default_value = (*off, 0)

    def tex(f, cs):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(TEX + f, check_existing=True); t.image.colorspace_settings.name = cs
        t.interpolation = 'Cubic'; t.extension = 'MIRROR'; L.new(mp.outputs[0], t.inputs[0]); return t
    bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = h; L.new(tex(img + '_h.png', 'Non-Color').outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1
    L.new(tex(img + '_c.png', 'sRGB').outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (*tint, 1); L.new(mx.outputs[2], b.inputs['Base Color'])
    return m


def wax(col, scale=.0055):
    m, N, L, b = bsdf('wax'); I = b.inputs; mx = max(col)
    I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = .36
    I['Subsurface Weight'].default_value = .85; I['Subsurface Scale'].default_value = scale
    I['Subsurface Radius'].default_value = tuple(max(.09, (c / mx) ** .5) for c in col)
    I['Coat Weight'].default_value = .22; I['Coat Roughness'].default_value = .24
    tc = N.new('ShaderNodeTexCoord'); last = None
    for f, d in ((90, .0004), (420, .00007), (1500, .00002)):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = f; n.inputs['Detail'].default_value = 3; L.new(tc.outputs['Object'], n.inputs[0])
        bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = d; L.new(n.outputs[0], bp.inputs['Height'])
        if last: L.new(last.outputs[0], bp.inputs['Normal'])
        last = bp
    L.new(last.outputs[0], I['Normal']); return m


RED, IVORY = (.60, .016, .012), (.84, .53, .17)          # the family's one, and plain beeswax


# ── shapes ───────────────────────────────────────────────────────────────────────────────
def link(name, data): o = bpy.data.objects.new(name, data); C.scene.collection.objects.link(o); return o


def look(o, at): o.rotation_euler = (Vector(at) - o.location).to_track_quat('-Z', 'Y').to_euler()


def box(x0, x1, z0, z1, y0, y1, m, bevel=.001):
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    me = bpy.data.meshes.new('box'); me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); me.update()
    o = link('box', me); me.materials.append(m)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = .6
        o.modifiers.new('n', 'WEIGHTED_NORMAL'); [setattr(p, 'use_smooth', True) for p in me.polygons]
    return o


def slab(loops, y0, y1, m, bevel=.0007, name='slab'):
    # a flat shape (outer loop first, then its holes; lists of (x, z)) with thickness, as a joiner would cut it
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    cu.extrude = abs(y1 - y0) / 2 - bevel; cu.bevel_depth = bevel; cu.bevel_resolution = 3; cu.offset = -bevel
    for l in loops:
        sp = cu.splines.new('POLY'); sp.points.add(len(l) - 1); sp.use_cyclic_u = True
        for p, (x, z) in zip(sp.points, l): p.co = (x, z, 0, 1)
    o = link(name, cu); o.rotation_euler = (math.pi / 2, 0, 0); o.location = (0, (y0 + y1) / 2, 0)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH'); o = C.object; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.data.materials.clear(); o.data.materials.append(m); return o


def arc(cx, cz, r, a0, a1, n=64):
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cz + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


def letter_m(x0):
    # the wordmark's m: strokes of .31, arches of 1.04 and .98, round heads that cross in a notch
    S, H, w1, w2 = .31, 2.08, 1.04, .98; r1, r2 = w1 / 2 + S, w2 / 2 + S; sp1, sp2 = H - r1, H - .02 - r2
    c1 = x0 + r1; mid = x0 + S + w1; c2 = mid + .34 + w2 / 2; x1 = c2 + r2
    for i in range(6000):
        al = i / 6000 * math.pi / 2; x, z = c1 + r1 * math.cos(al), sp1 + r1 * math.sin(al)
        if (x - c2) ** 2 + (z - sp2) ** 2 >= r2 ** 2 and z > sp2: break
    be = math.pi - math.asin(min(1, (z - sp2) / r2))
    return [(x0, 0)] + arc(c1, sp1, r1, math.pi, al) + arc(c2, sp2, r2, be, 0) + [(x1, 0), (x1 - S, 0)] + arc(c2, sp2, w2 / 2, 0, math.pi) \
        + [(mid + .34, 0), (mid, 0)] + arc(c1, sp1, w1 / 2, 0, math.pi) + [(x0 + S, 0)]


# The numbers, drawn like the word: one even stroke, half circles and straight lines. Unit height; s is the stroke.
def digit_shape(ch, s):
    h = s / 2; D = math.pi / 180

    def line(p, cap='flat'): return LineString(p).buffer(h, cap_style=cap, join_style='round', quad_segs=24)
    def ring(c, q): return Point(0, c).buffer(q + h, 48).difference(Point(0, c).buffer(q - h, 48))
    if ch == '0':
        R = .205; p = arc(0, 1 - h - R, R, 0, math.pi) + arc(0, h + R, R, math.pi, 2 * math.pi); q = Polygon(p); return q.buffer(h, 48).difference(q.buffer(-h, 48)), 0
    if ch == '2':
        R = .215; cz = 1 - h - R; a1 = -38 * D; q = (R * math.cos(a1), cz + R * math.sin(a1))
        return line(arc(0, cz, R, 176 * D, a1) + [(-.205, h + .004), (-.205, h), (.235, h)]), 0
    if ch == '3':
        r = .205; R = (1 - 2 * h - 2 * r) / 2; m = h + 2 * R; return unary_union([line(arc(0, 1 - h - r, r, 158 * D, -90 * D) + [(-.06, m)]), line([(-.06, m)] + arc(0, h + R, R, 90 * D, -160 * D))]), 0      # both bowls share one bar
    if ch == '4':
        ax, bx, bz = .070, -.225, .285; k = (ax - bx) / (1 - bz); up = 1.12; clip = Polygon([(-1, 0), (1, 0), (1, 1), (-1, 1)])
        return unary_union([line([(bx + k * (up - bz), up), (bx, bz), (.27, bz)]), line([(.115, .60), (.115, 0)])]).intersection(clip), ax
    if ch == '5':
        R = .225; cz = h + R; x0 = R * math.cos(122 * D) - h; q = 106 * D; px, pz = (R - h) * math.cos(q), cz + (R - h) * math.sin(q)      # the stem's foot is cut along the bowl
        return Polygon(unary_union([line([(x0, 1 - h), (.195, 1 - h)]), Polygon([(x0, 1), (x0 + 2 * h, 1), (x0 + 2 * h, pz + .02), (px, pz), (x0, pz - (px - x0) / math.tan(q) * -1)]), line(arc(0, cz, R, q, -158 * D))]).exterior), .02      # .exterior: no sliver left where foot and bowl meet
    if ch in '69':
        R = .212; cz = h + R; tx, tz = .105, 1.02; d = math.hypot(tx, tz - cz); th = math.atan2(tz - cz, tx) + math.acos(R / d)
        g = unary_union([ring(cz, R), line([(tx, tz), (R * math.cos(th), cz + R * math.sin(th))])]).intersection(Polygon([(-1, 0), (1, 0), (1, 1), (-1, 1)]))
        if ch == '6': return g, .085
        from shapely.affinity import rotate
        return rotate(g, 180, origin=(0, .5)), 0
    if ch == '7':
        return line([(-.215, 1 - h), (.215, 1 - h), (-.055, -.1)]).intersection(Polygon([(-1, 0), (1, 0), (1, 1), (-1, 1)])), 0
    if ch == '8':
        r, R = .176, .215; return unary_union([ring(1 - h - r, r), ring(h + R, R)]), 0


DIGIT_H = .112


def digit_width(ch):
    g, _ = digit_shape(ch, W / DIGIT_H * .94); a, _, b, _ = g.bounds; return a * DIGIT_H, b * DIGIT_H


class Shelf:
    def __init__(s, spp=24, threads=4, bounces=6):
        bpy.ops.wm.read_factory_settings(use_empty=True); s.sc = sc = C.scene; c = sc.cycles; sc.render.engine = 'CYCLES'; c.device = 'CPU'
        c.samples = spp; c.use_adaptive_sampling = False; c.use_denoising = False; c.max_bounces = bounces; c.caustics_reflective = c.caustics_refractive = False
        c.sample_clamp_indirect = 6; sc.render.threads_mode = 'FIXED'; sc.render.threads = threads; s.groups = []; s.wx = {}
        w = (.82, .805, .765); s.lacq = plain('lacquer', w, .33, coat=.25, fine=.000012); s.wall = plain('wall', w, .45, fine=.00002); s.front = plain('front', w, .34, fine=.000012)
        s.black = plain('black', (.012, .012, .013), .30, coat=.35, fine=.000012); s.paint = plain('paint', (.010, .010, .011), .55, fine=.000012); next(n for n in s.paint.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = .16      # satin: a gloss edge mirrors the white wall and frays the letter
        s.gap = plain('gap', (.02, .016, .012), .9); s.wick = plain('wick', (.004, .003, .0025), 1); next(n for n in s.wick.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = 0
        s.cable = plain('cable', (.012, .030, .018), .5); s.copper = plain('copper', (.80, .42, .22), .28, 1); s.clear = plain('clear', (.55, .57, .58), .3)

    # ── the furniture ──
    def body(s, age=0, cuts=(-.0195, -.226, -.400, -.650), knobs=((0, -.105),)):
        # oak goes from straw to honey in forty years
        t = [a + (b - a) * age for a, b in zip((1.10, 1.08, 1.06), (.93, .80, .62))]
        box(-.7, .7, -.018, 0, -.115, .02, oak('shelf', tint=t), .0010); box(-.7, .7, 0, 1.0, 0, .02, s.wall, 0); box(-.7, .7, -.7, -.018, -.10, .02, s.gap, 0)
        for a, b in zip(cuts, cuts[1:]): box(-.7, .7, b + .001, a - .001, -.112, .02, s.front, .0009)
        for x, z in knobs:
            for r, d, y, bev in ((.009, .009, -.1255, .0014), (.0040, .012, -.117, 0)):
                bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d, vertices=128, location=(x, y, z), rotation=(math.pi / 2, 0, 0)); o = C.object; o.data.materials.append(s.black)
                [setattr(p, 'use_smooth', True) for p in o.data.polygons]; b = o.modifiers.new('b', 'BEVEL'); b.width = bev or .0002; b.segments = 4; b.limit_method = 'ANGLE'; o.modifiers.new('n', 'WEIGHTED_NORMAL')

    def arches(s, half, mat=None):
        # the two m's, pushed apart until the number fits with the word's own air on each side
        d = half + CLEAR - .505 * U
        for x0, dx in ((-3.525, -d), (.505, d)): slab([[(x * U + dx, z * U) for x, z in letter_m(x0)]], -.050, -.020, mat or s.lacq, .0007)
        return d

    # ── wax ──
    def _wax(s, col):
        if col not in s.wx: s.wx[col] = wax(col)
        return s.wx[col]

    def _pour(s, o, m, top, well=.0058, vox=.00034):
        r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = vox; r.use_smooth_shade = True
        k = o.modifiers.new('s', 'SMOOTH'); k.iterations = 9; k.factor = .5
        bpy.ops.mesh.primitive_uv_sphere_add(radius=well, location=(top[0], Y, top[1] + well * .62), segments=40, ring_count=24); c = C.object; c.hide_render = True
        b = o.modifiers.new('c', 'BOOLEAN'); b.object = c; b.operation = 'DIFFERENCE'; b.solver = 'EXACT'; k = o.modifiers.new('s2', 'SMOOTH'); k.iterations = 5; k.factor = .5
        o.data.materials.clear(); o.data.materials.append(m); return o

    def thread(s, x, h, lit=True):
        cu = bpy.data.curves.new('w', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .00050; p = cu.splines.new('NURBS'); p.points.add(3); p.use_endpoint_u = True
        for a, c in zip(p.points, [(x, Y, h - .005), (x, Y, h + .002), (x + .0003, Y, h + .0045), (x + .0013, Y, h + .0068)]): a.co = (*c, 1)
        link('w', cu); cu.materials.append(s.wick)

    def one(s, x, h, flag, col=RED, back=False):
        # the 1: a post with the word's stroke and a flag that softens every time it is lit
        a, w, t = W / 2, W * .74, math.radians(41); Lf = .0225 * flag; dx, dz = math.cos(t), math.sin(t); nx, nz = dz, -dx
        tip = (-a - Lf * dx, h - .0016 - Lf * dz); e = (tip[0] + nx * w, tip[1] + nz * w)
        post = Polygon([(-a, 0), (-a, h), (a, h), (a, 0)]); g = post
        if flag > .02: g = post.union(Polygon([(-a + .001, h), tip, e] + ([(-a + .001, e[1] + (-a + .001 - e[0]) * dz / dx)] if e[0] < -a else [])).convex_hull).buffer(0)
        q = .0014 + .0022 * (1 - flag); g = g.buffer(-q).buffer(q * 2, quad_segs=12).buffer(-q)                 # worn round
        pts = list(g.exterior.coords)[:-1]; pts = [((-u if back else u) + x, v) for u, v in pts]
        o = slab([pts], Y - TH / 2, Y + TH / 2, s._wax(col), .0020 + .0010 * (1 - flag), 'one'); s._pour(o, s._wax(col), (x, h)); s.thread(x, h); return (x, h)

    def digit(s, ch, x, col=IVORY, back=False):
        # x is the centre of its box; gives back where its wick stands
        g, wk = digit_shape(ch, W / DIGIT_H * .94); a, _, b, _ = g.bounds; m = (a + b) / 2; sg = -1 if back else 1
        ring = lambda r: [(sg * (u - m) * DIGIT_H + x, v * DIGIT_H) for u, v in list(r.coords)[:-1]]
        o = slab([ring(g.exterior)] + [ring(i) for i in g.interiors], Y - TH / 2, Y + TH / 2, s._wax(col), .0021, 'digit')
        top = (x + sg * (wk - m) * DIGIT_H, DIGIT_H); s._pour(o, s._wax(col), top); s.thread(*top); return top

    # ── light ──
    def group(s, name):
        if name not in s.groups: s.groups.append(name); C.view_layer.lightgroups.add().name = name
        return name

    def lamp(s, kind, loc, e, col, group, size=.01, size_y=None, at=None):
        l = bpy.data.lights.new('l', kind); l.energy = e; l.color = col; o = link('l', l); o.location = loc; o.lightgroup = s.group(group)
        if kind == 'POINT': l.shadow_soft_size = size
        else: l.shape = 'RECTANGLE'; l.size = size; l.size_y = size_y or size; look(o, at)
        return o

    def world(s, e, col, group):
        wd = bpy.data.worlds.new('w'); s.sc.world = wd; wd.use_nodes = True; bg = next(n for n in wd.node_tree.nodes if n.type == 'BACKGROUND')
        bg.inputs[0].default_value = (*col, 1); lp = wd.node_tree.nodes.new('ShaderNodeLightPath'); mr = wd.node_tree.nodes.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = e; mr.inputs['To Max'].default_value = e * .30      # what shines sees the dark of the room
        wd.node_tree.links.new(lp.outputs['Is Glossy Ray'], mr.inputs[0]); wd.node_tree.links.new(mr.outputs[0], bg.inputs[1]); wd.lightgroup = s.group(group)

    def flame(s, x, h, group, power=.15):
        # only its light and its reflections: the flame itself is drawn, alive, in the edit
        s.lamp('POINT', (x, Y, h + .0165), power, (1, .60, .26), group, .0055)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=24, ring_count=16, location=(x, Y, h + .0165)); o = C.object; o.scale = (.0055, .0055, .0145)
        m = bpy.data.materials.new('fr'); m.use_nodes = True; N = m.node_tree.nodes; [N.remove(n) for n in list(N) if n.type != 'OUTPUT_MATERIAL']; e = N.new('ShaderNodeEmission')
        e.inputs[0].default_value = (1, .62, .24, 1); e.inputs[1].default_value = 40; m.node_tree.links.new(e.outputs[0], N[0].inputs[0]); o.data.materials.append(m)
        o.lightgroup = s.group(group); o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = False

    def bulb(s, x, y, z, col, group, r=.0048, e=2.6, ang=0, light=.0030, cap=None, slim=1.0):
        m, N, L, b = bsdf('b'); b.inputs['Base Color'].default_value = (*[c * .8 for c in col], 1); b.inputs['Roughness'].default_value = .08; b.inputs['Coat Weight'].default_value = .6; b.inputs['Coat Roughness'].default_value = .03
        b.inputs['Emission Color'].default_value = (*col, 1); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .45; mr = N.new('ShaderNodeMapRange')
        mr.inputs['To Min'].default_value = e; mr.inputs['To Max'].default_value = e * .22; L.new(lw.outputs['Facing'], mr.inputs[0]); L.new(mr.outputs[0], b.inputs['Emission Strength'])
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=32, ring_count=24, location=(x, y, z)); o = C.object
        for v in o.data.vertices: t = v.co.z; k = r * (1 - .16 * t if t < 0 else 1 - .42 * t ** 1.3); v.co = (v.co.x * k * slim, v.co.y * k * slim, t * r * 1.55)
        o.rotation_euler = (0, ang, 0); [setattr(p, 'use_smooth', True) for p in o.data.polygons]; o.data.materials.append(m); o.visible_shadow = False; o.lightgroup = s.group(group)
        bpy.ops.mesh.primitive_cylinder_add(radius=r * .62 * slim, depth=r * 1.3, location=(x + math.sin(ang) * r * 1.75, y, z + math.cos(ang) * r * 1.75), rotation=(0, ang, 0)); c = C.object; c.data.materials.append(cap or s.cable); [setattr(p, 'use_smooth', True) for p in c.data.polygons]
        if light: s.lamp('POINT', (x, y - r * 1.3, z), light * e, col, group, r)

    def cord(s, pts, r=.00085, m=None):
        cu = bpy.data.curves.new('g', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; p = cu.splines.new('POLY'); p.points.add(len(pts) - 1)
        for a, q in zip(p.points, pts): a.co = (*q, 1)
        link('g', cu); cu.materials.append(m or s.cable)

    OLD = [(1, .30, .015), (.95, .012, .008), (.012, .40, .055), (1, .52, .07), (.012, .075, .90), (.95, .06, .10)]

    def lights(s, era, seed, z=.214, sag=.030, span=.62, off=0.0, tag=None):
        # what was on sale that year: big painted bulbs, then rice lights, then cold blue LEDs, then warm dots on a wire
        G = lambda i: tag or 'G%d' % i; rg = random.Random(seed); f = lambda x, zz=z, sg=sag, o=off: zz - sg * (1 - min(1, ((x - o) / (span / 2)) ** 2)) + .0012 * math.sin(x * 41 + seed)
        xs = np.linspace(-.42, .42, 620)
        if era == 'old':
            s.cord([(x, -.012, f(x)) for x in xs]); step = .0300                  # eight lamps in the close framing, each its own light
            for k in range(-14, 14):
                x = (k + .5) * step + off * .1; r = .0046; s.bulb(x, -.013, f(x) - r * 2.6, s.OLD[(k + seed) % 6], G(min(7, max(0, k + 4))), r, .62, rg.uniform(-.25, .28), .0215)
        elif era == 'rice':
            cols = [(1, .05, .02), (1, .55, .08), (.05, .50, .10), (.03, .14, .90), (1, .18, .42)]
            for j, (zz, sg, o) in enumerate(((z + .012, sag * .8, off - .05), (z - .004, sag * 1.25, off + .06))):
                g = lambda x: f(x, zz, sg, o) + .003 * math.sin(x * 70 + j * 2); s.cord([(x, -.008 - .004 * j, g(x)) for x in xs], .00065); s.cord([(x, -.008 - .004 * j, g(x) + .0016 * math.sin(x * 210)) for x in xs], .00065)
                for k in range(-15, 16):
                    x = k * .0225 + j * .011; a = rg.uniform(-2.7, 2.7); s.bulb(x, -.012 - .004 * j, g(x) - .004 * math.cos(a), cols[(k + j * 2) % 5], G(k % 2), .0020, .62, a, .0113 if k % 2 == 0 else 0, s.cable, .8)
        elif era == 'blue':
            s.cord([(x, -.008, f(x)) for x in xs], .0007, s.clear)
            for k in range(-9, 10):
                x = k * .036 + off * .3; n = 1 + (k * 7 + seed) % 3; z0 = f(x); s.cord([(x, -.009, z0), (x + .0006, -.009, z0 - .0125 * n)], .0005, s.clear)
                for i in range(1, n + 1): s.bulb(x, -.010, z0 - .0125 * i, (.10, .30, 1) if (k + i) % 3 else (.55, .75, 1), G((k + i) % 2), .0017, 9, math.pi, .0009 if i == 1 or i == n else 0, s.clear, .85)
        elif era == 'wire':
            g = lambda x: f(x) + .0035 * math.sin(x * 60 + seed) + .0015 * math.sin(x * 143); s.cord([(x, -.006, g(x)) for x in np.linspace(-.42, .42, 420)], .00028, s.copper)
            for k in range(-13, 14):
                x = k * .026 + rg.uniform(-.004, .004); s.bulb(x, -.007, g(x) - .001, (1, .56, .20), G(min(8, max(0, k + 4))), .0013, 16, rg.uniform(-3, 3), .0008, s.copper, .9)      # nine in the close framing: they will die one by one

    def star(s, x, z, R=.0225, y=-.019, seed=5):
        # a cardboard star folded along its points and wrapped in kitchen foil by someone aged five
        rg = random.Random(seed); P = [((R if i % 2 == 0 else R * .45) * (1 + rg.uniform(-.11, .09)), i * math.pi / 5 + rg.uniform(-.08, .08)) for i in range(10)]
        rim = [(x + r * math.sin(a), z + r * math.cos(a)) for r, a in P]; v = [(x, y - .0052, z), (x, y + .0030, z)] + [(u, y, w) for u, w in rim]
        f = [(0, 2 + i, 2 + (i + 1) % 10) for i in range(10)] + [(1, 2 + (i + 1) % 10, 2 + i) for i in range(10)]; me = bpy.data.meshes.new('star'); me.from_pydata(v, [], f); me.update(); o = link('star', me)
        m, N, L, b = bsdf('foil'); b.inputs['Base Color'].default_value = (.90, .90, .91, 1); b.inputs['Metallic'].default_value = 1; b.inputs['Roughness'].default_value = .17; me.materials.append(m)
        r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = .00021; r.use_smooth_shade = True; k = o.modifiers.new('s', 'SMOOTH'); k.iterations = 3; k.factor = .5
        for ty, sc_, st in (('VORONOI', .0062, .0013), ('CLOUDS', .0090, .0011), ('VORONOI', .0026, .00042)):
            t = bpy.data.textures.new('t', ty); t.noise_scale = sc_; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = st; d.mid_level = .4
        s.cord([(rim[0][0], y, rim[0][1] - .001), (x + .001, y + .006, z + R + .012), (x, -.004, z + R + .030)], .00022, s.clear); return o

    # ── the camera ──
    def shoot(s, out, px, vw, at, fstop=22, region=None):
        # px: (w, h); vw: width in metres at y = REF; at: (x, z) in the middle of the frame. Writes a multilayer EXR.
        sc = s.sc; cam = bpy.data.cameras.new('c'); o = link('c', cam); o.location = (0, -CAM_D, CAM_Z); o.rotation_euler = (math.pi / 2, 0, 0)
        cam.sensor_fit = 'HORIZONTAL'; cam.sensor_width = 36; cam.lens = 36 * (CAM_D + REF) / vw; cam.shift_x = at[0] / vw; cam.shift_y = (at[1] - CAM_Z) / vw
        cam.dof.use_dof = True; cam.dof.focus_distance = CAM_D + REF; cam.dof.aperture_fstop = cam.lens / 10.0      # a 10 mm pupil, whatever the crop
        sc.camera = o; r = sc.render; r.resolution_x, r.resolution_y = px; r.film_transparent = False; r.use_persistent_data = False
        if region: r.use_border = True; r.use_crop_to_border = True; r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = region
        vl = C.view_layer; vl.cycles.denoising_store_passes = True
        i = r.image_settings; i.media_type = 'MULTI_LAYER_IMAGE' if hasattr(i, 'media_type') else i.media_type; i.file_format = 'OPEN_EXR_MULTILAYER'; i.color_depth = '16'; i.exr_codec = 'ZIP'; r.filepath = out
        bpy.ops.render.render(write_still=True)


def proj(x, y, z):
    # a point → metres on the reference plane, the coordinates every plate is cropped in
    k = (CAM_D + REF) / (CAM_D + y); return x * k, CAM_Z + (z - CAM_Z) * k
