"use client"

import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Accordion, 
  AccordionContent, 
  AccordionItem, 
  AccordionTrigger 
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, Building2 } from 'lucide-react';

interface CreateTeamDialogProps {
  children: React.ReactNode;
}

export function CreateTeamDialog({ children }: CreateTeamDialogProps) {
  const suggestedInvites = [
    { name: 'thamanit', avatar: 'https://picsum.photos/seed/t1/40' },
    { name: 'พิเชษฐ์ บัวชุม', avatar: 'https://picsum.photos/seed/p1/40' },
    { name: 'benjamin', avatar: 'https://picsum.photos/seed/b1/40', color: 'bg-purple-600' },
    { name: 'Chayapat Fongkham', avatar: 'https://picsum.photos/seed/c1/40', color: 'bg-teal-600' },
    { name: 'FANG', avatar: 'https://picsum.photos/seed/f1/40', color: 'bg-orange-200' },
    { name: 'LeuMatch AI', avatar: 'https://picsum.photos/seed/l1/40', color: 'bg-slate-400' },
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-none rounded-[2.5rem] bg-white shadow-2xl">
        <div className="p-8 space-y-8">
          {/* Header Section */}
          <div className="flex justify-between items-start">
            <h2 className="text-[2.5rem] font-bold font-headline leading-tight">
              ตั้งทีมได้ด้วย <span className="block text-right">สำหรับธุรกิจ</span>
            </h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-foreground/80 leading-relaxed">
              สร้างทีมได้ด้วย <span className="font-bold">. สำหรับธุรกิจ</span> ให้สมาชิกทีมได้รับสิทธิประโยชน์เหมือนๆ กัน และทำงานร่วมกันได้สะดวกขึ้น
            </p>
          </div>

          {/* Invitation Section */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg">เชิญชวนคนอื่นๆ เลย</h3>
            <div className="flex flex-wrap gap-2">
              {suggestedInvites.map((user, i) => (
                <button 
                  key={i}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 bg-background border rounded-full hover:bg-muted transition-colors group"
                >
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback className={user.color || "bg-primary text-[8px] text-white"}>
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs font-medium">{user.name}</span>
                  <Plus className="w-3 h-3 text-muted-foreground group-hover:text-foreground" />
                </button>
              ))}
            </div>
            <Input 
              placeholder="กรอกที่อยู่อีเมล..." 
              className="h-14 rounded-2xl border-muted bg-muted/20 text-base px-6 focus-visible:ring-primary"
            />
          </div>

          {/* FAQ Accordion Section */}
          <Accordion type="single" collapsible className="w-full border-t pt-4">
            <AccordionItem value="item-1" className="border-none">
              <AccordionTrigger className="hover:no-underline py-2 font-bold text-base">
                สมาชิกในทีมจะเห็นดีไซน์ของฉันมั้ย?
              </AccordionTrigger>
              <AccordionContent className="pt-4 text-base leading-relaxed text-foreground/90">
                ดีไซน์ของคุณจะไม่แชร์โดยอัตโนมัติเมื่อคุณเชิญผู้คนเข้าร่วมทีมของคุณ บุคคลเหล่านี้จะเห็นเฉพาะดีไซน์ที่คุณแชร์ให้เท่านั้น
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
        
        {/* Side decorative bar if needed, mirroring the blue-ish tint in the screenshot */}
        <div className="absolute top-0 right-0 w-4 h-full bg-gradient-to-b from-blue-400 to-indigo-600 opacity-20" />
      </DialogContent>
    </Dialog>
  );
}
