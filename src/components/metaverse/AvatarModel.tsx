"use client"

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

interface AvatarModelProps {
  color: string;
  name: string;
  isUser?: boolean;
  visible?: boolean;
  isMoving?: boolean;
  isSprinting?: boolean;
  isGrounded?: boolean;
  onDoubleClick?: () => void;
}

export function AvatarModel({ 
  color, 
  name, 
  isUser = false, 
  visible = true,
  isMoving = false,
  isSprinting = false,
  isGrounded = true,
  onDoubleClick 
}: AvatarModelProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!visible) return;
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
    <group onDoubleClick={onDoubleClick}>
      <group ref={bodyRef}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[0.5, 0.7, 0.25]} />
          <meshStandardMaterial color={color} />
        </mesh>
        
        <mesh position={[0, 1.65, 0]} castShadow>
          <boxGeometry args={[0.35, 0.35, 0.3]} />
          <meshStandardMaterial color={color} />
        </mesh>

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
      </group>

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
