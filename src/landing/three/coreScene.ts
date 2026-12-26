// The hero's 3D centrepiece: an intelligence core that incoming conversations flow into and
// organized opportunities flow out of. Vanilla Three.js, loaded lazily after first paint.
//
//   incoming signal trails  → conversations arriving from every channel
//   obsidian shell + network → LeadFlow organizing them (shell opens to reveal the network)
//   amber particles in orbit → opportunities: leads, follow-ups, appointments
import {
  AdditiveBlending, BufferAttribute, BufferGeometry, Color, CubicBezierCurve3, DoubleSide, Group,
  IcosahedronGeometry, LineSegments, Mesh, PerspectiveCamera, PlaneGeometry, Points, Scene,
  ShaderMaterial, TorusGeometry, Vector3, WebGLRenderer, MeshBasicMaterial, type Material,
} from "three";

export type Tier = "high" | "medium" | "low";
export type CoreSceneOptions = { tier: Tier; onReady?: () => void; onSlow?: () => void };
export type CoreSceneApi = {
  setPointer: (x: number, y: number) => void;
  setScroll: (p: number) => void;
  setActive: (on: boolean) => void;
  dispose: () => void;
};

const GREEN = new Color("#818cf8"); // LeadFlow indigo (name kept from the first palette)
const MINT = new Color("#c7d2fe");
const AMBER = new Color("#ffb547");

// Ashima simplex noise (MIT), trimmed.
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

