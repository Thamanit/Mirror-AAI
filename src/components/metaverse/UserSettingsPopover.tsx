"use client"

import React from 'react';
import Link from 'next/link';
import { 
  Settings, 
  User, 
  Contrast, 
  ChevronRight, 
  Building2, 
  History, 
  Monitor, 
  LogOut,
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface UserSettingsPopoverProps {
  children: React.ReactNode;
}

export function UserSettingsPopover({ children }: UserSettingsPopoverProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        {children}
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 rounded-[1.5rem] overflow-hidden border-border/50 shadow-2xl" align="end" side="right" sideOffset={10}>
        <div className="bg-card">
          {/* Header */}
          <div className="p-4 pb-2">
            <span className="text-sm font-bold text-foreground">บัญชี</span>
          </div>

          {/* Profile Section */}
          <div className="px-4 py-3 flex items-center justify-between hover:bg-muted/50 cursor-pointer transition-colors">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12 border-2 border-primary/20">
                <AvatarImage src="https://picsum.photos/seed/user1/100" />
                <AvatarFallback>AI</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="font-bold text-base">AII</span>
                <span className="text-xs text-muted-foreground">aaiammask@gmail.com</span>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>

          <Separator className="my-1 opacity-50" />

          {/* Team Section */}
          <div className="p-4 space-y-3">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">ทีม</span>
            <Button variant="outline" className="w-full justify-center gap-2 h-12 rounded-xl border-2 hover:bg-primary/5 hover:border-primary/30 transition-all">
              <Building2 className="w-5 h-5" />
              <span className="font-bold">สร้างทีม</span>
            </Button>
          </div>

          <Separator className="my-1 opacity-50" />

          {/* Settings Menu List */}
          <div className="py-2">
            <MenuLink icon={<Settings className="w-5 h-5" />} label="การตั้งค่า" />
            <Link href="/account">
              <MenuLink icon={<User className="w-5 h-5" />} label="บัญชีของคุณ" />
            </Link>
            <MenuLink 
              icon={<Contrast className="w-5 h-5" />} 
              label="ธีม" 
              rightElement={<ChevronRight className="w-4 h-4 text-muted-foreground" />} 
            />
          </div>

          <Separator className="my-1 opacity-50" />

          {/* Additional Menu */}
          <div className="py-2">
            <MenuLink icon={<History className="w-5 h-5" />} label="ประวัติการซื้อ" />
          </div>

          <Separator className="my-1 opacity-50" />

          <div className="py-2">
            <MenuLink icon={<Monitor className="w-5 h-5" />} label="ดาวน์โหลดแอพ Mirror AAi" />
          </div>

          <Separator className="my-1 opacity-50" />

          {/* Logout */}
          <div className="py-2 pb-3">
            <MenuLink 
              icon={<LogOut className="w-5 h-5" />} 
              label="ออกจากระบบ" 
              className="text-destructive hover:bg-destructive/10" 
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function MenuLink({ 
  icon, 
  label, 
  rightElement, 
  className 
}: { 
  icon: React.ReactNode, 
  label: string, 
  rightElement?: React.ReactNode,
  className?: string
}) {
  return (
    <div className={`px-4 py-2.5 flex items-center justify-between hover:bg-muted/80 cursor-pointer transition-colors group ${className}`}>
      <div className="flex items-center gap-3">
        <div className="text-muted-foreground group-hover:text-primary transition-colors">
          {icon}
        </div>
        <span className="text-sm font-medium">{label}</span>
      </div>
      {rightElement}
    </div>
  );
}