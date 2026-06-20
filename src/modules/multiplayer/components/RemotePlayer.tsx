"use client";

import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { AvatarModel } from '@/components/metaverse/AvatarModel';
import type { PlayerTransform, RemotePlayerState } from '@/modules/multiplayer/services/multiplayer.service';

interface RemotePlayerProps {
  player: RemotePlayerState;
  transformRef?: React.MutableRefObject<PlayerTransform>;
}

export function RemotePlayer({ player, transformRef }: RemotePlayerProps) {
  const rootRef = useRef<THREE.Group>(null);
  const targetPosition = useMemo(
    () => new THREE.Vector3(...player.transform.position),
    [player.transform.position]
  );
  const lerpAlpha = 0.15;

  useEffect(() => {
    if (rootRef.current) {
      rootRef.current.position.set(...player.transform.position);
      rootRef.current.rotation.y = player.transform.rotationY;
    }
  }, [player.transform.position, player.transform.rotationY]);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    const next = transformRef?.current ?? player.transform;
    targetPosition.set(...next.position);
    rootRef.current.position.lerp(targetPosition, Math.min(delta * 12, lerpAlpha));
    rootRef.current.rotation.y = THREE.MathUtils.lerp(
      rootRef.current.rotation.y,
      next.rotationY,
      Math.min(delta * 12, lerpAlpha)
    );
  });

  const isMoving = player.transform.animation !== 'idle';
  const isSprinting = player.transform.animation === 'run';

  return (
    <group ref={rootRef}>
      <AvatarModel
        color={player.color}
        name={player.name}
        visible={true}
        isMoving={isMoving}
        isSprinting={isSprinting}
        scale={1}
      />
      <Html position={[0, 2.4, 0]} center distanceFactor={6} style={{ pointerEvents: 'none' }}>
        <div className="bg-black/60 text-white text-[10px] px-2 py-1 rounded-full tracking-wide shadow-lg">
          {player.name}
        </div>
      </Html>
      <mesh position={[0, 2.1, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.4, 0.4]} />
        <meshBasicMaterial color="rgba(0,0,0,0.15)" transparent opacity={0.7} />
      </mesh>
    </group>
  );
}
