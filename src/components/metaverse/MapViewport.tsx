
"use client"

import React, { useState, useEffect, Suspense, useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, ContactShadows, Float, Html } from '@react-three/drei';
import { Bot, Zap, Settings, Upload, Ruler, Sun, X, RotateCw, MoveUp, Eye, EyeOff, Cpu, MousePointer2, Monitor, Palette, Share2, Camera, LayoutPanelTop, FileVideo } from 'lucide-react';
import * as THREE from 'three';
import { AvatarModel } from './AvatarModel';
import { Building, type MapItem } from './Building';
import { LedScreen } from './LedScreen';
import { Button } from '@/components/ui/button';
import { MultiplayerManager } from '@/modules/multiplayer/components/MultiplayerManager';
import { RemotePlayer } from '@/modules/multiplayer/components/RemotePlayer';
import type { PlayerTransform } from '@/modules/multiplayer/services/multiplayer.service';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

function Player({ 
  item, 
  viewMode, 
  setViewMode,
  controlsRef,
  customSettings,
  onAvatarRightClick,
  onNetworkUpdate,
  isDisabled = false
}: { 
  item: MapItem, 
  viewMode: 'third' | 'first',
  setViewMode: (mode: 'third' | 'first') => void,
  controlsRef: React.RefObject<any>,
  customSettings: { scale: number, modelUrl: string | null },
  onAvatarRightClick: () => void,
  onNetworkUpdate?: (value: PlayerTransform) => void,
  isDisabled?: boolean
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { camera, gl, scene } = useThree();
  const keys = useRef<{ [key: string]: boolean }>({});
  const velocity = useRef(new THREE.Vector3());
  const [isGrounded, setIsGrounded] = useState(true);
  
  const [isMoving, setIsMoving] = useState(false);
  const [isSprinting, setIsSprinting] = useState(false);

  const rotation = useRef({ yaw: 0, pitch: 0 });
  const isMouseDown = useRef(false);

  const GRAVITY = 0.008;
  const STEP_HEIGHT = 0.4; 

  const downRaycaster = useMemo(() => new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, -1, 0), 0, 50), []);
  const forwardRaycaster = useMemo(() => new THREE.Raycaster(new THREE.Vector3(), new THREE.Vector3(0, 0, 1), 0, 1), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isDisabled) return;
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
  }, [viewMode, setViewMode, gl, isDisabled]);

  useFrame((state, delta) => {
    if (!groupRef.current || isDisabled) {
      setIsMoving(false);
      return;
    }

    const dt = Math.min(delta, 0.1);
    const playerScale = customSettings.scale || 1;
    const walkBase = 6 * playerScale;
    const sprintBase = 12 * playerScale;
    const jumpForce = 0.22 * Math.sqrt(playerScale);
    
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

    let canMove = true;
    if (moving) {
      const horizontalMove = moveDir.clone().normalize();
      const rayOrigin = groupRef.current.position.clone().add(new THREE.Vector3(0, 0.5 * playerScale, 0));
      forwardRaycaster.set(rayOrigin, horizontalMove);
      forwardRaycaster.far = 0.6 * playerScale;

      const wallIntersects = forwardRaycaster.intersectObjects(scene.children, true);
      const validIntersects = wallIntersects.filter(hit => {
        let parent = hit.object.parent;
        while(parent) {
          if (parent === groupRef.current) return false;
          parent = parent.parent;
        }
        return hit.object.type === 'Mesh';
      });

      if (validIntersects.length > 0) {
        canMove = false;
      }
    }

    if (moving && canMove) {
      const actualMove = moveDir.clone().normalize().multiplyScalar(currentSpeed * dt);
      groupRef.current.position.x += actualMove.x;
      groupRef.current.position.z += actualMove.z;
      
      if (viewMode === 'third') {
        const targetRotation = Math.atan2(moveDir.x, moveDir.z);
        groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotation, 0.15);
      }
    }

    const downOrigin = groupRef.current.position.clone().add(new THREE.Vector3(0, 10, 0));
    downRaycaster.set(downOrigin, new THREE.Vector3(0, -1, 0));
    const floorIntersects = downRaycaster.intersectObjects(scene.children, true);
    
    const validFloors = floorIntersects.filter(hit => {
      let parent = hit.object.parent;
      while(parent) {
        if (parent === groupRef.current) return false;
        parent = parent.parent;
      }
      return hit.object.type === 'Mesh';
    });

    const currentTransform: PlayerTransform = {
      position: [groupRef.current.position.x, groupRef.current.position.y, groupRef.current.position.z],
      rotationY: groupRef.current.rotation.y,
      animation: moving ? (sprintActive ? 'run' : 'walk') : 'idle',
      timestamp: Date.now(),
    };

    onNetworkUpdate?.(currentTransform);

    let targetFloorY = 0;
    if (validFloors.length > 0) {
      const potentialFloors = validFloors.filter(f => f.point.y <= groupRef.current!.position.y + STEP_HEIGHT);
      if (potentialFloors.length > 0) {
        targetFloorY = potentialFloors[0].point.y;
      }
    }

    if (keys.current[' '] && isGrounded) {
      velocity.current.y = jumpForce;
      setIsGrounded(false);
    }

    velocity.current.y -= GRAVITY;
    groupRef.current.position.y += velocity.current.y;

    if (groupRef.current.position.y <= targetFloorY) {
      groupRef.current.position.y = targetFloorY;
      velocity.current.y = 0;
      setIsGrounded(true);
    } else {
      setIsGrounded(false);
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
    <group ref={groupRef} position={[item.x, item.y ?? 0, item.z]}>
      <AvatarModel 
        color={item.color} 
        name={item.name} 
        isUser={true} 
        visible={viewMode === 'third'}
        isMoving={isMoving}
        isSprinting={isSprinting}
        isGrounded={isGrounded}
        scale={customSettings.scale}
        modelUrl={customSettings.modelUrl}
        onDoubleClick={() => setViewMode('first')}
        onRightClick={onAvatarRightClick}
      />
    </group>
  );
}

