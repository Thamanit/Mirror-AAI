
"use client"

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { MetaverseSidebar } from '@/components/metaverse/MetaverseSidebar';
import { MapItem } from '@/components/metaverse/Building';
import { useToast } from '@/hooks/use-toast';

// Dynamically import heavy 3D and interactive components
const MapViewport = dynamic(() => import('@/components/metaverse/MapViewport').then(mod => mod.MapViewport), { 
  ssr: false,
  loading: () => <div className="flex-1 bg-muted/20 animate-pulse flex items-center justify-center text-muted-foreground font-headline">Loading World...</div>
});

const ChatSystem = dynamic(() => import('@/components/metaverse/ChatSystem').then(mod => mod.ChatSystem), { 
  ssr: false 
});

const AssetControls = dynamic(() => import('@/components/metaverse/AssetControls').then(mod => mod.AssetControls), { 
  ssr: false 
});

export default function MetaversePage() {
  const { toast } = useToast();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [items, setItems] = useState<MapItem[]>([
    { id: 'base-0', type: 'baseplate', x: 0, y: 0, z: 0, scale: 1, name: 'Main Baseplate', color: '#f8f9fa', visible: true, intensity: 1 },
    { id: '1', type: 'building', x: -10, z: -10, scale: 3, name: 'Main HQ', color: '#6d28d9', intensity: 1, visible: true },
    { id: '2', type: 'avatar', x: 0, z: 0, scale: 1, name: 'คุณ (เจ้าของ)', color: '#7c3aed', visible: true },
    { id: '3', type: 'robot', x: 5, z: -5, scale: 1.2, name: 'AI Cobot Helper', color: '#ffffff', intensity: 1, visible: true },
    { id: 'friend-1', type: 'avatar', x: -3, z: 4, scale: 1, name: 'เพื่อน: Ami', color: '#db2777', visible: true },
    { id: 'friend-2', type: 'avatar', x: 4, z: 2, scale: 1, name: 'เพื่อน: Pichet', color: '#059669', visible: true },
    { id: '5', type: 'building', x: 12, z: 12, scale: 4, name: 'Warehouse A1', color: '#4f46e5', intensity: 1, visible: true },
  ]);

  const handleAddBuilding = (name: string) => {
    const newBuilding: MapItem = {
      id: Date.now().toString(),
      type: 'building',
      x: (Math.random() * 30) - 15,
      z: (Math.random() * 30) - 15,
      scale: 2,
      name: name,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`,
      intensity: 1,
      modelUrl: null,
      visible: true
    };
    
    setItems(prev => [...prev, newBuilding]);
    
    toast({
      title: "Building Created",
      description: `${name} has been added to the map.`,
    });
  };

  const handleAddCobot = (name: string) => {
    const newCobot: MapItem = {
      id: Date.now().toString(),
      type: 'robot',
      x: (Math.random() * 20) - 10,
      z: (Math.random() * 20) - 10,
      scale: 1,
      name: name,
      color: '#ffffff',
      intensity: 1,
      visible: true
    };
    
    setItems(prev => [...prev, newCobot]);
    
    toast({
      title: "AI Cobot Deployed",
      description: `${name} is now active in the metaverse.`,
    });
  };

  const handleAddAIAgent = (name: string) => {
    const newAgent: MapItem = {
      id: Date.now().toString(),
      type: 'ai_agent',
      x: (Math.random() * 10) - 5,
      z: (Math.random() * 10) - 5,
      y: 0,
      scale: 1,
      name: name,
      color: '#f97316',
      intensity: 1,
      visible: true
    };
    
    setItems(prev => [...prev, newAgent]);
    
    toast({
      title: "AI Agent Robot Deployed",
      description: `${name} is ready for collaboration.`,
    });
  };

  const handleAddLedScreen = (name: string) => {
    const newScreen: MapItem = {
      id: Date.now().toString(),
      type: 'led_screen',
      x: (Math.random() * 15) - 7.5,
      z: (Math.random() * 15) - 7.5,
      y: 3,
      scale: 1,
      name: name,
      color: '#a855f7',
      intensity: 1.5,
      visible: true
    };
    
    setItems(prev => [...prev, newScreen]);
    
    toast({
      title: "LED Screen Deployed",
      description: `${name} is now visible on the map.`,
    });
  };

  const handleUpdateItem = (id: string, updates: Partial<MapItem>) => {
    setItems(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const handleSelectItem = (id: string | null) => {
    setSelectedItemId(id);
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <MetaverseSidebar 
          onAddBuilding={handleAddBuilding} 
          onAddCobot={handleAddCobot}
          onAddAIAgent={handleAddAIAgent}
          onAddLedScreen={handleAddLedScreen}
          items={items}
          onSelectItem={handleSelectItem}
          selectedItemId={selectedItemId}
        />
        <SidebarInset className="flex flex-col relative overflow-hidden">
          <div className="flex-1 relative bg-muted/20">
            <MapViewport 
              items={items} 
              onUpdateItem={handleUpdateItem} 
              selectedItemId={selectedItemId}
              onSelectItem={handleSelectItem}
            />
            
            <div className="absolute top-6 left-6 right-6 flex justify-between items-start pointer-events-none">
              <div className="bg-card/90 backdrop-blur-md border-2 rounded-2xl p-4 shadow-2xl pointer-events-auto">
                <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-1">Neo Kyoto District</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm font-semibold">1,204 Online</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2 pointer-events-auto">
                <AssetControls />
              </div>
            </div>

            <div className="absolute bottom-6 right-6 flex flex-col items-end gap-4 pointer-events-none">
              <div className="pointer-events-auto">
                 <ChatSystem />
              </div>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
