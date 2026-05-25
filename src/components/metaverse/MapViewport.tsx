
"use client"

import React, { useState, useEffect, Suspense, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Float, Html } from '@react-three/drei';
import { Bot, Zap, Settings, Upload, Ruler, Sun, X } from 'lucide-react';
import * as THREE from 'three';
import { AvatarModel } from './AvatarModel';
import { Building, type MapItem } from './Building';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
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

  // Constants
  const GRAVITY = 0.008;
  const BOUNCE_INTENSITY = 0.05;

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
    
    // Scale movement speed based on player scale
    const playerScale = customSettings.scale || 1;
    const walkBase = 6 * playerScale;
    const sprintBase = 12 * playerScale;
    const jumpForce = 0.22 * Math.sqrt(playerScale); // Jump height scaling
    
    const sprintActive = keys.current['shift'];
    const currentSpeed = sprintActive ? sprintBase : walkBase;
    setIsSprinting(sprintActive);
    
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

    const playerRadius = 0.6 * playerScale;

    if (moving) {
      moveDir.normalize().multiplyScalar(currentSpeed * dt);
      
      let nextX = groupRef.current.position.x + moveDir.x;
      let nextZ = groupRef.current.position.z + moveDir.z;
      const currentY = groupRef.current.position.y;

      // Improved collision against obstacles
      for (const obj of obstacles) {
        if (obj.id === item.id) continue;
        
        let isColliding = false;
        const margin = playerRadius;

        if (obj.type === 'building') {
          // Default Building logic: block movement if it's the primitive box (no modelUrl)
          // If modelUrl exists, we ALLOW entering (no horizontal blocking)
          if (!obj.modelUrl) {
            const halfSize = obj.scale; 
            const height = obj.scale * 1.5;

            // Check if player's current height is within building height range
            if (currentY < height - 0.2) {
              if (Math.abs(nextX - obj.x) < halfSize + margin && 
                  Math.abs(nextZ - obj.z) < halfSize + margin) {
                isColliding = true;
              }
            }
          }
        } else if (obj.type === 'robot' || obj.type === 'avatar') {
          // Simple sphere collision for other entities
          const dist = Math.sqrt((nextX - obj.x) ** 2 + (nextZ - obj.z) ** 2);
          if (dist < 1.2 * (obj.scale || 1) + margin) isColliding = true;
        }

        if (isColliding) {
          // Simple bounce/push-back
          const pushDir = new THREE.Vector3(groupRef.current.position.x - obj.x, 0, groupRef.current.position.z - obj.z).normalize();
          nextX = groupRef.current.position.x + pushDir.x * BOUNCE_INTENSITY;
          nextZ = groupRef.current.position.z + pushDir.z * BOUNCE_INTENSITY;
          moveDir.set(0, 0, 0);
        }
      }

      groupRef.current.position.x = nextX;
      groupRef.current.position.z = nextZ;
      
      if (viewMode === 'third') {
        const targetRotation = Math.atan2(moveDir.x, moveDir.z);
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotation, 0.15);
      }
    }

    // Ground & Floor Logic (Standing on buildings / rooftops)
    let targetFloorY = 0;
    for (const obj of obstacles) {
      if (obj.type === 'building') {
        const halfSize = obj.scale;
        const height = obj.scale * 1.5;
        // If within building bounds horizontally
        if (Math.abs(groupRef.current.position.x - obj.x) < halfSize && 
            Math.abs(groupRef.current.position.z - obj.z) < halfSize) {
          
          // If we are above the building, treat the top surface as a floor
          if (groupRef.current.position.y >= height - 0.4) {
            targetFloorY = height;
          }
          // Note: If inside a custom model (modelUrl), targetFloorY remains 0 (ground)
          // letting the player walk on the ground inside the house.
        }
      }
    }

    if (keys.current[' '] && isGrounded.current) {
      velocity.current.y = jumpForce;
      isGrounded.current = false;
    }

    velocity.current.y -= GRAVITY;
    groupRef.current.position.y += velocity.current.y;

    if (groupRef.current.position.y <= targetFloorY) {
      groupRef.current.position.y = targetFloorY;
      velocity.current.y = 0;
      isGrounded.current = true;
    }

    const headHeight = 1.8 * playerScale;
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