function Cobot({ item, onRightClick }: { item: MapItem, onRightClick: (id: string) => void }) {
  if (item.visible === false) return null;

  const rotation = item.rotation ?? 0;
  const posY = item.y ?? 0;
  const scale = item.scale ?? 1;

  return (
    <group 
      position={[item.x, posY + 0.5, item.z]} 
      rotation={[0, rotation, 0]}
      scale={[scale, scale, scale]}
      onContextMenu={(e) => {
        e.stopPropagation();
        // @ts-ignore
        e.nativeEvent.preventDefault();
        onRightClick(item.id);
      }}
    >
      <Float speed={5} rotationIntensity={0.5} floatIntensity={1.5}>
        <mesh castShadow scale={[0.6, 0.6, 0.6]}>
          <boxGeometry args={[0.8, 0.8, 0.8]} />
          <meshStandardMaterial color="#f0f0f0" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.1, 0.25]} >
          <planeGeometry args={[0.4, 0.15]} />
          <meshBasicMaterial color="#3b82f6" />
        </mesh>
      </Float>
      <Html position={[0, 1.0, 0]} center>
        <div className="bg-blue-50 border-2 border-blue-200 text-blue-700 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm pointer-events-none select-none">
          <Bot className="w-3 h-3" />
          {item.name}
        </div>
      </Html>
    </group>
  );
}

