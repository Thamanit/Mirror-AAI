"use client"

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Float, Html } from '@react-three/drei';
import { Bot, Zap, Settings, Upload, Ruler } from 'lucide-react';
import * as THREE from 'three';
import { AvatarModel } from './AvatarModel';
import { Building, type MapItem } from './Building';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';

function Player({ 
  item, 
  obstacles, 
  viewMode, 
  setViewMode,
  controlsRef,
  customSettings,
  onAvatarRightClick
}: { 
  item: MapItem, 
  obstacles: MapItem[],
  viewMode: 'third' | 'first',
  setViewMode: (mode: 'third' | 'first') => void,
  controlsRef: React.RefObject<any>,
  customSettings: { scale: number, modelUrl: string | null },
  onAvatarRightClick: () => void
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();
  const keys = useRef<{ [key: string]: boolean }>({});
  const velocity = useRef(new THREE.Vector3());
  const isGrounded = useRef(true);
  
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);

  const rotation = useRef({ yaw: 0, pitch: 0 });
  const isMouseDown = useRef(false);

  const JUMP_FORCE = 0.22;
  const GRAVITY = 0.008;
  const WALK_SPEED = 6;
  const SPRINT_SPEED = 12;
  const PLAYER_RADIUS = 0.6 * customSettings.scale;
  const BOUNCE_INTENSITY = 0.15;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = true;
      if (e.key === 'Escape' && viewMode === 'first') setViewMode('third');
    };
    const handleKeyUp = (e: KeyboardEvent) => keys.current[e.key.toLowerCase()] = false;

    const handleMouseDown = (e: MouseEvent) => {
      if (viewMode === 'first' && e.button === 0) isMouseDown.current = true;
    };
    const handleMouseUp = () => isMouseDown.current = false;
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
    
    // Manual FPS Movement direction calculation
    const forward = new THREE.Vector3();
    camera.getWorldDirection(forward);
    forward.y = 0; 
    forward.normalize();
    
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const moveDir = new THREE.Vector3(0, 0, 0);
    if (keys.current['w']) moveDir.add(forward);
    if (keys.current['s']) moveDir.sub(forward);
    if (keys.current['a']) moveDir.sub(right);
    if (keys.current['d']) moveDir.add(right);

    const moving = moveDir.length() > 0;
    setIsMoving(moving);

    if (moving) {
      moveDir.normalize().multiplyScalar(currentSpeed * dt);
      
      let nextX = groupRef.current.position.x + moveDir.x;
      let nextZ = groupRef.current.position.z + moveDir.z;
      const currentY = groupRef.current.position.y;

      // Basic Collision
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
      
      // Update orientation in third person only to prevent FPS jitter
      if (viewMode === 'third') {
        const targetRotation = Math.atan2(moveDir.x, moveDir.z);
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotation, 0.15);
      }
    }

    // Gravity and Jumping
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
    }

    // Sync camera
    const headHeight = 1.8 * customSettings.scale;
    const headPos = new THREE.Vector3(groupRef.current.position.x, groupRef.current.position.y + headHeight, groupRef.current.position.z);
    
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
        scale={customSettings.scale}
        modelUrl={customSettings.modelUrl}
        onDoubleClick={() => setViewMode('first')}
        onRightClick={onAvatarRightClick}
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
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'third' | 'first'>('third');
  const [isCustomizing, setIsCustomizing] = useState(false);
  const [avatarSettings, setAvatarSettings] = useState({
    scale: 1,
    modelUrl: null as string | null
  });
  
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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatarSettings(prev => ({ ...prev, modelUrl: url }));
      toast({
        title: "Model Updated",
        description: "Your custom 3D avatar has been loaded.",
      });
    }
  };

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

          {/* Ground */}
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
                customSettings={avatarSettings}
                onAvatarRightClick={() => setIsCustomizing(true)}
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

      {/* Avatar Customization Dialog */}
      <Dialog open={isCustomizing} onOpenChange={setIsCustomizing}>
        <DialogContent className="rounded-3xl sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-2xl font-headline">
              <Settings className="w-6 h-6 text-primary" />
              Customize Avatar
            </DialogTitle>
            <DialogDescription>
              Adjust your avatar's scale and upload custom 3D models.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-6 py-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="flex items-center gap-2">
                  <Ruler className="w-4 h-4" /> Avatar Scale
                </Label>
                <span className="text-sm font-bold font-mono text-primary">{avatarSettings.scale.toFixed(1)}x</span>
              </div>
              <Slider 
                value={[avatarSettings.scale]} 
                onValueChange={(v) => setAvatarSettings(prev => ({ ...prev, scale: v[0] }))}
                min={0.5}
                max={3}
                step={0.1}
              />
            </div>

            <div className="space-y-4">
              <Label className="flex items-center gap-2">
                <Upload className="w-4 h-4" /> 3D Model (.GLB / .GLTF)
              </Label>
              <div className="relative">
                <input 
                  type="file" 
                  accept=".glb,.gltf" 
                  onChange={handleFileUpload}
                  className="hidden" 
                  id="avatar-upload"
                />
                <label 
                  htmlFor="avatar-upload"
                  className="flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-6 hover:bg-muted/50 cursor-pointer transition-colors"
                >
                  <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                  <span className="text-sm font-medium">Click to upload 3D model</span>
                  <p className="text-[10px] text-muted-foreground mt-1">GLTF or GLB files with animations supported</p>
                </label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => setIsCustomizing(false)} className="w-full rounded-xl">Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Controls Help */}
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
              <span className="text-primary font-bold">Right Click</span>
              <span className="text-muted-foreground">Customize</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}