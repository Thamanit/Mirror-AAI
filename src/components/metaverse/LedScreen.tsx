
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
  const posY = item.y ?? (scale * 1.5);
  const shape = item.shape ?? 'square';

  const renderGeometry = () => {
    switch (shape) {
      case 'circle':
        return <cylinderGeometry args={[scale * 2, scale * 2, 0.05, 32]} rotation={[Math.PI / 2, 0, 0]} />;
      case 'sphere':
        return <sphereGeometry args={[scale * 1.5, 32, 32]} />;
      case 'curve':
        return <cylinderGeometry args={[scale * 4, scale * 4, scale * 2.2, 32, 1, true, 0, Math.PI / 2]} rotation={[0, -Math.PI / 4, 0]} />;
      case 'square':
      default:
        return <boxGeometry args={[scale * 4, scale * 2.2, 0.05]} />;
    }
  };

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
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        {renderGeometry()}
        <meshStandardMaterial 
          color={item.color} 
          emissive={item.color}
          emissiveIntensity={brightness * 2}
          toneMapped={false}
          roughness={0.1}
          metalness={0.2}
          side={2} // DoubleSide for curve
        />
      </mesh>

      <Html position={[0, scale * 1.8, 0]} center>
        <div className="bg-purple-900/90 border-2 border-purple-400 text-white px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-2xl pointer-events-none select-none backdrop-blur-md">
          <Monitor className="w-3 h-3" />
          LED: {item.name}
        </div>
      </Html>
    </group>
  );
}