function AIAgent({ 
  item, 
  onRightClick, 
  isSelected, 
  onUpdateItem 
}: { 
  item: MapItem, 
  onRightClick: (id: string) => void,
  isSelected: boolean,
  onUpdateItem: (id: string, updates: Partial<MapItem>) => void
}) {
  const [isMoving, setIsMoving] = useState(false);
  const [isGrounded, setIsGrounded] = useState(true);
  const keys = useRef<{ [key: string]: boolean }>({});
  const velocity = useRef(new THREE.Vector3());

  const GRAVITY = 0.008;
  const JUMP_FORCE = 0.2;
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isSelected) keys.current[e.key] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (isSelected) keys.current[e.key] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isSelected]);

  useFrame((state, delta) => {
    if (!isSelected || item.visible === false) {
      setIsMoving(false);
      return;
    }

    const step = 8 * delta;
    let dx = 0;
    let dz = 0;
    let changed = false;

    if (keys.current['8']) { dz -= step; changed = true; }
    if (keys.current['5']) { dz += step; changed = true; }
    if (keys.current['4']) { dx -= step; changed = true; }
    if (keys.current['6']) { dx += step; changed = true; }

    setIsMoving(dx !== 0 || dz !== 0);

    let newX = item.x + dx;
    let newZ = item.z + dz;
    let newY = item.y ?? 0;
    let newRotation = item.rotation ?? 0;

    if (dx !== 0 || dz !== 0) {
      const targetRotation = Math.atan2(dx, dz);
      newRotation = THREE.MathUtils.lerp(newRotation, targetRotation, 0.15);
      changed = true;
    }

    if (keys.current['0'] && isGrounded) {
      velocity.current.y = JUMP_FORCE;
      setIsGrounded(false);
      changed = true;
    }

    velocity.current.y -= GRAVITY;
    newY += velocity.current.y;

    if (newY <= 0) {
      newY = 0;
      velocity.current.y = 0;
      setIsGrounded(true);
    } else {
      setIsGrounded(false);
    }

    if (keys.current['9']) { newY += step; changed = true; }
    if (keys.current['7']) { newY -= step; changed = true; }

    if (changed || !isGrounded) {
      onUpdateItem(item.id, { 
        x: newX, 
        y: newY, 
        z: newZ,
        rotation: newRotation
      });
    }
  });

  if (item.visible === false) return null;

  const posY = item.y ?? 0;
  const scale = item.scale ?? 1;
  const currentRotation = item.rotation ?? 0;

  return (
    <group 
      position={[item.x, posY, item.z]} 
      rotation={[0, currentRotation, 0]}
      scale={[scale, scale, scale]}
      onContextMenu={(e) => {
        e.stopPropagation();
        // @ts-ignore
        e.nativeEvent.preventDefault();
        onRightClick(item.id);
      }}
    >
      <AvatarModel 
        color={item.color} 
        name={item.name} 
        visible={true} 
        modelUrl={item.modelUrl} 
        isMoving={isMoving}
        isGrounded={isGrounded}
      />
      <Html position={[0, 2.5, 0]} center>
        <div className="bg-orange-50 border-2 border-orange-200 text-orange-700 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm pointer-events-none select-none">
          <Cpu className="w-3 h-3" />
          AI Agent: {item.name}
        </div>
      </Html>
    </group>
  );
}

interface MapViewportProps {
  roomId: string;
  items: MapItem[];
  onUpdateItem: (id: string, updates: Partial<MapItem>) => void;
  selectedItemId?: string | null;
  onSelectItem?: (id: string | null) => void;
  onUploadAsset?: (itemId: string, file: File) => Promise<string>;
}

