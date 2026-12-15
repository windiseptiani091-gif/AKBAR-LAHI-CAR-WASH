/* Decorative motion enhancement. If Three.js/WebGL is unavailable, the CSS illustration remains fully visible. */
(() => {
  const visual = document.querySelector('.hero-visual');
  if (!visual || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // Three.js is loaded from one CDN script. WebGL is used when available;
  // browsers without it retain the static CSS/SVG hero illustration.
  if (!window.THREE) return;
  try {
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(visual.clientWidth, visual.clientHeight);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:.28;z-index:0';
    visual.prepend(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, visual.clientWidth / visual.clientHeight, .1, 100);
    camera.position.z = 8;
    const geometry = new THREE.TorusGeometry(2.65, .008, 4, 120);
    const material = new THREE.MeshBasicMaterial({ color: 0x8b865c, transparent: true, opacity: .65 });
    const ring = new THREE.Mesh(geometry, material);
    ring.rotation.x = .8; scene.add(ring);
    const dots = new THREE.Group();
    for (let i = 0; i < 22; i++) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(.025, 8, 8), new THREE.MeshBasicMaterial({ color: 0xd87355 }));
      const a = i / 22 * Math.PI * 2;
      dot.position.set(Math.cos(a) * 3.1, Math.sin(a) * 1.9, 0);
      dots.add(dot);
    }
    scene.add(dots);
    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      ring.rotation.z += .0008; dots.rotation.z -= .0005;
      renderer.render(scene, camera);
    };
    animate();
    const resize = () => {
      const w = visual.clientWidth, h = visual.clientHeight;
      camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setSize(w, h);
    };
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(frame);
      else if (!frame) animate();
    });
  } catch (error) {
    console.info('Decorative WebGL effect disabled; CSS fallback active.', error);
  }
})();