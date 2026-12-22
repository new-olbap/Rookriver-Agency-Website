"""Surfaces de VELOCITY : tout part de courbes (vue de côté, vue de dessus) et de sections en superellipse.
Repère Blender : +X = avant, -Y = flanc droit (visible depuis la caméra du site), +Z = haut. Unité : le mètre."""
import numpy as np

NEZ, QUEUE = 3.20, -3.80
AV, AR, R = 1.62, -1.62, .345          # essieux et rayon des roues


def spline(P):
    """spline cubique naturelle : courbure continue, condition pour que les reflets ne cassent pas"""
    P = np.array(sorted(P), float); x, y = P.T; n = len(x); h = np.diff(x)
    A = np.eye(n); b = np.zeros(n)
    for i in range(1, n - 1):
        A[i, i - 1:i + 2] = h[i - 1], 2 * (h[i - 1] + h[i]), h[i]
        b[i] = 6 * ((y[i + 1] - y[i]) / h[i] - (y[i] - y[i - 1]) / h[i - 1])
    m = np.linalg.solve(A, b)

    def f(t):
        t = np.asarray(t, float); i = np.clip(np.searchsorted(x, t) - 1, 0, n - 2); d = t - x[i]; H = h[i]
        a = np.clip(d, -.6, H + .6)
        return y[i] + a * ((y[i + 1] - y[i]) / H - H * (2 * m[i] + m[i + 1]) / 6) + a ** 2 * m[i] / 2 + a ** 3 * (m[i + 1] - m[i]) / (6 * H)
    return f


