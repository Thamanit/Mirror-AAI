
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

/**
 * AvatarModel - ส่วนที่ควบคุมรูปลักษณ์และแอนิเมชันของตัวละคร
 */
function AvatarModel({ 
  color, 
  name, 
  isUser = false, 
  visible = true,
  isMoving = false,
  isSprinting = false,
  isGrounded = true,
  onDoubleClick 
}: { 
  color: string, 
  name: string, 
  isUser?: boolean, 
  visible?: boolean,
  isMoving?: boolean,
  isSprinting?: boolean,
  isGrounded?: boolean,
  onDoubleClick?: () => void
}) {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!visible) return;
    const t = state.clock.getElapsedTime();
    
    // แอนิเมชันขณะเดิน
    if (isMoving && isGrounded) {
      const speed = isSprinting ? 12 : 7;
      const walkCycle = t * speed;
      
      // การแกว่งแขน
      if (leftArmRef.current) leftArmRef.current.rotation.x = Math.sin(walkCycle) * 0.6;
      if (rightArmRef.current) rightArmRef.current.rotation.x = Math.sin(walkCycle + Math.PI) * 0.6;
      
      // การขยับขา
      if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(walkCycle + Math.PI) * 0.5;
      if (rightLegRef.current) rightLegRef.current.rotation.x = Math.sin(walkCycle) * 0.5;
      
      // การโยกตัวขึ้นลงตามจังหวะเดิน
      if (bodyRef.current) bodyRef.current.position.y = Math.abs(Math.sin(walkCycle * 2)) * 0.05;
    } else {
      // คืนค่าท่าทางปกติ (Idle)
      const lerpSpeed = 0.1;
      if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0, lerpSpeed);
      if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0, lerpSpeed);
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, lerpSpeed);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, lerpSpeed);
      if (bodyRef.current) bodyRef.current.position.y = THREE.MathUtils.lerp(bodyRef.current.position.y, 0, lerpSpeed);
      
      // ท่าหายใจเบาๆ ตอนยืนนิ่ง
      if (!isMoving && bodyRef.current) {
        bodyRef.current.position.y = Math.sin(t * 2) * 0.02;
      }
    }

    // แอนิเมชันขณะกระโดด (ขากางออกเล็กน้อย)
    if (!isGrounded) {
      const jumpLerp = 0.15;
      if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, -0.4, jumpLerp);
      if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0.4, jumpLerp);
      if (leftArmRef.current) leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, -0.3, jumpLerp);
      if (rightArmRef.current) rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, 0.3, jumpLerp);
    } else {
      if (leftArmRef.current) leftArmRef.current.rotation.z = THREE.MathUtils.lerp(leftArmRef.current.rotation.z, 0, 0.1);
      if (rightArmRef.current) rightArmRef.current.rotation.z = THREE.MathUtils.lerp(rightArmRef.current.rotation.z, 0, 0.1);
    }
  });

  if (!visible) return null;

  return (
    <group ref={groupRef} onDoubleClick={onDoubleClick}>
      <group ref={bodyRef}>
        {/* ลำตัว (Body) */}
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[0.5, 0.7, 0.25]} />
          <meshStandardMaterial color={color} />
        </mesh>
        
        {/* ส่วนหัว (Head) */}
        <mesh position={[0, 1.65, 0]} castShadow>
          <boxGeometry args={[0.35, 0.35, 0.3]} />
          <meshStandardMaterial color={color} />
        </mesh>

        {/* แขนซ้าย (Left Arm) */}
        <group position={[-0.35, 1.4, 0]} ref={leftArmRef}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <boxGeometry args={[0.12, 0.5, 0.12]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>

        {/* แขนขวา (Right Arm) */}
        <group position={[0.35, 1.4, 0]} ref={rightArmRef}>
          <mesh position={[0, -0.25, 0]} castShadow>
            <boxGeometry args={[0.12, 0.5, 0.12]} />
            <meshStandardMaterial color={color} />
          </mesh>
        </group>

        {/* ดวงตา (Eyes) */}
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

      {/* ขาซ้าย (Left Leg) */}
      <group position={[-0.15, 0.75, 0]} ref={leftLegRef}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.15, 0.7, 0.15]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </group>

      {/* ขาขวา (Right Leg) */}
      <group position={[0.15, 0.75, 0]} ref={rightLegRef}>
        <mesh position={[0, -0.35, 0]} castShadow>
          <boxGeometry args={[0.15, 0.7, 0.15]} />
          <meshStandardMaterial color={color} />
        </mesh>
      </group>

      {/* ป้ายชื่อ (Name Tag) */}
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
  const { camera, gl } = useThree();
  const keys = useRef<{ [key: string]: boolean }>({});
  const velocity = useRef(new THREE.Vector3());
  const isGrounded = useRef(true);
  
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);

  // FPS Camera Rotation State
  const rotation = useRef({ yaw: 0, pitch: 0 });
  const isMouseDown = useRef(false);

  const JUMP_FORCE = 0.22;
  const GRAVITY = 0.008;
  const WALK_SPEED = 6;
  const SPRINT_SPEED = 12;
  const PLAYER_RADIUS = 0.6;
  const BOUNCE_INTENSITY = 0.15;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = true;
      if (e.key === 'Escape' && viewMode === 'first') {
        setViewMode('third');
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (viewMode === 'first' && e.button === 0) isMouseDown.current = true;
    };
    const handleMouseUp = () => {
      isMouseDown.current = false;
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (viewMode === 'first' && isMouseDown.current) {
        rotation.current.yaw -= e.movementX * 0.003;
        rotation.current.pitch -= e.movementY * 0.003;
        rotation.current.pitch = Math.max(-Math.PI / 2.2, Math.min(Math.PI / 2.2, rotation.current.pitch));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    gl.domElement.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('mousemove', handleMouseMove);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      gl.domElement.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [viewMode, setViewMode, gl]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const dt = Math.min(delta, 0.1);
    const sprintActive = keys.current['shift'];
    const currentSpeed = sprintActive ? SPRINT_SPEED : WALK_SPEED;
    setIsSprinting(sprintActive);
    
    // 1. ทิศทางตามมุมกล้อง
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0; 
    forward.normalize();
    
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const moveDir = new THREE.Vector3(0, 0, 0);
    if (keys.current['w'] || keys.current['arrowup']) moveDir.add(forward);
    if (keys.current['s'] || keys.current['arrowdown']) moveDir.sub(forward);
    if (keys.current['a'] || keys.current['arrowleft']) moveDir.sub(right);
    if (keys.current['d'] || keys.current['arrowright']) moveDir.add(right);

    const moving = moveDir.length() > 0;
    setIsMoving(moving);

    if (moving) {
      moveDir.normalize().multiplyScalar(currentSpeed * dt);
      
      let nextX = groupRef.current.position.x + moveDir.x;
      let nextZ = groupRef.current.position.z + moveDir.z;
      const currentY = groupRef.current.position.y;

      // Collision Detection
      for (const obj of obstacles) {
        if (obj.id === item.id) continue;
        let isColliding = false;
        const margin = PLAYER_RADIUS;

        if (obj.type === 'building') {
          if (currentY < obj.scale * 1.5 - 0.2) {
            if (Math.abs(nextX - obj.x) < obj.scale + margin && Math.abs(nextZ - obj.z) < obj.scale + margin) isColliding = true;
          }
        } else {
          const dist = Math.sqrt((nextX - obj.x) ** 2 + (nextZ - obj.z) ** 2);
          if (dist < 1.2) isColliding = true;
        }

        if (isColliding) {
          const pushDir = new THREE.Vector3(groupRef.current.position.x - obj.x, 0, groupRef.current.position.z - obj.z).normalize();
          nextX = groupRef.current.position.x + pushDir.x * BOUNCE_INTENSITY;
          nextZ = groupRef.current.position.z + pushDir.z * BOUNCE_INTENSITY;
        }
      }

      groupRef.current.position.x = nextX;
      groupRef.current.position.z = nextZ;
      
      // หมุนตัวละครในโหมดบุคคลที่สาม
      if (viewMode === 'third') {
        const targetRotation = Math.atan2(moveDir.x, moveDir.z);
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotation, 0.15);
      }
    }

    // 2. ฟิสิกส์ (แรงโน้มถ่วงและการกระโดด)
    let targetFloorY = 0;
    for (const obj of obstacles) {
      if (obj.type === 'building' && Math.abs(groupRef.current.position.x - obj.x) < obj.scale && Math.abs(groupRef.current.position.z - obj.z) < obj.scale) {
        if (groupRef.current.position.y >= obj.scale * 1.5 - 0.4) targetFloorY = obj.scale * 1.5;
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

    // 3. Camera Sync
    const headPos = new THREE.Vector3(groupRef.current.position.x, groupRef.current.position.y + 1.8, groupRef.current.position.z);
    
    if (viewMode === 'first') {
      if (controlsRef.current) controlsRef.current.enabled = false;
      camera.position.copy(headPos);
      camera.rotation.set(rotation.current.pitch, rotation.current.yaw, 0, 'YXZ');
    } else {
      if (controlsRef.current) {
        controlsRef.current.enabled = true;
        controlsRef.current.target.lerp(headPos, 0.2);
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
        isMoving={isMoving}
        isSprinting={isSprinting}
        isGrounded={isGrounded.current}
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

  if (!mounted) return <div className="w-full h-full bg-[#E8E1F0]" />;

  return (
    <div className="w-full h-full relative bg-[#E8E1F0]">
      <Suspense fallback={null}>
        <Canvas shadows>
          <PerspectiveCamera makeDefault position={[15, 15, 15]} fov={50} />
          
          <OrbitControls 
            ref={controlsRef}
            enableDamping 
            dampingFactor={0.1}
            minDistance={5}
            maxDistance={60}
            maxPolarAngle={Math.PI / 2.1}
          />
          
          <ambientLight intensity={0.7} />
          <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} />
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
          </div>
        </div>
      </div>
    </div>
  );
}
