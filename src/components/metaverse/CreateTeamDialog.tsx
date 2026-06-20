
"use client"

import React, { useState, useEffect } from 'react';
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
import { Plus, Send, Loader2, AlertCircle, Copy, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { sendInviteEmail } from '@/app/actions/team';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

interface CreateTeamDialogProps {
  children: React.ReactNode;
}

export function CreateTeamDialog({ children }: CreateTeamDialogProps) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [isInviting, setIsInviting] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [inviteUrl, setInviteUrl] = useState("");

  useEffect(() => {
    // Generate the invite URL on the client side
    if (typeof window !== 'undefined') {
      const baseUrl = window.location.origin;
      setInviteUrl(`${baseUrl}/metaverse?join=meta-kyoto-01`);
    }
  }, []);

  const suggestedInvites = [
    { name: 'thamanit', avatar: 'https://picsum.photos/seed/t1/40', email: 'thamanit@example.com' },
    { name: 'พิเชษฐ์ บัวชุม', avatar: 'https://picsum.photos/seed/p1/40', email: 'pichet@example.com' },
    { name: 'benjamin', avatar: 'https://picsum.photos/seed/b1/40', color: 'bg-purple-600', email: 'benjamin@example.com' },
    { name: 'Chayapat Fongkham', avatar: 'https://picsum.photos/seed/c1/40', color: 'bg-teal-600', email: 'chayapat@example.com' },
    { name: 'FANG', avatar: 'https://picsum.photos/seed/f1/40', color: 'bg-orange-200', email: 'fang@example.com' },
  ];

  const handleCopyLink = () => {
    navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    toast({
      title: "คัดลอกลิงก์แล้ว!",
      description: "คุณสามารถส่งลิงก์นี้ให้เพื่อนผ่านช่องทางต่างๆ ได้เลย",
    });
    setTimeout(() => setCopied(false), 2000);
  };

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
        setLastError(result.error || "เกิดข้อผิดพลาดในการส่งอีเมล");
      }
    } catch (error) {
      setLastError("ไม่สามารถเชื่อมต่อกับบริการส่งอีเมลได้");
    } finally {
      setIsInviting(false);
    }
  };

  const fillEmailFromSuggestion = (suggestion: typeof suggestedInvites[0]) => {
    setEmail(suggestion.email);
  };

  return (
    <Dialog onOpenChange={(open) => { if (!open) setLastError(null); }}>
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

          {/* New: Copy Link Section (Easiest Method) */}
          <div className="space-y-3 bg-primary/5 p-4 rounded-3xl border border-primary/10">
            <h3 className="font-bold text-sm text-primary flex items-center gap-2">
              <Copy className="w-4 h-4" /> วิธีที่ง่ายที่สุด: ส่งลิงก์ให้เพื่อน
            </h3>
            <div className="flex gap-2">
              <Input 
                readOnly 
                value={inviteUrl} 
                className="bg-white border-primary/20 rounded-xl h-12 text-xs font-mono"
              />
              <Button 
                onClick={handleCopyLink}
                className={`rounded-xl h-12 px-4 transition-all ${copied ? 'bg-green-600 hover:bg-green-700' : 'bg-primary'}`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              ลิงก์นี้จะเชิญเพื่อนเข้าร่วมในฐานะผู้ชมของ Map (Guest) ไม่ใช่ให้สิทธิ์เจ้าของโดยตรง
            </p>
          </div>

          <Separator className="opacity-50" />

          {/* Email Invite Section */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-foreground">หรือเชิญชวนผ่านอีเมล</h3>
            
            {lastError && (
              <Alert variant="destructive" className="rounded-2xl bg-destructive/5 border-destructive/20 text-destructive mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-[10px] leading-tight">
                  {lastError} (หากคุณไม่มี API Key แนะนำให้ใช้การคัดลอกลิงก์ด้านบนแทนครับ)
                </AlertDescription>
              </Alert>
            )}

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
                    <AvatarFallback className="bg-primary text-[8px] text-white">
                      {user.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs font-medium">{user.name}</span>
                  <Plus className="w-3 h-3 text-muted-foreground group-hover:text-primary transition-transform" />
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
                className="h-14 rounded-2xl border-muted bg-muted/20 text-base px-6 pr-16 focus-visible:ring-primary"
              />
              <Button 
                onClick={() => handleInvite(email)}
                disabled={isInviting || !email}
                className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-xl h-10 w-10 p-0 transition-all ${email && !isInviting ? 'bg-primary' : 'bg-muted'}`}
              >
                {isInviting ? <Loader2 className="w-4 h-4 text-white animate-spin" /> : <Send className="w-4 h-4 text-white" />}
              </Button>
            </div>
          </div>

          <Accordion type="single" collapsible className="w-full border-t pt-4">
            <AccordionItem value="item-1" className="border-none">
              <AccordionTrigger className="hover:no-underline py-2 font-bold text-base text-foreground text-left">
                สมาชิกในทีมจะเห็นดีไซน์ของฉันมั้ย?
              </AccordionTrigger>
              <AccordionContent className="pt-4 text-sm leading-relaxed text-foreground/90">
                ดีไซน์ของคุณจะไม่แชร์โดยอัตโนมัติ สมาชิกทีมจะเห็นเฉพาะ Map ที่คุณส่งลิงก์คำเชิญให้เข้าร่วมเท่านั้นครับ
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </DialogContent>
    </Dialog>
  );
}
