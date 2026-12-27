/* ============================================================
   VICTORY ALWAYS ACADEMY — Three.js 3D scenes
   Floating emblem · sculptural geometric cluster · finale emblem
   Driven by scroll progress, mouse parallax and scroll velocity.
   ============================================================ */
import * as THREE from 'three';

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = document.getElementById('webgl');
  if (!canvas) return;

  // WebGL availability guard
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    canvas.style.display = 'none';
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 7);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  /* ---- lights ---- */
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 1.1);
  key.position.set(4, 6, 5);
  scene.add(key);
  const crimsonLight = new THREE.PointLight(0xb3121f, 2.2, 22);
  crimsonLight.position.set(-5, -2, 3);
  scene.add(crimsonLight);
  const goldLight = new THREE.PointLight(0xf2c94c, 1.8, 22);
  goldLight.position.set(5, 3, 2);
  scene.add(goldLight);

  /* ---- shared materials ---- */
  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0x8a0a14, metalness: 0.3, roughness: 0.4, emissive: 0x3a0710, emissiveIntensity: 0.4 });
  const deepMat = new THREE.MeshStandardMaterial({ color: 0x5a0a12, metalness: 0.4, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xf2c94c, metalness: 0.7, roughness: 0.25, emissive: 0x6b4a00, emissiveIntensity: 0.3 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.1, roughness: 0.6 });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0xf2c94c, wireframe: true, transparent: true, opacity: 0.5 });

  /* ---- HERO emblem: faceted floating victory emblem ---- */
  const heroEmblem = new THREE.Group();
  const heroCore = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2, 0), crimsonMat);
  heroEmblem.add(heroCore);
  const heroWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.42, 0), wireMat);
  heroEmblem.add(heroWire);
  const heroRing = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.03, 12, 80), goldMat);
  heroRing.rotation.x = Math.PI / 2.4;
  heroEmblem.add(heroRing);
  heroEmblem.position.set(-3.4, 0.4, -1);
  heroEmblem.scale.setScalar(0.95);
  scene.add(heroEmblem);

  /* ---- POTENTIAL: abstract red-and-white geometric cluster ---- */
  const potentialCluster = new THREE.Group();
  const pOcta = new THREE.Mesh(new THREE.OctahedronGeometry(1.0, 0), crimsonMat);
  pOcta.position.set(-2.2, 0.2, 0);
  potentialCluster.add(pOcta);
  const pTorus = new THREE.Mesh(new THREE.TorusKnotGeometry(0.7, 0.24, 90, 12), goldMat);
  pTorus.position.set(0.2, -0.3, -0.4);
  potentialCluster.add(pTorus);
  const pCone = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.5, 4), whiteMat);
  pCone.position.set(2.1, -0.1, 0.2);
  pCone.rotation.y = Math.PI / 4;
  potentialCluster.add(pCone);
  const pBox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.0), deepMat);
  pBox.position.set(0.4, 1.5, -0.6);
  pBox.rotation.set(0.4, 0.6, 0.2);
  potentialCluster.add(pBox);
  const pWire = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.18 }));
  potentialCluster.add(pWire);
  potentialCluster.position.set(0, 0, -1);
  potentialCluster.scale.setScalar(0.8);
  scene.add(potentialCluster);

  /* ---- FINALE: giant rotating victory emblem ---- */
  const finaleEmblem = new THREE.Group();
  const fKnot = new THREE.Mesh(new THREE.TorusKnotGeometry(1.5, 0.45, 140, 18), goldMat);
  finaleEmblem.add(fKnot);
  const fCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9, 0), crimsonMat);
  finaleEmblem.add(fCore);
  const fRing = new THREE.Mesh(new THREE.TorusGeometry(2.5, 0.04, 12, 100), whiteMat);
  fRing.rotation.x = Math.PI / 2.6;
  finaleEmblem.add(fRing);
  finaleEmblem.position.set(0, 0, -2);
  finaleEmblem.scale.setScalar(0.6);
  scene.add(finaleEmblem);

  /* ---- ambient particle field (subtle depth) ---- */
  const particleCount = 180;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 24;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    color: 0xf2c94c, size: 0.05, transparent: true, opacity: 0.5, sizeAttenuation: true
  }));
  scene.add(particles);

  /* ---- section centerness (visibility 0..1) ---- */
  const sectionIds = ['home', 'about', 'programs', 'method', 'gallery', 'finale', 'contact'];
  function centerness(id) {
    const el = document.getElementById(id);
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    const center = r.top + r.height / 2;
    const half = window.innerHeight / 2;
    const d = Math.abs(center - half) / (half + r.height / 2);
    return Math.max(0, 1 - d);
  }

  const VA = window.__va || { mouse: { x: 0, y: 0 }, velocity: 0 };
  let t = 0;

  function render() {
    t += 0.005;
    const mx = VA.mouse.x || 0;
    const my = VA.mouse.y || 0;
    const vel = Math.min(Math.abs(VA.velocity || 0) * 0.02, 1.2);

    // camera parallax
    camera.position.x += (mx * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (-my * 0.5 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    // HERO emblem
    const hero = centerness('home');
    if (hero > 0) {
      heroEmblem.visible = true;
      heroEmblem.position.y = 0.4 + Math.sin(t * 1.4) * 0.25;
      heroEmblem.rotation.y += 0.004 + vel * 0.01;
      heroEmblem.rotation.x = Math.sin(t * 0.8) * 0.15 + my * 0.3;
      heroCore.rotation.y -= 0.006;
      heroWire.rotation.y += 0.003;
      heroRing.rotation.z += 0.005;
      // drift up & shrink as hero scrolls away
      const p = VA.progress && VA.progress.hero ? VA.progress.hero : 1 - hero;
      heroEmblem.position.y += p * -1.6;
      heroEmblem.scale.setScalar(0.95 * (1 - p * 0.5));
    } else {
      heroEmblem.visible = false;
    }

    // POTENTIAL cluster
    const pot = centerness('method');
    if (pot > 0) {
      potentialCluster.visible = true;
      potentialCluster.rotation.y += 0.0035 + vel * 0.012;
      potentialCluster.rotation.x = Math.sin(t * 0.6) * 0.2;
      pOcta.rotation.y += 0.01;
      pOcta.rotation.x += 0.006;
      pTorus.rotation.x += 0.008;
      pTorus.rotation.y += 0.005;
      pCone.rotation.y += 0.009;
      pBox.rotation.x += 0.007;
      pBox.rotation.y += 0.005;
      const sc = 0.8 + pot * 0.35 + vel * 0.1;
      potentialCluster.scale.setScalar(sc);
      potentialCluster.position.y = Math.sin(t * 1.1) * 0.2;
    } else {
      potentialCluster.visible = false;
    }

    // FINALE emblem
    const fin = centerness('finale');
    if (fin > 0) {
      finaleEmblem.visible = true;
      finaleEmblem.rotation.y += 0.0025 + vel * 0.008;
      finaleEmblem.rotation.z = Math.sin(t * 0.5) * 0.1;
      fKnot.rotation.x += 0.004;
      fCore.rotation.y -= 0.008;
      fRing.rotation.z += 0.003;
      const grow = 0.6 + fin * 1.1;
      finaleEmblem.scale.setScalar(grow);
      finaleEmblem.position.y = Math.sin(t * 0.7) * 0.15;
    } else {
      finaleEmblem.visible = false;
    }

    // particles drift
    particles.rotation.y = t * 0.02;
    particles.material.opacity = 0.25 + 0.25 * Math.sin(t * 0.5);

    renderer.render(scene, camera);
    requestAnimationFrame(render);
  }

  function onResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', onResize);

  if (reducedMotion) {
    // render a single calm frame, no loop
    heroEmblem.visible = true;
    potentialCluster.visible = false;
    finaleEmblem.visible = false;
    renderer.render(scene, camera);
  } else {
    render();
  }
})();
