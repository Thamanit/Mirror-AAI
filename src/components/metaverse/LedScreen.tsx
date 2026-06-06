"use client"

import React from 'react';
import { Html } from '@react-three/drei';
import { Monitor } from 'lucide-react';
import { MapItem } from './Building';

interface LedScreenProps {
  item: MapItem;
  onRightClick: (id: string) => void;
}

export function LedScreen({ item, onRightClick }: LedScreenProps) {
  if (item.visible === false) return null;

  const scale = item.scale ?? 1;
  const rotation = item.rotation ?? 0;
  const brightness = item.intensity ?? 1;
  const posY = item.y ?? (scale * 1.5); // Default height for screens

  return (
    <group 
      position={[item.x, posY, item.z]} 
      rotation={[0, rotation, 0]}
      onContextMenu={(e) => {
        e.stopPropagation();
        // @ts-ignore
        e.nativeEvent.preventDefault();
        onRightClick(item.id);
      }}
    >
      {/* Screen Frame */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[scale * 4, scale * 2.2, 0.2]} />
        <meshStandardMaterial color="#111111" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* Screen Display Area */}
      <mesh position={[0, 0, 0.11]}>
        <planeGeometry args={[scale * 3.8, scale * 2]} />
        <meshStandardMaterial 
          color={item.color} 
          emissive={item.color}
          emissiveIntensity={brightness * 2}
          toneMapped={false}
        />
      </mesh>

      <Html position={[0, scale * 1.5, 0]} center>
        <div className="bg-purple-900/90 border-2 border-purple-400 text-white px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-2xl pointer-events-none select-none backdrop-blur-md">
          <Monitor className="w-3 h-3" />
          LED: {item.name}
        </div>
      </Html>
    </group>
  );
}
