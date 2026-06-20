
"use client"

import React, { useEffect, useState, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Monitor, Camera, Share2, FileVideo } from 'lucide-react';
import * as THREE from 'three';
import { MapItem } from './Building';

interface LedScreenProps {
  item: MapItem;
  onRightClick: (id: string) => void;
}

export function LedScreen({ item, onRightClick }: LedScreenProps) {
  const [videoTexture, setVideoTexture] = useState<THREE.VideoTexture | null>(null);
  const [imageTexture, setImageTexture] = useState<THREE.Texture | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.pause();
        videoRef.current.srcObject = null;
      }
    };
  }, []);

  useEffect(() => {
    const handleMedia = async () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setVideoTexture(null);
      setImageTexture(null);

      try {
        if (item.mediaSource === 'webcam') {
          console.log("Requesting Webcam Access...");
          const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
          streamRef.current = stream;
          setupVideo(stream);
        } else if (item.mediaSource === 'share') {
          console.log("Requesting Screen Share...");
          const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
          streamRef.current = stream;
          setupVideo(stream);
        } else if (item.mediaSource === 'file' && item.mediaUrl) {
          const isVideo = item.mediaUrl.toLowerCase().endsWith('.mp4') || item.mediaUrl.startsWith('data:video');
          if (isVideo) {
            setupVideo(item.mediaUrl);
          } else {
            const loader = new THREE.TextureLoader();
            loader.load(item.mediaUrl, (tex) => {
              tex.colorSpace = THREE.SRGBColorSpace;
              setImageTexture(tex);
            });
          }
        }
      } catch (err) {
        console.error("Failed to acquire media:", err);
      }
    };

    const setupVideo = (source: MediaStream | string) => {
      const video = document.createElement('video');
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.crossOrigin = "anonymous";
      
      if (typeof source === 'string') {
        video.src = source;
      } else {
        video.srcObject = source;
      }
      
      video.play().then(() => {
        console.log("Video playing successfully");
      }).catch(console.error);
      
      videoRef.current = video;

      const texture = new THREE.VideoTexture(video);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = false;
      
      setVideoTexture(texture);
    };

    handleMedia();
  }, [item.mediaSource, item.mediaUrl]);

  useFrame(() => {
    if (videoTexture) {
      videoTexture.needsUpdate = true;
    }
  });

  if (item.visible === false) return null;

  const scale = item.scale ?? 1;
  const rotation = item.rotation ?? 0;
  const brightness = item.intensity ?? 1;
  const posY = item.y ?? (scale * 1.5);
  const shape = item.shape ?? 'square';

  const renderGeometry = () => {
    switch (shape) {
      case 'circle':
        return (
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[scale * 2, scale * 2, 0.05, 32]} />
          </mesh>
        );
      case 'sphere':
        return <sphereGeometry args={[scale * 1.5, 32, 32]} />;
      case 'curve':
        return (
          <mesh rotation={[0, -Math.PI / 4, 0]}>
            <cylinderGeometry args={[scale * 4, scale * 4, scale * 2.2, 32, 1, true, 0, Math.PI / 2]} />
          </mesh>
        );
      case 'square':
      default:
        return <boxGeometry args={[scale * 4, scale * 2.2, 0.05]} />;
    }
  };

  return (
    <group 
      position={[item.x, posY, item.z]} 
      rotation={[0, rotation, 0]}
      onContextMenu={(e) => {
        e.stopPropagation();
        // @ts-ignore
        e.nativeEvent.preventDefault();
        onRightClick(item.id);
      }}
    >
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        {renderGeometry()}
        <meshStandardMaterial 
          color={(!videoTexture && !imageTexture) ? item.color : "white"} 
          map={videoTexture || imageTexture || null}
          emissive={(!videoTexture && !imageTexture) ? item.color : "white"}
          emissiveMap={videoTexture || imageTexture || null}
          emissiveIntensity={brightness > 1.2 && (videoTexture || imageTexture) ? 1.2 : brightness}
          toneMapped={true}
          roughness={0.1}
          metalness={0.2}
          side={THREE.DoubleSide}
        />
      </mesh>

      <Html position={[0, scale * 1.8, 0]} center>
        <div className="bg-purple-900/90 border-2 border-purple-400 text-white px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 shadow-2xl pointer-events-none select-none backdrop-blur-md">
          {item.mediaSource === 'webcam' ? <Camera className="w-3 h-3" /> : 
           item.mediaSource === 'share' ? <Share2 className="w-3 h-3" /> : 
           item.mediaSource === 'file' ? <FileVideo className="w-3 h-3" /> :
           <Monitor className="w-3 h-3" />}
          LED: {item.name}
        </div>
      </Html>
    </group>
  );
}
