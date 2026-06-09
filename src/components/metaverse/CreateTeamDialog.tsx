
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
import { Plus, Send, Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { sendInviteEmail } from '@/app/actions/team';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface CreateTeamDialogProps {
  children: React.ReactNode;
}

export function CreateTeamDialog({ children }: CreateTeamDialogProps) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);

  const suggestedInvites = [
    { name: 'thamanit', avatar: 'https://picsum.photos/seed/t1/40', email: 'thamanit@example.com' },
    { name: 'พิเชษฐ์ บัวชุม', avatar: 'https://picsum.photos/seed/p1/40', email: 'pichet@example.com' },
    { name: 'benjamin', avatar: 'https://picsum.photos/seed/b1/40', color: 'bg-purple-600', email: 'benjamin@example.com' },
    { name: 'Chayapat Fongkham', avatar: 'https://picsum.photos/seed/c1/40', color: 'bg-teal-600', email: 'chayapat@example.com' },
    { name: 'FANG', avatar: 'https://picsum.photos/seed/f1/40', color: 'bg-orange-200', email: 'fang@example.com' },
    { name: 'LeuMatch AI', avatar: 'https://picsum.photos/seed/l1/40', color: 'bg-slate-400', email: 'leumatch@example.com' },
  ];

  const handleInvite = async (inviteEmail: string) => {
    setLastError(null);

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
      const result = await sendInviteEmail(inviteEmail);
      
      if (result.success) {
        toast({
          title: "ส่งคำเชิญสำเร็จ!",
          description: `ส่งลิงก์เข้า Map ไปที่ ${inviteEmail} เรียบร้อยแล้ว`,
          variant: "default",
        });
        setEmail("");
      } else {
        setLastError(result.error || "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ");
        toast({
          title: "ส่งคำเชิญไม่สำเร็จ",
          description: result.error,
          variant: "destructive",
        });
      }
    } catch (error) {
      setLastError("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถส่งคำเชิญได้ในขณะนี้",
        variant: "destructive",
      });
    } finally {
      setIsInviting(false);
    }
  };

  const fillEmailFromSuggestion = (suggestion: typeof suggestedInvites[0]) => {
    setEmail(suggestion.email);
    toast({
      title: "เลือกเพื่อนแล้ว",
      description: `กรอกอีเมลของ ${suggestion.name} เรียบร้อย`,
      duration: 2000,
    });
  };

  return (
    <Dialog onOpenChange={() => setLastError(null)}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] p-0 overflow-hidden border-none rounded-[2.5rem] bg-white shadow-2xl">
        <div className="p-8 space-y-6">
          <div className="flex justify-between items-start">
            <h2 className="text-[2.5rem] font-bold font-headline leading-tight text-foreground">
              ตั้งทีมได้ด้วย <span className="block text-right">สำหรับธุรกิจ</span>
            </h2>
          </div>

          <div className="space-y-4">
            <p className="text-sm text-foreground/80 leading-relaxed">
              สร้างทีมได้ด้วย <span className="font-bold">Mirror AAi สำหรับธุรกิจ</span> ให้สมาชิกทีมทำงานร่วมกันในโลกเสมือนได้สะดวกขึ้น
            </p>
          </div>

          {lastError && (
            <Alert variant="destructive" className="rounded-2xl bg-destructive/5 border-destructive/20 text-destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle className="font-bold">ตรวจสอบการตั้งค่า</AlertTitle>
              <AlertDescription className="text-xs">
                {lastError}
              </AlertDescription>
            </Alert>
          )}

          <div className="space-y-4">
            <h3 className="font-bold text-lg text-foreground">เชิญชวนเพื่อนเข้าสู่ Map</h3>
            <div className="flex flex-wrap gap-2 mb-2">
              {suggestedInvites.map((user, i) => (
                <button 
                  key={i}
                  onClick={() => fillEmailFromSuggestion(user)}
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
              เพื่อนจะได้รับลิงก์สำหรับเข้าเดินในโลกเสมือนร่วมกับคุณทันที
            </p>
          </div>

          <Accordion type="single" collapsible className="w-full border-t pt-4">
            <AccordionItem value="item-1" className="border-none">
              <AccordionTrigger className="hover:no-underline py-2 font-bold text-base text-foreground">
                สมาชิกในทีมจะเห็นดีไซน์ของฉันมั้ย?
              </AccordionTrigger>
              <AccordionContent className="pt-4 text-base leading-relaxed text-foreground/90">
                ดีไซน์ของคุณจะไม่แชร์โดยอัตโนมัติ สมาชิกทีมจะเห็นเฉพาะ Map ที่คุณส่งลิงก์คำเชิญให้เข้าร่วมเท่านั้นครับ
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </DialogContent>
    </Dialog>
  );
}
