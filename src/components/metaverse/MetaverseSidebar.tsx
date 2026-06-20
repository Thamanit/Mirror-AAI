"use client"

import * as React from "react"
import Link from "next/link"
import {
  Globe,
  Users,
  Box,
  Settings,
  LayoutGrid,
  Map as MapIcon,
  Bot,
  PlusCircle,
  Plus,
  Home,
  Eye,
  EyeOff,
  Square,
  Cpu,
  Monitor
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
import { ScrollArea } from "@/components/ui/scroll-area"
import { MapItem } from "@/components/metaverse/Building"
import { cn } from "@/lib/utils"
import { UserSettingsPopover } from "./UserSettingsPopover"

interface MetaverseSidebarProps {
  onAddBuilding: (name: string) => void;
  onAddCobot: (name: string) => void;
  onAddAIAgent: (name: string) => void;
  onAddLedScreen: (name: string) => void;
  items?: MapItem[];
  onSelectItem?: (id: string) => void;
  selectedItemId?: string | null;
  isGuest?: boolean;
}

export function MetaverseSidebar({ 
  onAddBuilding, 
  onAddCobot, 
  onAddAIAgent,
  onAddLedScreen,
  items = [], 
  onSelectItem,
  selectedItemId,
  isGuest = false,
}: MetaverseSidebarProps) {
  const [newBuildingName, setNewBuildingName] = React.useState("")
  const [isBuildingDialogOpen, setIsBuildingDialogOpen] = React.useState(false)
  
  const [newCobotName, setNewCobotName] = React.useState("")
  const [isCobotDialogOpen, setIsCobotDialogOpen] = React.useState(false)

  const [newAIAgentName, setNewAIAgentName] = React.useState("")
  const [isAIAgentDialogOpen, setIsAIAgentDialogOpen] = React.useState(false)

  const [newLedName, setNewLedName] = React.useState("")
  const [isLedDialogOpen, setIsLedDialogOpen] = React.useState(false)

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

  const handleCreateAIAgent = () => {
    if (newAIAgentName.trim()) {
      onAddAIAgent(newAIAgentName)
      setNewAIAgentName("")
      setIsAIAgentDialogOpen(false)
    }
  }

  const handleCreateLedScreen = () => {
    if (newLedName.trim()) {
      onAddLedScreen(newLedName)
      setNewLedName("")
      setIsLedDialogOpen(false)
    }
  }

  const mapObjects = items.filter(item => item.type !== 'avatar' || item.id === '2');
  const isDisabled = isGuest;

  return (
    <Sidebar collapsible="icon" className="border-r border-border/50">
      <SidebarHeader className="p-4">
        <Link href="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <span className="font-bold font-headline text-lg group-data-[collapsible=icon]:hidden text-foreground">Mirror AAi</span>
        </Link>
      </SidebarHeader>
      
      <SidebarContent className="overflow-hidden flex flex-col">
        <SidebarGroup>
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Quick Actions</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <Dialog open={isBuildingDialogOpen} onOpenChange={setIsBuildingDialogOpen}>
                  <DialogTrigger asChild>
                    <SidebarMenuButton disabled={isDisabled} tooltip={isDisabled ? "ผู้เข้าร่วมไม่สามารถสร้างวัตถุใหม่ได้" : "Create Building"} className={isDisabled ? "opacity-50 cursor-not-allowed" : "text-primary hover:text-primary hover:bg-primary/10"}>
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
                    <SidebarMenuButton disabled={isDisabled} tooltip={isDisabled ? "ผู้เข้าร่วมไม่สามารถ deploy Cobot" : "Deploy AI Cobot"} className={isDisabled ? "opacity-50 cursor-not-allowed" : "text-secondary hover:text-secondary hover:bg-secondary/10"}>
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
                <Dialog open={isAIAgentDialogOpen} onOpenChange={setIsAIAgentDialogOpen}>
                  <DialogTrigger asChild>
                    <SidebarMenuButton disabled={isDisabled} tooltip={isDisabled ? "ผู้เข้าร่วมไม่สามารถ deploy Agent" : "Deploy AI Agent"} className={isDisabled ? "opacity-50 cursor-not-allowed" : "text-orange-500 hover:text-orange-600 hover:bg-orange-50"}>
                      <Cpu className="w-5 h-5" />
                      <span>New AI Agent Robot</span>
                    </SidebarMenuButton>
                  </DialogTrigger>
                  <DialogContent className="rounded-3xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-headline">Deploy AI Agent Robot</DialogTitle>
                      <DialogDescription>
                        Humanoid robot that can move and collaborate.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="ai-agent-name">Agent Name</Label>
                        <Input 
                          id="ai-agent-name" 
                          placeholder="e.g. OmniAgent 01" 
                          value={newAIAgentName}
                          onChange={(e) => setNewAIAgentName(e.target.value)}
                          className="rounded-xl"
                          onKeyDown={(e) => e.key === 'Enter' && handleCreateAIAgent()}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleCreateAIAgent} className="w-full rounded-xl bg-orange-500 text-white h-12">
                        Deploy AI Agent
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </SidebarMenuItem>

              <SidebarMenuItem>
                <Dialog open={isLedDialogOpen} onOpenChange={setIsLedDialogOpen}>
                  <DialogTrigger asChild>
                    <SidebarMenuButton disabled={isDisabled} tooltip={isDisabled ? "ผู้เข้าร่วมไม่สามารถเพิ่มหน้าจอ LED" : "New Led Screen"} className={isDisabled ? "opacity-50 cursor-not-allowed" : "text-purple-500 hover:text-purple-600 hover:bg-purple-50"}>
                      <Monitor className="w-5 h-5" />
                      <span>New Led Screen</span>
                    </SidebarMenuButton>
                  </DialogTrigger>
                  <DialogContent className="rounded-3xl">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-headline">New LED Screen</DialogTitle>
                      <DialogDescription>
                        Add a rectangular LED display to your world.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                      <div className="grid gap-2">
                        <Label htmlFor="led-name">Screen Name</Label>
                        <Input 
                          id="led-name" 
                          placeholder="e.g. Main Lobby Screen" 
                          value={newLedName}
                          onChange={(e) => setNewLedName(e.target.value)}
                          className="rounded-xl"
                          onKeyDown={(e) => e.key === 'Enter' && handleCreateLedScreen()}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleCreateLedScreen} className="w-full rounded-xl bg-purple-500 text-white h-12">
                        Deploy LED Screen
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isGuest && (
          <div className="mb-4 rounded-3xl border border-primary/20 bg-primary/10 p-4 text-sm text-primary/90">
            คุณเข้าร่วมในฐานะผู้ชมของ Map เวอร์ชันนี้ — ดูและแชทได้ แต่การปรับเปลี่ยนแผนที่จะถูกจำกัดไว้สำหรับเจ้าของ
          </div>
        )}
        <SidebarGroup className="flex-1 overflow-hidden flex flex-col">
          <SidebarGroupLabel className="group-data-[collapsible=icon]:hidden">Map Objects Dashboard</SidebarGroupLabel>
          <SidebarGroupContent className="flex-1 overflow-hidden">
            <ScrollArea className="h-full pr-2">
              <SidebarMenu>
                {mapObjects.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton 
                      isActive={selectedItemId === item.id}
                      onClick={() => onSelectItem?.(item.id)}
                      tooltip={item.name}
                      className={cn(
                        "group/item relative h-10 rounded-xl",
                        item.visible === false && "opacity-50"
                      )}
                    >
                      {item.type === 'building' ? <Home className="w-4 h-4 text-primary" /> : 
                       item.type === 'robot' ? <Bot className="w-4 h-4 text-secondary" /> : 
                       item.type === 'ai_agent' ? <Cpu className="w-4 h-4 text-orange-500" /> :
                       item.type === 'led_screen' ? <Monitor className="w-4 h-4 text-purple-500" /> :
                       item.type === 'baseplate' ? <Square className="w-4 h-4 text-muted-foreground" /> :
                       <Users className="w-4 h-4 text-orange-500" />}
                      <span className="flex-1 truncate font-medium">{item.name}</span>
                      {item.visible === false ? (
                        <EyeOff className="w-3 h-3 text-muted-foreground group-data-[collapsible=icon]:hidden" />
                      ) : (
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 group-data-[collapsible=icon]:hidden" />
                      )}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
                {mapObjects.length === 0 && (
                  <div className="p-4 text-xs text-center text-muted-foreground group-data-[collapsible=icon]:hidden">
                    No objects on map
                  </div>
                )}
              </SidebarMenu>
            </ScrollArea>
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
                <span className="text-muted-foreground">Live Collaborator</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <UserSettingsPopover>
              <SidebarMenuButton tooltip="Settings">
                <Settings />
                <span>Settings</span>
              </SidebarMenuButton>
            </UserSettingsPopover>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
