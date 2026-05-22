
"use client"

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Float, Html } from '@react-three/drei';
import { Bot, Zap } from 'lucide-react';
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

function AvatarModel({ 
  color, 
  name, 
  isUser = false, 
  visible = true,
  onDoubleClick 
}: { 
  color: string, 
  name: string, 
  isUser?: boolean, 
  visible?: boolean,
  onDoubleClick?: () => void
}) {
  if (!visible) return null;

  return (
    <group position={[0, 1, 0]} onDoubleClick={onDoubleClick}>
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

function Player({ 
  item, 
  obstacles, 
  viewMode, 
  setViewMode,
  controlsRef
}: { 
  item: MapItem, 
  obstacles: MapItem[],
  viewMode: 'third' | 'first',
  setViewMode: (mode: 'third' | 'first') => void,
  controlsRef: React.RefObject<any>
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const keys = useRef<{ [key: string]: boolean }>({});
  const velocity = useRef(new THREE.Vector3());
  const isGrounded = useRef(true);
  
  const JUMP_FORCE = 0.25;
  const GRAVITY = 0.01;
  const WALK_SPEED = 6;
  const SPRINT_SPEED = 12;
  const PLAYER_RADIUS = 0.5;
  const BOUNCE_INTENSITY = 0.05;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = true;
      if (e.key === 'escape' && viewMode === 'first') {
        setViewMode('third');
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [viewMode, setViewMode]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const dt = Math.min(delta, 0.1);
    const currentSpeed = keys.current['shift'] ? SPRINT_SPEED : WALK_SPEED;
    
    // Calculate Direction Vectors Relative to Camera (Human-like movement)
    const forward = new THREE.Vector3();
    const right = new THREE.Vector3();
    
    // Project camera direction onto horizontal plane (Y=0) to keep walk stable
    camera.getWorldDirection(forward);
    forward.y = 0;
    forward.normalize();
    
    right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const moveDir = new THREE.Vector3(0, 0, 0);
    if (keys.current['w'] || keys.current['arrowup']) moveDir.add(forward);
    if (keys.current['s'] || keys.current['arrowdown']) moveDir.sub(forward);
    if (keys.current['a'] || keys.current['arrowleft']) moveDir.sub(right);
    if (keys.current['d'] || keys.current['arrowright']) moveDir.add(right);

    if (moveDir.length() > 0) {
      moveDir.normalize().multiplyScalar(currentSpeed * dt);
      
      let nextX = groupRef.current.position.x + moveDir.x;
      let nextZ = groupRef.current.position.z + moveDir.z;
      const currentY = groupRef.current.position.y;

      // Collision Detection with Sliding Physics
      for (const obj of obstacles) {
        if (obj.id === item.id) continue;

        if (obj.type === 'building') {
          const halfSize = obj.scale;
          const height = obj.scale * 1.5;
          const margin = PLAYER_RADIUS;
          
          if (currentY < height - 0.2) {
            if (
              Math.abs(nextX - obj.x) < halfSize + margin &&
              Math.abs(nextZ - obj.z) < halfSize + margin
            ) {
              // Sliding logic: if hitting a wall, push back slightly
              const pushDir = new THREE.Vector3(groupRef.current.position.x - obj.x, 0, groupRef.current.position.z - obj.z).normalize();
              nextX += pushDir.x * BOUNCE_INTENSITY;
              nextZ += pushDir.z * BOUNCE_INTENSITY;
              // Reset movement on that axis if collision is too deep
              if (Math.abs(nextX - obj.x) < halfSize + margin * 0.5) nextX = groupRef.current.position.x;
              if (Math.abs(nextZ - obj.z) < halfSize + margin * 0.5) nextZ = groupRef.current.position.z;
            }
          }
        } else {
          // Circular collision for robots/avatars
          const objRadius = obj.type === 'robot' ? 0.7 : 0.5;
          const dist = Math.sqrt((nextX - obj.x) ** 2 + (nextZ - obj.z) ** 2);
          const minDist = objRadius + PLAYER_RADIUS;

          if (dist < minDist && Math.abs(currentY - 0) < 2) {
            const pushDir = new THREE.Vector3(groupRef.current.position.x - obj.x, 0, groupRef.current.position.z - obj.z).normalize();
            nextX += pushDir.x * BOUNCE_INTENSITY;
            nextZ += pushDir.z * BOUNCE_INTENSITY;
          }
        }
      }

      groupRef.current.position.x = nextX;
      groupRef.current.position.z = nextZ;
      
      // Rotate character model ONLY in 3rd person to face movement direction
      // This prevents the "flickering" in 1st person view
      if (viewMode === 'third') {
        const targetRotation = Math.atan2(moveDir.x, moveDir.z);
        groupRef.current.rotation.y = THREE.MathUtils.lerp(
          groupRef.current.rotation.y,
          targetRotation,
          0.1
        );
      }
    }

    // Gravity and Grounding logic
    let targetFloorY = 0;
    for (const obj of obstacles) {
      if (obj.type === 'building') {
        const halfSize = obj.scale;
        const height = obj.scale * 1.5;
        if (
          Math.abs(groupRef.current.position.x - obj.x) < halfSize &&
          Math.abs(groupRef.current.position.z - obj.z) < halfSize
        ) {
          if (groupRef.current.position.y >= height - 0.3) {
            targetFloorY = height;
          }
        }
      }
    }

    if (keys.current[' '] && isGrounded.current) {
      velocity.current.y = JUMP_FORCE;
      isGrounded.current = false;
    }

    velocity.current.y -= GRAVITY;
    groupRef.current.position.y += velocity.current.y;

    if (groupRef.current.position.y <= targetFloorY) {
      groupRef.current.position.y = targetFloorY;
      velocity.current.y = 0;
      isGrounded.current = true;
    } else {
      isGrounded.current = false;
    }

    // High-Stability Camera Follow
    if (controlsRef.current) {
      const headPos = new THREE.Vector3(
        groupRef.current.position.x,
        groupRef.current.position.y + 1.8, 
        groupRef.current.position.z
      );
      
      if (viewMode === 'first') {
        // Instant sync in first person mode to prevent flickering/jitter
        controlsRef.current.target.copy(headPos);
      } else {
        // Smooth interpolation for third person following
        controlsRef.current.target.lerp(headPos, 0.15);
      }
    }
  });

  return (
    <group ref={groupRef} position={[item.x, 0, item.z]}>
      <AvatarModel 
        color={item.color} 
        name={item.name} 
        isUser={true} 
        visible={viewMode === 'third'}
        onDoubleClick={() => setViewMode('first')}
      />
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
        <div className="bg-white border-2 border-primary/20 text-foreground px-2 py-0.5 rounded text-[10px] font-mono font-bold flex items-center gap-1 shadow-md pointer-events-none select-none">
          <Bot className="w-3 h-3 text-primary" />
          {item.name}
        </div>
      </Html>
    </group>
  );
}

export function MapViewport() {
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'third' | 'first'>('third');
  const controlsRef = useRef<any>(null);
  
  const [items] = useState<MapItem[]>([
    { id: '1', type: 'building', x: -10, z: -10, scale: 3, name: 'Main HQ', color: '#6d28d9' },
    { id: '2', type: 'avatar', x: 0, z: 0, scale: 1, name: 'You (John)', color: '#7c3aed' },
    { id: '3', type: 'robot', x: 5, z: -5, scale: 1.2, name: 'Helper Bot', color: '#ffffff' },
    { id: '4', type: 'avatar', x: -3, z: 4, scale: 1, name: 'Ami', color: '#db2777' },
    { id: '5', type: 'building', x: 12, z: 12, scale: 4, name: 'Social Hub', color: '#4f46e5' },
    { id: '6', type: 'building', x: 5, z: 8, scale: 1.5, name: 'Small Villa', color: '#059669' },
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
          <PerspectiveCamera makeDefault position={[15, 15, 15]} fov={50} />
          
          <OrbitControls 
            ref={controlsRef}
            enableDamping 
            dampingFactor={0.1}
            minDistance={viewMode === 'first' ? 0.05 : 5}
            maxDistance={viewMode === 'first' ? 0.05 : 60}
            maxPolarAngle={viewMode === 'first' ? Math.PI : Math.PI / 2.1}
            minPolarAngle={viewMode === 'first' ? 0 : 0}
            enablePan={viewMode === 'third'}
            enableRotate={true}
          />
          
          <ambientLight intensity={0.7} />
          <directionalLight 
            position={[10, 20, 10]} 
            intensity={1.2} 
            castShadow 
            shadow-mapSize={[1024, 1024]}
          />
          
          <Environment preset="city" />

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
            <planeGeometry args={[200, 200]} />
            <meshStandardMaterial color="#f0f0f0" />
          </mesh>
          <gridHelper args={[200, 100, "#c4b5d6", "#e5e7eb"]} position={[0, 0, 0]} />

          {items.map((item) => {
            if (item.id === '2') return (
              <Player 
                key={item.id} 
                item={item} 
                obstacles={items} 
                viewMode={viewMode}
                setViewMode={setViewMode}
                controlsRef={controlsRef}
              />
            );
            if (item.type === 'building') return <Building key={item.id} item={item} />;
            if (item.type === 'avatar') return <group key={item.id} position={[item.x, 0, item.z]}><AvatarModel color={item.color} name={item.name} /></group>;
            if (item.type === 'robot') return <Robot key={item.id} item={item} />;
            return null;
          })}

          <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={100} blur={2} far={10} />
        </Canvas>
      </Suspense>

      <div className="absolute bottom-4 left-4 flex flex-col gap-2 pointer-events-none">
        <div className="bg-card/90 backdrop-blur-md border rounded-2xl p-4 shadow-xl flex flex-col gap-2 pointer-events-auto">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b pb-1 mb-1">Avatar Controls</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <div className="flex gap-1">
                <kbd className="bg-muted px-1.5 py-0.5 rounded border shadow-sm text-[10px] min-w-[20px] text-center">W</kbd>
                <kbd className="bg-muted px-1.5 py-0.5 rounded border shadow-sm text-[10px] min-w-[20px] text-center">A</kbd>
                <kbd className="bg-muted px-1.5 py-0.5 rounded border shadow-sm text-[10px] min-w-[20px] text-center">S</kbd>
                <kbd className="bg-muted px-1.5 py-0.5 rounded border shadow-sm text-[10px] min-w-[20px] text-center">D</kbd>
              </div>
              <span className="text-muted-foreground">Move</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <kbd className="bg-muted px-4 py-0.5 rounded border shadow-sm text-[10px] text-center">Space</kbd>
              <span className="text-muted-foreground">Jump</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <kbd className="bg-muted px-1.5 py-0.5 rounded border shadow-sm text-[10px] text-center">Shift</kbd>
              <Zap className="w-3 h-3 text-yellow-500 fill-yellow-500" />
              <span className="text-muted-foreground">Sprint</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <span className="text-primary font-bold">Double-Click Avatar</span>
              <span className="text-muted-foreground">First Person</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <span className="text-primary font-bold">Left-Click Drag</span>
              <span className="text-muted-foreground">Look Around</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <kbd className="bg-muted px-1.5 py-0.5 rounded border shadow-sm text-[10px] text-center">Esc</kbd>
              <span className="text-muted-foreground">Exit First Person</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
