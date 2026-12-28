import './style.css';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const $ = (selector) => document.querySelector(selector);
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Theme: remembers the visitor's choice in this browser.
const themeToggle = $('#themeToggle');
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'light') document.body.classList.add('light-theme');
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  localStorage.setItem('portfolio-theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
});

// Mobile navigation.
const menuToggle = $('#menuToggle');
menuToggle.addEventListener('click', () => document.body.classList.toggle('nav-open'));
document.querySelectorAll('.nav-links a').forEach(link => link.addEventListener('click', () => document.body.classList.remove('nav-open')));

// Custom cursor glow, disabled on touch devices.
const cursorGlow = $('#cursorGlow');
if (window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
  window.addEventListener('pointermove', (event) => {
    gsap.to(cursorGlow, { x: event.clientX, y: event.clientY, duration: 0.35, ease: 'power3.out' });
  });
} else cursorGlow.style.display = 'none';

// Reveal-on-scroll animation.
if (!prefersReducedMotion) {
  gsap.utils.toArray('.reveal').forEach((element) => {
    gsap.fromTo(element, { y: 36, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: element, start: 'top 88%', once: true }
    });
  });
  gsap.to('.ring-one', { rotation: 360, duration: 36, repeat: -1, ease: 'none' });
  gsap.to('.ring-two', { rotation: -360, duration: 48, repeat: -1, ease: 'none' });
}

// Anchor page transitions (simple curtain; links remain normal if JS is unavailable).
const curtain = $('#transitionCurtain');
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', (event) => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target || prefersReducedMotion) return;
    event.preventDefault();
    gsap.timeline()
      .to(curtain, { scaleY: 1, transformOrigin: 'bottom', duration: 0.25, ease: 'power2.inOut' })
      .add(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }))
      .to(curtain, { scaleY: 0, transformOrigin: 'top', duration: 0.45, delay: 0.15, ease: 'power3.inOut' });
  });
});

// Three.js hero scene: procedural glass-like geometry, no external model required.
const canvas = $('#webgl');
let renderer, scene, camera, crystal, animationFrame;
const pointer = { x: 0, y: 0 };
try {
  renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 8);

  const geometry = new THREE.IcosahedronGeometry(1.45, 2);
  const material = new THREE.MeshPhysicalMaterial({
    color: 0x9b8cff, metalness: 0.18, roughness: 0.12,
    transmission: 0.72, thickness: 1.8, ior: 1.35,
    transparent: true, opacity: 0.92, clearcoat: 1, clearcoatRoughness: 0.08
  });
  crystal = new THREE.Mesh(geometry, material);
  crystal.position.set(1.55, -0.05, 0);
  scene.add(crystal);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.72, 1),
    new THREE.MeshBasicMaterial({ color: 0x8f7cff, wireframe: true, transparent: true, opacity: 0.15 })
  );
  wire.position.copy(crystal.position);
  scene.add(wire);

  const ambient = new THREE.AmbientLight(0xffffff, 1.4);
  const keyLight = new THREE.PointLight(0x9d8cff, 35, 20);
  keyLight.position.set(3, 3, 5);
  const blueLight = new THREE.PointLight(0x4bbdff, 22, 18);
  blueLight.position.set(-4, -2, 3);
  scene.add(ambient, keyLight, blueLight);

  const particlesGeometry = new THREE.BufferGeometry();
  const particleCount = 520;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 13;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 7;
  }
  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(particlesGeometry, new THREE.PointsMaterial({
    color: 0xb8b0ff, size: 0.018, transparent: true, opacity: 0.75
  }));
  scene.add(particles);

  window.addEventListener('pointermove', (event) => {
    pointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    pointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
  });

  const clock = new THREE.Clock();
  const render = () => {
    animationFrame = requestAnimationFrame(render);
    const t = clock.getElapsedTime();
    if (!prefersReducedMotion) {
      crystal.rotation.y = t * 0.22 + pointer.x * 0.18;
      crystal.rotation.x = Math.sin(t * 0.35) * 0.16 + pointer.y * 0.12;
      crystal.position.y = -0.05 + Math.sin(t * 0.8) * 0.12;
      wire.rotation.copy(crystal.rotation);
      particles.rotation.y = t * 0.012;
    }
    renderer.render(scene, camera);
  };
  render();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
  });
} catch (error) {
  console.warn('WebGL scene could not be initialized:', error);
  canvas.style.display = 'none';
}

// Loader hides after the first paint; timeout is a fallback if WebGL is unavailable.
window.addEventListener('load', () => {
  gsap.to('#loader', { opacity: 0, duration: 0.6, delay: 0.25, onComplete: () => $('#loader').remove() });
});
window.setTimeout(() => {
  if ($('#loader')) gsap.to('#loader', { opacity: 0, duration: 0.4, onComplete: () => $('#loader')?.remove() });
}, 3500);

$('#year').textContent = new Date().getFullYear();
