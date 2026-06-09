"use client"

import React from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronDown } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import Image from 'next/image';

export default function AccountProfilePage() {
  return (
    <div className="min-h-screen bg-background p-6 md:p-12">
      <div className="max-w-2xl mx-auto space-y-12">
        {/* Back Button */}
        <div className="flex items-center gap-4">
          <Link href="/metaverse">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ChevronLeft className="w-6 h-6" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold font-headline text-center flex-1">ประวัติของคุณ</h1>
        </div>

        {/* Profile Section */}
        <div className="space-y-8">
          <div className="flex items-center justify-between py-6 border-b">
            <div className="flex items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src="https://picsum.photos/seed/user1/200" />
                <AvatarFallback>AII</AvatarFallback>
              </Avatar>
              <span className="text-sm font-medium">ภาพถ่ายประจำตัว</span>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" className="text-sm font-medium">ลบภาพถ่าย</Button>
              <Button variant="outline" className="rounded-xl px-6 h-11">เปลี่ยนภาพถ่าย</Button>
            </div>
          </div>

          {/* Name Section */}
          <div className="flex items-center justify-between py-6 border-b">
            <div className="space-y-1">
              <p className="text-sm font-bold">ชื่อ</p>
              <p className="text-foreground">AII</p>
            </div>
            <Button variant="outline" className="rounded-xl px-8 h-10">แก้ไข</Button>
          </div>

          {/* Email Section */}
          <div className="flex items-center justify-between py-6 border-b">
            <div className="space-y-1">
              <p className="text-sm font-bold">ที่อยู่อีเมล</p>
              <p className="text-foreground">aaiammask@gmail.com</p>
            </div>
            <Button variant="outline" className="rounded-xl px-8 h-10">แก้ไข</Button>
          </div>

          {/* Usage Type Section */}
          <div className="space-y-3">
            <p className="text-sm font-bold">บอกเราหน่อยสิว่าคุณใช้ Mirror AAi แบบไหน</p>
            <Select defaultValue="personal">
              <SelectTrigger className="w-full h-14 rounded-xl border-muted bg-background text-base">
                <SelectValue placeholder="เลือกประเภทการใช้งาน" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="personal">ส่วนตัว</SelectItem>
                <SelectItem value="work">งาน</SelectItem>
                <SelectItem value="education">การศึกษา</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Language Section */}
          <div className="space-y-3">
            <p className="text-sm font-bold">ภาษา</p>
            <Select defaultValue="th">
              <SelectTrigger className="w-full h-14 rounded-xl border-muted bg-background text-base">
                <SelectValue placeholder="เลือกภาษา" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="th">ภาษาไทย</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Connected Social Accounts */}
          <div className="space-y-6 pt-6">
            <p className="text-sm font-bold uppercase tracking-wider text-muted-foreground">บัญชีโซเชียลมีเดียที่เชื่อมต่อ</p>
            
            <div className="space-y-4">
              <p className="text-sm font-bold">แอพที่เชื่อมต่อกับ Mirror AAi</p>
              
              <div className="flex items-center justify-between p-6 border rounded-2xl bg-card/50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 flex items-center justify-center bg-white border rounded-lg overflow-hidden p-2">
                    <Image 
                      src="https://www.google.com/images/branding/googleg/1x/googleg_standard_color_128dp.png" 
                      alt="Google"
                      width={24}
                      height={24}
                    />
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-bold">Google</p>
                    <p className="text-xs text-muted-foreground uppercase">PYRAMID CM TUTOR</p>
                  </div>
                </div>
                <Button variant="outline" className="rounded-xl h-11 border-muted hover:bg-muted/50">
                  ยกเลิกการเชื่อมต่อ
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}