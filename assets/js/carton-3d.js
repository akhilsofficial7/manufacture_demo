// 3D Corrugated Carton Box Viewer (Navy + Kraft Amber theme)
(function () {
  const view = document.getElementById('cartonView');
  const btn = document.getElementById('cartonToggleBtn');
  const specs = document.getElementById('cartonSpecs');
  const tag = document.getElementById('cartonTag');

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  cam.position.set(6, 4, 7);

  const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  ren.setPixelRatio(Math.min(devicePixelRatio, 2));
  ren.toneMapping = THREE.ACESFilmicToneMapping;
  ren.toneMappingExposure = 0.92;
  view.appendChild(ren.domElement);

  const ctr = new THREE.OrbitControls(cam, ren.domElement);
  ctr.enableZoom = false;
  ctr.enablePan = false;
  ctr.enableDamping = true;

  scene.add(new THREE.HemisphereLight(0xdbeafe, 0x0b1626, 0.85));
  const sun = new THREE.DirectionalLight(0xf3d4a6, 0.55);
  sun.position.set(4, 7, 3);
  scene.add(sun);

  // kraft paper grain matched to Navy + Amber palette
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const cx = cv.getContext('2d');
  cx.fillStyle = '#a9855e';
  cx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) {
    cx.fillStyle = Math.random() < 0.5 ? '#7c624866' : '#c8ad8d66';
    cx.fillRect(Math.random() * 256, Math.random() * 256, 2, 1);
  }
  const paper = new THREE.MeshLambertMaterial({ map: new THREE.CanvasTexture(cv), side: THREE.DoubleSide });
  const edge = new THREE.LineBasicMaterial({ color: 0xd7a86e });

  function slab(w, h, d, parent) {
    const g = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(g, paper);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edge));
    parent.add(m);
    return m;
  }

  const S = 3, H = 1.5;

  // lid with skirt
  const lid = new THREE.Group();
  scene.add(lid);
  slab(S + 0.1, 0.05, S + 0.1, lid);
  [0, 1, 2, 3].forEach(i => {
    const side = new THREE.Group();
    side.rotation.y = i * Math.PI / 2;
    lid.add(side);
    slab(S + 0.1, 0.35, 0.04, side).position.set(0, -0.17, S / 2 + 0.05);
  });

  // bottom and four side walls hinged at the base
  const base = new THREE.Group();
  scene.add(base);
  slab(S, 0.05, S, base);
  const hinges = [0, 1, 2, 3].map(i => {
    const turn = new THREE.Group();
    turn.rotation.y = i * Math.PI / 2;
    base.add(turn);
    const hinge = new THREE.Group();
    hinge.position.z = S / 2;
    turn.add(hinge);
    slab(S, H, 0.04, hinge).position.y = H / 2;
    return hinge;
  });

  // inner 5-ply: flute, liner, flute, liner (lid is the top face)
  function flute() {
    const g = new THREE.PlaneGeometry(S - 0.4, S - 0.4, 240, 1);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 24) * 0.09);
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, paper);
    const n = p.count / 2;
    [0, n].forEach(s => {
      const pts = [];
      for (let i = s; i < s + n; i++) pts.push(new THREE.Vector3().fromBufferAttribute(p, i));
      m.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), edge));
    });
    scene.add(m);
    return m;
  }

  const inner = [
    [flute(), 1.3, 1.9],
    [slab(S - 0.4, 0.03, S - 0.4, scene), 1, 1.3],
    [flute(), 0.7, 0.7],
    [slab(S - 0.4, 0.03, S - 0.4, scene), 0.4, 0.1]
  ];

  // subtle dust particles
  const dust = new Float32Array(450);
  for (let i = 0; i < 450; i++) dust[i] = (Math.random() - 0.5) * 9;
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dust, 3));
  const dm = new THREE.PointsMaterial({
    color: 0xe6b973,
    size: 0.05,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const points = new THREE.Points(dg, dm);
  scene.add(points);

  let open = false, t = 0, down;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function toggleCarton() {
    open = !open;
    specs.hidden = !open;
    btn.textContent = open ? 'Close Box' : 'Open Box';
  }
  btn.onclick = toggleCarton;

  ren.domElement.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
  ren.domElement.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = ren.domElement.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera({
      x: (e.clientX - r.left) / r.width * 2 - 1,
      y: -(e.clientY - r.top) / r.height * 2 + 1
    }, cam);
    if (ray.intersectObjects([lid, base, ...inner.map(l => l[0])], true).some(h => h.object.isMesh)) {
      toggleCarton();
    }
  });

  function resize() {
    const w = view.clientWidth, h = view.clientHeight;
    if (!w || !h) return;
    ren.setSize(w, h);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  const mix = (a, b) => a + (b - a) * t;
  const v = new THREE.Vector3();

  (function loop() {
    requestAnimationFrame(loop);
    t += ((open ? 1 : 0) - t) * (still ? 1 : 0.06);
    base.position.y = mix(-0.75, -1.6);
    lid.position.y = mix(0.76, 2.3);
    hinges.forEach(h => h.rotation.x = t * 1.15);
    inner.forEach(([m, a, b]) => m.position.y = mix(a, b) - 0.75);
    dm.opacity = 0.35 + 0.65 * t;
    if (!still) points.rotation.y += 0.0015;
    cam.zoom = Math.min(1, cam.aspect * 0.9) * (1 - 0.28 * t);
    cam.updateProjectionMatrix();
    ctr.update();
    ren.render(scene, cam);
    v.copy(inner[1][0].position).project(cam);
    const x = (v.x + 1) / 2 * view.clientWidth;
    const y = (1 - v.y) / 2 * view.clientHeight;
    tag.style.transform = `translate(${Math.min(x + 20, view.clientWidth - tag.offsetWidth - 4)}px, ${y - 44}px)`;
    tag.style.opacity = Math.max(0, t * 2 - 1);
  })();
})();
