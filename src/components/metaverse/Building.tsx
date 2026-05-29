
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
        
        const mesh = child as THREE.Mesh;
        if (mesh.material) {
          const originalMaterials = Array.isArray(mesh.material) 
            ? mesh.material 
            : [mesh.material];
            
          const newMaterials = originalMaterials.map((mat: any) => {
            // Convert to MeshStandardMaterial to support Environment maps and PBR
            const newMat = new THREE.MeshStandardMaterial();
            
            // Copy properties from original material
            if (mat.color) newMat.color.copy(mat.color);
            if (mat.map) {
              newMat.map = mat.map;
              newMat.map!.colorSpace = THREE.SRGBColorSpace;
            }
            
            // Handle Transparency (Critical for glass in the screenshot)
            newMat.transparent = mat.transparent || mat.opacity < 1;
            newMat.opacity = mat.opacity !== undefined ? mat.opacity : 1;
            
            // Handle Emissive (For those glowing/colorful panels)
            if (mat.emissive) newMat.emissive.copy(mat.emissive);
            if (mat.emissiveMap) {
              newMat.emissiveMap = mat.emissiveMap;
              newMat.emissiveMap!.colorSpace = THREE.SRGBColorSpace;
            }
            if (mat.emissiveIntensity !== undefined) {
              newMat.emissiveIntensity = mat.emissiveIntensity;
            } else if (newMat.emissive.getHex() > 0) {
              newMat.emissiveIntensity = 1.0;
            }

            // Standard PBR settings for a clean look
            newMat.roughness = mat.roughness !== undefined ? mat.roughness : 0.6;
            newMat.metalness = mat.metalness !== undefined ? mat.metalness : 0.1;
            
            newMat.needsUpdate = true;
            return newMat;
          });

          mesh.material = Array.isArray(mesh.material) ? newMaterials : newMaterials[0];
        }
        
        // Calculate height for label based on geometry
        child.geometry.computeBoundingBox();
        if (child.geometry.boundingBox) {
          maxHeight = Math.max(maxHeight, child.geometry.boundingBox.max.y);
        }
      }
    });
    
    return { cloned: s, height: maxHeight };
  }, [fbx]);

  React.useEffect(() => {
    // Notify parent about the height for correct label placement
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
