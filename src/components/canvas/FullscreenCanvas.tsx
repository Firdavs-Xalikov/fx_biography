'use client';

import React, { useRef, useState, useEffect, useMemo, useCallback } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStory } from '@/context/StoryContext';

/* ═══════════════════════════════════════════════════════════
   SEEDED PSEUDO-RANDOM — ensures purity for React 19 strict mode
   ═══════════════════════════════════════════════════════════ */
function seededRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ═══════════════════════════════════════════════════════════
   CUSTOM GLSL SHADERS
   ═══════════════════════════════════════════════════════════ */

// Cybersecurity morphing energy core — vertex displacement + Fresnel glow
const cyberCoreVert = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisplacement;

  //	Simplex 3D Noise (simplified)
  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
        i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    vNormal = normalize(normalMatrix * normal);

    float noise1 = snoise(position * 2.0 + uTime * 0.6) * 0.25;
    float noise2 = snoise(position * 4.0 - uTime * 0.9) * 0.12;
    float displacement = (noise1 + noise2) * uIntensity;
    vDisplacement = displacement;

    vec3 newPosition = position + normal * displacement;
    vWorldPos = (modelMatrix * vec4(newPosition, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
  }
`;

const cyberCoreFrag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisplacement;

  void main() {
    // Fresnel rim
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - max(dot(vNormal, viewDir), 0.0), 3.0);

    // Color blend based on displacement
    float blend = sin(uTime * 0.6 + vDisplacement * 8.0) * 0.5 + 0.5;
    vec3 baseColor = mix(uColor1, uColor2, blend);

    // Hotspot glow from displacement peaks
    float hotspot = smoothstep(0.1, 0.3, abs(vDisplacement));

    vec3 finalColor = baseColor * (0.35 + hotspot * 0.65) + vec3(1.0) * fresnel * 0.7;
    float alpha = 0.7 + fresnel * 0.3;

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

// Holographic screen shader
const holoScreenVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const holoScreenFrag = /* glsl */ `
  uniform float uTime;
  uniform sampler2D uTexture;
  varying vec2 vUv;
  varying vec3 vNormal;

  void main() {
    vec4 tex = texture2D(uTexture, vUv);
    float scanline = sin(vUv.y * 120.0 - uTime * 12.0) * 0.12 + 0.88;
    float flicker = sin(uTime * 30.0) * 0.02 + 0.98;
    float rim = pow(1.0 - max(dot(vNormal, vec3(0.0, 0.0, 1.0)), 0.0), 2.5) * 0.5;
    vec3 color = vec3(0.0, 0.94, 1.0) * tex.rgb * scanline * flicker;
    gl_FragColor = vec4(color + vec3(0.0, 0.94, 1.0) * rim, tex.a * 0.85 + rim);
  }
`;


/* ═══════════════════════════════════════════════════════════
   CHAPTER 1 — ORIGIN: Immersive Particle Wormhole Vortex
   ═══════════════════════════════════════════════════════════ */
const Chapter1Origin: React.FC = () => {
  const pointsRef = useRef<THREE.Points>(null);
  const glowRingsRef = useRef<THREE.Group>(null);

  const count = 2000;
  const { positions, initialPositions } = useMemo(() => {
    const rand = seededRandom(42);
    const pos = new Float32Array(count * 3);
    const init = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      const angle = t * Math.PI * 50;
      const radius = 0.3 + t * 4.5;
      const spiralHeight = (rand() - 0.5) * 2.0;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = spiralHeight + Math.sin(t * Math.PI * 4) * 0.5;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z;
      init[i * 3] = x; init[i * 3 + 1] = y; init[i * 3 + 2] = z;
    }
    return { positions: pos, initialPositions: init };
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const mouse = state.pointer;
    if (!pointsRef.current) return;
    const attr = pointsRef.current.geometry.attributes.position;
    for (let i = 0; i < count; i++) {
      const idx = i * 3;
      const ix = initialPositions[idx], iz = initialPositions[idx + 2];
      const speed = 0.04 + (i / count) * 0.12;
      const a = t * speed;
      const rx = ix * Math.cos(a) - iz * Math.sin(a);
      const rz = ix * Math.sin(a) + iz * Math.cos(a);
      // Mouse gravity warp
      const dx = rx - mouse.x * 3, dz = rz - mouse.y * 3;
      const d = Math.sqrt(dx * dx + dz * dz) + 0.01;
      const warp = Math.max(0, 1 - d / 3) * 0.6;
      attr.setX(i, rx + (dx / d) * warp);
      attr.setY(i, initialPositions[idx + 1] + Math.sin(t * 1.5 + ix * 2) * 0.2);
      attr.setZ(i, rz + (dz / d) * warp);
    }
    attr.needsUpdate = true;
    pointsRef.current.rotation.y = t * 0.015;

    if (glowRingsRef.current) {
      glowRingsRef.current.rotation.y = t * 0.3;
      glowRingsRef.current.rotation.z = t * 0.15;
    }
  });

  return (
    <group>
      {/* Massive spiral vortex */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#00f0ff" size={0.025} transparent opacity={0.75} sizeAttenuation />
      </points>

      {/* Central energy nexus */}
      <group ref={glowRingsRef}>
        <mesh>
          <torusGeometry args={[0.6, 0.02, 16, 64]} />
          <meshPhysicalMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2.0} transparent opacity={0.8} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.5, 0.015, 16, 64]} />
          <meshPhysicalMaterial color="#9000ff" emissive="#9000ff" emissiveIntensity={1.5} transparent opacity={0.6} />
        </mesh>
        <mesh rotation={[Math.PI / 3, Math.PI / 4, 0]}>
          <torusGeometry args={[0.45, 0.012, 16, 64]} />
          <meshPhysicalMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.0} transparent opacity={0.4} />
        </mesh>
        {/* Core sphere */}
        <mesh>
          <icosahedronGeometry args={[0.22, 3]} />
          <meshPhysicalMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={3.0} transparent opacity={0.9} />
        </mesh>
      </group>

      {/* Far field stars */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[(() => {
              const rand = seededRandom(99);
              const arr = new Float32Array(600 * 3);
              for (let i = 0; i < 600; i++) {
                arr[i * 3] = (rand() - 0.5) * 20;
                arr[i * 3 + 1] = (rand() - 0.5) * 12;
                arr[i * 3 + 2] = (rand() - 0.5) * 15;
              }
              return arr;
            })(), 3]}
          />
        </bufferGeometry>
        <pointsMaterial color="#ffffff" size={0.015} transparent opacity={0.5} />
      </points>
    </group>
  );
};

/* ═══════════════════════════════════════════════════════════
   CHAPTER 2 — BUILDER: Holographic Code Universe
   ═══════════════════════════════════════════════════════════ */
const Chapter2Builder: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const screens: { pos: [number, number, number]; rot: [number, number, number]; scale: number }[] = useMemo(() => [
    { pos: [0, 0, 0], rot: [0, 0, 0], scale: 1.0 },
    { pos: [-2.8, 0.6, -1.5], rot: [0, 0.4, 0.05], scale: 0.7 },
    { pos: [2.5, -0.3, -1.2], rot: [0, -0.35, -0.05], scale: 0.65 },
  ], []);

  const codeLines = useMemo(() => [
    'import { useState, useEffect } from "react";',
    'const engine = new ImmersiveCore();',
    'function buildWorld(): WebGLContext {',
    '  const fps = 60;',
    '  return renderFull3D({ shaders: true });',
    '}',
    '// ReadForge.uz — 12ms paint speed',
    'const parser = new TextParser();',
    'await parser.compile();',
    'engine.initialize({ antiAlias: true });',
    'console.log("▶ SYSTEM ONLINE");',
    'export default buildWorld;',
  ], []);

  const textures = useMemo(() => {
    if (typeof document === 'undefined') return [];
    return screens.map((_, screenIdx) => {
      const canvas = document.createElement('canvas');
      canvas.width = 512; canvas.height = 512;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = 'rgba(2, 8, 23, 0.9)';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2;
      ctx.strokeRect(8, 8, 496, 496);
      ctx.fillStyle = '#00f0ff';
      ctx.font = '18px monospace';
      for (let i = 0; i < 14; i++) {
        const lineIdx = (i + screenIdx * 3) % codeLines.length;
        ctx.fillText(codeLines[lineIdx], 20, 30 + i * 34);
      }
      const tex = new THREE.CanvasTexture(canvas);
      tex.minFilter = THREE.LinearFilter;
      return tex;
    });
  }, [screens, codeLines]);

  const shaderUniforms = useMemo(() => screens.map((_, i) => ({
    uTime: { value: 0 },
    uTexture: { value: textures[i] || null }
  })), [screens, textures]);

  const texturesRef = useRef<THREE.CanvasTexture[]>([]);
  useEffect(() => {
    texturesRef.current = textures;
  }, [textures]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    shaderUniforms.forEach(u => { u.uTime.value = t; });
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.2) * 0.15;
      groupRef.current.rotation.x = Math.cos(t * 0.15) * 0.08;
    }
    // Animate main screen texture scroll
    const textList = texturesRef.current;
    if (textList[0] && typeof document !== 'undefined') {
      const canvas = textList[0].image as HTMLCanvasElement;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, 512, 512);
        ctx.fillStyle = 'rgba(2, 8, 23, 0.92)';
        ctx.fillRect(0, 0, 512, 512);
        ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = 2;
        ctx.strokeRect(8, 8, 496, 496);
        ctx.fillStyle = '#00f0ff';
        ctx.font = '18px monospace';
        const offset = Math.floor(t * 2) % codeLines.length;
        for (let i = 0; i < 14; i++) {
          const lineIdx = (i + offset) % codeLines.length;
          ctx.fillText(codeLines[lineIdx], 20, 30 + i * 34);
        }
        textList[0].needsUpdate = true;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {screens.map((screen, idx) => (
        <mesh key={idx} position={screen.pos} rotation={screen.rot} scale={screen.scale}>
          <planeGeometry args={[3.5, 3.5]} />
          {textures[idx] ? (
            <shaderMaterial
              vertexShader={holoScreenVert}
              fragmentShader={holoScreenFrag}
              uniforms={shaderUniforms[idx]}
              transparent
              side={THREE.DoubleSide}
            />
          ) : (
            <meshBasicMaterial color="#00f0ff" transparent opacity={0.3} />
          )}
        </mesh>
      ))}

      {/* Floating code brackets */}
      <mesh position={[-2.5, 1.5, -0.5]} rotation={[0.3, 0.5, 0.1]}>
        <torusGeometry args={[0.5, 0.06, 8, 32, Math.PI]} />
        <meshPhysicalMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={2.0} />
      </mesh>
      <mesh position={[2.5, -1.5, -0.5]} rotation={[-0.3, -0.5, Math.PI]}>
        <torusGeometry args={[0.5, 0.06, 8, 32, Math.PI]} />
        <meshPhysicalMaterial color="#9000ff" emissive="#9000ff" emissiveIntensity={2.0} />
      </mesh>

      {/* Ambient code particles */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[(() => {
            const rand = seededRandom(200);
            const arr = new Float32Array(400 * 3);
            for (let i = 0; i < 400; i++) {
              arr[i*3] = (rand()-0.5)*10; arr[i*3+1] = (rand()-0.5)*8; arr[i*3+2] = (rand()-0.5)*6;
            }
            return arr;
          })(), 3]} />
        </bufferGeometry>
        <pointsMaterial color="#00f0ff" size={0.03} transparent opacity={0.5} />
      </points>
    </group>
  );
};

/* ═══════════════════════════════════════════════════════════
   CHAPTER 3 — CYBERSECURITY: Morphing Energy Shield Core
   ═══════════════════════════════════════════════════════════ */
const Chapter3Cybersecurity: React.FC = () => {
  const coreRef = useRef<THREE.Mesh>(null);
  const shield1Ref = useRef<THREE.Mesh>(null);
  const shield2Ref = useRef<THREE.Mesh>(null);
  const shield3Ref = useRef<THREE.Mesh>(null);
  const dataRingsRef = useRef<THREE.Group>(null);
  const explosionRef = useRef<THREE.Points>(null);

  const uColor1 = useMemo(() => new THREE.Color('#00f0ff'), []);
  const uColor2 = useMemo(() => new THREE.Color('#9000ff'), []);

  // Explosion particles buffer — stored in a ref for mutating outside react render loop
  const explosionCount = 200;
  const explosionDataRef = useRef<{
    pos: Float32Array;
    vel: Float32Array;
    life: Float32Array;
  } | null>(null);

  const triggerExplosion = useCallback(() => {
    if (!explosionDataRef.current) {
      explosionDataRef.current = {
        pos: new Float32Array(explosionCount * 3),
        vel: new Float32Array(explosionCount * 3),
        life: new Float32Array(explosionCount),
      };
    }
    const data = explosionDataRef.current;
    const rand = seededRandom(Date.now() % 10000);
    for (let i = 0; i < explosionCount; i++) {
      const a1 = rand() * Math.PI * 2;
      const a2 = Math.acos(rand() * 2 - 1);
      const spd = 2.0 + rand() * 4.0;
      data.vel[i*3] = Math.sin(a2) * Math.cos(a1) * spd;
      data.vel[i*3+1] = Math.sin(a2) * Math.sin(a1) * spd;
      data.vel[i*3+2] = Math.cos(a2) * spd;
      data.pos[i*3] = 0; data.pos[i*3+1] = 0; data.pos[i*3+2] = 0;
      data.life[i] = 1.0;
    }
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();

    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.3;
      const mat = coreRef.current.material as THREE.ShaderMaterial;
      if (mat.uniforms && mat.uniforms.uTime) {
        mat.uniforms.uTime.value = t;
      }
    }
    if (shield1Ref.current) { shield1Ref.current.rotation.y = t * 0.2; shield1Ref.current.rotation.x = t * 0.12; }
    if (shield2Ref.current) { shield2Ref.current.rotation.y = -t * 0.15; shield2Ref.current.rotation.z = t * 0.18; }
    if (shield3Ref.current) { shield3Ref.current.rotation.x = t * 0.1; shield3Ref.current.rotation.z = -t * 0.13; }
    if (dataRingsRef.current) { dataRingsRef.current.rotation.y = t * 0.35; }

    // Update explosion
    if (explosionRef.current) {
      const attr = explosionRef.current.geometry.attributes.position;
      const data = explosionDataRef.current;
      if (data) {
        let anyAlive = false;
        for (let i = 0; i < explosionCount; i++) {
          if (data.life[i] > 0) {
            anyAlive = true;
            data.pos[i*3] += data.vel[i*3] * delta;
            data.pos[i*3+1] += data.vel[i*3+1] * delta;
            data.pos[i*3+2] += data.vel[i*3+2] * delta;
            data.vel[i*3] *= 0.96; data.vel[i*3+1] *= 0.96; data.vel[i*3+2] *= 0.96;
            data.life[i] -= delta * 1.2;
            attr.setXYZ(i, data.pos[i*3], data.pos[i*3+1], data.pos[i*3+2]);
          } else {
            attr.setXYZ(i, 999, 999, 999);
          }
        }
        if (anyAlive) attr.needsUpdate = true;
      }
    }
  });

  return (
    <group>
      {/* CORE — Simplex noise morphing sphere */}
      <mesh ref={coreRef} onClick={(e) => { e.stopPropagation(); triggerExplosion(); }}>
        <icosahedronGeometry args={[1.2, 5]} />
        <shaderMaterial
          vertexShader={cyberCoreVert}
          fragmentShader={cyberCoreFrag}
          uniforms={{
            uTime: { value: 0 },
            uIntensity: { value: 1.0 },
            uColor1: { value: uColor1 },
            uColor2: { value: uColor2 },
          }}
          transparent
        />
      </mesh>

      {/* Shield layer 1 — wireframe icosahedron */}
      <mesh ref={shield1Ref}>
        <icosahedronGeometry args={[1.8, 2]} />
        <meshPhysicalMaterial color="#00f0ff" wireframe transparent opacity={0.3} emissive="#00f0ff" emissiveIntensity={0.5} />
      </mesh>

      {/* Shield layer 2 — geometric cage */}
      <mesh ref={shield2Ref}>
        <octahedronGeometry args={[2.2, 1]} />
        <meshPhysicalMaterial color="#9000ff" wireframe transparent opacity={0.18} emissive="#9000ff" emissiveIntensity={0.3} />
      </mesh>

      {/* Shield layer 3 — outermost sphere */}
      <mesh ref={shield3Ref}>
        <sphereGeometry args={[2.6, 20, 20]} />
        <meshPhysicalMaterial color="#ffffff" wireframe transparent opacity={0.08} />
      </mesh>

      {/* Spinning data stream rings */}
      <group ref={dataRingsRef}>
        {[0, Math.PI/3, Math.PI*2/3].map((angle, i) => (
          <mesh key={i} rotation={[angle, i * 0.5, 0]}>
            <torusGeometry args={[2.8 + i * 0.15, 0.015, 8, 64]} />
            <meshPhysicalMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.2} transparent opacity={0.6} />
          </mesh>
        ))}
      </group>

      {/* Explosion particles */}
      <points ref={explosionRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(explosionCount * 3), 3]} />
        </bufferGeometry>
        <pointsMaterial color="#00f0ff" size={0.05} transparent opacity={0.85} />
      </points>
    </group>
  );
};

/* ═══════════════════════════════════════════════════════════
   CHAPTER 4 — AI & NEURALS: Brain Network Visualization
   ═══════════════════════════════════════════════════════════ */
const Chapter4AI: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const neuronPointsRef = useRef<THREE.Points>(null);

  const neuronCount = 200;

  const neuronBasePositions = useMemo(() => {
    const rand = seededRandom(777);
    const base = new Float32Array(neuronCount * 3);
    for (let i = 0; i < neuronCount; i++) {
      const hemi = rand() > 0.5 ? 1 : -1;
      base[i*3] = hemi * (0.3 + rand() * 1.4);
      base[i*3+1] = (rand() - 0.5) * 2.0;
      base[i*3+2] = (rand() - 0.5) * 1.5;
    }
    return base;
  }, []);

  const initialConnections = useMemo(() => {
    return new Float32Array(neuronCount * 2 * 2 * 3);
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    const mouse = state.pointer;

    const pointsMesh = neuronPointsRef.current;
    const linesMesh = linesRef.current;
    if (!pointsMesh || !linesMesh) return;

    const posAttr = pointsMesh.geometry.attributes.position;
    const pos = posAttr.array as Float32Array;

    const connAttr = linesMesh.geometry.attributes.position;
    const conn = connAttr.array as Float32Array;

    // Apply mouse gravity + spring back
    for (let i = 0; i < neuronCount; i++) {
      const bx = neuronBasePositions[i*3], by = neuronBasePositions[i*3+1];
      let cx = pos[i*3], cy = pos[i*3+1];
      const dx = cx - mouse.x * 2.5, dy = cy - mouse.y * 2.5;
      const d = Math.sqrt(dx*dx + dy*dy) + 0.01;
      if (d < 1.5) {
        const f = (1.5 - d) * 0.04;
        cx += (dx/d) * f;
        cy += (dy/d) * f;
      }
      // Spring back
      pos[i*3] = cx + (bx - cx) * 0.04;
      pos[i*3+1] = cy + (by - cy) * 0.04;
    }

    // Update neuron points
    posAttr.needsUpdate = true;

    // Rebuild connections
    let ci = 0;
    for (let i = 0; i < neuronCount; i++) {
      const ax = pos[i*3], ay = pos[i*3+1], az = pos[i*3+2];
      let bestDist = 999, bestIdx = -1;
      let secondDist = 999, secondIdx = -1;
      for (let j = 0; j < neuronCount; j++) {
        if (j === i) continue;
        const dx = ax - pos[j*3], dy = ay - pos[j*3+1], dz = az - pos[j*3+2];
        const dist = dx*dx + dy*dy + dz*dz;
        if (dist < bestDist) { secondDist = bestDist; secondIdx = bestIdx; bestDist = dist; bestIdx = j; }
        else if (dist < secondDist) { secondDist = dist; secondIdx = j; }
      }
      if (bestIdx >= 0 && bestDist < 1.8) {
        conn[ci*3] = ax; conn[ci*3+1] = ay; conn[ci*3+2] = az; ci++;
        conn[ci*3] = pos[bestIdx*3]; conn[ci*3+1] = pos[bestIdx*3+1]; conn[ci*3+2] = pos[bestIdx*3+2]; ci++;
      }
      if (secondIdx >= 0 && secondDist < 1.5) {
        conn[ci*3] = ax; conn[ci*3+1] = ay; conn[ci*3+2] = az; ci++;
        conn[ci*3] = pos[secondIdx*3]; conn[ci*3+1] = pos[secondIdx*3+1]; conn[ci*3+2] = pos[secondIdx*3+2]; ci++;
      }
    }
    connAttr.needsUpdate = true;
    linesMesh.geometry.setDrawRange(0, ci);

    if (groupRef.current) groupRef.current.rotation.y = t * 0.08;
  });

  return (
    <group ref={groupRef}>
      <points ref={neuronPointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array(neuronBasePositions), 3]} />
        </bufferGeometry>
        <pointsMaterial color="#00f0ff" size={0.055} transparent opacity={0.9} />
      </points>

      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[initialConnections, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#00f0ff" opacity={0.2} transparent />
      </lineSegments>

      {/* Signal pulse spheres */}
      {Array.from({ length: 8 }).map((_, i) => (
        <NeuralPulse key={i} parentPointsRef={neuronPointsRef} neuronCount={neuronCount} speed={0.6 + i * 0.15} seed={i * 100} />
      ))}
    </group>
  );
};

const NeuralPulse: React.FC<{
  parentPointsRef: React.RefObject<THREE.Points | null>;
  neuronCount: number;
  speed: number;
  seed: number;
}> = ({ parentPointsRef, neuronCount, speed, seed }) => {
  const ref = useRef<THREE.Mesh>(null);
  const stateRef = useRef({ idx: 0, nextIdx: 1, progress: 0 });

  useEffect(() => {
    const rand = seededRandom(seed);
    stateRef.current.idx = Math.floor(rand() * neuronCount);
    stateRef.current.nextIdx = Math.floor(rand() * neuronCount);
    stateRef.current.progress = 0;
  }, [neuronCount, seed]);

  useFrame((_, delta) => {
    if (!ref.current || !parentPointsRef.current) return;
    const parentPosAttr = parentPointsRef.current.geometry.attributes.position;
    const neuronPositions = parentPosAttr.array as Float32Array;

    const s = stateRef.current;
    s.progress += delta * speed;
    if (s.progress >= 1) {
      s.progress = 0;
      s.idx = s.nextIdx;
      // Find nearest neuron
      const ax = neuronPositions[s.idx*3], ay = neuronPositions[s.idx*3+1], az = neuronPositions[s.idx*3+2];
      let bestDist = 999, bestIdx = 0;
      for (let j = 0; j < neuronCount; j++) {
        if (j === s.idx) continue;
        const dx = ax-neuronPositions[j*3], dy = ay-neuronPositions[j*3+1], dz = az-neuronPositions[j*3+2];
        const d = dx*dx + dy*dy + dz*dz;
        if (d < bestDist) { bestDist = d; bestIdx = j; }
      }
      s.nextIdx = bestIdx;
    }
    const i1 = s.idx * 3, i2 = s.nextIdx * 3;
    ref.current.position.set(
      neuronPositions[i1] + (neuronPositions[i2] - neuronPositions[i1]) * s.progress,
      neuronPositions[i1+1] + (neuronPositions[i2+1] - neuronPositions[i1+1]) * s.progress,
      neuronPositions[i1+2] + (neuronPositions[i2+2] - neuronPositions[i1+2]) * s.progress,
    );
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.04, 6, 6]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
  );
};

/* ═══════════════════════════════════════════════════════════
   CHAPTER 5 — FINANCE: Vault + Zero-G Coins + Gold Dust
   ═══════════════════════════════════════════════════════════ */
const Chapter5Finance: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const ring0Ref = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const coinsMeshRef = useRef<THREE.InstancedMesh>(null);

  const coinCount = 30;
  const coinsData = useMemo(() => {
    const rand = seededRandom(555);
    return Array.from({ length: coinCount }, () => ({
      pos: new THREE.Vector3((rand()-0.5)*6, (rand()-0.5)*5, (rand()-0.5)*4),
      rot: new THREE.Vector3(rand()*2, rand()*2, rand()*2),
      drift: rand() * 0.4 + 0.1
    }));
  }, []);

  const tempObj = useMemo(() => new THREE.Object3D(), []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();

    if (ring0Ref.current) { ring0Ref.current.rotation.z = t * 0.3; ring0Ref.current.rotation.x = t * 0.15; }
    if (ring1Ref.current) { ring1Ref.current.rotation.z = -t * 0.25; ring1Ref.current.rotation.x = -t * 0.12; }
    if (ring2Ref.current) { ring2Ref.current.rotation.z = t * 0.2; ring2Ref.current.rotation.y = t * 0.1; }
    if (groupRef.current) groupRef.current.rotation.y = t * 0.06;

    if (coinsMeshRef.current) {
      coinsData.forEach((coin, i) => {
        tempObj.position.copy(coin.pos);
        tempObj.position.y += Math.sin(t * coin.drift + i) * 0.3;
        tempObj.rotation.set(t * coin.rot.x, t * coin.rot.y, t * coin.rot.z);
        tempObj.updateMatrix();
        coinsMeshRef.current!.setMatrixAt(i, tempObj.matrix);
      });
      coinsMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Vault lock concentric rings */}
      <mesh ref={ring0Ref}>
        <torusGeometry args={[1.1, 0.04, 12, 64]} />
        <meshPhysicalMaterial color="#e5c158" metalness={0.97} roughness={0.08} />
      </mesh>
      <mesh ref={ring1Ref}>
        <torusGeometry args={[1.5, 0.035, 12, 64]} />
        <meshPhysicalMaterial color="#e5c158" metalness={0.97} roughness={0.1} />
      </mesh>
      <mesh ref={ring2Ref}>
        <torusGeometry args={[1.9, 0.03, 12, 64]} />
        <meshPhysicalMaterial color="#d4af37" metalness={0.95} roughness={0.12} />
      </mesh>

      {/* Central vault core */}
      <mesh>
        <icosahedronGeometry args={[0.5, 2]} />
        <meshPhysicalMaterial color="#e5c158" metalness={0.98} roughness={0.05} clearcoat={1} />
      </mesh>

      {/* Blockchain nodes */}
      {[0, 1, 2, 3, 4].map(i => {
        const a = (i / 5) * Math.PI * 2;
        return (
          <mesh key={i} position={[Math.cos(a)*2.5, Math.sin(a)*2.5, 0]}>
            <boxGeometry args={[0.25, 0.25, 0.25]} />
            <meshPhysicalMaterial color="#00f0ff" metalness={0.9} roughness={0.05} transmission={0.75} thickness={0.5} />
          </mesh>
        );
      })}

      {/* Instanced floating coins */}
      <instancedMesh ref={coinsMeshRef} args={[null as unknown as THREE.BufferGeometry, null as unknown as THREE.Material, coinCount]}>
        <cylinderGeometry args={[0.15, 0.15, 0.025, 16]} />
        <meshPhysicalMaterial color="#e5c158" metalness={0.98} roughness={0.1} />
      </instancedMesh>

      {/* Gold dust */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[(() => {
            const rand = seededRandom(888);
            const arr = new Float32Array(300 * 3);
            for (let i = 0; i < 300; i++) {
              arr[i*3] = (rand()-0.5)*8; arr[i*3+1] = (rand()-0.5)*8; arr[i*3+2] = (rand()-0.5)*6;
            }
            return arr;
          })(), 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffdc73" size={0.03} transparent opacity={0.6} />
      </points>
    </group>
  );
};

/* ═══════════════════════════════════════════════════════════
   CHAPTER 6 — LOGISTICS: High-Tech Globe with Bezier Routes
   ═══════════════════════════════════════════════════════════ */
const Chapter6Logistics: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);

  const routes = useMemo(() => {
    const origin = new THREE.Vector3(0, 0, 1.3);
    const dests = [
      new THREE.Vector3(-0.9, 0.85, 0.75),
      new THREE.Vector3(-1.15, -0.45, 0.55),
      new THREE.Vector3(0.95, -0.65, 0.65),
      new THREE.Vector3(0.65, 0.95, 0.45),
      new THREE.Vector3(-0.25, -1.05, 0.75),
    ];
    return dests.map(dest => {
      const mid = new THREE.Vector3().addVectors(origin, dest).multiplyScalar(0.5).normalize().multiplyScalar(1.7);
      return new THREE.QuadraticBezierCurve3(origin, mid, dest).getPoints(40);
    });
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = t * 0.12;
      groupRef.current.rotation.x = t * 0.04;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh>
        <sphereGeometry args={[1.3, 28, 28]} />
        <meshBasicMaterial color="#00f0ff" wireframe transparent opacity={0.12} />
      </mesh>

      {routes.map((pts, idx) => (
        <group key={idx}>
          <line>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[new Float32Array(pts.flatMap(p => [p.x, p.y, p.z])), 3]} />
            </bufferGeometry>
            <lineBasicMaterial color="#00f0ff" opacity={0.5} transparent />
          </line>
          <LogisticsRunner points={pts} speed={1.0 + idx * 0.25} />
        </group>
      ))}

      {/* Hub markers */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[new Float32Array([0,0,1.3, -0.9,0.85,0.75, -1.15,-0.45,0.55, 0.95,-0.65,0.65, 0.65,0.95,0.45, -0.25,-1.05,0.75]), 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ffffff" size={0.08} />
      </points>
    </group>
  );
};

const LogisticsRunner: React.FC<{ points: THREE.Vector3[]; speed: number }> = ({ points, speed }) => {
  const ref = useRef<THREE.Mesh>(null);
  const progressRef = useRef(0);

  useFrame((_, delta) => {
    if (!ref.current) return;
    progressRef.current += delta * 0.25 * speed;
    if (progressRef.current >= 1) progressRef.current = 0;
    const p = progressRef.current;
    const idx = Math.floor(p * (points.length - 1));
    const next = Math.min(idx + 1, points.length - 1);
    const frac = (p * (points.length - 1)) - idx;
    if (points[idx] && points[next]) {
      ref.current.position.lerpVectors(points[idx], points[next], frac);
    }
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.04, 6, 6]} />
      <meshBasicMaterial color="#ffffff" />
    </mesh>
  );
};

/* ═══════════════════════════════════════════════════════════
   CHAPTER 7 — ACHIEVEMENTS: Interactive Sub-scenes
   ═══════════════════════════════════════════════════════════ */
const Chapter7Achievements: React.FC<{ activeSub: number }> = ({ activeSub }) => {
  const groupRef = useRef<THREE.Group>(null);
  const waveRef = useRef<THREE.Points>(null);

  // IELTS letters
  const letters = useMemo(() => 'IELTS 6.5'.split(''), []);

  // Score texture for Finance Lyceum
  const scoreTex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 512; c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#00f0ff';
      ctx.font = 'bold 80px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('105.1', 256, 95);
      ctx.fillStyle = 'rgba(0, 240, 255, 0.5)';
      ctx.font = '22px monospace';
      ctx.fillText('LYCEUM ADMISSION SCORE', 256, 175);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Wave grid for swimming
  const wavePositions = useMemo(() => {
    const size = 35;
    const arr = new Float32Array(size * size * 3);
    let idx = 0;
    for (let x = 0; x < size; x++) {
      for (let z = 0; z < size; z++) {
        arr[idx*3] = (x/size - 0.5) * 6;
        arr[idx*3+1] = 0;
        arr[idx*3+2] = (z/size - 0.5) * 6;
        idx++;
      }
    }
    return arr;
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (groupRef.current) groupRef.current.rotation.y = t * 0.1;

    if (activeSub === 3 && waveRef.current) {
      const attr = waveRef.current.geometry.attributes.position;
      const size = 35;
      let idx = 0;
      for (let x = 0; x < size; x++) {
        for (let z = 0; z < size; z++) {
          const px = attr.getX(idx), pz = attr.getZ(idx);
          attr.setY(idx, Math.sin(px * 1.8 + t * 2.5) * Math.cos(pz * 1.8 + t * 2.5) * 0.28);
          idx++;
        }
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Sub 0: IELTS 6.5 — orbiting letters */}
      {activeSub === 0 && (
        <group>
          <mesh>
            <cylinderGeometry args={[0.6, 0.65, 0.12, 8]} />
            <meshPhysicalMaterial color="#00f0ff" metalness={0.9} roughness={0.1} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0.07, 0]}>
            <cylinderGeometry args={[0.5, 0.5, 0.06, 8]} />
            <meshPhysicalMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.0} />
          </mesh>
          {letters.map((ch, i) => (
            <OrbitLetter key={i} char={ch} angle={(i / letters.length) * Math.PI * 2} radius={1.8} />
          ))}
        </group>
      )}

      {/* Sub 1: Finance Lyceum Score */}
      {activeSub === 1 && scoreTex && (
        <group>
          <mesh>
            <planeGeometry args={[3.5, 1.8]} />
            <meshBasicMaterial map={scoreTex} transparent side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, 0, -0.03]}>
            <planeGeometry args={[3.6, 1.9]} />
            <meshPhysicalMaterial color="#00f0ff" wireframe transparent opacity={0.25} emissive="#00f0ff" emissiveIntensity={0.5} />
          </mesh>
        </group>
      )}

      {/* Sub 2: Coding — neon brackets */}
      {activeSub === 2 && (
        <group>
          <mesh position={[-1.3, 0.4, 0.2]} rotation={[0.4, 0.3, 0.2]}>
            <torusGeometry args={[0.55, 0.06, 8, 32, Math.PI * 1.5]} />
            <meshPhysicalMaterial color="#00f0ff" emissive="#00f0ff" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[1.3, -0.4, -0.2]} rotation={[-0.4, -0.3, Math.PI]}>
            <torusGeometry args={[0.55, 0.06, 8, 32, Math.PI * 1.5]} />
            <meshPhysicalMaterial color="#e213f5" emissive="#e213f5" emissiveIntensity={1.5} />
          </mesh>
          <mesh position={[0, 0.1, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.35, 0.35, 0.35]} />
            <meshPhysicalMaterial color="#ffffff" wireframe />
          </mesh>
        </group>
      )}

      {/* Sub 3: Swimming — fluid wave field */}
      {activeSub === 3 && (
        <group position={[0, -0.5, 0]}>
          <points ref={waveRef}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[wavePositions, 3]} />
            </bufferGeometry>
            <pointsMaterial color="#00a8ff" size={0.04} transparent opacity={0.85} />
          </points>
        </group>
      )}
    </group>
  );
};

const OrbitLetter: React.FC<{ char: string; angle: number; radius: number }> = ({ char, angle, radius }) => {
  const ref = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 64; c.height = 64;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 38px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(char, 32, 32);
    }
    const t = new THREE.CanvasTexture(c);
    t.needsUpdate = true;
    return t;
  }, [char]);

  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    const a = angle + t * 0.35;
    ref.current.position.set(Math.cos(a) * radius, Math.sin(t * 1.2 + angle) * 0.2, Math.sin(a) * radius);
    ref.current.quaternion.copy(state.camera.quaternion);
  });

  if (!tex) return null;
  return (
    <mesh ref={ref}>
      <planeGeometry args={[0.4, 0.4]} />
      <meshBasicMaterial map={tex} transparent side={THREE.DoubleSide} />
    </mesh>
  );
};

/* ═══════════════════════════════════════════════════════════
   CHAPTER 8 — FUTURE: Cosmic Wormhole Portal
   ═══════════════════════════════════════════════════════════ */
const Chapter8Future: React.FC = () => {
  const ringRef = useRef<THREE.Mesh>(null);
  const portalRef = useRef<THREE.Mesh>(null);
  const diskRef = useRef<THREE.Points>(null);

  const particleCount = 500;
  const { diskPositions, diskRadii, diskSpeeds } = useMemo(() => {
    const rand = seededRandom(1234);
    const pos = new Float32Array(particleCount * 3);
    const rad = new Float32Array(particleCount);
    const spd = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      const a = rand() * Math.PI * 2;
      const r = 0.8 + rand() * 2.5;
      pos[i*3] = Math.cos(a)*r; pos[i*3+1] = Math.sin(a)*r; pos[i*3+2] = (rand()-0.5)*0.4;
      rad[i] = r; spd[i] = 0.4 + rand() * 1.2;
    }
    return { diskPositions: pos, diskRadii: rad, diskSpeeds: spd };
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (ringRef.current) { ringRef.current.rotation.y = t * 0.18; ringRef.current.rotation.x = t * 0.08; }
    if (portalRef.current) {
      portalRef.current.rotation.z = -t * 0.4;
      const s = 0.95 + Math.sin(t * 3) * 0.05;
      portalRef.current.scale.set(s, s, s);
    }
    if (diskRef.current) {
      const attr = diskRef.current.geometry.attributes.position;
      for (let i = 0; i < particleCount; i++) {
        const a = t * 0.35 * diskSpeeds[i] + i * 0.04;
        attr.setX(i, Math.cos(a) * diskRadii[i]);
        attr.setY(i, Math.sin(a) * diskRadii[i]);
        attr.setZ(i, Math.sin(t * diskSpeeds[i] + i) * 0.06);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group>
      <mesh ref={ringRef}>
        <torusGeometry args={[1.6, 0.07, 16, 64]} />
        <meshPhysicalMaterial color="#020817" metalness={0.95} roughness={0.08} clearcoat={1} />
      </mesh>
      <mesh ref={portalRef}>
        <icosahedronGeometry args={[1.3, 3]} />
        <meshPhysicalMaterial color="#00f0ff" transmission={0.9} transparent thickness={1.5} roughness={0.03} emissive="#00f0ff" emissiveIntensity={0.5} />
      </mesh>
      <points ref={diskRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[diskPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#ff5100" size={0.03} transparent opacity={0.7} />
      </points>
    </group>
  );
};

/* ═══════════════════════════════════════════════════════════
   CORRIDOR — Vertical scene switching
   ═══════════════════════════════════════════════════════════ */
const Corridor: React.FC<{ activeChapter: number; activeAchievement: number }> = ({ activeChapter, activeAchievement }) => {
  const spacing = -40;

  useFrame((state) => {
    const targetY = spacing * (activeChapter - 1);
    state.camera.position.y += (targetY - state.camera.position.y) * 0.05;
    const t = state.clock.getElapsedTime();
    state.camera.position.x = Math.sin(t * 0.35) * 0.2;
    state.camera.position.z = 5.0 + Math.cos(t * 0.35) * 0.2;
  });

  return (
    <group>
      <group position={[0, 0, 0]}>
        <Chapter1Origin />
      </group>
      <group position={[0, spacing, 0]}>
        <Chapter2Builder />
      </group>
      <group position={[0, spacing*2, 0]}>
        <Chapter3Cybersecurity />
      </group>
      <group position={[0, spacing*3, 0]}>
        <Chapter4AI />
      </group>
      <group position={[0, spacing*4, 0]}>
        <Chapter5Finance />
      </group>
      <group position={[0, spacing*5, 0]}>
        <Chapter6Logistics />
      </group>
      <group position={[0, spacing*6, 0]}>
        <Chapter7Achievements activeSub={activeAchievement} />
      </group>
      <group position={[0, spacing*7, 0]}>
        <Chapter8Future />
      </group>
    </group>
  );
};

/* ═══════════════════════════════════════════════════════════
   MAIN EXPORT — FullscreenCanvas
   ═══════════════════════════════════════════════════════════ */
interface CanvasProps {
  activeChapter: number;
}

export const FullscreenCanvas: React.FC<CanvasProps> = ({ activeChapter }) => {
  const { activeAchievement } = useStory();
  const canvasRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 0);
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => { clearTimeout(timer); window.removeEventListener('resize', check); };
  }, []);

  if (!ready) return null;

  return (
    <div ref={canvasRef} className="fixed inset-0 w-full h-full pointer-events-none select-none z-0">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 55 }}
        gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 2));
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.2;
        }}
      >
        <ambientLight intensity={0.2} />
        <pointLight position={[5, 10, 5]} intensity={2.0} color="#00f0ff" distance={50} />
        <pointLight position={[-6, -10, -5]} intensity={1.0} color="#9000ff" distance={50} />
        <pointLight position={[0, 0, 8]} intensity={0.5} color="#ffffff" distance={30} />
        <Corridor activeChapter={activeChapter} activeAchievement={activeAchievement} />
      </Canvas>
    </div>
  );
};

export default FullscreenCanvas;
