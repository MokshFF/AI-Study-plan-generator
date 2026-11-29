import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { SUBJECT_COLORS } from "../utils/constants";
import { Sparkles, RotateCw, Eye } from "lucide-react";

export default function ThreeStudyCosmos({ subjects = [], activeSubject, onSelectSubject }) {
  const containerRef = useRef(null);
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [isRotating, setIsRotating] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || 600;
    const height = 360;

    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0e1a, 0.015);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 18, 32);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    // 2. Ambient & Directional Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x818cf8, 3, 60);
    pointLight.position.set(0, 5, 0);
    scene.add(pointLight);

    // 3. Central Exam Milestone Core (Glowing Wireframe Icosahedron)
    const coreGeo = new THREE.IcosahedronGeometry(2.4, 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x6366f1,
      wireframe: true,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.8,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    scene.add(coreMesh);

    // Inner glowing sphere
    const innerGeo = new THREE.SphereGeometry(1.6, 24, 24);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xa5b4fc,
      transparent: true,
      opacity: 0.4,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    scene.add(innerMesh);

    // 4. Background Starfield Particles
    const starGeo = new THREE.BufferGeometry();
    const starCount = 350;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPos[i] = (Math.random() - 0.5) * 80;
      starPos[i + 1] = (Math.random() - 0.5) * 50;
      starPos[i + 2] = (Math.random() - 0.5) * 80;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xc7d2fe,
      size: 0.25,
      transparent: true,
      opacity: 0.6,
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    scene.add(starPoints);

    // 5. Subject Planets and Orbital Rings
    const planetGroup = new THREE.Group();
    scene.add(planetGroup);

    const planets = [];
    const colorHexList = [0x3b82f6, 0x10b981, 0x8b5cf6, 0xf59e0b];

    subjects.forEach((subj, idx) => {
      const radius = 6.5 + idx * 3.8;
      const speed = 0.45 / (idx + 1);
      const hexColor = colorHexList[idx % colorHexList.length];

      // Orbital Path Ring
      const ringGeo = new THREE.RingGeometry(radius - 0.05, radius + 0.05, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: hexColor,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.22,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      scene.add(ringMesh);

      // Planet Sphere
      const pGeo = new THREE.SphereGeometry(1.1, 24, 24);
      const pMat = new THREE.MeshStandardMaterial({
        color: hexColor,
        roughness: 0.3,
        metalness: 0.2,
        emissive: hexColor,
        emissiveIntensity: 0.4,
      });
      const pMesh = new THREE.Mesh(pGeo, pMat);
      pMesh.userData = {
        name: subj.name,
        examDate: subj.examDate,
        isWeak: subj.isWeak,
        index: idx,
      };

      // Add small glowing moon
      const moonGeo = new THREE.SphereGeometry(0.3, 12, 12);
      const moonMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const moonMesh = new THREE.Mesh(moonGeo, moonMat);
      pMesh.add(moonMesh);

      planetGroup.add(pMesh);
      planets.push({
        mesh: pMesh,
        moon: moonMesh,
        radius,
        speed,
        angle: (idx * Math.PI) / 2 + 0.3,
      });
    });

    // 6. Raycasting for Interaction
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleMouseMove = (event) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      // Parallax camera tilt
      camera.position.x = mouse.x * 3;
      camera.position.y = 18 + mouse.y * 2;
      camera.lookAt(0, 0, 0);

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(planets.map((p) => p.mesh));
      if (intersects.length > 0) {
        const target = intersects[0].object;
        setHoveredPlanet(target.userData);
        container.style.cursor = "pointer";
      } else {
        setHoveredPlanet(null);
        container.style.cursor = "default";
      }
    };

    const handleClick = () => {
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(planets.map((p) => p.mesh));
      if (intersects.length > 0 && onSelectSubject) {
        onSelectSubject(intersects[0].object.userData.name);
      }
    };

    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("click", handleClick);

    // 7. Animation Loop
    let animationId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const delta = clock.getDelta();

      // Rotate central core
      coreMesh.rotation.y += 0.5 * delta;
      coreMesh.rotation.x += 0.2 * delta;

      // Orbit planets
      planets.forEach((p, idx) => {
        if (isRotating) {
          p.angle += p.speed * delta;
        }
        p.mesh.position.x = Math.cos(p.angle) * p.radius;
        p.mesh.position.z = Math.sin(p.angle) * p.radius;
        p.mesh.position.y = Math.sin(p.angle * 2) * 0.8;
        p.mesh.rotation.y += 1.2 * delta;

        // Orbit small moon around planet
        p.moon.position.x = Math.cos(clock.getElapsedTime() * 3 + idx) * 1.8;
        p.moon.position.z = Math.sin(clock.getElapsedTime() * 3 + idx) * 1.8;
      });

      starPoints.rotation.y += 0.05 * delta;
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      const newWidth = container.clientWidth;
      camera.aspect = newWidth / height;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, height);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("click", handleClick);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [subjects, isRotating, onSelectSubject]);

  return (
    <div className="relative w-full rounded-2xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 border border-slate-800 shadow-2xl overflow-hidden p-1">
      {/* 3D Header Overlay */}
      <div className="absolute top-3 left-4 z-10 flex items-center gap-2 pointer-events-none">
        <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-ping" />
        <span className="text-xs font-semibold tracking-wider uppercase text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> 3D Subject Constellation & Constraint Orbit
        </span>
      </div>

      {/* Orbit Controls */}
      <div className="absolute top-3 right-4 z-10 flex items-center gap-2">
        <button
          onClick={() => setIsRotating(!isRotating)}
          className="px-2.5 py-1 text-xs rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/60 flex items-center gap-1.5 backdrop-blur-md transition"
        >
          <RotateCw className={`w-3 h-3 ${isRotating ? "animate-spin" : ""}`} />
          {isRotating ? "Orbiting" : "Paused"}
        </button>
      </div>

      {/* Three.js Canvas Container */}
      <div ref={containerRef} className="w-full h-[360px]" />

      {/* Interactive Hover HUD Card */}
      {hoveredPlanet ? (
        <div className="absolute bottom-4 left-4 z-10 bg-slate-900/90 border border-indigo-500/40 backdrop-blur-md px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-3 animate-fade-in pointer-events-none">
          <div className="w-3.5 h-3.5 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50" />
          <div>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              {hoveredPlanet.name}
              {hoveredPlanet.isWeak && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold">
                  Weak Focus
                </span>
              )}
            </div>
            <div className="text-xs text-indigo-200">
              Exam Scheduled: <span className="font-semibold text-white">{hoveredPlanet.examDate}</span> • Click to inspect
            </div>
          </div>
        </div>
      ) : (
        <div className="absolute bottom-3 left-4 z-10 text-[11px] text-slate-400 flex items-center gap-1.5 pointer-events-none">
          <Eye className="w-3 h-3 text-slate-500" /> Move mouse to rotate 3D camera. Click any celestial node to view syllabus schedule.
        </div>
      )}
    </div>
  );
}
