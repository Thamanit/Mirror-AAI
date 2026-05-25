"use client"

import React, { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, useGLTF, useAnimations } from '@react-three/drei';
import * as THREE from 'three';

interface AvatarModelProps {
  color: string;
  name: string;
  isUser?: boolean;
  visible?: boolean;
  isMoving?: boolean;
  isSprinting?: boolean;
  isGrounded?: boolean;
  scale?: number;
  modelUrl?: string | null;
  onRightClick?: () => void;
  onDoubleClick?: () => void;
}

function CustomModel({ url, isMoving, isSprinting }: { url: string, isMoving: boolean, isSprinting: boolean }) {
  const { scene, animations } = useGLTF(url);
  const { actions, names } = useAnimations(animations, scene);

  useEffect(() => {
    // Enable shadows and proper material handling for custom GLB models
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if ((child as THREE.Mesh).material) {
          ((child as THREE.Mesh).material as THREE.MeshStandardMaterial).needsUpdate = true;
        }
      }
    });

    if (!names.length || !actions) return;
    
    const idleAnim = names.find(n => n.toLowerCase().includes('idle')) || names[0];
    const walkAnim = names.find(n => n.toLowerCase().includes('walk')) || names[0];
    const runAnim = names.find(n => n.toLowerCase().includes('run')) || names.find(n => n.toLowerCase().includes('walk')) || names[0];

    const currentAnim = isMoving ? (isSprinting ? runAnim : walkAnim) : idleAnim;
    
    if (currentAnim && actions[currentAnim]) {
      actions[currentAnim]?.reset().fadeIn(0.2).play();
      return () => { actions[currentAnim]?.fadeOut(0.2); };
    }
  }, [isMoving, isSprinting, actions, names, url, scene]);

  return <primitive object={scene} />;
}

export function AvatarModel({ 
  color, 
  name, 
  isUser = false, 
  visible = true,
  isMoving = false,
  isSprinting = false,
  isGrounded = true,
  scale = 1,
  modelUrl = null,
  onRightClick,
  onDoubleClick
}: AvatarModelProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!visible || modelUrl) return; 
    const t = state.clock.getElapsedTime();
    
    if (isMoving && isGrounded) {
      const speed = isSprinting ? 12 : 7;
      const walkCycle = t * speed;
      
      if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(walkCycle) * 0.6;
      if (rightArmRef.current) rightArmRef.current.rotation.x = Math.sin(walkCycle + Math.PI) * 0.6;
      if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(walkCycle + Math.PI) * 0.5;
      if (rightLegRef.current) rightLegRef.current.rotation.x = Math.sin(walkCycle) * 0.5;
      if (bodyRef.current) bodyRef.current.position.y = Math.abs(Math.sin(walkCycle * 2)) * 0.05;
    } else {
      const lerpSpeed = 0.1;
      if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0, lerpSpeed);
      if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0, lerpSpeed);
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, lerpSpeed);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, lerpSpeed);
      
      if (!isMoving && bodyRef.current) {
        bodyRef.current.position.y = Math.sin(t * 2) * 0.02;
      }
    }

    if (!isGrounded) {
      const jumpLerp = 0.15;
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -0.4, jumpLerp);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0.4, jumpLerp);
    }
  });

  if (!visible) return null;

  return (
    <group 
      onContextMenu={(e) => { 
        e.stopPropagation(); 
        // @ts-ignore
        e.nativeEvent.preventDefault();
        onRightClick?.(); 
      }}
      onDoubleClick={(e) => { e.stopPropagation(); onDoubleClick?.(); }}
      scale={[scale, scale, scale]}
    >
      {modelUrl ? (
        <React.Suspense fallback={<mesh><boxGeometry args={[0.5, 1.8, 0.5]} /><meshStandardMaterial color="gray" transparent opacity={0.5} /></mesh>}>
           <CustomModel url={modelUrl} isMoving={isMoving} isSprinting={isSprinting} />
        </React.Suspense>
      ) : (
        <group ref={bodyRef}>
          {/* Main Body */}
          <mesh position={[0, 1.1, 0]} castShadow>
            <boxGeometry args={[0.5, 0.7, 0.25]} />
            <meshStandardMaterial color={color} />
          </mesh>
          
          {/* Head */}
          <mesh position={[0, 1.65, 0]} castShadow>
            <boxGeometry args={[0.35, 0.35, 0.3]} />
            <meshStandardMaterial color={color} />
          </mesh>

          {/* Arms */}
          <group position={[-0.35, 1.4, 0]} ref={leftArmRef}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <boxGeometry args={[0.12, 0.5, 0.12]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </group>

          <group position={[0.35, 1.4, 0]} ref={rightArmRef}>
            <mesh position={[0, -0.25, 0]} castShadow>
              <boxGeometry args={[0.12, 0.5, 0.12]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </group>

          {/* Eyes for orientation */}
          <group position={[0, 1.7, 0.15]}>
            <mesh position={[-0.08, 0, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshBasicMaterial color="white" />
            </mesh>
            <mesh position={[0.08, 0, 0]}>
              <sphereGeometry args={[0.04, 8, 8]} />
              <meshBasicMaterial color="white" />
            </mesh>
          </group>

          {/* Legs */}
          <group position={[-0.15, 0.75, 0]} ref={leftLegRef}>
            <mesh position={[0, -0.35, 0]} castShadow>
              <boxGeometry args={[0.15, 0.7, 0.15]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </group>

          <group position={[0.15, 0.75, 0]} ref={rightLegRef}>
            <mesh position={[0, -0.35, 0]} castShadow>
              <boxGeometry args={[0.15, 0.7, 0.15]} />
              <meshStandardMaterial color={color} />
            </mesh>
          </group>
        </group>
      )}

      <Html position={[0, 2.3, 0]} center>
        <div className="flex flex-col items-center gap-1 pointer-events-none select-none">
          <div className={`${isUser ? 'bg-secondary' : 'bg-primary'} text-white px-2 py-0.5 rounded-full text-[10px] font-bold shadow-lg whitespace-nowrap`}>
            {name}
          </div>
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse border border-white" />
        </div>
      </Html>
    </group>
  );
}