interface MapViewportProps {
  items: MapItem[];
  onUpdateItem: (id: string, updates: Partial<MapItem>) => void;
}

export function MapViewport({ items, onUpdateItem }: MapViewportProps) {
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'third' | 'first'>('third');
  const [isCustomizingAvatar, setIsCustomizingAvatar] = useState(false);
  const [editingBuildingId, setEditingBuildingId] = useState<string | null>(null);
  const [avatarSettings, setAvatarSettings] = useState({
    scale: 1,
    modelUrl: null as string | null
  });
  
  const controlsRef = useRef<any>(null);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleAvatarModelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setAvatarSettings(prev => ({ ...prev, modelUrl: url }));
      toast({
        title: "Avatar Updated",
        description: "Custom 3D model loaded successfully.",
      });
    }
  };

  const handleBuildingModelUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && editingBuildingId) {
      const url = URL.createObjectURL(file);
      onUpdateItem(editingBuildingId, { modelUrl: url });
      toast({
        title: "Building Model Updated",
        description: "FBX model applied to building.",
      });
    }
  };

  const activeBuilding = items.find(i => i.id === editingBuildingId);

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
            maxDistance={80}
            maxPolarAngle={Math.PI / 2.1}
          />
          <ambientLight intensity={0.7} />
          <directionalLight position={[10, 20, 10]} intensity={1.2} castShadow shadow-mapSize={[1024, 1024]} />
          <Environment preset="city" />

          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
            <planeGeometry args={[300, 300]} />
            <meshStandardMaterial color="#f8f9fa" />
          </mesh>
          <gridHelper args={[300, 150, "#d1d5db", "#f3f4f6"]} position={[0, 0, 0]} />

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
                onAvatarRightClick={() => {
                  setEditingBuildingId(null);
                  setIsCustomizingAvatar(true);
                }}
              />
            );
            if (item.type === 'building') return (
              <Building 
                key={item.id} 
                item={item} 
                onRightClick={(id) => {
                  setIsCustomizingAvatar(false);
                  setEditingBuildingId(id);
                }} 
              />
            );
            if (item.type === 'avatar') return <group key={item.id} position={[item.x, 0, item.z]}><AvatarModel color={item.color} name={item.name} /></group>;
            if (item.type === 'robot') return <Robot key={item.id} item={item} />;
            return null;
          })}

          <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={100} blur={2} far={10} />
        </Canvas>
      </Suspense>

      {/* Floating Customization Panel (Bottom-Right) */}
      {(isCustomizingAvatar || editingBuildingId) && (
        <div className="absolute bottom-24 right-6 w-80 z-50 animate-in fade-in slide-in-from-right-4">
          <Card className="rounded-3xl shadow-2xl border-2 backdrop-blur-xl bg-card/95 overflow-hidden">
            <CardHeader className="p-4 border-b flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-headline font-bold flex items-center gap-2">
                {isCustomizingAvatar ? (
                  <><Settings className="w-5 h-5 text-primary" /> Avatar Settings</>
                ) : (
                  <><Settings className="w-5 h-5 text-secondary" /> Edit {activeBuilding?.name}</>
                )}
              </CardTitle>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 rounded-full"
                onClick={() => {
                  setIsCustomizingAvatar(false);
                  setEditingBuildingId(null);
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="p-5 space-y-6">
              {isCustomizingAvatar ? (
                <>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="flex items-center gap-2 font-bold"><Ruler className="w-4 h-4 text-primary" /> Scale</Label>
                      <div className="flex items-center gap-1">
                        <Input 
                          type="number" 
                          value={avatarSettings.scale} 
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val)) setAvatarSettings(prev => ({ ...prev, scale: val }));
                          }}
                          className="w-16 h-7 text-xs px-1 text-center font-mono font-bold"
                          step="0.1"
                        />
                        <span className="text-[10px] font-bold">x</span>
                      </div>
                    </div>
                    <Slider 
                      value={[avatarSettings.scale]} 
                      onValueChange={(v) => setAvatarSettings(prev => ({ ...prev, scale: v[0] }))}
                      min={0.5} max={3} step={0.1}
                    />
                  </div>
                  <div className="space-y-4">
                    <Label className="flex items-center gap-2 font-bold"><Upload className="w-4 h-4 text-primary" /> Avatar Model (.GLB)</Label>
                    <input type="file" accept=".glb,.gltf" onChange={handleAvatarModelUpload} className="hidden" id="avatar-upload-panel" />
                    <label htmlFor="avatar-upload-panel" className="flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-4 hover:bg-muted/50 cursor-pointer transition-all">
                      <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                      <span className="text-xs font-medium">Choose Model</span>
                    </label>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="flex items-center gap-2 font-bold"><Ruler className="w-4 h-4 text-secondary" /> Scale</Label>
                      <div className="flex items-center gap-1">
                        <Input 
                          type="number" 
                          value={activeBuilding?.scale || 1} 
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val) && editingBuildingId) onUpdateItem(editingBuildingId, { scale: val });
                          }}
                          className="w-16 h-7 text-xs px-1 text-center font-mono font-bold"
                          step="0.1"
                        />
                        <span className="text-[10px] font-bold">x</span>
                      </div>
                    </div>
                    <Slider 
                      value={[activeBuilding?.scale ?? 1]} 
                      onValueChange={(v) => editingBuildingId && onUpdateItem(editingBuildingId, { scale: v[0] })}
                      min={0.5} max={10} step={0.1}
                    />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="flex items-center gap-2 font-bold"><Sun className="w-4 h-4 text-secondary" /> Brightness</Label>
                      <div className="flex items-center gap-1">
                        <Input 
                          type="number" 
                          value={activeBuilding?.intensity || 1} 
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val) && editingBuildingId) onUpdateItem(editingBuildingId, { intensity: val });
                          }}
                          className="w-16 h-7 text-xs px-1 text-center font-mono font-bold"
                          step="0.1"
                        />
                        <span className="text-[10px] font-bold">x</span>
                      </div>
                    </div>
                    <Slider 
                      value={[activeBuilding?.intensity ?? 1]} 
                      onValueChange={(v) => editingBuildingId && onUpdateItem(editingBuildingId, { intensity: v[0] })}
                      min={0} max={5} step={0.1}
                    />
                  </div>
                  <div className="space-y-4">
                    <Label className="flex items-center gap-2 font-bold"><Upload className="w-4 h-4 text-secondary" /> Custom Model (.FBX)</Label>
                    <input type="file" accept=".fbx" onChange={handleBuildingModelUpload} className="hidden" id="building-upload-panel" />
                    <label htmlFor="building-upload-panel" className="flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-4 hover:bg-muted/50 cursor-pointer transition-all">
                      <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                      <span className="text-xs font-medium">Upload FBX Asset</span>
                    </label>
                  </div>
                  <Button 
                    onClick={() => setEditingBuildingId(null)} 
                    className="w-full rounded-xl bg-secondary hover:bg-secondary/90 text-white"
                  >
                    Close Panel
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Controls Help */}
      <div className="absolute bottom-4 left-4 flex flex-col gap-2 pointer-events-none">
        <div className="bg-card/90 backdrop-blur-md border-2 rounded-2xl p-4 shadow-2xl flex flex-col gap-2 pointer-events-auto">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b-2 border-primary/10 pb-1 mb-1">Navigation</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <div className="flex gap-1">
                <kbd className="bg-muted px-1.5 py-0.5 rounded border-2 shadow-sm text-[10px] min-w-[20px] text-center">W</kbd>
                <kbd className="bg-muted px-1.5 py-0.5 rounded border-2 shadow-sm text-[10px] min-w-[20px] text-center">A</kbd>
                <kbd className="bg-muted px-1.5 py-0.5 rounded border-2 shadow-sm text-[10px] min-w-[20px] text-center">S</kbd>
                <kbd className="bg-muted px-1.5 py-0.5 rounded border-2 shadow-sm text-[10px] min-w-[20px] text-center">D</kbd>
              </div>
              <span className="text-muted-foreground">Move</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <kbd className="bg-muted px-4 py-0.5 rounded border-2 shadow-sm text-[10px] text-center">Space</kbd>
              <span className="text-muted-foreground">Jump</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-medium">
              <span className="text-secondary font-bold">Right Click</span>
              <span className="text-muted-foreground">Edit Item</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
