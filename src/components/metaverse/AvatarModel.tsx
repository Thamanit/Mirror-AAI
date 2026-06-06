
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
  // Refs for hierarchical joints
  const hipsRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  
  const leftUpperArmRef = useRef<THREE.Group>(null);
  const leftLowerArmRef = useRef<THREE.Group>(null);
  const rightUpperArmRef = useRef<THREE.Group>(null);
  const rightLowerArmRef = useRef<THREE.Group>(null);
  
  const leftUpperLegRef = useRef<THREE.Group>(null);
  const leftLowerLegRef = useRef<THREE.Group>(null);
  const rightUpperLegRef = useRef<THREE.Group>(null);
  const rightLowerLegRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!visible || modelUrl) return; 
    const t = state.clock.getElapsedTime();
    const lerpSpeed = 0.15;

    if (isMoving && isGrounded) {
      const speedMult = isSprinting ? 1.5 : 1;
      const freq = t * 10 * speedMult;
      
      // Hips bobbing
      if (hipsRef.current) {
        hipsRef.current.position.y = Math.abs(Math.sin(freq * 0.5)) * 0.05;
        hipsRef.current.rotation.y = Math.sin(freq * 0.5) * 0.1;
      }

      // Torso counter-rotation
      if (torsoRef.current) {
        torsoRef.current.rotation.y = Math.sin(freq * 0.5) * -0.15;
        torsoRef.current.rotation.z = Math.sin(freq * 0.5) * 0.05;
      }

      // Legs Animation (Natural Step)
      const legSwing = Math.sin(freq * 0.5) * 0.6;
      
      if (leftUpperLegRef.current) {
        leftUpperLegRef.current.rotation.x = legSwing;
        // Knee bend when leg is behind
        if (leftLowerLegRef.current) {
          leftLowerLegRef.current.rotation.x = legSwing < 0 ? Math.abs(legSwing) * 0.8 : 0.1;
        }
      }
      
      if (rightUpperLegRef.current) {
        rightUpperLegRef.current.rotation.x = -legSwing;
        // Knee bend when leg is behind
        if (rightLowerLegRef.current) {
          rightLowerLegRef.current.rotation.x = -legSwing < 0 ? Math.abs(legSwing) * 0.8 : 0.1;
        }
      }

      // Arms Animation (Opposite to legs)
      const armSwing = Math.sin(freq * 0.5) * 0.5;
      
      if (leftUpperArmRef.current) {
        leftUpperArmRef.current.rotation.x = -armSwing;
        if (leftLowerArmRef.current) leftLowerArmRef.current.rotation.x = -0.3 + Math.abs(armSwing) * 0.4;
      }
      
      if (rightUpperArmRef.current) {
        rightUpperArmRef.current.rotation.x = armSwing;
        if (rightLowerArmRef.current) rightLowerArmRef.current.rotation.x = -0.3 + Math.abs(armSwing) * 0.4;
      }

    } else {
      // Idle / Reset positions
      const reset = (ref: React.RefObject<THREE.Group | THREE.Mesh>, targetRotX = 0, targetRotY = 0, targetRotZ = 0) => {
        if (ref.current) {
          ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, targetRotX, lerpSpeed);
          ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, targetRotY, lerpSpeed);
          ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, targetRotZ, lerpSpeed);
        }
      };

      reset(hipsRef);
      reset(torsoRef);
      reset(leftUpperLegRef);
      reset(leftLowerLegRef, 0.05);
      reset(rightUpperLegRef);
      reset(rightLowerLegRef, 0.05);
      reset(leftUpperArmRef, 0.1, 0, 0.1);
      reset(leftLowerArmRef, -0.2);
      reset(rightUpperArmRef, 0.1, 0, -0.1);
      reset(rightLowerArmRef, -0.2);
      
      // Idle subtle breathing
      if (torsoRef.current && !isMoving) {
        torsoRef.current.scale.y = 1 + Math.sin(t * 2) * 0.01;
        torsoRef.current.position.y = 0.9 + Math.sin(t * 2) * 0.005;
      }
    }

    // Jump / Fall pose
    if (!isGrounded) {
      if (leftUpperLegRef.current) leftUpperLegRef.current.rotation.x = THREE.MathUtils.lerp(leftUpperLegRef.current.rotation.x, -0.5, 0.1);
      if (rightUpperLegRef.current) rightUpperLegRef.current.rotation.x = THREE.MathUtils.lerp(rightUpperLegRef.current.rotation.x, 0.2, 0.1);
      if (leftLowerLegRef.current) leftLowerLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLowerLegRef.current.rotation.x, 0.8, 0.1);
      if (rightLowerLegRef.current) rightLowerLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLowerLegRef.current.rotation.x, 0.4, 0.1);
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
        <group ref={hipsRef}>
          {/* Hips / Pelvis */}
          <mesh position={[0, 0.85, 0]} castShadow>
            <boxGeometry args={[0.25, 0.15, 0.15]} />
            <meshStandardMaterial color={color} />
          </mesh>

          {/* Torso Chain */}
          <group ref={torsoRef} position={[0, 0.9, 0]}>
            <mesh position={[0, 0.25, 0]} castShadow>
              <boxGeometry args={[0.3, 0.45, 0.18]} />
              <meshStandardMaterial color={color} />
            </mesh>

            {/* Neck & Head */}
            <group position={[0, 0.5, 0]}>
              <mesh position={[0, 0.05, 0]} castShadow>
                <cylinderGeometry args={[0.04, 0.06, 0.1]} />
                <meshStandardMaterial color={color} />
              </mesh>
              <group ref={headRef} position={[0, 0.2, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.22, 0.25, 0.22]} />
                  <meshStandardMaterial color={color} />
                </mesh>
                {/* Eyes */}
                <mesh position={[-0.06, 0.05, 0.1]} castShadow>
                  <boxGeometry args={[0.05, 0.02, 0.02]} />
                  <meshBasicMaterial color="white" />
                </mesh>
                <mesh position={[0.06, 0.05, 0.1]} castShadow>
                  <boxGeometry args={[0.05, 0.02, 0.02]} />
                  <meshBasicMaterial color="white" />
                </mesh>
              </group>
            </group>

            {/* Arms - Left */}
            <group ref={leftUpperArmRef} position={[-0.18, 0.4, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <boxGeometry args={[0.1, 0.25, 0.1]} />
                <meshStandardMaterial color={color} />
              </mesh>
              <group ref={leftLowerArmRef} position={[0, -0.25, 0]}>
                <mesh position={[0, -0.12, 0]} castShadow>
                  <boxGeometry args={[0.08, 0.25, 0.08]} />
                  <meshStandardMaterial color={color} />
                </mesh>
                <mesh position={[0, -0.28, 0]} castShadow>
                  <boxGeometry args={[0.08, 0.08, 0.04]} />
                  <meshStandardMaterial color={color} />
                </mesh>
              </group>
            </group>

            {/* Arms - Right */}
            <group ref={rightUpperArmRef} position={[0.18, 0.4, 0]}>
              <mesh position={[0, -0.12, 0]} castShadow>
                <boxGeometry args={[0.1, 0.25, 0.1]} />
                <meshStandardMaterial color={color} />
              </mesh>
              <group ref={rightLowerArmRef} position={[0, -0.25, 0]}>
                <mesh position={[0, -0.12, 0]} castShadow>
                  <boxGeometry args={[0.08, 0.25, 0.08]} />
                  <meshStandardMaterial color={color} />
                </mesh>
                <mesh position={[0, -0.28, 0]} castShadow>
                  <boxGeometry args={[0.08, 0.08, 0.04]} />
                  <meshStandardMaterial color={color} />
                </mesh>
              </group>
            </group>
          </group>

          {/* Legs - Left */}
          <group ref={leftUpperLegRef} position={[-0.08, 0.8, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <boxGeometry args={[0.12, 0.4, 0.12]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <group ref={leftLowerLegRef} position={[0, -0.4, 0]}>
              <mesh position={[0, -0.2, 0]} castShadow>
                <boxGeometry args={[0.1, 0.4, 0.1]} />
                <meshStandardMaterial color={color} />
              </mesh>
              <mesh position={[0, -0.42, 0.05]} castShadow>
                <boxGeometry args={[0.12, 0.06, 0.2]} />
                <meshStandardMaterial color={color} />
              </mesh>
            </group>
          </group>

          {/* Legs - Right */}
          <group ref={rightUpperLegRef} position={[0.08, 0.8, 0]}>
            <mesh position={[0, -0.2, 0]} castShadow>
              <boxGeometry args={[0.12, 0.4, 0.12]} />
              <meshStandardMaterial color={color} />
            </mesh>
            <group ref={rightLowerLegRef} position={[0, -0.4, 0]}>
              <mesh position={[0, -0.2, 0]} castShadow>
                <boxGeometry args={[0.1, 0.4, 0.1]} />
                <meshStandardMaterial color={color} />
              </mesh>
              <mesh position={[0, -0.42, 0.05]} castShadow>
                <boxGeometry args={[0.12, 0.06, 0.2]} />
                <meshStandardMaterial color={color} />
              </mesh>
            </group>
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
