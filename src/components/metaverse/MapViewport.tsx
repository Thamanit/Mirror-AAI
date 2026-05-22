"use client"

import React, { useState } from 'react';
import { Box, Home, User, Bot, Move } from 'lucide-react';
import { cn } from '@/lib/utils';
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type MapItem = {
  id: string;
  type: 'building' | 'avatar' | 'robot';
  x: number;
  y: number;
  scale: number;
  name: string;
};

export function MapViewport() {
  const [items, setItems] = useState<MapItem[]>([
    { id: '1', type: 'building', x: 20, y: 30, scale: 1.5, name: 'Main HQ' },
    { id: '2', type: 'avatar', x: 50, y: 50, scale: 1, name: 'You (John)' },
    { id: '3', type: 'robot', x: 70, y: 20, scale: 1.2, name: 'Helper Bot' },
    { id: '4', type: 'avatar', x: 55, y: 55, scale: 1, name: 'Ami' },
    { id: '5', type: 'building', x: 80, y: 80, scale: 2, name: 'Social Hub' },
  ]);

  return (
    <div className="w-full h-full relative cursor-crosshair overflow-hidden bg-[#E8E1F0] bg-[radial-gradient(#C4B5D6_1px,transparent_1px)] [background-size:40px_40px]">
      <TooltipProvider>
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              "absolute transition-all duration-300 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center group",
              item.type === 'avatar' && "z-30",
              item.type === 'building' && "z-10",
              item.type === 'robot' && "z-20",
            )}
            style={{ 
              left: `${item.x}%`, 
              top: `${item.y}%`,
              scale: item.scale.toString()
            }}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <div className={cn(
                  "p-3 rounded-2xl shadow-xl border-2 transition-transform hover:scale-110",
                  item.type === 'building' && "bg-secondary border-secondary/50 text-secondary-foreground",
                  item.type === 'avatar' && "bg-primary border-primary/50 text-primary-foreground",
                  item.type === 'robot' && "bg-white border-muted text-foreground"
                )}>
                  {item.type === 'building' && <Home className="w-6 h-6" />}
                  {item.type === 'avatar' && <User className="w-6 h-6" />}
                  {item.type === 'robot' && <Bot className="w-6 h-6" />}
                </div>
              </TooltipTrigger>
              <TooltipContent side="top">
                <p className="font-bold">{item.name}</p>
                <p className="text-xs opacity-70">Scale: {item.scale}x</p>
              </TooltipContent>
            </Tooltip>
            
            <div className="mt-2 px-2 py-0.5 bg-black/50 backdrop-blur-md rounded text-[10px] text-white font-medium opacity-0 group-hover:opacity-100 transition-opacity">
              {item.name}
            </div>
          </div>
        ))}
      </TooltipProvider>

      {/* Grid Coordinates helper */}
      <div className="absolute bottom-4 right-4 bg-white/50 backdrop-blur-sm border rounded-lg px-3 py-1 text-[10px] font-mono text-muted-foreground uppercase flex items-center gap-2">
        <Move className="w-3 h-3" />
        X: 1,204 | Y: 8,421 | Z: 12.5
      </div>
    </div>
  );
}
