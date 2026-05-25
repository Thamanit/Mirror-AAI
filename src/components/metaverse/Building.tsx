"use client"

import React, { Suspense, useMemo } from 'react';
import { Html, useFBX } from '@react-three/drei';
import * as THREE from 'three';

export interface MapItem {
  id: string;
  type: 'building' | 'avatar' | 'robot';
  x: number;
  z: number;
  scale: number;
  rotation?: number; // Added rotation property
  name: string;
  color: string;
  intensity?: number;
  modelUrl?: string | null;
}

function FBXModel({ url, scale }: { url: string, scale: number }) {
  // useFBX will load the model along with its embedded textures/materials
  const fbx = useFBX(url);
  
  // Clone the model and ensure every mesh part supports shadows and realistic materials
  const cloned = useMemo(() => {
    const s = fbx.clone();
    s.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        
        // Ensure standard materials react properly to the city environment
        if ((child as THREE.Mesh).material) {
          const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
          if (mat.map) mat.map.colorSpace = THREE.SRGBColorSpace;
          mat.needsUpdate = true;
        }
      }
    });
    return s;
  }, [fbx]);

  // Normalize scale (FBX often defaults to cm, so 0.01 converts to meters)
  const finalScale = 0.01 * scale;

  return (
    <primitive 
      object={cloned} 
      scale={[finalScale, finalScale, finalScale]} 
    />
  );
}

export function Building({ 
  item, 
  onRightClick 
}: { 
  item: MapItem, 
  onRightClick?: (id: string) => void 
}) {
  const brightness = item.intensity ?? 1;
  const rotation = item.rotation ?? 0;

  return (
    <group 
      position={[item.x, 0, item.z]} 
      rotation={[0, rotation, 0]} // Apply rotation from item state
      onContextMenu={(e) => {
        e.stopPropagation();
        // @ts-ignore
        e.nativeEvent.preventDefault();
        onRightClick?.(item.id);
      }}
    >
      {item.modelUrl ? (
        <group>
          <Suspense fallback={
            <mesh position={[0, (item.scale * 1.5) / 2, 0]}>
              <boxGeometry args={[item.scale * 2, item.scale * 1.5, item.scale * 2]} />
              <meshStandardMaterial color={item.color} transparent opacity={0.3} />
            </mesh>
          }>
            <FBXModel url={item.modelUrl} scale={item.scale} />
          </Suspense>
        </group>
      ) : (
        <group position={[0, (item.scale * 1.5) / 2, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[item.scale * 2, item.scale * 1.5, item.scale * 2]} />
            <meshStandardMaterial 
              color={item.color} 
              emissive={item.color}
              emissiveIntensity={brightness > 1 ? (brightness - 1) * 0.5 : 0}
              toneMapped={false}
            />
          </mesh>
        </group>
      )}
      
      <Html position={[0, (item.scale * 1.5) + 0.5, 0]} center>
        <div className="bg-black/80 text-white px-2 py-1 rounded text-[10px] whitespace-nowrap font-bold pointer-events-none select-none border border-white/20 shadow-xl">
          {item.name}
        </div>
      </Html>
    </group>
  );
}
