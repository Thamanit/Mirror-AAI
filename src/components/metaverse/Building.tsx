
"use client"

import React, { Suspense } from 'react';
import { Html, useFBX } from '@react-three/drei';
import * as THREE from 'three';

export interface MapItem {
  id: string;
  type: 'building' | 'avatar' | 'robot';
  x: number;
  z: number;
  scale: number;
  name: string;
  color: string;
  intensity?: number;
  modelUrl?: string | null;
}

function FBXModel({ url }: { url: string }) {
  const fbx = useFBX(url);
  return <primitive object={fbx} scale={0.01} castShadow receiveShadow />;
}

export function Building({ 
  item, 
  onRightClick 
}: { 
  item: MapItem, 
  onRightClick?: (id: string) => void 
}) {
  const brightness = item.intensity ?? 1;

  return (
    <group 
      position={[item.x, 0, item.z]} 
      onContextMenu={(e) => {
        e.stopPropagation();
        // @ts-ignore
        e.nativeEvent.preventDefault();
        onRightClick?.(item.id);
      }}
    >
      <group position={[0, (item.scale * 1.5) / 2, 0]}>
        {item.modelUrl ? (
          <Suspense fallback={
            <mesh>
              <boxGeometry args={[item.scale * 2, item.scale * 1.5, item.scale * 2]} />
              <meshStandardMaterial color={item.color} transparent opacity={0.5} />
            </mesh>
          }>
            <FBXModel url={item.modelUrl} />
          </Suspense>
        ) : (
          <mesh castShadow receiveShadow>
            <boxGeometry args={[item.scale * 2, item.scale * 1.5, item.scale * 2]} />
            <meshStandardMaterial 
              color={item.color} 
              emissive={item.color}
              emissiveIntensity={brightness > 1 ? (brightness - 1) * 0.5 : 0}
              toneMapped={false}
            />
          </mesh>
        )}
      </group>
      
      <Html position={[0, (item.scale * 1.5) + 0.5, 0]} center>
        <div className="bg-black/80 text-white px-2 py-1 rounded text-[10px] whitespace-nowrap font-bold pointer-events-none select-none border border-white/20 shadow-xl">
          {item.name}
        </div>
      </Html>
    </group>
  );
}
