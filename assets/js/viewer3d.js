// Kvadrāts: просмотрщик 3D-аксонометрии квартиры для сайта. Порт design/3d/viewer.js в ES-модуль:
// контейнер вместо страницы, three.js из assets/vendor (грузится только по кнопке «Повернуть»).
// Формат assets/3d/<N>.json: design/3d/README.md. Входная дверь акцентом только одна (prepare_data.py).
import { vurl } from './core.js';
export async function mount3d(stage, jsonUrl, opts = {}) {
  const THREE_MOD = await import('../vendor/three.module.js');
  const data0 = await fetch(vurl(jsonUrl)).then(r => { if (!r.ok) throw new Error(jsonUrl); return r.json(); });
  return create(THREE_MOD, stage, data0, opts);
}

function create(THREE_IN, stage, data0, opts) {
  let THREE = THREE_IN, renderer, scene, camera, root, data = data0, groups = {}, animId = 0;
  let az = 0, el = 35, zoom = 1, baseZoom = 1, userTouched = false, lastT = 0, center = null;
  const STATIC = false;
  let lvMode = opts.lv || 'both';
  let wallMode = opts.walls || 'cut';
  const cleanup = [];

  const COL = {
    page: 0xFBFBFB, floor: 0xEFECE8, floor2: 0xF2F0ED, wall: 0xFBFBFB, wallSide: 0xE9E6E2, slab: 0xE3E0DB,
    glass: 0x9FB9C9, item: 0xDAD6D1, item2: 0xC9C4BD, door: 0xD9D4CE, front: 0xE06C5F, stair: 0xD5D1CB,
    rail: 0xB9C9D4, edge: 0x575451, mezz: 0xE4E0DA, garden: 0xE4EBDD, border: 0xDCD8D2, top: 0xF1EEEA, pillow: 0xF4F2EF,
  };
  const ITEM2 = new Set(['furniture-bed', 'furniture-bed_small', 'furniture-sofa_2', 'furniture-sofa_3', 'furniture-sofa_3_angle', 'bathroom-bath', 'bathroom-shower']);

  function shapeFrom(poly) {
    const ring = (flat) => { const pts = []; for (let i = 0; i < flat.length; i += 2) pts.push(new THREE.Vector2(flat[i], flat[i + 1])); return pts; };
    const sh = new THREE.Shape(ring(poly[0]));
    for (let k = 1; k < poly.length; k++) sh.holes.push(new THREE.Path(ring(poly[k])));
    return sh;
  }
  // Полигон в плане (x, y_план) → призма от z0 до z1 (по вертикали three = y). Shape лежит в XY,
  // экструзия по +Z; поворот −90° вокруг X переводит план в XZ, а экструзию в +Y.
  function prism(polys, z0, z1, mat, opts) {
    opts = opts || {};
    const g = new THREE.Group();
    for (const poly of polys) {
      let geo;
      try { geo = new THREE.ExtrudeGeometry(shapeFrom(poly), { depth: z1 - z0, bevelEnabled: false }); }
      catch (e) { continue; }
      geo.rotateX(-Math.PI / 2); geo.translate(0, z0, 0);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = !opts.noShadow; m.receiveShadow = true;
      g.add(m);
      if (!opts.noEdge) {
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo, opts.edgeAngle || 20), edgeMat(opts.edgeOpacity));
        g.add(e);
      }
    }
    return g;
  }
  const edgeMats = {};
  function edgeMat(op) {
    op = op || 0.45;
    if (!edgeMats[op]) edgeMats[op] = new THREE.LineBasicMaterial({ color: COL.edge, transparent: true, opacity: op, depthWrite: false });
    return edgeMats[op];
  }
  // прямоугольник предмета → оси: p0→p1 «спинка» (u вдоль неё, v вглубь), размеры a (вдоль) и b (поперёк)
  function rectFrame(flat) {
    const P = []; for (let i = 0; i < flat.length; i += 2) P.push([flat[i], flat[i + 1]]);
    if (P.length < 4) return null;
    const ux = P[1][0] - P[0][0], uy = P[1][1] - P[0][1]; const a = Math.hypot(ux, uy) || 1;
    const vx = P[3][0] - P[0][0], vy = P[3][1] - P[0][1]; const b = Math.hypot(vx, vy) || 1;
    return { o: P[0], u: [ux / a, uy / a], v: [vx / b, vy / b], a, b };
  }
  // под-прямоугольник в координатах рамки: от (s0..s1) вдоль u и (t0..t1) вдоль v → плоский полигон
  function sub(f, s0, s1, t0, t1) {
    const pt = (sx, tx) => [f.o[0] + f.u[0] * sx + f.v[0] * tx, f.o[1] + f.u[1] * sx + f.v[1] * tx];
    const A = pt(s0, t0), B = pt(s1, t0), C = pt(s1, t1), D = pt(s0, t1);
    return [[[A[0], A[1], B[0], B[1], C[0], C[1], D[0], D[1]]]];   // список полигонов из одного кольца
  }
  function buildItem(it, z, g, op) {
    const f = rectFrame(it.p[0]); const t = it.t;
    const mat = std(ITEM2.has(t) ? COL.item2 : COL.item, op);
    const base = () => g.add(prism([it.p], z + it.z0 + 0.005, z + it.z1, mat, { edgeOpacity: 0.3 }));
    if (!f) { base(); return; }
    if (t === 'furniture-bed' || t === 'furniture-bed_small') {
      // матрас, изголовье 0,9 м вдоль спинки (ребро p0→p1), две подушки
      const hb = Math.min(0.08, f.b * 0.1);
      g.add(prism(sub(f, 0, f.a, hb, f.b), z + 0.005, z + it.z1, mat, { edgeOpacity: 0.3 }));
      g.add(prism(sub(f, 0, f.a, 0, hb), z + 0.005, z + 0.9, std(COL.item, op), { edgeOpacity: 0.35 }));
      const pw = f.a > 1.3 ? (f.a - 0.3) / 2 : f.a - 0.2, pd = Math.min(0.45, f.b * 0.25);
      const pm = std(COL.pillow, op);
      if (f.a > 1.3) {
        g.add(prism(sub(f, 0.1, 0.1 + pw, hb + 0.08, hb + 0.08 + pd), z + it.z1, z + it.z1 + 0.12, pm, { edgeOpacity: 0.25 }));
        g.add(prism(sub(f, f.a - 0.1 - pw, f.a - 0.1, hb + 0.08, hb + 0.08 + pd), z + it.z1, z + it.z1 + 0.12, pm, { edgeOpacity: 0.25 }));
      } else g.add(prism(sub(f, 0.1, f.a - 0.1, hb + 0.08, hb + 0.08 + pd), z + it.z1, z + it.z1 + 0.12, pm, { edgeOpacity: 0.25 }));
      return;
    }
    if (t === 'furniture-sofa_2' || t === 'furniture-sofa_3' || t === 'furniture-sofa_3_angle') {
      // сиденье, спинка вдоль p0→p1 (0,2 м, 0,8 м), подлокотники по бокам (0,15 м, 0,62 м)
      const bk = Math.min(0.2, f.b * 0.3), ar = Math.min(0.15, f.a * 0.12);
      g.add(prism(sub(f, 0, f.a, bk, f.b), z + 0.005, z + it.z1, mat, { edgeOpacity: 0.3 }));
      g.add(prism(sub(f, 0, f.a, 0, bk), z + 0.005, z + 0.8, mat, { edgeOpacity: 0.3 }));
      g.add(prism(sub(f, 0, ar, bk, f.b), z + 0.005, z + 0.62, mat, { edgeOpacity: 0.3 }));
      g.add(prism(sub(f, f.a - ar, f.a, bk, f.b), z + 0.005, z + 0.62, mat, { edgeOpacity: 0.3 }));
      return;
    }
    if (t.startsWith('furniture-dinner_set') || t === 'furniture-work-table' || t === 'furniture__coffe_table') {
      // столешница 0,04 м на опорах по углам
      const top = it.z1, leg = Math.min(0.06, f.a * 0.1, f.b * 0.1), ins = Math.min(0.08, f.a * 0.1, f.b * 0.1);
      g.add(prism([it.p], z + top - 0.04, z + top, std(COL.top, op), { edgeOpacity: 0.35 }));
      const lm = std(COL.item2, op);
      for (const [s0, t0] of [[ins, ins], [f.a - ins - leg, ins], [ins, f.b - ins - leg], [f.a - ins - leg, f.b - ins - leg]])
        g.add(prism(sub(f, s0, s0 + leg, t0, t0 + leg), z + 0.005, z + top - 0.04, lm, { noEdge: true, noShadow: true }));
      return;
    }
    if (t.startsWith('kitchen') && t !== 'kitchen-refrigerator') {
      // фасад до 0,86 м и столешница 0,04 м светлее
      g.add(prism([it.p], z + 0.005, z + it.z1 - 0.04, mat, { edgeOpacity: 0.3 }));
      g.add(prism([it.p], z + it.z1 - 0.04, z + it.z1, std(COL.top, op), { edgeOpacity: 0.3 }));
      return;
    }
    base();
  }

  function std(color, extra) {
    return new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.95, metalness: 0 }, extra || {}));
  }

  function buildLevel(L, idx, ghost) {
    const g = new THREE.Group();
    const z = L.z, cut = wallMode === 'full' ? L.h : L.cut;
    const op = ghost ? { transparent: true, opacity: 0.35, depthWrite: false } : {};
    const slabT = L.slab || data.slab || 0.3;
    // пол (плита); плита антресоли на тон темнее пола уровня 1 (п. 45)
    const floorCol = idx ? (data.kind === 'mezzanine' ? COL.mezz : COL.floor2) : COL.floor;
    g.add(prism(L.floor, z - slabT, z, std(floorCol, op), { edgeOpacity: 0.35 }));
    // сад/терраса: зелёный пол и низкий бортик (п. 48)
    if (L.garden && L.garden.length) g.add(prism(L.garden, z - slabT, z, std(COL.garden, op), { edgeOpacity: 0.35 }));
    if (L.border && L.border.length) g.add(prism(L.border, z, z + (L.border_h || 0.3), std(COL.border, op), { edgeOpacity: 0.4 }));
    // стены; под краем антресоли — до плиты (п. 45)
    g.add(prism(L.walls, z, z + cut, std(COL.wall, op), { edgeOpacity: 0.5 }));
    if (L.walls_hi && L.walls_hi.length)
      g.add(prism(L.walls_hi, z, z + (wallMode === 'full' ? L.h : (L.walls_hi_z1 || cut)), std(COL.wall, op), { edgeOpacity: 0.5 }));
    // подоконники: стена под стеклом обычных окон (п. 49)
    for (const sl of (L.sills || [])) g.add(prism([sl.p], z, z + sl.z1, std(COL.wall, op), { edgeOpacity: 0.4 }));
    // перемычки над дверями: только при полных стенах
    if (wallMode === 'full' && L.lintels && L.lintels.length)
      g.add(prism(L.lintels, z + 2.05, z + cut, std(COL.wall, op), { edgeOpacity: 0.3 }));
    // остекление
    const glassMat = std(COL.glass, { transparent: true, opacity: ghost ? 0.2 : 0.4, depthWrite: false, roughness: 0.4 });
    for (const w of L.glass) {
      const h1 = wallMode === 'full' ? w.z1 : Math.min(w.z1, cut + 0.45);
      const gl = prism([w.p], z + w.z0, z + Math.min(h1, L.h), glassMat, { edgeOpacity: 0.3 });
      gl.traverse(o => { if (o.isMesh) o.castShadow = false; });
      g.add(gl);
    }
    // двери: створка; входная акцентом
    for (const d of L.doors) {
      const mat = std(d.front ? COL.front : COL.door, op);
      const h = Math.min(d.z1, wallMode === 'full' ? L.h : Math.max(cut + 0.1, 1.45));
      g.add(prism([d.p], z + 0.01, z + h, mat, { edgeOpacity: d.front ? 0.2 : 0.35 }));
    }
    // мебель и оборудование (п. 44: кровать, диван, стол, кухня с признаками)
    for (const it of L.items) buildItem(it, z, g, op);
    // лестница
    // лестница: при срезанных стенах высоту ступеней сжимаем, чтобы не торчала «башней»
    const topS = Math.max(0.1, ...(L.stairs || []).map(s => s.z1 - z));
    const kS = wallMode === 'full' ? 1 : Math.min(1, (cut + 0.7) / topS);
    for (const s of (L.stairs || [])) g.add(prism([s.p], z + (s.z0 - z) * kS, z + (s.z1 - z) * kS, std(COL.stair, op), { edgeOpacity: 0.3 }));
    // ограждение антресоли: тонкая стеклянная полоса
    if (L.rails && L.rails.length) {
      const rm = std(COL.rail, { transparent: true, opacity: 0.35, depthWrite: false });
      const rg = prism(L.rails, z, z + 1.0, rm, { edgeOpacity: 0.5 });
      rg.traverse(o => { if (o.isMesh) o.castShadow = false; });
      g.add(rg);
    }
    return g;
  }

  function rebuild() {
    if (root) { scene.remove(root); root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
    root = new THREE.Group(); groups = {};
    const Ls = data.levels;
    // раздвигаем уровни, если второй — полный этаж или антресоль накрывает больше половины плана
    // раздвигаем уровни у дуплексов и по запросу (?explode=1: антресоли, накрывающие > 40 % плана, для картинки _full)
    const duplex = data.kind === 'duplex' || false;
    // смещение уровня 2 у полноэтажных дуплексов в режиме «оба»: в сторону от зрителя и выше
    const bb = data.bbox; const w = bb[2] - bb[0], h = bb[3] - bb[1];
    for (let i = 0; i < Ls.length; i++) {
      const show = lvMode === 'both' || String(i + 1) === lvMode;
      const ghost = false;
      if (!show) continue;
      const g = buildLevel(Ls[i], i, ghost);
      if (duplex && i === 1) {
        if (lvMode === 'both' && groups[0]) {
          // уровень 2 ставим «за» уровнем 1 по направлению взгляда так, чтобы на экране они не перекрывались
          const ar = THREE.MathUtils.degToRad(az), er = THREE.MathUtils.degToRad(el);
          const dir = new THREE.Vector3(-Math.sin(ar), 0, -Math.cos(ar)); // от камеры вглубь
          const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
          cam.position.set(60 * Math.cos(er) * Math.sin(ar), 60 * Math.sin(er), 60 * Math.cos(er) * Math.cos(ar)); cam.lookAt(0, 0, 0); cam.updateMatrixWorld();
          const inv = cam.matrixWorld.clone().invert();
          const ext = (obj) => { const b = new THREE.Box3().setFromObject(obj); let lo = 1e9, hi = -1e9;
            for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = new THREE.Vector3(x, y, z).applyMatrix4(inv); lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); }
            return [lo, hi]; };
          g.position.y = -Ls[1].z; g.updateMatrixWorld(true);
          const extXY = (obj) => { const b = new THREE.Box3().setFromObject(obj); let lo = 1e9, hi = -1e9, lx = 1e9, hx = -1e9;
            for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = new THREE.Vector3(x, y, z).applyMatrix4(inv); lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); lx = Math.min(lx, p.x); hx = Math.max(hx, p.x); }
            return { lo, hi, lx, hx }; };
          const e1 = extXY(groups[0]);
          const side = new THREE.Vector3(Math.cos(ar), 0, -Math.sin(ar)); // вправо на экране
          const aspect = renderer.domElement.width / renderer.domElement.height;
          // два варианта: сзади (выше на экране) или справа; берём тот, что крупнее впишется в кадр
          const place = (vec, scr) => {
            g.position.x = 0; g.position.z = 0; g.updateMatrixWorld(true);
            let e2 = extXY(g), D = 0;
            for (let it = 0; it < 3; it++) {
              const need = scr === 'y' ? (e1.hi - e2.lo + 0.7) / Math.sin(er) : (e1.hx - e2.lx + 0.9);
              D += need; g.position.x = vec.x * D; g.position.z = vec.z * D; g.updateMatrixWorld(true); e2 = extXY(g);
            }
            const W = Math.max(e1.hx, e2.hx) - Math.min(e1.lx, e2.lx), Hh = Math.max(e1.hi, e2.hi) - Math.min(e1.lo, e2.lo);
            return { D, fit: Math.max(W / aspect, Hh) };
          };
          // всегда справа по горизонтали: кадр 4:3 (п. 46 рецензии)
          const B = place(side, 'x');
          g.position.x = side.x * B.D; g.position.z = side.z * B.D;
        } else g.position.y = -Ls[1].z;
      }
      if (!duplex && i === 1 && lvMode === '2') g.position.y = 0;
      root.add(g); groups[i] = g;
    }
    scene.add(root);
    frame();
  }

  function frame() {
    // подгонка ортокамеры: точные экранные границы объекта; в интерактиве — максимум по всем азимутам,
    // чтобы при вращении масштаб не «дышал»
    const box = new THREE.Box3().setFromObject(root);
    center = box.getCenter(new THREE.Vector3());
    // углы берём по каждому уровню отдельно: общий AABB двух раздвинутых уровней завышает кадр
    const corners = [];
    const parts = root.children.length ? root.children : [root];
    for (const part of parts) {
      const b = new THREE.Box3().setFromObject(part);
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) corners.push(new THREE.Vector3(x, y, z));
    }
    const aspect = renderer.domElement.width / renderer.domElement.height;
    const azs = STATIC ? [az] : Array.from({ length: 24 }, (_, i) => i * 15);
    const needAt = a => {
      const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
      const ar = THREE.MathUtils.degToRad(a), er = THREE.MathUtils.degToRad(el);
      cam.position.set(center.x + 60 * Math.cos(er) * Math.sin(ar), center.y + 60 * Math.sin(er), center.z + 60 * Math.cos(er) * Math.cos(ar));
      cam.lookAt(center); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      let mx = 0, my = 0;
      for (const c of corners) { const p = c.clone().applyMatrix4(cam.matrixWorldInverse); mx = Math.max(mx, Math.abs(p.x)); my = Math.max(my, Math.abs(p.y)); }
      return Math.max(my, mx / aspect);
    };
    let need = 0;
    for (const a of azs) need = Math.max(need, needAt(a));
    baseZoom = need * (STATIC ? 1.04 : 1.12);
    // стартовый масштаб: модель в текущем ракурсе занимает около 80 % полотна (рецензия теста, п. 22)
    zoom = Math.min(2.5, Math.max(1, baseZoom * 0.8 / needAt(az)));
    updateCamera();
  }

  function updateCamera() {
    const a = THREE.MathUtils.degToRad(az), e = THREE.MathUtils.degToRad(el);
    const d = 60;
    camera.position.set(center.x + d * Math.cos(e) * Math.sin(a), center.y + d * Math.sin(e), center.z + d * Math.cos(e) * Math.cos(a));
    camera.lookAt(center);
    const aspect = renderer.domElement.width / renderer.domElement.height;
    const r = baseZoom / zoom;
    camera.left = -r * aspect; camera.right = r * aspect; camera.top = r; camera.bottom = -r;
    camera.near = 0.1; camera.far = 200;
    camera.updateProjectionMatrix();
  }

  function render() { renderer.render(scene, camera); }

  function loop(t) {
    animId = requestAnimationFrame(loop);
    if (!userTouched && !STATIC) { const dt = Math.min((t - lastT) / 1000, 0.1); az += dt * 4; updateCamera(); }
    lastT = t; render();
  }

  function setupScene() {
    scene = new THREE.Scene();
    camera = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
    const hemi = new THREE.HemisphereLight(0xffffff, 0xe3dfda, 2.1); scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(-10, 34, 14); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 10; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02;
    const sc = sun.shadow.camera; sc.left = -24; sc.right = 24; sc.top = 24; sc.bottom = -24; sc.near = 1; sc.far = 80;
    scene.add(sun);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.09 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.14; ground.receiveShadow = true; scene.add(ground);
    scene.userData.sun = sun;
  }

  function sizeRenderer() {
    const W = stage.clientWidth, H = stage.clientHeight;
    renderer.setPixelRatio(STATIC ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    if (center) updateCamera();
  }

  function bindUI() {
    const c = renderer.domElement; let drag = null;
    c.addEventListener('pointerdown', ev => { drag = { x: ev.clientX, y: ev.clientY, az, el }; userTouched = true; c.setPointerCapture(ev.pointerId); });
    c.addEventListener('pointermove', ev => {
      if (!drag) return;
      az = drag.az - (ev.clientX - drag.x) * 0.4;
      el = Math.min(70, Math.max(18, drag.el + (ev.clientY - drag.y) * 0.2));
      updateCamera();
    });
    c.addEventListener('pointerup', () => { drag = null; });
    c.addEventListener('pointercancel', () => { drag = null; });
    c.addEventListener('wheel', ev => { ev.preventDefault(); userTouched = true; zoom = Math.min(2.5, Math.max(0.6, zoom * (ev.deltaY < 0 ? 1.1 : 0.9))); updateCamera(); }, { passive: false });
    // щипок на телефоне
    let pinch = null;
    c.addEventListener('touchstart', ev => { if (ev.touches.length === 2) pinch = { d: Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY), z: zoom }; }, { passive: true });
    c.addEventListener('touchmove', ev => {
      if (pinch && ev.touches.length === 2) { const d = Math.hypot(ev.touches[0].clientX - ev.touches[1].clientX, ev.touches[0].clientY - ev.touches[1].clientY); zoom = Math.min(2.5, Math.max(0.6, pinch.z * d / pinch.d)); updateCamera(); }
    }, { passive: true });
    c.addEventListener('touchend', () => { pinch = null; });
    window.addEventListener('resize', sizeRenderer);
    cleanup.push(() => window.removeEventListener('resize', sizeRenderer));
  }


  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.appendChild(renderer.domElement);
  setupScene(); sizeRenderer(); bindUI();
  az = 180 - (data.front || 0) + 35; el = 35;
  rebuild(); render(); loop(0);
  return {
    setLevel(v) { lvMode = v; rebuild(); },
    setWalls(v) { wallMode = v; rebuild(); },
    resize() { sizeRenderer(); frame(); },
    rotate(deg) { userTouched = true; az += deg; updateCamera(); },
    zoomBy(k) { userTouched = true; zoom = Math.min(2.5, Math.max(0.6, zoom * k)); updateCamera(); },
    destroy() { cancelAnimationFrame(animId); cleanup.forEach(f => f()); if (root) root.traverse(o => { if (o.geometry) o.geometry.dispose(); }); renderer.dispose(); renderer.domElement.remove(); },
  };
}
