
"use client"

import React, { useState, useEffect, Suspense, useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Float, Html } from '@react-three/drei';
import { Bot, Move, MessageCircle, Zap } from 'lucide-react';
import * as THREE from 'three';

type MapItem = {
  id: string;
  type: 'building' | 'avatar' | 'robot';
  x: number;
  z: number;
  scale: number;
  name: string;
  color: string;
};

function Building({ item }: { item: MapItem }) {
  return (
    <group position={[item.x, item.scale / 2, item.z]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[2 * item.scale, item.scale, 2 * item.scale]} />
        <meshStandardMaterial color={item.color} />
      </mesh>
      <Html position={[0, item.scale / 2 + 0.5, 0]} center>
        <div className="bg-black/80 text-white px-2 py-1 rounded text-[10px] whitespace-nowrap font-bold">
          {item.name}
        </div>
      </Html>
    </group>
  );
}

// Visual component for avatars
function AvatarModel({ color, name, isUser = false, yOffset = 0 }: { color: string, name: string, isUser?: boolean, yOffset?: number }) {
  return (
    <group position={[0, 1 + yOffset, 0]}>
      <Float speed={isUser ? 0 : 2} rotationIntensity={isUser ? 0 : 0.5} floatIntensity={isUser ? 0 : 1}>
        <mesh castShadow>
          <capsuleGeometry args={[0.4, 0.8, 4, 16]} />
          <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0, 0.8, 0]} castShadow>
          <sphereGeometry args={[0.3, 16, 16]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </Float>
      <Html position={[0, 1.8, 0]} center>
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

// Component for the user-controlled avatar
function Player({ item }: { item: MapItem }) {
  const groupRef = useRef<THREE.Group>(null);
  const keys = useRef<{ [key: string]: boolean }>({});
  
  // Physics states
  const velocity = useRef(new THREE.Vector3());
  const isGrounded = useRef(true);
  const jumpForce = 0.15;
  const gravity = 0.008;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; };
    const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const moveSpeed = keys.current['shift'] ? 0.2 : 0.1;
    const direction = new THREE.Vector3();

    if (keys.current['w']) direction.z -= 1;
    if (keys.current['s']) direction.z += 1;
    if (keys.current['a']) direction.x -= 1;
    if (keys.current['d']) direction.x += 1;

    if (direction.length() > 0) {
      direction.normalize().multiplyScalar(moveSpeed);
      groupRef.current.position.add(direction);
    }

    // Jump logic
    if (keys.current[' '] && isGrounded.current) {
      velocity.current.y = jumpForce;
      isGrounded.current = false;
    }

    if (!isGrounded.current) {
      velocity.current.y -= gravity;
      groupRef.current.position.y += velocity.current.y;

      if (groupRef.current.position.y <= 0) {
        groupRef.current.position.y = 0;
        velocity.current.y = 0;
        isGrounded.current = true;
      }
    }
  });

  return (
    <group ref={groupRef} position={[item.x, 0, item.z]}>
      <AvatarModel color={item.color} name={item.name} isUser={true} />
    </group>
  );
}

function Robot({ item }: { item: MapItem }) {
  return (
    <group position={[item.x, 0.6, item.z]}>
      <Float speed={5} rotationIntensity={1} floatIntensity={2}>
        <mesh castShadow>
          <boxGeometry args={[0.8, 0.8, 0.8]} />
          <meshStandardMaterial color="#fff" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.2, 0.41]} >
          <planeGeometry args={[0.5, 0.2]} />
          <meshBasicMaterial color="#00ff00" />
        </mesh>
      </Float>
      <Html position={[0, 1.2, 0]} center>
        <div className="bg-white border-2 border-primary/20 text-foreground px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 shadow-md">
          <Bot className="w-3 h-3 text-primary" />
          {item.name}
        </div>
      </Html>
    </group>
  );
}