export function MapViewport({ roomId, items, onUpdateItem, selectedItemId, onSelectItem, onUploadAsset }: MapViewportProps) {
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<'third' | 'first'>('third');
  const [isCustomizingAvatar, setIsCustomizingAvatar] = useState(false);
  const [avatarSettings, setAvatarSettings] = useState({
    scale: 1,
    modelUrl: null as string | null
  });
  
  const controlsRef = useRef<any>(null);
  
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!selectedItemId || selectedItemId === '2') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      const step = 0.2;
      const rotStep = Math.PI / 18;
      const key = e.key.toLowerCase();
      const currentItem = items.find(i => i.id === selectedItemId);
      if (!currentItem) return;

      if (currentItem.type === 'ai_agent' && ['8','4','5','6','9','7','0'].includes(key)) return;

      let newX = currentItem.x;
      let newZ = currentItem.z;
      let newY = currentItem.y ?? 0;
      let newRot = currentItem.rotation || 0;
      let changed = false;

      if (key === 'w') { newZ -= step; changed = true; }
      if (key === 's') { newZ += step; changed = true; }
      if (key === 'a') { newX -= step; changed = true; }
      if (key === 'd') { newX += step; changed = true; }
      if (key === 'e') { newY += step; changed = true; }
      if (key === 'q') { newY -= step; changed = true; }

      if (key === '+' || key === '=') { newRot += rotStep; changed = true; }
      if (key === '-') { newRot -= rotStep; changed = true; }

      if (changed) {
        onUpdateItem(selectedItemId, { x: newX, y: newY, z: newZ, rotation: newRot });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedItemId, items, onUpdateItem]);

  const handleAvatarModelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const url = onUploadAsset ? await onUploadAsset('2', file) : URL.createObjectURL(file);
      setAvatarSettings(prev => ({ ...prev, modelUrl: url }));
      toast({
        title: "Avatar Updated",
        description: "Custom 3D model loaded successfully.",
      });
    } catch (error) {
      console.error('[avatar] upload failed', error);
      toast({
        title: "Upload Failed",
        description: "The avatar model could not be uploaded.",
      });
    }
  };

  const handleModelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedItemId) return;

    try {
      const url = onUploadAsset ? await onUploadAsset(selectedItemId, file) : URL.createObjectURL(file);
      const extension = file.name.split('.').pop()?.toLowerCase();
      onUpdateItem(selectedItemId, { modelUrl: url, modelFormat: extension || undefined });
      toast({
        title: "Model Updated",
        description: `Custom model applied to ${activeItem?.type === 'ai_agent' ? 'AI Agent' : 'Building'}.`,
      });
    } catch (error) {
      console.error('[model] upload failed', error);
      toast({
        title: "Upload Failed",
        description: "The model could not be uploaded.",
      });
    }
  };

  const handleMediaFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && selectedItemId) {
      const url = URL.createObjectURL(file);
      onUpdateItem(selectedItemId, { mediaUrl: url, mediaSource: 'file' });
      toast({
        title: "Media Uploaded",
        description: "Your file is now playing on the screen.",
      });
    }
  };

  const activeItem = items.find(i => i.id === selectedItemId);
  const localAvatarItem = items.find((item) => item.id === '2');
  const initialTransform = useMemo<PlayerTransform>(() => ({
    position: [localAvatarItem?.x ?? 0, localAvatarItem?.y ?? 0, localAvatarItem?.z ?? 0],
    rotationY: localAvatarItem?.rotation ?? 0,
    animation: 'idle',
    timestamp: Date.now(),
  }), [localAvatarItem?.x, localAvatarItem?.y, localAvatarItem?.z, localAvatarItem?.rotation]);
  const localName = useMemo(() => localAvatarItem?.name ?? 'Local Player', [localAvatarItem?.name]);
  const localColor = useMemo(() => localAvatarItem?.color ?? '#7c3aed', [localAvatarItem?.color]);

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

          <MultiplayerManager
            roomId={roomId}
            localName={localName}
            localColor={localColor}
            initialTransform={initialTransform}
          >
            {({ remotePlayers, sendTransform, getTransformRef }) => (
              <>
                {items.map((item) => {
                  if (item.type === 'baseplate') {
                    if (item.visible === false) return null;
                    const baseSize = 300 * item.scale;
                    return (
                      <group 
                        key={item.id} 
                        onContextMenu={(e) => {
                          e.stopPropagation();
                          // @ts-ignore
                          e.nativeEvent.preventDefault();
                          onSelectItem?.(item.id);
                        }}
                      >
                        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[item.x, item.y ?? -0.01, item.z]} receiveShadow>
                          <planeGeometry args={[baseSize, baseSize]} />
                          <meshStandardMaterial color={item.color} />
                        </mesh>
                        <gridHelper args={[baseSize, baseSize / 2, "#d1d5db", "#f3f4f6"]} position={[item.x, item.y ?? 0, item.z]} />
                      </group>
                    );
                  }

                  if (item.id === '2') {
                    return (
                      <Player 
                        key={item.id} 
                        item={item} 
                        viewMode={viewMode}
                        setViewMode={setViewMode}
                        controlsRef={controlsRef}
                        customSettings={avatarSettings}
                        isDisabled={!!selectedItemId && selectedItemId !== '2' || isCustomizingAvatar}
                        onAvatarRightClick={() => {
                          onSelectItem?.('2');
                          setIsCustomizingAvatar(true);
                        }}
                        onNetworkUpdate={sendTransform}
                      />
                    );
                  }

                  if (item.type === 'building') {
                    return (
                      <Building 
                        key={item.id} 
                        item={item} 
                        onRightClick={(id) => {
                          setIsCustomizingAvatar(false);
                          onSelectItem?.(id);
                        }} 
                      />
                    );
                  }

                  if (item.type === 'avatar') {
                    return item.visible !== false ? (
                      <group key={item.id} position={[item.x, item.y ?? 0, item.z]}>
                        <AvatarModel color={item.color} name={item.name} />
                      </group>
                    ) : null;
                  }

                  if (item.type === 'robot') {
                    return (
                      <Cobot 
                        key={item.id} 
                        item={item} 
                        onRightClick={(id) => {
                          setIsCustomizingAvatar(false);
                          onSelectItem?.(id);
                        }}
                      />
                    );
                  }

                  if (item.type === 'ai_agent') {
                    return (
                      <AIAgent 
                        key={item.id} 
                        item={item} 
                        isSelected={selectedItemId === item.id}
                        onUpdateItem={onUpdateItem}
                        onRightClick={(id) => {
                          setIsCustomizingAvatar(false);
                          onSelectItem?.(id);
                        }}
                      />
                    );
                  }

                  if (item.type === 'led_screen') {
                    return (
                      <LedScreen 
                        key={item.id} 
                        item={item} 
                        onRightClick={(id) => {
                          setIsCustomizingAvatar(false);
                          onSelectItem?.(id);
                        }}
                      />
                    );
                  }

                  return null;
                })}

          {remotePlayers.map((player) => {
            const transformRef = getTransformRef(player.socketId);
            return <RemotePlayer key={player.socketId} player={player} transformRef={transformRef} />;
          })}
              </>
            )}
          </MultiplayerManager>

          <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={100} blur={2} far={10} />
        </Canvas>
      </Suspense>

      {(isCustomizingAvatar || (selectedItemId && (selectedItemId !== '2'))) && (
        <div className="absolute bottom-24 right-6 w-80 z-50 animate-in fade-in slide-in-from-right-4">
          <Card className="rounded-3xl shadow-2xl border-2 backdrop-blur-xl bg-card/95 overflow-hidden max-h-[70vh] flex flex-col">
            <CardHeader className="p-4 border-b flex flex-row items-center justify-between shrink-0">
              <CardTitle className="text-lg font-headline font-bold flex items-center gap-2">
                {isCustomizingAvatar && selectedItemId === '2' ? (
                  <><Settings className="w-5 h-5 text-primary" /> Avatar Settings</>
                ) : (
                  <><Settings className={cn("w-5 h-5", 
                    activeItem?.type === 'robot' ? 'text-secondary' : 
                    activeItem?.type === 'ai_agent' ? 'text-orange-500' : 
                    activeItem?.type === 'led_screen' ? 'text-purple-500' : 'text-primary'
                  )} /> Settings -{activeItem?.name}-</>
                )}
              </CardTitle>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 rounded-full"
                onClick={() => {
                  setIsCustomizingAvatar(false);
                  onSelectItem?.(null);
                }}
              >
                <X className="w-4 h-4" />
              </Button>
            </CardHeader>
            <CardContent className="p-5 space-y-6 overflow-y-auto">
              {isCustomizingAvatar && selectedItemId === '2' ? (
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
                    <Label className="flex items-center gap-2 font-bold"><Upload className="w-4 h-4 text-primary" /> Avatar Model (.GLB, .FBX, .OBJ, .STL)</Label>
                    <input type="file" accept=".glb,.gltf,.fbx,.obj,.stl" onChange={handleAvatarModelUpload} className="hidden" id="avatar-upload-panel" />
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
                      <Label className="flex items-center gap-2 font-bold"><Ruler className="w-4 h-4 text-primary" /> Scale</Label>
                      <div className="flex items-center gap-1">
                        <Input 
                          type="number" 
                          value={activeItem?.scale || 1} 
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val) && selectedItemId) onUpdateItem(selectedItemId, { scale: val });
                          }}
                          className="w-16 h-7 text-xs px-1 text-center font-mono font-bold"
                          step="0.1"
                        />
                        <span className="text-[10px] font-bold">x</span>
                      </div>
                    </div>
                    <Slider 
                      value={[activeItem?.scale ?? 1]} 
                      onValueChange={(v) => selectedItemId && onUpdateItem(selectedItemId, { scale: v[0] })}
                      min={0.5} max={10} step={0.1}
                    />
                  </div>
                  
                  {activeItem?.type === 'led_screen' && (
                    <>
                      <div className="space-y-4">
                        <Label className="flex items-center gap-2 font-bold text-purple-600 uppercase text-[10px] tracking-widest">
                          <LayoutPanelTop className="w-4 h-4" /> Screen Shape
                        </Label>
                        <div className="grid grid-cols-2 gap-2">
                          {[
                            { id: 'square', label: 'Square' },
                            { id: 'circle', label: 'Circle' },
                            { id: 'sphere', label: 'Sphere' },
                            { id: 'curve', label: 'Curve' }
                          ].map((shape) => (
                            <Button 
                              key={shape.id}
                              variant={activeItem.shape === shape.id ? "default" : "outline"}
                              className={cn(
                                "h-11 rounded-xl text-xs font-bold transition-all",
                                activeItem.shape === shape.id && "bg-purple-600 hover:bg-purple-700 shadow-lg shadow-purple-200"
                              )}
                              onClick={() => selectedItemId && onUpdateItem(selectedItemId, { shape: shape.id as any })}
                            >
                              {shape.label}
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <Label className="flex items-center gap-2 font-bold text-purple-600 uppercase text-[10px] tracking-widest">
                          <Share2 className="w-4 h-4" /> Media Source
                        </Label>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="relative">
                            <input 
                              type="file" 
                              accept="image/png, image/jpeg, video/mp4" 
                              onChange={handleMediaFileUpload} 
                              className="hidden" 
                              id="media-file-upload" 
                            />
                            <label htmlFor="media-file-upload" className="w-full">
                              <Button 
                                asChild
                                variant={activeItem.mediaSource === 'file' ? "default" : "outline"}
                                className="flex flex-col h-16 gap-1 rounded-xl w-full cursor-pointer"
                              >
                                <div>
                                  <FileVideo className="w-4 h-4" />
                                  <span className="text-[10px]">Media File</span>
                                </div>
                              </Button>
                            </label>
                          </div>
                          <Button 
                            variant={activeItem.mediaSource === 'webcam' ? "default" : "outline"}
                            className="flex flex-col h-16 gap-1 rounded-xl"
                            onClick={() => selectedItemId && onUpdateItem(selectedItemId, { mediaSource: 'webcam' })}
                          >
                            <Camera className="w-4 h-4" />
                            <span className="text-[10px]">Webcam</span>
                          </Button>
                          <Button 
                            variant={activeItem.mediaSource === 'share' ? "default" : "outline"}
                            className="col-span-2 flex flex-row h-12 gap-2 rounded-xl"
                            onClick={() => selectedItemId && onUpdateItem(selectedItemId, { mediaSource: 'share' })}
                          >
                            <Monitor className="w-4 h-4" />
                            <span className="text-[10px]">Share Screen</span>
                          </Button>
                        </div>
                      </div>
                    </>
                  )}

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="flex items-center gap-2 font-bold"><Sun className="w-4 h-4 text-primary" /> Brightness / Visibility</Label>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg text-muted-foreground hover:bg-primary/10 hover:text-primary mr-1"
                          onClick={() => selectedItemId && onUpdateItem(selectedItemId, { visible: activeItem?.visible === false ? true : false })}
                        >
                          {activeItem?.visible === false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </Button>
                        <Input 
                          type="number" 
                          value={activeItem?.intensity || 1} 
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (!isNaN(val) && selectedItemId) onUpdateItem(selectedItemId, { intensity: val });
                          }}
                          className="w-16 h-7 text-xs px-1 text-center font-mono font-bold"
                          step="0.1"
                        />
                        <span className="text-[10px] font-bold">x</span>
                      </div>
                    </div>
                    <Slider 
                      value={[activeItem?.intensity ?? 1]} 
                      onValueChange={(v) => selectedItemId && onUpdateItem(selectedItemId, { intensity: v[0] })}
                      min={0} max={5} step={0.1}
                    />
                  </div>

                  <div className="space-y-4">
                    <Label className="flex items-center gap-2 font-bold"><Palette className="w-4 h-4 text-primary" /> Color / Theme</Label>
                    <div className="grid grid-cols-5 gap-2">
                      {['#a855f7', '#3b82f6', '#10b981', '#f59e0b', '#ef4444'].map(c => (
                        <button 
                          key={c}
                          className={cn(
                            "w-full aspect-square rounded-lg border-2 transition-transform active:scale-90",
                            activeItem?.color === c ? 'border-primary scale-110 shadow-lg' : 'border-transparent'
                          )}
                          style={{ backgroundColor: c }}
                          onClick={() => selectedItemId && onUpdateItem(selectedItemId, { color: c })}
                        />
                      ))}
                    </div>
                  </div>

                  {(activeItem?.type === 'building' || activeItem?.type === 'ai_agent') && (
                    <div className="space-y-4">
                      <Label className="flex items-center gap-2 font-bold">
                        <Upload className="w-4 h-4 text-primary" /> 
                        {activeItem.type === 'ai_agent' ? 'Robot Model (.GLB, .FBX, .OBJ, .STL)' : 'Custom Model (.GLB, .FBX, .OBJ, .STL)'}
                      </Label>
                      <input 
                        type="file" 
                        accept=".glb,.gltf,.fbx,.obj,.stl"
                        onChange={handleModelUpload} 
                        className="hidden" 
                        id="model-upload-panel" 
                      />
                      <label htmlFor="model-upload-panel" className="flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-4 hover:bg-muted/50 cursor-pointer transition-all">
                        <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                        <span className="text-xs font-medium">Upload Model Asset</span>
                      </label>
                    </div>
                  )}

                  <Button 
                    onClick={() => onSelectItem?.(null)} 
                    className="w-full rounded-xl bg-secondary hover:bg-secondary/90 text-white mt-4"
                  >
                    Close Panel
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      <div className="absolute bottom-4 left-4 flex flex-col gap-2 pointer-events-none">
        <div className="bg-card/90 backdrop-blur-md border-2 rounded-2xl p-4 shadow-2xl flex flex-col gap-2 pointer-events-auto">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-b-2 border-primary/10 pb-1 mb-1">Navigation</div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            {activeItem?.type === 'ai_agent' ? (
              <>
                <div className="flex items-center gap-2 text-[11px] font-medium">
                  <div className="flex gap-1">
                    <kbd className="bg-muted px-1.5 py-0.5 rounded border-2 shadow-sm text-[10px] min-w-[20px] text-center">8</kbd>
                    <kbd className="bg-muted px-1.5 py-0.5 rounded border-2 shadow-sm text-[10px] min-w-[20px] text-center">4</kbd>
                    <kbd className="bg-muted px-1.5 py-0.5 rounded border-2 shadow-sm text-[10px] min-w-[20px] text-center">5</kbd>
                    <kbd className="bg-muted px-1.5 py-0.5 rounded border-2 shadow-sm text-[10px] min-w-[20px] text-center">6</kbd>
                  </div>
                  <span className="text-orange-600 font-bold">AI Move</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-medium">
                  <kbd className="bg-muted px-3 py-0.5 rounded border-2 shadow-sm text-[10px] min-w-[20px] text-center">0</kbd>
                  <span className="text-orange-600 font-bold">AI Jump</span>
                </div>
              </>
            ) : (
              <>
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
              </>
            )}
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
