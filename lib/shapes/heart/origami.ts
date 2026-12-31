import type { PaperView } from '../view';
import { facets } from './facets';
import { creases as foldLines } from './folding';

const E = 0.008;
const R2 = Math.SQRT1_2;
/* hinge: unit normal, offset, height. Moved points are on the side n.x < c. */
const hinges = [
    { n: [0, -1], c: -1, h: 0.5 * E },
    { n: [0, 1], c: -0.5, h: 1.5 * E },
    { n: [-R2, R2], c: -0.5 * R2, h: 3.5 * E },
    { n: [R2, R2], c: -0.5 * R2, h: 3.5 * E },
];
const RED = '#c93240';
const CREAM = '#fbf6f0';

function sheet(draw: (g: CanvasRenderingContext2D) => void) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1024;
    const g = canvas.getContext('2d')!;
    g.fillStyle = CREAM;
    g.fillRect(0, 0, 1024, 1024);
    /* sheet units: -2..2, y up */
    g.setTransform(256, 0, 0, -256, 512, 512);
    draw(g);
    return canvas;
}

function creases(g: CanvasRenderingContext2D, color: string) {
    g.strokeStyle = color;
    g.lineWidth = 0.012;
    g.setLineDash([0.05, 0.04]);
    for (const [a, b, c, d] of foldLines) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
    g.setLineDash([]);
}