export function MapViewport() {
  const [mounted, setMounted] = useState(false);
  const [items] = useState<MapItem[]>([
    { id: '1', type: 'building', x: -10, z: -10, scale: 3, name: 'Main HQ', color: '#6d28d9' },
    { id: '2', type: 'avatar', x: 2, z: 2, scale: 1, name: 'You (John)', color: '#7c3aed' },
    { id: '3', type: 'robot', x: 5, z: -5, scale: 1.2, name: 'Helper Bot', color: '#ffffff' },
    { id: '4', type: 'avatar', x: -3, z: 4, scale: 1, name: 'Ami', color: '#db2777' },
    { id: '5', type: 'building', x: 12, z: 12, scale: 4, name: 'Social Hub', color: '#4f46e5' },
  ]);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-full bg-[#E8E1F0] flex items-center justify-center">
         <p className="font-headline font-bold text-primary">Loading Environment...</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative bg-[#E8E1F0]">
      <Suspense fallback={
        <div className="absolute inset-0 flex items-center justify-center bg-background/50 backdrop-blur-sm z-50">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="font-headline font-bold text-primary">Initialising 3D World...</p>
          </div>
        </div>
      }>
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[20, 20, 20]} fov={50} />
          <OrbitControls 
            enableDamping 
            dampingFactor={0.05}
            minDistance={5}
            maxDistance={50}
            maxPolarAngle={Math.PI / 2.1} 
          />
          
          <ambientLight intensity={0.5} />
          <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
          <pointLight position={[-10, -10, -10]} intensity={0.5} />
          
          <Environment preset="city" />

          {/* Grid Ground */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
            <planeGeometry args={[100, 100]} />
            <meshStandardMaterial color="#f3f4f6" />
          </mesh>
          <gridHelper args={[100, 50, "#c4b5d6", "#e5e7eb"]} position={[0, 0, 0]} />

          {/* World Objects */}
          {items.map((item) => {
            if (item.id === '2') return <Player key={item.id} item={item} />;
            if (item.type === 'building') return <Building key={item.id} item={item} />;
            if (item.type === 'avatar') return <group key={item.id} position={[item.x, 0, item.z]}><AvatarModel color={item.color} name={item.name} /></group>;
            if (item.type === 'robot') return <Robot key={item.id} item={item} />;
            return null;
          })}

          <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={40} blur={2} far={4.5} />
        </Canvas>
      </Suspense>

      {/* Control Instructions */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2 pointer-events-none">
        <div className="bg-white/90 backdrop-blur-md border rounded-2xl p-4 shadow-xl flex flex-col gap-2 pointer-events-auto">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b pb-1 mb-1">Avatar Controls</div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <div className="flex items-center gap-2 text-xs font-medium">
              <kbd className="bg-muted px-1.5 py-0.5 rounded border text-[10px] min-w-[20px] text-center">W</kbd>
              <kbd className="bg-muted px-1.5 py-0.5 rounded border text-[10px] min-w-[20px] text-center">A</kbd>
              <kbd className="bg-muted px-1.5 py-0.5 rounded border text-[10px] min-w-[20px] text-center">S</kbd>
              <kbd className="bg-muted px-1.5 py-0.5 rounded border text-[10px] min-w-[20px] text-center">D</kbd>
              <span className="text-muted-foreground">Move</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium">
              <kbd className="bg-muted px-4 py-0.5 rounded border text-[10px] text-center">Space</kbd>
              <span className="text-muted-foreground">Jump</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium">
              <kbd className="bg-muted px-1.5 py-0.5 rounded border text-[10px] text-center">Shift</kbd>
              <Zap className="w-3 h-3 text-yellow-500" />
              <span className="text-muted-foreground">Sprint</span>
            </div>
            <div className="flex items-center gap-2 text-xs font-medium">
              <Move className="w-3 h-3 text-blue-500" />
              <span className="text-muted-foreground">Look Around</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Coordinates helper */}
      <div className="absolute bottom-4 right-4 bg-white/80 backdrop-blur-md border rounded-xl px-3 py-1 text-[10px] font-mono text-muted-foreground uppercase flex items-center gap-2 shadow-lg">
        <Move className="w-3 h-3" />
        X: 1,204 | Y: 8,421 | Z: 12.5
      </div>
    </div>
  );
}
