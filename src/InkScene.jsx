import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function InkScene() {
  const host = useRef(null);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.z = 8;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);
    const group = new THREE.Group();
    scene.add(group);
    const colors = [0xe8452c, 0xf5d64c, 0x1b2a52, 0xe8452c];
    for (let i = 0; i < 4; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35 - i * 0.16, 0.075, 8, 120), new THREE.MeshBasicMaterial({ color: colors[i], transparent: true, opacity: 0.82, side: THREE.DoubleSide }));
      ring.rotation.set(i * 0.52, i * 0.31, i * 0.7);
      group.add(ring);
    }
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.47, 1), new THREE.MeshBasicMaterial({ color: 0xf5d64c, wireframe: true }));
    group.add(core);
    let frame;
    const pointer = { x: 0, y: 0 };
    const move = e => { const r = el.getBoundingClientRect(); pointer.x = ((e.clientX-r.left)/r.width-.5)*.35; pointer.y = ((e.clientY-r.top)/r.height-.5)*.35; };
    el.addEventListener('pointermove', move);
    const resize = () => { const w=el.clientWidth,h=el.clientHeight; camera.aspect=w/h; camera.updateProjectionMatrix(); renderer.setSize(w,h); };
    window.addEventListener('resize', resize);
    const animate = () => { frame=requestAnimationFrame(animate); group.rotation.y += (pointer.x-group.rotation.y)*.025 + .001; group.rotation.x += (pointer.y-group.rotation.x)*.025 + .0005; core.rotation.x += .006; core.rotation.y -= .004; renderer.render(scene,camera); };
    animate();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize',resize); el.removeEventListener('pointermove',move); group.traverse(obj=>{obj.geometry?.dispose();obj.material?.dispose()}); renderer.dispose(); el.replaceChildren(); };
  }, []);
  return <div className="ink-scene" ref={host} aria-hidden="true" />;
}
