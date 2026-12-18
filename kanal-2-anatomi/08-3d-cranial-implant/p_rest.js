// ======================= soft point-sprite particle systems =======================
const PVS = `attribute float aSize; attribute float aAlpha; varying float vA; uniform float uScale;
void main(){ vA = aAlpha; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_PointSize = aSize * uScale / max(.1, -mv.z); gl_Position = projectionMatrix * mv; }`;
const PFS = `uniform vec3 uColor; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .05, d) * vA; if (a < .004) discard; gl_FragColor = vec4(uColor, a); }`;
function mkPts(n, color, additive) {
  const g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), sz = new Float32Array(n), al = new Float32Array(n);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aSize', new THREE.BufferAttribute(sz, 1)); g.setAttribute('aAlpha', new THREE.BufferAttribute(al, 1));
  const m = new THREE.ShaderMaterial({ vertexShader: PVS, fragmentShader: PFS, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { uScale: { value: PSCALE }, uColor: { value: new THREE.Color(color) } } });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; scene.add(pts);
  const P = { pts, n, i: 0, begin() { this.i = 0; al.fill(0); }, add(x, y, z, s, a) { if (this.i >= n) return; const k = this.i++; pos[k * 3] = x; pos[k * 3 + 1] = y; pos[k * 3 + 2] = z; sz[k] = s; al[k] = a; },
    end() { g.attributes.position.needsUpdate = g.attributes.aSize.needsUpdate = g.attributes.aAlpha.needsUpdate = true; } };
  return P; }

// ======================= ribbons (cracks) =======================
function ribbon(pts, width, side) {   // pts: THREE.Vector3[], side: Vector3 (unit) -> mesh w/ vertex colours, drawRange reveals progressively
  const n = pts.length, pos = new Float32Array(n * 6), col = new Float32Array(n * 6), idx = [];
  pts.forEach((p, i) => { const w = width * (1 - .55 * i / (n - 1)); pos.set([p.x - side.x * w, p.y - side.y * w, p.z - side.z * w, p.x + side.x * w, p.y + side.y * w, p.z + side.z * w], i * 6); if (i) idx.push((i - 1) * 2, (i - 1) * 2 + 1, i * 2, i * 2, (i - 1) * 2 + 1, i * 2 + 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  return { g, n, col, idxCount: idx.length }; }
function crackSet(parent, paths, side, widthDark, widthGlow) {   // dark crack + additive glow overlay sharing the same paths
  return paths.map(pts => { const d = ribbon(pts, widthDark, side), gl = ribbon(pts, widthGlow, side);
    const dm = new THREE.Mesh(d.g, new THREE.MeshBasicMaterial({ color: 0x050403, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    const gm = new THREE.Mesh(gl.g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    dm.frustumCulled = gm.frustumCulled = false; parent.add(dm, gm); return { d, gl, dm, gm }; }); }
function updCrack(c, prog, pulseU, pulseI) {   // prog 0..1 draw progress, pulse travelling down the crack
  const n = c.d.n, k = Math.floor(prog * (n - 1)); c.d.g.setDrawRange(0, Math.max(0, k * 6)); c.gl.g.setDrawRange(0, Math.max(0, k * 6));
  for (let i = 0; i < n; i++) { const u = i / (n - 1), p = Math.exp(-Math.pow((u - pulseU) * 7, 2)) * pulseI, b = .14 + p; c.gl.col[i * 6] = c.gl.col[i * 6 + 3] = .3 * b; c.gl.col[i * 6 + 1] = c.gl.col[i * 6 + 4] = .85 * b; c.gl.col[i * 6 + 2] = c.gl.col[i * 6 + 5] = 1.0 * b; }
  c.gl.g.attributes.color.needsUpdate = true; c.dm.visible = c.gm.visible = k > 0; }
function zig(a, b, n, amp, seed, axis) { const o = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), p = a.clone().lerp(b, u); const j = (H(seed + i * 3.7) - .5) * amp * (i && i < n - 1 ? 1 : .3); p[axis] += j; o.push(p); } return o; }

// ======================= captions =======================
const capEl = document.getElementById('cap'); let capIdx = -2;
function drawCaptions(t) {
  const G = window.CAPS; let gi = -1;
  for (let i = 0; i < G.length; i++) { const s = G[i][0].s - .08, e = i + 1 < G.length ? Math.min(G[i + 1][0].s - .08, G[i][G[i].length - 1].e + .5) : G[i][G[i].length - 1].e + .5; if (t >= s && t < e) { gi = i; break; } }
  if (gi !== capIdx) { capIdx = gi; capEl.innerHTML = gi < 0 ? '' : '<span class="strip">' + G[gi].map((w, j) => `<span class="w" id="w${j}">${w.t}</span>`).join(' ') + '</span>'; }
  if (gi < 0) return; const g = G[gi];
  g.forEach((w, j) => { const nx = j + 1 < g.length ? g[j + 1].s : w.e + .3; document.getElementById('w' + j).className = 'w' + (t >= w.s && t < Math.max(nx, w.e) ? ' on' : ''); });
  const k = seg(t, g[0].s - .08, g[0].s + .06, e2o), st = capEl.firstChild; st.style.transform = `scale(${.92 + .08 * k})`; st.style.opacity = k; }