def lisse(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * t * (t * (t * 6 - 15) + 10)


# ---------------------------------------------------------------- courbes de style
centre = spline([(3.5, .375), (3.0, .405), (2.5, .455), (2.0, .50), (1.5, .535), (1.0, .562), (.4, .58), (-.4, .588), (-1.2, .588), (-2.0, .57), (-2.8, .527), (-3.4, .48), (-4.0, .425)])
aile = spline([(3.5, .37), (3.0, .485), (2.55, .645), (2.1, .765), (1.7, .81), (1.3, .785), (.9, .712), (.4, .632), (0, .605), (-.4, .628), (-.9, .715), (-1.35, .805), (-1.75, .838), (-2.2, .805), (-2.7, .705), (-3.2, .578), (-4.0, .40)])
taille = spline([(3.5, .27), (2.8, .335), (2.2, .40), (1.6, .43), (.6, .445), (-.4, .445), (-1.6, .44), (-2.6, .425), (-3.3, .40), (-4.0, .365)])
bas = spline([(3.5, .13), (2.9, .112), (2.3, .092), (1.0, .085), (0, .085), (-1.4, .085), (-2.1, .095), (-2.7, .14), (-3.3, .215), (-4.0, .31)])
large = spline([(3.5, .95), (2.6, .955), (1.9, .955), (1.4, .945), (.8, .90), (.1, .868), (-.6, .888), (-1.2, .932), (-1.7, .94), (-2.2, .885), (-2.8, .73), (-3.4, .50), (-4.0, .27)])
epaule = spline([(3.5, 2.6), (2.5, 3.0), (1.6, 3.6), (.4, 4.4), (-.8, 4.2), (-1.7, 3.4), (-2.8, 2.7), (-4.0, 2.3)])
flanc = spline([(3.5, 1.9), (2.5, 2.2), (1.7, 2.7), (1.1, 1.6), (.5, 1.22), (-.4, 1.2), (-1.0, 1.55), (-1.6, 2.7), (-2.2, 2.2), (-3.0, 1.7), (-4.0, 1.6)])
rentre = spline([(3.5, .34), (2.8, .20), (2.2, .10), (1.6, .06), (1.0, .14), (.2, .235), (-.6, .215), (-1.2, .10), (-1.7, .06), (-2.3, .11), (-3.0, .14), (-4.0, .10)])


def fermeture(x, debut, p):
    """referme les courbes en arrondi au nez, avec une tangente verticale"""
    t = np.clip((x - debut) / (NEZ - debut), 0, 1); return (1 - t ** p) ** (1 / p)


cassure = spline([(3.5, 0), (2.4, .0), (1.7, .0), (1.1, .045), (.3, .07), (-.5, .066), (-1.1, .035), (-1.65, .0), (-2.3, .02), (-3.0, .03), (-4.0, .02)])   # arête de flanc entre les roues


def section(x, t):
    """demi-section : t = 0 axe du dessus, 1 taille, 2 arête du bas de caisse, 3 axe du dessous -> (y > 0, z)"""
    x, t = np.broadcast_arrays(np.asarray(x, float), np.asarray(t, float))
    cw, ch = fermeture(x, 1.55, 1.9), fermeture(x, 2.5, 1.85); zn = .262
    W = large(x) * cw; mix = lambda z: zn + (z - zn) * ch
    zt, zb = mix(taille(x)), mix(bas(x)); n, m = epaule(x), flanc(x)

    def quart(u, n, pli):
        """superellipse parcourue à pas régulier : d'abord en largeur, puis en hauteur"""
        c = .5 ** (1 / n); s1 = np.clip(u / pli, 0, 1) * c; k2 = c * (1 - np.clip((u - pli) / (1 - pli), 0, 1)) ** 1.25
        A = u < pli; k1 = (1 - s1 ** n) ** (1 / n); s2 = (1 - k2 ** n) ** (1 / n); return np.where(A, s1, s2), np.where(A, k1, k2)
    s, k = quart(np.clip(t, 0, 1), n, .68)
    hc, hf = mix(centre(x)), mix(aile(x)); H = hc + (hf - hc) * lisse(.36, .80, s)
    y1, z1 = W * s - cassure(x) * cw * k * s ** 6, zt + (H - zt) * k
    k2, s2 = quart(np.clip(t - 1, 0, 1), m, .5); wf = np.maximum(W - rentre(x) * cw, W * .3)      # flanc bas, rentré entre les roues
    y2, z2 = wf + (W - wf) * s2, zt - (zt - zb) * k2
    c = np.clip(t - 2, 0, 1); y3, z3 = wf * (1 - c), zb
    return np.where(t <= 1, y1, np.where(t <= 2, y2, y3)), np.where(t <= 1, z1, np.where(t <= 2, z2, z3))


def stations(n):
    """serrées au nez, où la forme se referme"""
    a = np.linspace(0, 1, n); g = np.sin(a * np.pi / 2) * .55 + a * .45; return QUEUE + (NEZ - QUEUE) * g / g[-1]


def grille(nx=220, nh=46, nb=18, nf=4):
    """-> x, P (stations, tour complet, 3) : axe du dessus, flanc droit (-Y), dessous, flanc gauche"""
    x = stations(nx); x[-1] = NEZ - 1e-5
    t = np.concatenate([np.linspace(0, 1, nh + 1), 1 + np.linspace(0, 1, nb + 1)[1:], 2 + np.linspace(0, 1, nf + 1)[1:]])
    X, T = np.meshgrid(x, t, indexing='ij'); Y, Z = section(X, T)
    return x, np.concatenate([np.stack([X, -Y, Z], -1), np.stack([X, Y, Z], -1)[:, -2:0:-1]], 1)


def normales(P, ferme=True):
    """différences finies sur la grille : la normale est celle de la surface, pas celle des facettes"""
    Q = np.concatenate([P[:, -2:], P, P[:, :2]], 1) if ferme else P
    dv = np.gradient(Q, axis=1); dv = dv[:, 2:-2] if ferme else dv
    N = np.cross(np.gradient(P, axis=0), dv); L = np.linalg.norm(N, axis=-1, keepdims=True); N /= np.maximum(L, 1e-12)
    return N * np.sign((N * (P - P.mean((0, 1)))).sum())


# ---------------------------------------------------------------- verrière et carénage arrière (une goutte)
v_haut = spline([(1.5, .52), (1.2, .60), (.95, .705), (.68, .82), (.4, .912), (.1, .968), (-.2, .984), (-.6, .957), (-1.0, .892), (-1.4, .808), (-1.8, .72), (-2.2, .635), (-2.7, .55)])
V_AV, V_AR = 1.26, -2.5


def verriere(x, a):
    """a : 0 = base droite ... 1 = sommet ... 2 = base gauche -> (y signé, z)"""
    t = np.clip((x - .1) / (V_AV - .1), 0, 1); r = np.clip((.1 - x) / (.1 - V_AR), 0, 1)
    w = .475 * np.where(x > .1, (1 - t ** 2.15) ** (1 / 2.15), (1 - r ** 1.75) ** 1.08)
    base = centre(x) - .05; h = v_haut(x) - base
    q = np.asarray(a) * np.pi / 2; n = 2.25
    y = w * np.sign(np.cos(q)) * np.abs(np.cos(q)) ** (2 / n); z = base + h * np.abs(np.sin(q)) ** (2 / n)
    return -y, z


# ---------------------------------------------------------------- dérive : profil d'aile dressé, arête arrière penchée vers l'arrière
D_haut, D_bas = 1.10, .50
d_attaque = spline([(-1.25, .80), (-1.8, .795), (-2.4, .835), (-2.9, .905), (-3.3, .995), (-3.62, 1.10)])   # hauteur du bord d'attaque selon x
def derive(nz=40, nc=44):
    """-> P (hauteurs, tour du profil, 3)"""
    X = np.linspace(-1.25, -3.62, 400); H = np.maximum.accumulate(d_attaque(X)); z = D_bas + (D_haut - D_bas) * np.linspace(0, 1, nz) ** .9
    xa = np.where(z <= .802, -1.25 - (z - D_bas) * .15, np.interp(z, H, X)); xf = -3.60 - .23 * (z - D_bas) / (D_haut - D_bas)
    c = np.linspace(0, 1, nc); c = c * c * (3 - 2 * c) * .6 + c * .4; e = 4.6 * (.2969 * np.sqrt(c) - .1260 * c - .3516 * c ** 2 + .2843 * c ** 3 - .1036 * c ** 4)
    ep = (.030 - .017 * (z - D_bas) / (D_haut - D_bas)) + .05 * np.exp(-np.maximum(z - .56, 0) / .035)
    X = xa[:, None] + (xf - xa)[:, None] * c; Y = ep[:, None] * (e + .06 * np.minimum(1, (1 - c) * 60)); Z = np.repeat(z[:, None], nc, 1)
    D = np.stack([X, -Y, Z], -1); G = np.stack([X, Y, Z], -1)[:, -2:0:-1]; return np.concatenate([D, G], 1)