// Deterministic pseudo-random so every load composes the same scene (and matches the poster).
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function createCoreScene(canvas: HTMLCanvasElement, opts: CoreSceneOptions): CoreSceneApi {
  const { tier } = opts;
  const rand = rng(7);
  const renderer = new WebGLRenderer({ canvas, antialias: tier !== "low", alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  let dprCap = tier === "high" ? 2 : tier === "medium" ? 1.5 : 1.25;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const world = new Group();
  scene.add(world);
  const core = new Group();
  world.add(core);

  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x; };

  // ── Glow behind the core ────────────────────────────────────────────────────
  const glowMat = track(new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uColor: { value: GREEN.clone() }, uStrength: { value: 0.55 }, uFlash: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor; uniform float uStrength; uniform float uFlash; varying vec2 vUv;
      void main(){ float d=distance(vUv,vec2(0.5)); float g=smoothstep(0.5,0.0,d); g=pow(g,2.6);
        gl_FragColor=vec4(uColor, g*(uStrength+uFlash*0.35)); }`,
  }));
  const glow = new Mesh(track(new PlaneGeometry(6.4, 6.4)), glowMat);
  glow.position.z = -1.2;
  world.add(glow);

  // ── Obsidian shell with flowing openings ────────────────────────────────────
  const shellMat = track(new ShaderMaterial({
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uLight: { value: new Vector3(0.6, 0.9, 1.4).normalize() },
      uGreen: { value: GREEN.clone() },
      uCut: { value: 0.42 },
      uFlash: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vN; varying vec3 vObj; varying vec3 vView;
      void main(){
        vObj = position;
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position,1.0);
        vView = -mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uLight; uniform vec3 uGreen; uniform float uCut; uniform float uFlash;
      varying vec3 vN; varying vec3 vObj; varying vec3 vView;
      ${NOISE}
      void main(){
        vec3 p = normalize(vObj);
        float w = snoise(p * 1.4 + vec3(0.0, uTime * 0.035, 0.0));
        float ang = atan(p.z, p.x);
        // Two spiral slits winding around the core, slowly turning: the openings
        // through which the inner network (the "intelligence") is visible.
        float cut = sin(ang * 3.0 + p.y * 2.4 + w * 0.5 - uTime * 0.14);
        if (cut > uCut) discard;
        // Fine engraved channels on the shell surface (emissive, not cut).
        float ch = sin(ang * 7.0 - p.y * 10.0 + w * 1.2 + uTime * 0.08);
        float groove = smoothstep(0.985, 1.0, ch) * (1.0 - smoothstep(uCut - 0.6, uCut - 0.2, cut));
        vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
        vec3 v = normalize(vView);
        vec3 L = normalize(uLight);
        float diff = max(dot(n, L), 0.0);
        vec3 h = normalize(L + v);
        float spec = pow(max(dot(n, h), 0.0), 90.0);
        float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
        // Fake studio environment: soft sky above, a bright horizon line, dark floor.
        vec3 R = reflect(-v, n);
        float env = smoothstep(-0.15, 0.95, R.y) * 0.32 + exp(-abs(R.y - 0.08) * 14.0) * 0.38;
        float edge = smoothstep(uCut - 0.07, uCut, cut);
        float halo = smoothstep(uCut - 0.38, uCut, cut);
        float front = gl_FrontFacing ? 1.0 : 0.0;
        vec3 col = vec3(0.009, 0.009, 0.012) + diff * vec3(0.032, 0.032, 0.038);
        col += env * vec3(0.64, 0.65, 0.72) * front;
        col += spec * vec3(0.96, 0.96, 1.0) * (0.12 + 0.88 * front);
        col += fres * uGreen * (0.16 * front + 0.04);
        // Inside of the shell picks up a faint green from the core.
        col += (1.0 - front) * uGreen * 0.05;
        col += halo * uGreen * 0.12 * front;
        col += groove * uGreen * 0.45 * front;
        col += edge * mix(uGreen, vec3(0.86, 0.87, 1.0), 0.35) * (1.4 + uFlash * 0.9) * (0.4 + 0.6 * front);
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
  const shell = new Mesh(track(new IcosahedronGeometry(1.28, tier === "low" ? 24 : 48)), shellMat);
  core.add(shell);

  // ── Inner light, seen through the slits ─────────────────────────────────────
  const innerMat = track(new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uColor: { value: GREEN.clone() }, uFlash: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec3 vN; varying vec3 vView; void main(){ vN=normalize(normalMatrix*normal); vec4 mv=modelViewMatrix*vec4(position,1.0); vView=-mv.xyz; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uFlash; uniform float uTime; varying vec3 vN; varying vec3 vView;
      void main(){ float f = max(dot(normalize(vN), normalize(vView)), 0.0); float g = pow(f, 3.5);
        gl_FragColor = vec4(uColor * (0.3 + 0.7 * g), g * (0.26 + 0.04 * sin(uTime * 1.3) + uFlash * 0.3)); }`,
  }));
  core.add(new Mesh(track(new IcosahedronGeometry(1.02, 4)), innerMat));

  // ── Inner network: nodes and their nearest connections ─────────────────────
  const N = tier === "low" ? 42 : 72;
  const nodes: Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const rad = 0.62 + rand() * 0.34;
    nodes.push(new Vector3(Math.cos(th) * r * rad, y * rad, Math.sin(th) * r * rad));
  }
  const segPos: number[] = [];
  const segPhase: number[] = [];
  for (let i = 0; i < N; i++) {
    const d = nodes.map((p, j) => ({ j, d: p.distanceToSquared(nodes[i]) })).filter((x) => x.j !== i).sort((a, b) => a.d - b.d).slice(0, 3);
    for (const { j } of d) {
      if (j < i) continue;
      segPos.push(...nodes[i].toArray(), ...nodes[j].toArray());
      const ph = rand();
      segPhase.push(ph, ph);
    }
  }
  const netGeo = track(new BufferGeometry());
  netGeo.setAttribute("position", new BufferAttribute(new Float32Array(segPos), 3));
  netGeo.setAttribute("aPhase", new BufferAttribute(new Float32Array(segPhase), 1));
  const netMat = track(new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uColor: { value: GREEN.clone() }, uFlash: { value: 0 } },
    vertexShader: /* glsl */ `attribute float aPhase; varying float vPhase; void main(){ vPhase=aPhase; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `uniform float uTime; uniform vec3 uColor; uniform float uFlash; varying float vPhase;
      void main(){ float pulse = 0.5 + 0.5*sin(uTime*1.6 - vPhase*12.0); gl_FragColor = vec4(mix(uColor, vec3(0.92,0.93,1.0), pulse*0.35), 0.28 + pulse*0.6 + uFlash*0.3); }`,
  }));
  core.add(new LineSegments(netGeo, netMat));

  const pointMat = (size: number) => track(new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uSize: { value: size * renderer.getPixelRatio() }, uColor: { value: GREEN.clone() } },
    vertexShader: /* glsl */ `
      attribute float aAlpha; attribute vec3 aColor; uniform float uSize; varying float vAlpha; varying vec3 vColor;
      void main(){ vAlpha=aAlpha; vColor=aColor; vec4 mv=modelViewMatrix*vec4(position,1.0);
        gl_PointSize = uSize * (10.0 / -mv.z); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: /* glsl */ `varying float vAlpha; varying vec3 vColor;
      void main(){ float d=length(gl_PointCoord-0.5); float a=smoothstep(0.5,0.0,d); a=pow(a,1.8);
        gl_FragColor=vec4(vColor, a*vAlpha); }`,
  }));
  const makePoints = (count: number, size: number) => {
    const g = track(new BufferGeometry());
    g.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aAlpha", new BufferAttribute(new Float32Array(count), 1));
    g.setAttribute("aColor", new BufferAttribute(new Float32Array(count * 3), 3));
    const m = pointMat(size);
    const pts = new Points(g, m);
    pts.frustumCulled = false;
    return { g, m, pts };
  };

  const nodePts = makePoints(N, 12);
  nodes.forEach((p, i) => {
    nodePts.g.attributes.position.setXYZ(i, p.x, p.y, p.z);
    nodePts.g.attributes.aAlpha.setX(i, 0.55 + rand() * 0.45);
    nodePts.g.attributes.aColor.setXYZ(i, MINT.r, MINT.g, MINT.b);
  });
  core.add(nodePts.pts);

  // ── Orbit rings (channels) ──────────────────────────────────────────────────
  const rings: Mesh[] = [];
  const ringSpecs = [
    { r: 1.72, rx: 1.25, ry: 0.35, speed: 0.07, o: 0.22 },
    { r: 2.02, rx: 1.75, ry: -0.55, speed: -0.05, o: 0.14 },
    { r: 2.34, rx: 0.95, ry: 0.85, speed: 0.035, o: 0.1 },
  ];
  for (const s of ringSpecs) {
    const m = track(new MeshBasicMaterial({ color: MINT, transparent: true, opacity: s.o, blending: AdditiveBlending, depthWrite: false }));
    const ring = new Mesh(track(new TorusGeometry(s.r, 0.0045, 6, 260)), m);
    ring.rotation.set(s.rx, s.ry, 0);
    ring.userData.speed = s.speed;
    world.add(ring);
    rings.push(ring);
  }

  // ── Incoming signal streams ─────────────────────────────────────────────────
  const STREAMS = tier === "low" ? 9 : 16;
  const SAMPLES = tier === "low" ? 160 : 260;
  const curves: CubicBezierCurve3[] = [];
  const streamSpeed: number[] = [];
  const streamPhase: number[] = [];
  const sPos: number[] = [], sT: number[] = [], sSpeed: number[] = [], sPh: number[] = [];
  for (let k = 0; k < STREAMS; k++) {
    const ang = (k / STREAMS) * Math.PI * 2 + rand() * 0.35;
    const start = new Vector3(Math.cos(ang) * 4.3, Math.sin(ang) * 3.2, -1.5 + rand() * 2.5);
    const end = new Vector3(Math.cos(ang + 0.5), Math.sin(ang + 0.5) * 0.8, 0.4 + rand() * 0.5).normalize().multiplyScalar(1.22);
    const swirl = (rand() > 0.5 ? 1 : -1) * (1.2 + rand() * 0.8);
    const c1 = start.clone().lerp(end, 0.35).add(new Vector3(-Math.sin(ang) * swirl, Math.cos(ang) * swirl, 0.6));
    const c2 = start.clone().lerp(end, 0.75).add(new Vector3(-Math.sin(ang) * swirl * 0.35, Math.cos(ang) * swirl * 0.35, 0.8));
    const curve = new CubicBezierCurve3(start, c1, c2, end);
    curves.push(curve);
    const speed = 0.07 + rand() * 0.06;
    const phase = rand();
    streamSpeed.push(speed);
    streamPhase.push(phase);
    const pts = curve.getSpacedPoints(SAMPLES);
    for (let i = 0; i <= SAMPLES; i++) {
      sPos.push(...pts[i].toArray());
      sT.push(i / SAMPLES);
      sSpeed.push(speed);
      sPh.push(phase);
    }
  }
  const streamGeo = track(new BufferGeometry());
  streamGeo.setAttribute("position", new BufferAttribute(new Float32Array(sPos), 3));
  streamGeo.setAttribute("aT", new BufferAttribute(new Float32Array(sT), 1));
  streamGeo.setAttribute("aSpeed", new BufferAttribute(new Float32Array(sSpeed), 1));
  streamGeo.setAttribute("aPhase", new BufferAttribute(new Float32Array(sPh), 1));
  const streamMat = track(new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uA: { value: MINT.clone() }, uB: { value: GREEN.clone() }, uPx: { value: renderer.getPixelRatio() } },
    vertexShader: /* glsl */ `
      attribute float aT; attribute float aSpeed; attribute float aPhase; uniform float uTime; uniform float uPx;
      varying float vA; varying float vT;
      void main(){
        float head = fract(uTime * aSpeed + aPhase) * 1.45 - 0.1;
        float d = head - aT;
        float trail = 0.32;
        vA = (d >= 0.0 && d <= trail) ? pow(1.0 - d / trail, 2.0) : 0.0;
        vT = aT;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uPx * (1.6 + vA * 3.2) * (10.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uA; uniform vec3 uB; varying float vA; varying float vT;
      void main(){
        float r = length(gl_PointCoord - 0.5);
        float soft = smoothstep(0.5, 0.0, r);
        vec3 col = mix(uA, uB, smoothstep(0.35, 1.0, vT));
        float guide = 0.05 + 0.07 * smoothstep(0.0, 1.0, vT);
        gl_FragColor = vec4(col, soft * (vA * 0.9 + guide));
      }`,
  }));
  const streamPts = new Points(streamGeo, streamMat);
  streamPts.frustumCulled = false;
  world.add(streamPts);

  const heads = makePoints(STREAMS, 15);
  for (let k = 0; k < STREAMS; k++) heads.g.attributes.aColor.setXYZ(k, 0.92, 1, 0.94);
  world.add(heads.pts);

  // ── Opportunities: amber particles that leave the core and settle into orbit ─
  const OPP = tier === "low" ? 18 : 36;
  const opp = makePoints(OPP, 12);
  for (let i = 0; i < OPP; i++) opp.g.attributes.aColor.setXYZ(i, AMBER.r, AMBER.g, AMBER.b);
  const oppState = Array.from({ length: OPP }, () => ({ alive: false, born: 0, dir: new Vector3(), orbitR: 0, angle: 0, tilt: 0, life: 0 }));
  const orbitTilt = { x: 1.12, z: 0.32 };
  world.add(opp.pts);

  // ── Dust for depth ──────────────────────────────────────────────────────────
  const DUST = tier === "high" ? 520 : tier === "medium" ? 320 : 160;
  const dust = makePoints(DUST, 3.2);
  for (let i = 0; i < DUST; i++) {
    const r = 2.6 + rand() * 4.5, th = rand() * Math.PI * 2, ph = Math.acos(2 * rand() - 1);
    dust.g.attributes.position.setXYZ(i, r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th) * 0.75, r * Math.cos(ph) - 2);
    dust.g.attributes.aAlpha.setX(i, 0.08 + rand() * 0.3);
    const c = rand() > 0.85 ? GREEN : MINT;
    dust.g.attributes.aColor.setXYZ(i, c.r, c.g, c.b);
  }
  const dustGroup = new Group();
  dustGroup.add(dust.pts);
  scene.add(dustGroup);

  // ── State ───────────────────────────────────────────────────────────────────
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  let scroll = 0;
  let active = true;
  let raf = 0;
  let last = performance.now();
  let t = 0;
  let flash = 0;
  const lastHead = new Array(STREAMS).fill(0);
  let readyFired = false;
  const frameTimes: number[] = [];
  let probing = true;
  let downgraded = false;
  const tmp = new Vector3();

  const resize = () => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const w = parent.clientWidth, h = parent.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  if (canvas.parentElement) ro.observe(canvas.parentElement);
  resize();

  function spawnOpportunity(from: Vector3) {
    const s = oppState.find((o) => !o.alive);
    if (!s) return;
    s.alive = true;
    s.born = t;
    s.dir.copy(from).normalize();
    s.orbitR = 1.85 + rand() * 0.55;
    s.angle = Math.atan2(from.y, from.x);
    s.life = 9 + rand() * 5;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!active) return;
    t += dt;

    // Performance probe over the first couple of seconds.
    if (probing) {
      frameTimes.push(dt);
      if (frameTimes.length === 150) {
        const sorted = frameTimes.slice(30).sort((a, b) => a - b);
        const median = sorted[Math.floor(sorted.length / 2)];
        if (median > 1 / 30) {
          if (!downgraded && renderer.getPixelRatio() > 1) {
            downgraded = true;
            dprCap = 1;
            renderer.setPixelRatio(1);
            resize();
            frameTimes.length = 0;
          } else {
            probing = false;
            opts.onSlow?.();
            return;
          }
        } else probing = false;
      }
    }

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    core.rotation.y = t * 0.12 + pointer.x * 0.45;
    core.rotation.x = Math.sin(t * 0.21) * 0.12 - pointer.y * 0.3;
    world.rotation.y = pointer.x * 0.12;
    world.rotation.x = -pointer.y * 0.08;
    dustGroup.rotation.y = t * 0.012;
    for (const r of rings) r.rotation.z += r.userData.speed * dt;

    const lx = 0.6 + Math.sin(t * 0.52) * 0.38 + pointer.x * 1.6;
    const ly = 0.9 + Math.cos(t * 0.37) * 0.22 - pointer.y * 1.2;
    (shellMat.uniforms.uLight.value as Vector3).set(lx, ly, 1.4).normalize();

    // Scroll: dolly toward the core as the visitor moves into the story.
    camera.position.z = 10 - scroll * 2.2;
    camera.position.y = -scroll * 0.4;
    camera.lookAt(0, 0, 0);

    // Stream heads + arrivals.
    const hp = heads.g.attributes.position as BufferAttribute;
    const ha = heads.g.attributes.aAlpha as BufferAttribute;
    for (let k = 0; k < STREAMS; k++) {
      const head = ((t * streamSpeed[k] + streamPhase[k]) % 1) * 1.45 - 0.1;
      if (head >= 0 && head <= 1) {
        curves[k].getPoint(head, tmp);
        hp.setXYZ(k, tmp.x, tmp.y, tmp.z);
        ha.setX(k, Math.min(1, head * 6) * 0.95);
      } else ha.setX(k, 0);
      if (lastHead[k] < 1 && head >= 1) {
        flash = Math.min(1, flash + 0.55);
        spawnOpportunity(curves[k].getPoint(1, tmp).clone());
      }
      lastHead[k] = head;
    }
    hp.needsUpdate = true;
    ha.needsUpdate = true;

    // Opportunities: ease out from the core, then orbit on a tilted plane.
    const op = opp.g.attributes.position as BufferAttribute;
    const oa = opp.g.attributes.aAlpha as BufferAttribute;
    const cx = Math.cos(orbitTilt.x), sx = Math.sin(orbitTilt.x), cz = Math.cos(orbitTilt.z), sz = Math.sin(orbitTilt.z);
    for (let i = 0; i < OPP; i++) {
      const s = oppState[i];
      if (!s.alive) { oa.setX(i, 0); continue; }
      const age = t - s.born;
      if (age > s.life) { s.alive = false; oa.setX(i, 0); continue; }
      const out = Math.min(1, age / 2.2);
      const e = 1 - Math.pow(1 - out, 3);
      s.angle += dt * (0.22 + 0.1 * (2.4 - s.orbitR));
      // orbit point on tilted plane
      let ox = Math.cos(s.angle) * s.orbitR, oy = Math.sin(s.angle) * s.orbitR, oz = 0;
      const y1 = oy * cx - oz * sx, z1 = oy * sx + oz * cx; oy = y1; oz = z1;
      const x2 = ox * cz - oy * sz, y2 = ox * sz + oy * cz; ox = x2; oy = y2;
      const fx = s.dir.x * 1.3, fy = s.dir.y * 1.3, fz = s.dir.z * 1.3;
      op.setXYZ(i, fx + (ox - fx) * e, fy + (oy - fy) * e, fz + (oz - fz) * e);
      const fadeIn = Math.min(1, age * 2), fadeOut = Math.min(1, (s.life - age) / 1.5);
      oa.setX(i, fadeIn * fadeOut * 0.95);
    }
    op.needsUpdate = true;
    oa.needsUpdate = true;

    flash *= Math.pow(0.04, dt);
    shellMat.uniforms.uTime.value = t;
    shellMat.uniforms.uFlash.value = flash;
    netMat.uniforms.uTime.value = t;
    netMat.uniforms.uFlash.value = flash;
    glowMat.uniforms.uFlash.value = flash;
    innerMat.uniforms.uFlash.value = flash;
    innerMat.uniforms.uTime.value = t;
    streamMat.uniforms.uTime.value = t;

    renderer.render(scene, camera);
    if (!readyFired) { readyFired = true; requestAnimationFrame(() => opts.onReady?.()); }
  }

  // Pre-warm so the first visible frame already has particles in orbit.
  t = 6;
  for (let k = 0; k < 6; k++) spawnOpportunity(new Vector3(Math.cos(k * 1.1), Math.sin(k * 1.1), 0.3));
  oppState.forEach((s, i) => { if (s.alive) s.born = t - 2.5 - i * 0.9; });
  raf = requestAnimationFrame(frame);

  return {
    setPointer(x, y) { pointer.tx = Math.max(-1, Math.min(1, x)); pointer.ty = Math.max(-1, Math.min(1, y)); },
    setScroll(p) { scroll = Math.max(0, Math.min(1, p)); },
    setActive(on) {
      if (active === on) return;
      active = on;
      if (on) { last = performance.now(); raf = requestAnimationFrame(frame); }
      else cancelAnimationFrame(raf);
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      for (const d of disposables) d.dispose();
      scene.traverse((o) => {
        const m = (o as Mesh).material as Material | undefined;
        if (m && !disposables.includes(m)) m.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
