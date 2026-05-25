"use client"

import React from 'react';
import { Html } from '@react-three/drei';

export interface MapItem {
  id: string;
  type: 'building' | 'avatar' | 'robot';
  x: number;
  z: number;
  scale: number;
  name: string;
  color: string;
}

export function Building({ item }: { item: MapItem }) {
  return (
    <group position={[item.x, (item.scale * 1.5) / 2, item.z]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[item.scale * 2, item.scale * 1.5, item.scale * 2]} />
        <meshStandardMaterial color={item.color} />
      </mesh>
      <Html position={[0, (item.scale * 1.5) / 2 + 0.5, 0]} center>
        <div className="bg-black/80 text-white px-2 py-1 rounded text-[10px] whitespace-nowrap font-bold pointer-events-none select-none">
          {item.name}
        </div>
      </Html>
    </group>
  );
}
