"use client"

import React, { Suspense, useMemo, useState } from 'react';
import { Html, useFBX } from '@react-three/drei';
import * as THREE from 'three';

export interface MapItem {
  id: string;
  type: 'building' | 'avatar' | 'robot';
  x: number;
  y?: number;
  z: number;
  scale: number;
  rotation?: number; 
  name: string;
  color: string;
  intensity?: number;
  modelUrl?: string | null;
  visible?: boolean;
}

function FBXModel({ url, scale, onLoaded }: { url: string, scale: number, onLoaded: (height: number) => void }) {
  const fbx = useFBX(url);
  
  const { cloned, height } = useMemo(() => {
    const s = fbx.clone();
    let maxHeight = 0;

    s.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        
        if ((child as THREE.Mesh).material) {
          const materials = Array.isArray((child as THREE.Mesh).material) 
            ? (child as THREE.Mesh).material 
            : [(child as THREE.Mesh).material];
            
          materials.forEach((mat: any) => {
            if (mat instanceof THREE.MeshPhongMaterial || mat instanceof THREE.MeshLambertMaterial) {
              const newMat = new THREE.MeshStandardMaterial();
              THREE.MeshStandardMaterial.prototype.copy.call(newMat, mat);
              (child as THREE.Mesh).material = newMat;
            }
            const standardMat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;
            if (standardMat.map) standardMat.map.colorSpace = THREE.SRGBColorSpace;
            standardMat.roughness = 0.7;
            standardMat.metalness = 0.2;
            standardMat.needsUpdate = true;
          });
        }
        
        // Calculate height for label
        child.geometry.computeBoundingBox();
        if (child.geometry.boundingBox) {
          maxHeight = Math.max(maxHeight, child.geometry.boundingBox.max.y);
        }
      }
    });
    
    return { cloned: s, height: maxHeight };
  }, [fbx]);

  React.useEffect(() => {
    onLoaded(height * 0.01 * scale);
  }, [height, scale, onLoaded]);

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
  const [modelHeight, setModelHeight] = useState(item.scale * 1.5);

  if (item.visible === false) return null;

  const brightness = item.intensity ?? 1;
  const rotation = item.rotation ?? 0;
  const posY = item.y ?? 0;

  return (
    <group 
      position={[item.x, posY, item.z]} 
      rotation={[0, rotation, 0]} 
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
            <FBXModel url={item.modelUrl} scale={item.scale} onLoaded={setModelHeight} />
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
      
      <Html position={[0, (item.modelUrl ? modelHeight : item.scale * 1.5) + 0.8, 0]} center>
        <div className="bg-black/80 text-white px-2 py-1 rounded text-[10px] whitespace-nowrap font-bold pointer-events-none select-none border border-white/20 shadow-xl transition-all">
          {item.name}
        </div>
      </Html>
    </group>
  );
}