/* Text at a point given in sheet units, upright, size in sheet units. */
function write(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string) {
    g.save();
    g.translate(x, y);
    g.scale(0.01, -0.01);
    g.font = `italic ${size * 100}px Georgia, "Times New Roman", serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = color;
    g.fillText(text, 0, 0);
    g.restore();
}

function outside(words: [string, string], guide = false) {
    return sheet((g) => {
        g.fillStyle = RED;
        g.beginPath();
        [[-1, 1], [-2, 0], [-1.5, -0.5], [1.5, -0.5], [2, 0], [1, 1]].forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.fill();
        creases(g, 'rgba(255,255,255,.45)');
        if (guide) {
            g.fillStyle = '#fff';
            g.fillRect(-0.30, 1.05, 0.60, 0.60);
            // A symbolic, non-scannable QR mark for the sample sheet.
            for (const [x, y] of [[-.18, 1.44], [.06, 1.44], [-.18, 1.18]]) {
                g.fillStyle = '#2b2023';
                g.fillRect(x, y, .13, .13);
                g.fillStyle = '#fff';
                g.fillRect(x + .035, y + .035, .06, .06);
            }
        }
        for (const index of [7, 9]) {
            const f = facets[index];
            const mean = f.p.reduce((s, [x, y]) => s + f.M[0][0] * x + f.M[0][1] * y + f.t[0], 0) / f.p.length;
            const side = mean > 0 ? 1 : -1;
            const [[a, b], [c, d]] = f.M;
            const det = a * d - b * c;
            const ia = d / det, ib = -b / det, ic = -c / det, id = a / det;
            g.save();
            g.beginPath();
            f.p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
            g.clip();
            /* from here, coordinates are those of the folded heart */
            g.transform(ia, ic, ib, id, -(ia * f.t[0] + ib * f.t[1]), -(ic * f.t[0] + id * f.t[1]));
            write(g, side < 0 ? words[0] : words[1], side * 0.56, 0.66, 0.29, '#fff');
            g.restore();
        }
    });
}

function inside(lines: string[]) {
    return sheet((g) => {
        creases(g, 'rgba(120,80,70,.16)');
        g.strokeStyle = 'rgba(201,50,64,.5)';
        g.lineWidth = 0.014;
        g.beginPath(); g.moveTo(0, 1.9); g.lineTo(1.9, 0); g.lineTo(0, -1.9); g.lineTo(-1.9, 0); g.closePath(); g.stroke();
        write(g, '♥', 0, 1.1, 0.24, RED);
        lines.forEach((line, i) => write(g, line, 0, 0.66 - i * 0.2, 0.15, '#2b2023'));
    });
}

const vertexSource = `
attribute vec3 position; attribute vec2 uv; attribute vec3 normal;
uniform mat3 turn; uniform vec2 centre; uniform float zoom;
varying vec2 vUv; varying float vLight;
void main() {
    vec3 p = turn * (position - vec3(centre, 0.0));
    float w = (12.0 - p.z) / 12.0;
    gl_Position = vec4(p.xy * zoom, -p.z / 8.0 * w, w);
    vec3 n = turn * normal;
    if (n.z < 0.0) n = -n;
    vLight = 0.72 + 0.3 * max(dot(n, normalize(vec3(-0.25, 0.45, 0.86))), 0.0);
    vUv = uv;
}`;
const fragmentSource = `
precision mediump float;
uniform sampler2D front; uniform sampler2D back; uniform float edge;
varying vec2 vUv; varying float vLight;
void main() {
    if (edge > 0.5) { gl_FragColor = vec4(0.14, 0.03, 0.04, 0.22); return; }
    vec4 c = gl_FrontFacing ? texture2D(front, vUv) : texture2D(back, vUv);
    gl_FragColor = vec4(c.rgb * min(vLight, 1.0), 1.0);
}`;

export type Heart = { draw: (progress: number, time: number, view?: PaperView) => void; dispose: () => void };

/* The order the folds open in: left and right halves, then bottom, then top. */
const schedule = [
    { hinge: 3, from: 0.0, to: 0.24 },
    { hinge: 2, from: 0.14, to: 0.38 },
    { hinge: 1, from: 0.42, to: 0.70 },
    { hinge: 0, from: 0.72, to: 1.0 },
];
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

export function createHeart(canvas: HTMLCanvasElement, lines: string[], words: [string, string], guide = false): Heart | null {
    const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
    if (!gl) return null;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const front = guide ? sheet((g) => creases(g, 'rgba(86,50,55,.33)')) : inside(lines);
    [front, outside(words, guide)].forEach((image, unit) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    });
    const at = (name: string) => gl.getUniformLocation(program, name);
    gl.uniform1i(at('front'), 0);
    gl.uniform1i(at('back'), 1);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    [['position', 3, 0], ['uv', 2, 12], ['normal', 3, 20]].forEach(([name, size, offset]) => {
        const location = gl.getAttribLocation(program, name as string);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size as number, gl.FLOAT, false, 32, offset as number);
    });
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1, 1);

    function place(point: number[], moved: number[], angle: number[]) {
        let [x, y, z] = point;
        for (const k of moved) {
            const { n, c, h } = hinges[k];
            const d = n[0] * x + n[1] * y - c, w = z - h;
            const cos = Math.cos(angle[k]), sin = Math.sin(angle[k]);
            const d2 = d * cos + w * sin;
            x += n[0] * (d2 - d);
            y += n[1] * (d2 - d);
            z = h - d * sin + w * cos;
        }
        return [x, y, z];
    }

    function draw(progress: number, time: number, view?: PaperView) {
        const size = Math.round(canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2.5));
        if (size && canvas.width !== size) canvas.width = canvas.height = size;
        gl!.viewport(0, 0, canvas.width, canvas.height);
        gl!.clearColor(0, 0, 0, 0);
        gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
        const angle = [0, 0, 0, 0];
        if (guide) {
            const step = (1 - progress) * 4;
            for (let i = 0; i < angle.length; i++) angle[i] = Math.PI * ease(step - i);
        } else {
            for (const s of schedule) angle[s.hinge] = Math.PI * (1 - ease((progress - s.from) / (s.to - s.from)));
        }
        /* The view leans while the paper moves and ends face on. */
        const lean = Math.sin(Math.PI * Math.min(Math.max(progress, 0), 1));
        const ax = guide ? -0.39 + (view?.pitch ?? 0) : -0.68 * lean - 0.06 * (1 - progress);
        const ay = guide ? (view?.yaw ?? 0) : 0.3 * lean * Math.cos(Math.PI * progress) + Math.sin(time / 900) * 0.28 * (1 - ease(progress * 6));
        const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
        gl!.uniformMatrix3fv(at('turn'), false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy]);
        /* keep the paper centred and inside the frame as it opens */
        const wide = ease(progress / 0.3);
        const centre = 0.5 - 0.25 * wide - 0.75 * ease((progress - 0.42) / 0.28) + 0.5 * ease((progress - 0.72) / 0.28);
        const step = (1 - progress) * 4;
        const guideCentre = -0.42 * ease(step) + 0.65 * ease(step - 1) + 0.17 * ease(step - 2);
        const guidePan = -0.24 * (ease(step - 2) - ease(step - 3));
        gl!.uniform2f(at('centre'), guide ? guidePan : 0, guide ? guideCentre : centre);
        gl!.uniform1f(at('zoom'), guide ? 0.40 + 0.13 * ease(step - 3) : 0.7 - 0.23 * wide - 0.03 * lean);
        for (const f of facets) {
            const points = f.p.map((p) => place([p[0], p[1], 0], f.m, angle));
            const [a, b, c] = points;
            const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            const length = Math.hypot(n[0], n[1], n[2]) || 1;
            const data: number[] = [];
            points.forEach((p, i) => data.push(p[0], p[1], p[2], (f.p[i][0] + 2) / 4, (f.p[i][1] + 2) / 4, n[0] / length, n[1] / length, n[2] / length));
            gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(data), gl!.DYNAMIC_DRAW);
            gl!.uniform1f(at('edge'), 0);
            gl!.drawArrays(gl!.TRIANGLE_FAN, 0, points.length);
            if (progress < 0.999) {
                gl!.uniform1f(at('edge'), 1);
                gl!.drawArrays(gl!.LINE_LOOP, 0, points.length);
            }
        }
    }
    /* Keep the context: React may set this canvas up again, and a lost context cannot be reused. */
    return { draw, dispose: () => gl.deleteProgram(program) };
}
