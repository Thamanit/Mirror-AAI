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
import { useToast } from '@/hooks/use-toast';
import { MapItem } from '@/components/metaverse/Building';

interface AssetControlsProps {
  onUpload: (item: MapItem, file: File) => Promise<void>;
}

export function AssetControls({ onUpload }: AssetControlsProps) {
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState<'building' | 'robot' | 'led_screen'>('building');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleSubmit = async () => {
    if (!selectedFile || !assetName) return;

    setIsUploading(true);
    const newItem: MapItem = {
      id: Date.now().toString(),
      type: assetType,
      x: 0,
      z: 0,
      y: 0,
      scale: 2,
      name: assetName,
      color: '#7c3aed',
      intensity: 1,
      visible: true,
      modelUrl: null,
    };

    try {
      await onUpload(newItem, selectedFile);
      toast({
        title: 'Asset Uploaded',
        description: 'Your 3D model is now live on the map.',
      });
      setDialogOpen(false);
      setAssetName('');
      setSelectedFile(null);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Upload Failed',
        description: 'There was a problem uploading your asset. Please try again.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
  };

  return (
    <div className="flex flex-col gap-3">
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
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
              <Input
                id="name"
                value={assetName}
                onChange={(e) => setAssetName(e.target.value)}
                placeholder="E.g. Cobot Helper"
                className="rounded-xl"
              />
            </div>
            <div className="grid gap-2">
              <Label>Asset Type</Label>
              <div className="grid grid-cols-3 gap-3">
                <Button
                  variant={assetType === 'building' ? 'default' : 'outline'}
                  onClick={() => setAssetType('building')}
                  className="flex flex-col h-20 gap-2 rounded-xl border-2"
                >
                  <Home className="w-5 h-5" />
                  <span className="text-xs">Building</span>
                </Button>
                <Button
                  variant={assetType === 'robot' ? 'default' : 'outline'}
                  onClick={() => setAssetType('robot')}
                  className="flex flex-col h-20 gap-2 rounded-xl border-2"
                >
                  <Bot className="w-5 h-5" />
                  <span className="text-xs">Cobot</span>
                </Button>
                <Button
                  variant={assetType === 'led_screen' ? 'default' : 'outline'}
                  onClick={() => setAssetType('led_screen')}
                  className="flex flex-col h-20 gap-2 rounded-xl border-2"
                >
                  <Box className="w-5 h-5" />
                  <span className="text-xs">Prop</span>
                </Button>
              </div>
            </div>
            <div className="grid gap-2">
              <Label>File Upload</Label>
              <label htmlFor="asset-upload-input" className="border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-muted-foreground mb-2" />
                <span className="text-sm font-medium">{selectedFile ? selectedFile.name : 'Choose a 3D model file'}</span>
                <span className="text-[10px] text-muted-foreground uppercase mt-1">GLB, OBJ, STL (Max 50MB)</span>
              </label>
              <input
                id="asset-upload-input"
                type="file"
                accept=".glb,.gltf,.obj,.stl"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>
          <DialogFooter>
            <Button onClick={handleSubmit} disabled={isUploading || !assetName || !selectedFile} className="w-full bg-primary text-white h-12 rounded-xl">
              {isUploading ? "Uploading..." : "Deploy to Map"}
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
    </div>
  );
}
