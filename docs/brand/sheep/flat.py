"""자랏 양: 입체 본판을 평면 벡터로. 몸통은 원 일곱 개를 이어 붙인 한 덩어리."""
import math

NIGHT, MOON, MINT = "#0A0A0A", "#EDEDED", "#6EDFE0"


def f2(v):
    s = ("%.2f" % v).rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def body_path(N=7, Rc=56.0, rl=44.0, fil=8.0, sx=1.0, sy=1.0, rot=-90.0):
    """원 N개(반지름 rl, 중심이 반지름 Rc 원 위)를 이은 바깥선. 오목한 골은 반지름 fil로 둥글린다."""
    a = math.pi / N
    D = Rc * math.cos(a) + math.sqrt((rl + fil) ** 2 - (Rc * math.sin(a)) ** 2)
    k = rl / (rl + fil)
    segs = []
    for i in range(N):
        th = math.radians(rot) + i * 2 * a
        C = (Rc * math.cos(th), Rc * math.sin(th))
        Fp = (D * math.cos(th - a), D * math.sin(th - a))
        Fn = (D * math.cos(th + a), D * math.sin(th + a))
        Tin = (C[0] + (Fp[0] - C[0]) * k, C[1] + (Fp[1] - C[1]) * k)
        Tout = (C[0] + (Fn[0] - C[0]) * k, C[1] + (Fn[1] - C[1]) * k)
        ain = math.atan2(Tin[1] - C[1], Tin[0] - C[0])
        aout = math.atan2(Tout[1] - C[1], Tout[0] - C[0])
        large = 1 if ((aout - ain) % (2 * math.pi)) > math.pi else 0
        segs.append((Tin, Tout, large))
    P = lambda p: "%s %s" % (f2(p[0] * sx), f2(p[1] * sy))
    d = "M" + P(segs[0][0])
    for i in range(N):
        Tin, Tout, large = segs[i]
        d += "A%s %s 0 %d 1 %s" % (f2(rl * sx), f2(rl * sy), large, P(Tout))
        nxt = segs[(i + 1) % N][0]
        d += "A%s %s 0 0 0 %s" % (f2(fil * sx), f2(fil * sy), P(nxt))
    return d + "Z"


def body_path2(lobes, fil=10.0, sx=1.0, sy=1.0):
    """봉우리마다 크기와 자리가 다른 몸통. lobes: (각도[도, 위가 -90], 중심까지 거리, 반지름) 목록, 시계 방향."""
    Cs = [(R * math.cos(math.radians(a)), R * math.sin(math.radians(a)), r) for a, R, r in lobes]
    n = len(Cs)
    F = []
    for i in range(n):
        x1, y1, r1 = Cs[i]; x2, y2, r2 = Cs[(i + 1) % n]
        R1, R2 = r1 + fil, r2 + fil
        d = math.hypot(x2 - x1, y2 - y1)
        q = (R1 * R1 - R2 * R2 + d * d) / (2 * d)
        hh = math.sqrt(max(R1 * R1 - q * q, 0))
        mx, my = x1 + q * (x2 - x1) / d, y1 + q * (y2 - y1) / d
        c1 = (mx - hh * (y2 - y1) / d, my + hh * (x2 - x1) / d)
        c2 = (mx + hh * (y2 - y1) / d, my - hh * (x2 - x1) / d)
        Fc = c1 if math.hypot(*c1) > math.hypot(*c2) else c2
        F.append((Fc, (x1 + (Fc[0] - x1) * r1 / R1, y1 + (Fc[1] - y1) * r1 / R1), (x2 + (Fc[0] - x2) * r2 / R2, y2 + (Fc[1] - y2) * r2 / R2)))
    P = lambda p: "%s %s" % (f2(p[0] * sx), f2(p[1] * sy))
    d = "M" + P(F[-1][2])
    for i in range(n):
        x, y, r = Cs[i]
        Tin, Tout = F[i - 1][2], F[i][1]
        ain, aout = math.atan2(Tin[1] - y, Tin[0] - x), math.atan2(Tout[1] - y, Tout[0] - x)
        large = 1 if ((aout - ain) % (2 * math.pi)) > math.pi else 0
        d += "A%s %s 0 %d 1 %s" % (f2(r * sx), f2(r * sy), large, P(Tout))
        d += "A%s %s 0 0 0 %s" % (f2(fil * sx), f2(fil * sy), P(F[i][2]))
    return d + "Z"


