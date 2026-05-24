import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

function Stars() {
  const ref = useRef();
  const positions = useMemo(() => {
    const arr = new Float32Array(6000);
    for (let i = 0; i < 6000; i += 3) {
      arr[i] = (Math.random() - 0.5) * 100;
      arr[i + 1] = (Math.random() - 0.5) * 100;
      arr[i + 2] = (Math.random() - 0.5) * 100;
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    ref.current.rotation.x -= delta / 20;
    ref.current.rotation.y -= delta / 30;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial transparent color="#00f5ff" size={0.08} sizeAttenuation depthWrite={false} opacity={0.6} />
    </Points>
  );
}

function Grid() {
  const ref = useRef();
  useFrame((state) => {
    ref.current.position.z = (state.clock.elapsedTime * 2) % 5 - 2.5;
  });

  const lines = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const verts = [];
    const size = 30;
    const step = 2;
    for (let i = -size; i <= size; i += step) {
      verts.push(-size, -5, i, size, -5, i);
      verts.push(i, -5, -size, i, -5, size);
    }
    geom.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    return geom;
  }, []);

  return (
    <group ref={ref}>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color="#00f5ff" opacity={0.08} transparent />
      </lineSegments>
    </group>
  );
}

export default function ThreeBackground({ style }) {
  return (
    <Canvas
      style={{ position: 'fixed', inset: 0, zIndex: 0, ...style }}
      camera={{ position: [0, 0, 30], fov: 60 }}
      gl={{ antialias: false }}
    >
      <Stars />
      <Grid />
      <ambientLight intensity={0.1} />
    </Canvas>
  );
}
