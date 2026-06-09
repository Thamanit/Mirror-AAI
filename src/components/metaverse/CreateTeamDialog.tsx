
"use client"

import React, { useState } from 'react';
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
import { Plus, Send, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { sendInviteEmail } from '@/app/actions/team';

interface CreateTeamDialogProps {
  children: React.ReactNode;
}

export function CreateTeamDialog({ children }: CreateTeamDialogProps) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);

  const suggestedInvites = [
    { name: 'thamanit', avatar: 'https://picsum.photos/seed/t1/40' },
    { name: 'พิเชษฐ์ บัวชุม', avatar: 'https://picsum.photos/seed/p1/40' },
    { name: 'benjamin', avatar: 'https://picsum.photos/seed/b1/40', color: 'bg-purple-600' },
    { name: 'Chayapat Fongkham', avatar: 'https://picsum.photos/seed/c1/40', color: 'bg-teal-600' },
    { name: 'FANG', avatar: 'https://picsum.photos/seed/f1/40', color: 'bg-orange-200' },
    { name: 'LeuMatch AI', avatar: 'https://picsum.photos/seed/l1/40', color: 'bg-slate-400' },
  ];

  const handleInvite = async (inviteEmail: string) => {
    if (!inviteEmail.trim() || !inviteEmail.includes('@')) {
      toast({
        title: "รูปแบบอีเมลไม่ถูกต้อง",
        description: "กรุณาตรวจสอบที่อยู่อีเมลอีกครั้ง",
        variant: "destructive",
      });
      return;
    }
    
    setIsInviting(true);
    
    try {
      // เรียกใช้งาน Server Action เพื่อส่งอีเมลจริง
      const result = await sendInviteEmail(inviteEmail);
      
      if (result.success) {
        toast({
          title: "ส่งคำเชิญสำเร็จ!",
          description: `ส่งลิงก์เข้า Map ไปที่ ${inviteEmail} เรียบร้อยแล้ว`,
          variant: "default",
        });
        setEmail("");
      } else {
        toast({
          title: "ส่งอีเมลไม่สำเร็จ",
          description: result.error || "กรุณาตรวจสอบ RESEND_API_KEY ในไฟล์ .env",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถส่งคำเชิญได้ในขณะนี้",
        variant: "destructive",
      });
    } finally {
      setIsInviting(false);
    }
  };

  const fillEmailFromSuggestion = (name: string) => {
    const suggestedEmail = `${name.toLowerCase().replace(/\s+/g, '.')}@gmail.com`;
    setEmail(suggestedEmail);
    
    toast({
      title: "เลือกเพื่อนแล้ว",
      description: `กรอกอีเมลของ ${name} ในช่องเรียบร้อย`,
      duration: 2000,
    });
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-none rounded-[2.5rem] bg-white shadow-2xl">
        <div className="p-8 space-y-8">
          <div className="flex justify-between items-start">
            <h2 className="text-[2.5rem] font-bold font-headline leading-tight text-foreground">
              ตั้งทีมได้ด้วย <span className="block text-right">สำหรับธุรกิจ</span>
            </h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-foreground/80 leading-relaxed">
              สร้างทีมได้ด้วย <span className="font-bold">Mirror AAi สำหรับธุรกิจ</span> ให้สมาชิกทีมได้รับสิทธิประโยชน์เหมือนๆ กัน และทำงานร่วมกันได้สะดวกขึ้น
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold text-lg text-foreground">เชิญชวนเพื่อนเข้าสู่ Map</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {suggestedInvites.map((user, i) => (
                <button 
                  key={i}
                  onClick={() => fillEmailFromSuggestion(user.name)}
                  className="flex items-center gap-2 pl-1 pr-3 py-1 bg-background border rounded-full hover:bg-muted hover:border-primary transition-all group"
                  disabled={isInviting}
                >
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback className={user.color || "bg-primary text-[8px] text-white"}>
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs font-medium">{user.name}</span>
                  <Plus className="w-3 h-3 text-muted-foreground group-hover:text-primary group-hover:rotate-90 transition-transform" />
                </button>
              ))}
            </div>
            
            <div className="relative">
              <Input 
                placeholder="กรอกที่อยู่อีเมลเพื่อน..." 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isInviting && handleInvite(email)}
                disabled={isInviting}
                className="h-14 rounded-2xl border-muted bg-muted/20 text-base px-6 pr-16 focus-visible:ring-primary transition-all"
              />
              <Button 
                onClick={() => handleInvite(email)}
                disabled={isInviting || !email}
                className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-xl h-10 w-10 p-0 transition-all ${email && !isInviting ? 'bg-primary shadow-lg scale-100' : 'bg-muted scale-95'}`}
              >
                {isInviting ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Send className="w-4 h-4 text-white" />}
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground text-center">
              เพื่อนที่ได้รับคำเชิญจะได้รับลิงก์เข้าจัดการ Map นี้ร่วมกับคุณทางอีเมลทันที
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full border-t pt-4">
            <AccordionItem value="item-1" className="border-none">
              <AccordionTrigger className="hover:no-underline py-2 font-bold text-base text-foreground">
                สมาชิกในทีมจะเห็นดีไซน์ของฉันมั้ย?
              </AccordionTrigger>
              <AccordionContent className="pt-4 text-base leading-relaxed text-foreground/90">
                ดีไซน์ของคุณจะไม่แชร์โดยอัตโนมัติเมื่อคุณเชิญผู้คนเข้าร่วมทีมของคุณ บุคคลเหล่านี้จะเห็นเฉพาะดีไซน์ที่คุณแชร์ให้เท่านั้น
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
        
        <div className="absolute top-0 right-0 w-4 h-full bg-gradient-to-b from-blue-400 to-indigo-600 opacity-20" />
      </DialogContent>
    </Dialog>
  );
}