def body_smooth(lobes, sigma=3.5, per=6, sx=1.0, sy=1.0, samples=None):
    """봉우리 원들의 바깥선을 각도 방향으로 부드럽게 눌러, 꺾이는 곳 없이 이어지는 한 줄 곡선으로 만든다."""
    Cs = [(R * math.cos(math.radians(a)), R * math.sin(math.radians(a)), r) for a, R, r in lobes]
    samples = samples or len(lobes) * per * 40  # 점 개수로 나누어떨어져야 한 바퀴가 꼭 맞는다
    raw = []
    for k in range(samples):
        th = 2 * math.pi * k / samples
        ux, uy = math.cos(th), math.sin(th)
        best = 0.0
        for x, y, r in Cs:
            b = x * ux + y * uy
            disc = b * b - (x * x + y * y) + r * r
            if disc >= 0:
                best = max(best, b + math.sqrt(disc))
        raw.append(best)
    sg = sigma * samples / 360.0
    half = int(sg * 4)
    ker = [math.exp(-0.5 * (j / sg) ** 2) for j in range(-half, half + 1)]
    ks = sum(ker)
    sm = [sum(raw[(k + j) % samples] * ker[j + half] for j in range(-half, half + 1)) / ks for k in range(samples)]
    sm = [(sm[k] + sm[(samples // 2 - k) % samples]) / 2 for k in range(samples)]  # 좌우 대칭
    n = len(lobes) * per
    step = samples // n
    off = samples * 3 // 4  # 위(-90도)에서 시작
    pts = []
    for i in range(n):
        k = (off + i * step) % samples
        th = 2 * math.pi * k / samples
        pts.append((sm[k] * math.cos(th) * sx, sm[k] * math.sin(th) * sy))
    P = lambda p: "%s %s" % (f2(p[0]), f2(p[1]))
    d = "M" + P(pts[0])
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += "C%s %s %s" % (P(c1), P(c2), P(p2))
    return d + "Z"


def mirror_lobes(half):
    """위(0도)에서 시계 방향 절반만 주면 좌우 대칭으로 채운다. half: (위에서 벌어진 각도, 거리, 반지름)."""
    out = [(-90 + a, R, r) for a, R, r in half]
    out += [(-90 - a, R, r) for a, R, r in reversed(half) if a not in (0, 180)]
    return sorted(out, key=lambda v: (v[0] + 90) % 360)


# 옆 아래 봉우리를 가장 멀리 두어, 폭이 가장 넓은 곳이 눈보다 아래에 온다(앉은 느낌)
ORGANIC = mirror_lobes([(0, 60.0, 39.0), (40, 62.0, 38.0), (80, 64.5, 36.5), (121, 62.5, 38.0), (160, 58.5, 39.5)])


def ear_path(side, ax, ay, droop, length, rt, r1=None):
    """귀: 작은 원(몸통 쪽)과 큰 원(끝)을 곧은 옆선으로 이은 달걀꼴. 뾰족한 곳이 없다."""
    r1 = rt * 0.46 if r1 is None else r1
    th = math.radians(droop)
    c, s = math.cos(th), math.sin(th)
    be = math.asin((rt - r1) / length)
    nx, ny = -math.sin(be), math.cos(be)
    loc = [(r1 * nx, -r1 * ny), (length + rt * nx, -rt * ny), (length + rt * nx, rt * ny), (r1 * nx, r1 * ny)]
    def W(p):
        x, y = p[0] * c - p[1] * s, p[0] * s + p[1] * c
        return "%s %s" % (f2(side * (ax + x)), f2(ay + y))
    sw = 1 if side > 0 else 0
    return "M%sL%sA%s %s 0 1 %d %sL%sA%s %s 0 0 %d %sZ" % (W(loc[0]), W(loc[1]), f2(rt), f2(rt), sw, W(loc[2]), W(loc[3]), f2(r1), f2(r1), sw, W(loc[0]))


def ear_drop(side, ax, ay, droop, length, rt):
    """물방울 귀(입체 본판 그대로): 위쪽 뾰족한 끝 A가 몸통 가장자리에 붙고, 둥근 끝이 바깥 아래로 늘어진다."""
    th = math.radians(droop)
    dx, dy = side * math.cos(th), math.sin(th)
    A = (side * ax, ay)
    al = math.asin(rt / length)
    base = math.atan2(dy, dx)
    tl = math.sqrt(length ** 2 - rt ** 2)
    p1 = (A[0] + tl * math.cos(base - al), A[1] + tl * math.sin(base - al))
    p2 = (A[0] + tl * math.cos(base + al), A[1] + tl * math.sin(base + al))
    return "M%s %sL%s %sA%s %s 0 1 1 %s %sZ" % (f2(A[0]), f2(A[1]), f2(p1[0]), f2(p1[1]), f2(rt), f2(rt), f2(p2[0]), f2(p2[1]))


def ear_leaf(side, ax, ay, droop, L, wo, wi, um=0.6):
    """물방울 귀(입체 본판의 모양): 위쪽 끝 A가 몸통에 붙고, 통통하고 둥근 끝이 바깥 아래로 늘어진다. 바깥쪽이 더 볼록하다."""
    th = math.radians(droop)
    ux, uy = side * math.cos(th), math.sin(th)
    nx, ny = side * math.sin(th), -math.cos(th)
    def P(u, v):
        return "%s %s" % (f2(side * ax + u * ux + v * nx), f2(ay + u * uy + v * ny))
    m = um * L
    k = m + 0.55 * (L - m)
    return "M%sC%s %s %sC%s %s %sC%s %s %sC%s %s %sZ" % (
        P(0, 0), P(0.20 * L, 0.62 * wo), P(m - 0.28 * L, wo), P(m, wo),
        P(k, wo), P(L, 0.56 * wo), P(L, 0),
        P(L, -0.56 * wi), P(k, -wi), P(m, -wi),
        P(m - 0.28 * L, -wi), P(0.20 * L, -0.62 * wi), P(0, 0))


def eye(kind, x, y, r, ink, sw, tilt=0.0):
    rot = ' transform="rotate(%s %s %s)"' % (f2(tilt), f2(x), f2(y)) if tilt else ""
    if kind == "half":  # 졸린 눈: 위가 평평한 반달, 모서리는 살짝 둥글게
        q = r - sw / 2
        return '<path d="M%s %sH%sA%s %s 0 0 1 %s %sZ" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"%s/>' % (
            f2(x - q), f2(y + sw / 2), f2(x + q), f2(q), f2(q), f2(x - q), f2(y + sw / 2), ink, ink, f2(sw), rot)
    if kind == "shut":  # 감은 눈: 아래로 휜 짧은 선
        w = r * 1.05
        return '<path d="M%s %sQ%s %s %s %s" fill="none" stroke="%s" stroke-width="%s" stroke-linecap="round"%s/>' % (
            f2(x - w), f2(y + r * 0.2), f2(x), f2(y + r * 1.15), f2(x + w), f2(y + r * 0.2), ink, f2(sw * 1.7), rot)
    return '<circle cx="%s" cy="%s" r="%s" fill="%s"/>' % (f2(x), f2(y), f2(r * 0.74), ink)  # 뜬 눈: 점


# 눈·귀의 크기와 자리는 입체 본판을 잰 값(몸통 반폭 105 기준: 눈 폭 16, 눈 사이 55, 눈 높이는 몸통 한가운데)
DEFAULT = dict(N=9, Rc=66.0, rl=34.0, fil=13.0, sx=1.06, sy=0.985, lobes=ORGANIC, smooth=3.0, per=6,
               eye_x=27.5, eye_y=-3.0, eye_r=8.2, eye_sw=2.6, eye_tilt=8.0,
               ear_ax=93.0, ear_ay=0.0, ear_droop=63.0, ear_len=31.0, ear_wo=10.0, ear_wi=7.5, ear_sw=2.0, shade=None)
SMALL = dict(DEFAULT, smooth=4.5, eye_x=29.5, eye_r=11.0, eye_sw=3.4, ear_len=34.0, ear_wo=12.0, ear_wi=9.0)
TINY = dict(DEFAULT, smooth=5.5, eye_x=32.0, eye_r=14.5, eye_sw=4.4, eye_tilt=6.0, ear_len=36.0, ear_wo=14.0, ear_wi=10.5)


def sheep(state="sleepy", body=MOON, ink=NIGHT, ear="#6E737B", p=None, size=None, pad=8.0, extra="", uid="s"):
    p = dict(DEFAULT, **(p or {}))
    kinds = {"sleepy": ("half", "half"), "dozing": ("half", "shut"), "asleep": ("shut", "shut"), "awake": ("open", "open")}[state]
    ay = p["ear_ay"] - (4 if state == "awake" else 0) + (4 if state == "asleep" else 0)
    droop = {"awake": 40.0, "asleep": 76.0}.get(state, p["ear_droop"])
    sy = p["sy"] * (0.93 if state == "asleep" else 1.0)
    sx = p["sx"] * (1.035 if state == "asleep" else 1.0)
    d = body_smooth(p["lobes"], p["smooth"], p.get("per", 6), sx, sy)
    bd = '<path d="%s" fill="%s"/>' % (d, body)
    ears = "".join('<path d="%s" fill="%s" stroke="%s" stroke-width="%s" stroke-linejoin="round"/>' % (
        ear_leaf(s_, p["ear_ax"] * sx / p["sx"], ay, droop, p["ear_len"], p["ear_wo"], p["ear_wi"]), ear, ear, f2(p["ear_sw"])) for s_ in (-1, 1))
    ey = p["eye_y"] + (3 if state == "asleep" else 0)
    tl = p.get("eye_tilt", 0.0)
    eyes = eye(kinds[0], -p["eye_x"], ey, p["eye_r"], ink, p["eye_sw"], -tl) + eye(kinds[1], p["eye_x"], ey, p["eye_r"], ink, p["eye_sw"], tl)
    w, h = 122 + pad, 100 + pad
    attr = ' width="%s" height="%s"' % (f2(size), f2(size * h / w)) if size else ""
    if p.get("tuck"):  # 귀 위쪽을 옆 봉우리가 덮어, 귀가 털 밑에서 나온 것처럼 보이게 한다
        a_, R_, r_ = p["lobes"][p["tuck"]]
        k_ = p.get("tuck_k", 0.97)
        for s_ in (-1, 1):
            ears += '<ellipse cx="%s" cy="%s" rx="%s" ry="%s" fill="%s"/>' % (
                f2(s_ * abs(R_ * math.cos(math.radians(a_))) * sx), f2(R_ * math.sin(math.radians(a_)) * sy), f2(r_ * k_ * sx), f2(r_ * k_ * sy), body)
    if p.get("curls"):
        ears += p["curls"]
    order = (bd, ears) if p.get("ear_front", True) else (ears, bd)
    inner = order[0] + order[1] + eyes
    if state == "dozing":  # 꾸벅: 몸이 한쪽으로 살짝 기운다
        inner = '<g transform="rotate(6 0 60)">%s</g>' % inner
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%s %s %s %s"%s>%s%s</svg>' % (
        f2(-w), f2(-h), f2(2 * w), f2(2 * h), attr, extra, inner)


if __name__ == "__main__":
    print(sheep())
