
"use client"

import React, { Suspense, useMemo, useState } from 'react';
import { Html, useFBX, useGLTF } from '@react-three/drei';
import { useLoader } from '@react-three/fiber';
import * as THREE from 'three';

const { OBJLoader } = require('three/examples/jsm/loaders/OBJLoader.js');
const { STLLoader } = require('three/examples/jsm/loaders/STLLoader.js');

export interface MapItem {
  id: string;
  type: 'building' | 'avatar' | 'robot' | 'baseplate' | 'ai_agent' | 'led_screen';
  x: number;
  y?: number;
  z: number;
  scale: number;
  rotation?: number; 
  name: string;
  color: string;
  intensity?: number;
  modelUrl?: string | null;
  modelFormat?: string;
  mediaUrl?: string | null;
  visible?: boolean;
  shape?: 'square' | 'circle' | 'sphere' | 'curve';
  mediaSource?: 'file' | 'webcam' | 'share';
}

function getExtensionFromUrl(url?: string | null) {
  if (!url) return null;

  try {
    const decodedUrl = decodeURIComponent(url);
    const path = decodedUrl.split('?')[0].split('#')[0];
    const matches = path.match(/\.([a-z0-9]+)$/i);
    if (matches?.[1]) return matches[1].toLowerCase();

    const lastSegment = path.split('/').filter(Boolean).pop() ?? '';
    const segmentMatches = lastSegment.match(/\.([a-z0-9]+)$/i);
    return segmentMatches?.[1]?.toLowerCase() ?? null;
  } catch {
    return null;
  }
}

function prepareModelObject(object: THREE.Object3D) {
  const cloned = object.clone();
  let maxHeight = 0;

  cloned.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;

      const mesh = child as THREE.Mesh;
      if (mesh.material) {
        const originalMaterials = Array.isArray(mesh.material)
          ? mesh.material
          : [mesh.material];

        const newMaterials = originalMaterials.map((mat: any) => {
          const newMat = new THREE.MeshStandardMaterial();
          if (mat.color) newMat.color.copy(mat.color);
          if (mat.map) {
            newMat.map = mat.map;
            newMat.map!.colorSpace = THREE.SRGBColorSpace;
          }
          newMat.transparent = mat.transparent || mat.opacity < 1;
          newMat.opacity = mat.opacity !== undefined ? mat.opacity : 1;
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
          newMat.roughness = mat.roughness !== undefined ? mat.roughness : 0.6;
          newMat.metalness = mat.metalness !== undefined ? mat.metalness : 0.1;
          newMat.needsUpdate = true;
          return newMat;
        });
        mesh.material = Array.isArray(mesh.material) ? newMaterials : newMaterials[0];
      }
      if ((child as THREE.Mesh).geometry) {
        const mesh = child as THREE.Mesh;
        mesh.geometry.computeBoundingBox();
        if (mesh.geometry.boundingBox) {
          maxHeight = Math.max(maxHeight, mesh.geometry.boundingBox.max.y);
        }
      }
    }
  });

  return { cloned, height: maxHeight };
}

function FBXModel({ url, scale, onLoaded }: { url: string, scale: number, onLoaded: (height: number) => void }) {
  const fbx = useFBX(url);

  const { cloned, height } = useMemo(() => prepareModelObject(fbx), [fbx]);

  React.useEffect(() => {
    onLoaded(height * 0.01 * scale);
  }, [height, scale, onLoaded]);

  const finalScale = 0.01 * scale;

  return <primitive object={cloned} scale={[finalScale, finalScale, finalScale]} />;
}

function GLTFModel({ url, scale, onLoaded }: { url: string, scale: number, onLoaded: (height: number) => void }) {
  const { scene } = useGLTF(url);
  const { cloned, height } = useMemo(() => prepareModelObject(scene), [scene]);

  React.useEffect(() => {
    onLoaded(height * 0.01 * scale);
  }, [height, scale, onLoaded]);

  const finalScale = 0.01 * scale;

  return <primitive object={cloned} scale={[finalScale, finalScale, finalScale]} />;
}

function OBJModel({ url, scale, onLoaded }: { url: string, scale: number, onLoaded: (height: number) => void }) {
  const obj = useLoader(OBJLoader, url) as THREE.Group;
  const { cloned, height } = useMemo(() => prepareModelObject(obj), [obj]);

  React.useEffect(() => {
    onLoaded(height * 0.01 * scale);
  }, [height, scale, onLoaded]);

  const finalScale = 0.01 * scale;

  return <primitive object={cloned} scale={[finalScale, finalScale, finalScale]} />;
}

function STLModel({ url, scale, onLoaded }: { url: string, scale: number, onLoaded: (height: number) => void }) {
  const geometry = useLoader(STLLoader, url) as THREE.BufferGeometry;
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: '#ffffff' }), []);

  const height = useMemo(() => {
    geometry.computeBoundingBox();
    return geometry.boundingBox?.max.y ?? 0;
  }, [geometry]);

  React.useEffect(() => {
    onLoaded(height * 0.01 * scale);
  }, [height, scale, onLoaded]);

  const finalScale = 0.01 * scale;

  return (
    <mesh geometry={geometry} material={material} scale={[finalScale, finalScale, finalScale]} castShadow receiveShadow />
  );
}

class ModelErrorBoundary extends React.Component<{ children: React.ReactNode; scale?: number }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode; scale?: number }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('[model] render error', error);
  }

  render() {
    if (this.state.hasError) {
      const size = (this.props.scale ?? 1) * 2;
      return (
        <mesh castShadow receiveShadow position={[0, size * 0.4, 0]}>
          <boxGeometry args={[size, size, size]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={0.4} transparent opacity={0.8} />
        </mesh>
      );
    }

    return this.props.children;
  }
}

function UniversalModel({ url, scale, onLoaded, modelFormat }: { url: string, scale: number, onLoaded: (height: number) => void, modelFormat?: string }) {
  const extension = (modelFormat ?? getExtensionFromUrl(url) ?? '').toLowerCase();

  if (extension === 'obj') return <OBJModel url={url} scale={scale} onLoaded={onLoaded} />;
  if (extension === 'stl') return <STLModel url={url} scale={scale} onLoaded={onLoaded} />;
  if (extension === 'fbx') return <FBXModel url={url} scale={scale} onLoaded={onLoaded} />;
  if (extension === 'gltf' || extension === 'glb') return <GLTFModel url={url} scale={scale} onLoaded={onLoaded} />;

  throw new Error(`Unsupported model format: ${extension || 'unknown'}`);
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
