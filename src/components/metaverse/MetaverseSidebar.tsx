
"use client"

import * as React from "react"
import {
  Globe,
  Users,
  Box,
  Settings,
  LayoutGrid,
  Map as MapIcon,
  Bot,
  PlusCircle,
  Plus
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface MetaverseSidebarProps {
  onAddBuilding: (name: string) => void;
  onAddCobot: (name: string) => void;
}

export function MetaverseSidebar({ onAddBuilding, onAddCobot }: MetaverseSidebarProps) {
  const [newBuildingName, setNewBuildingName] = React.useState("")
  const [isBuildingDialogOpen, setIsBuildingDialogOpen] = React.useState(false)
  
  const [newCobotName, setNewCobotName] = React.useState("")
  const [isCobotDialogOpen, setIsCobotDialogOpen] = React.useState(false)

  const handleCreateBuilding = () => {
    if (newBuildingName.trim()) {
      onAddBuilding(newBuildingName)
      setNewBuildingName("")
      setIsBuildingDialogOpen(false)
    }
  }

  const handleCreateCobot = () => {
    if (newCobotName.trim()) {
      onAddCobot(newCobotName)
      setNewCobotName("")
      setIsCobotDialogOpen(false)
    }
  }

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <span className="font-bold font-headline text-lg group-data-[collapsible=icon]:hidden">OmniVerse</span>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton isActive tooltip="World Map">
                  <MapIcon />
                  <span>World Map</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              
              <SidebarMenuItem>
                <Dialog open={isBuildingDialogOpen} onOpenChange={setIsBuildingDialogOpen}>
                  <DialogTrigger asChild>
                    <SidebarMenuButton tooltip="Create Building" className="text-primary hover:text-primary hover:bg-primary/10">
                      <PlusCircle className="w-5 h-5" />
                      <span>New Building</span>
                    </SidebarMenuButton>
                  </DialogTrigger>
                  <DialogContent className="rounded-3xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-headline">Create New Building</DialogTitle>
                      <DialogDescription>
                        Give your new building a name to identify it in the metaverse.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="building-name">Building Name</Label>
                        <Input 
                          id="building-name" 
                          placeholder="e.g. My Awesome Villa" 
                          value={newBuildingName}
                          onChange={(e) => setNewBuildingName(e.target.value)}
                          className="rounded-xl"
                          onKeyDown={(e) => e.key === 'Enter' && handleCreateBuilding()}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleCreateBuilding} className="w-full rounded-xl bg-primary text-white h-12">
                        Deploy Building
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <Dialog open={isCobotDialogOpen} onOpenChange={setIsCobotDialogOpen}>
                  <DialogTrigger asChild>
                    <SidebarMenuButton tooltip="Deploy AI Cobot" className="text-secondary hover:text-secondary hover:bg-secondary/10">
                      <Plus className="w-5 h-5" />
                      <span>New AI Cobot</span>
                    </SidebarMenuButton>
                  </DialogTrigger>
                  <DialogContent className="rounded-3xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-headline">Deploy New AI Cobot</DialogTitle>
                      <DialogDescription>
                        Give your new collaborative robot a name.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="cobot-name">Cobot Name</Label>
                        <Input 
                          id="cobot-name" 
                          placeholder="e.g. Workshop Helper" 
                          value={newCobotName}
                          onChange={(e) => setNewCobotName(e.target.value)}
                          className="rounded-xl"
                          onKeyDown={(e) => e.key === 'Enter' && handleCreateCobot()}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleCreateCobot} className="w-full rounded-xl bg-secondary text-white h-12">
                        Activate Cobot
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Asset Library">
                  <Box />
                  <span>Assets</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="AI Cobots">
                  <Bot />
                  <span>AI Cobots</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Social</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Friends List">
                  <Users />
                  <span>Friends</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Communities">
                  <LayoutGrid />
                  <span>Districts</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="My Profile" className="h-12">
              <Avatar className="h-8 w-8">
                <AvatarImage src="https://picsum.photos/seed/user1/40" />
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start text-xs group-data-[collapsible=icon]:hidden">
                <span className="font-bold">John Doe</span>
                <span className="text-muted-foreground">Level 12 Pioneer</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Settings">
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
