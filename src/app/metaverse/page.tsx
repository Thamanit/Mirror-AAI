"use client"

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { MetaverseSidebar } from '@/components/metaverse/MetaverseSidebar';
import { MapItem } from '@/components/metaverse/Building';
import { useToast } from '@/hooks/use-toast';

// Dynamically import heavy 3D and interactive components to avoid ChunkLoadErrors and timeouts
const MapViewport = dynamic(() => import('@/components/metaverse/MapViewport').then(mod => mod.MapViewport), { 
  ssr: false,
  loading: () => <div className="flex-1 bg-muted/20 animate-pulse flex items-center justify-center text-muted-foreground">Loading Map...</div>
});

const ChatSystem = dynamic(() => import('@/components/metaverse/ChatSystem').then(mod => mod.ChatSystem), { 
  ssr: false 
});

const AssetControls = dynamic(() => import('@/components/metaverse/AssetControls').then(mod => mod.AssetControls), { 
  ssr: false 
});

export default function MetaversePage() {
  const { toast } = useToast();
  const [items, setItems] = useState<MapItem[]>([
    { id: '1', type: 'building', x: -10, z: -10, scale: 3, name: 'Main HQ', color: '#6d28d9' },
    { id: '2', type: 'avatar', x: 0, z: 0, scale: 1, name: 'You (John)', color: '#7c3aed' },
    { id: '3', type: 'robot', x: 5, z: -5, scale: 1.2, name: 'Helper Bot', color: '#ffffff' },
    { id: '4', type: 'avatar', x: -3, z: 4, scale: 1, name: 'Ami', color: '#db2777' },
    { id: '5', type: 'building', x: 12, z: 12, scale: 4, name: 'Social Hub', color: '#4f46e5' },
    { id: '6', type: 'building', x: 5, z: 8, scale: 1.5, name: 'Small Villa', color: '#059669' },
  ]);

  const handleAddBuilding = (name: string) => {
    const newBuilding: MapItem = {
      id: Date.now().toString(),
      type: 'building',
      x: (Math.random() * 20) - 10,
      z: (Math.random() * 20) - 10,
      scale: 2,
      name: name,
      color: '#'+Math.floor(Math.random()*16777215).toString(16)
    };
    
    setItems(prev => [...prev, newBuilding]);
    
    toast({
      title: "Building Created",
      description: `${name} has been added to the map.`,
    });
  };

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <MetaverseSidebar onAddBuilding={handleAddBuilding} />
        <SidebarInset className="flex flex-col relative overflow-hidden">
          {/* Main Map Viewport */}
          <div className="flex-1 relative bg-muted/20">
            <MapViewport items={items} />
            
            {/* Top Stats/Overlay */}
            <div className="absolute top-6 left-6 right-6 flex justify-between items-start pointer-events-none">
              <div className="bg-card/90 backdrop-blur-sm border rounded-2xl p-4 shadow-lg pointer-events-auto">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-1">World Session</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="font-medium">1,204 Active Users</span>
                  </div>
                  <div className="h-4 w-px bg-border" />
                  <span className="font-medium">Neo Kyoto District</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pointer-events-auto">
                <AssetControls />
              </div>
            </div>

            {/* Bottom Right UI: Floating Chat */}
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
