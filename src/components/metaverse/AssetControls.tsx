"use client"

import React, { useState } from 'react';
import { Plus, Box, Bot, Home, Maximize, Trash2, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';

export function AssetControls() {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [scale, setScale] = useState(1);

  const handleUpload = () => {
    setIsUploading(true);
    setTimeout(() => {
      setIsUploading(false);
      toast({
        title: "Asset Uploaded",
        description: "Your 3D model is now live on the map.",
      });
    }, 1500);
  };

  return (
    <div className="flex flex-col gap-3">
      <Dialog>
        <DialogTrigger asChild>
          <Button className="rounded-2xl h-14 w-14 shadow-xl bg-secondary hover:bg-secondary/90 text-white">
            <Plus className="w-6 h-6" />
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline font-bold">Upload 3D Asset</DialogTitle>
            <DialogDescription>
              Upload a .GLB or .OBJ file to place it in the metaverse.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-6 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Asset Name</Label>
              <Input id="name" placeholder="E.g. Summer House" className="rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label>Asset Type</Label>
              <div className="grid grid-cols-3 gap-3">
                <Button variant="outline" className="flex flex-col h-20 gap-2 rounded-xl border-2">
                  <Home className="w-5 h-5" />
                  <span className="text-xs">Building</span>
                </Button>
                <Button variant="outline" className="flex flex-col h-20 gap-2 rounded-xl border-2">
                  <Bot className="w-5 h-5" />
                  <span className="text-xs">Robot</span>
                </Button>
                <Button variant="outline" className="flex flex-col h-20 gap-2 rounded-xl border-2">
                  <Box className="w-5 h-5" />
                  <span className="text-xs">Prop</span>
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <Label>File Upload</Label>
              <div className="border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                <span className="text-sm font-medium">Drop 3D model here</span>
                <span className="text-[10px] text-muted-foreground uppercase mt-1">GLB, OBJ, STL (Max 50MB)</span>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleUpload} disabled={isUploading} className="w-full bg-primary text-white h-12 rounded-xl">
              {isUploading ? "Processing..." : "Deploy to Map"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col bg-card/90 backdrop-blur-md border rounded-2xl shadow-lg p-2 gap-1 overflow-hidden">
        <Button variant="ghost" size="icon" className="hover:bg-primary/10 rounded-xl" title="Selection Mode">
          <Maximize className="w-5 h-5" />
        </Button>
        <div className="h-px bg-border mx-2" />
        <Button variant="ghost" size="icon" className="hover:bg-destructive/10 text-destructive rounded-xl" title="Delete Asset">
          <Trash2 className="w-5 h-5" />
        </Button>
      </div>

      <div className="bg-card/90 backdrop-blur-md border rounded-2xl shadow-lg p-4 w-40">
        <Label className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground mb-3 block">Numerical Scale</Label>
        <div className="flex items-center gap-4">
          <Slider 
            value={[scale]} 
            onValueChange={(v) => setScale(v[0])} 
            max={5} 
            step={0.1} 
            className="flex-1"
          />
          <span className="text-xs font-mono font-bold w-10 text-right">{scale.toFixed(1)}x</span>
        </div>
      </div>
    </div>
  );
}
