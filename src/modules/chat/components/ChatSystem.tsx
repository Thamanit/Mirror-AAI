"use client"

import React, { useState, useEffect, useRef } from 'react';
import { Send, Mic, MicOff, Users, Smile, Hash, MessageCircle, Minus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { chatWithAIRobot } from '@/ai/flows/chat-with-ai-robot-flow';
import { cn } from '@/lib/utils';
import { addDoc, collection, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { getFirestoreDb } from '@/lib/firebase';

type Message = {
  id: string;
  sender: string;
  text: string;
  timestamp: Date;
  isAI?: boolean;
};

interface ChatSystemProps {
  roomId: string;
  userName: string;
}

export function ChatSystem({ roomId, userName }: ChatSystemProps) {
  const [mounted, setMounted] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isMicOn, setIsMicOn] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || !roomId) return;

    const db = getFirestoreDb();
    if (!db) return;

    const messagesRef = collection(db, 'rooms', roomId, 'messages');
    const messagesQuery = query(messagesRef, orderBy('timestamp'));

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      setMessages(snapshot.docs.map((docItem) => {
        const data = docItem.data();
        return {
          id: docItem.id,
          sender: data.sender || 'Guest',
          text: data.text || '',
          timestamp: data.timestamp?.toDate ? data.timestamp.toDate() : new Date(),
          isAI: data.isAI || false,
        } as Message;
      }));
    });

    return () => unsubscribe();
  }, [mounted, roomId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isMinimized, mounted]);

  const handleSend = async () => {
    if (!input.trim() || !roomId) return;

    const db = getFirestoreDb();
    if (!db) return;
    const messagesRef = collection(db, 'rooms', roomId, 'messages');

    await addDoc(messagesRef, {
      sender: userName,
      text: input,
      timestamp: serverTimestamp(),
      isAI: false,
    });

    setInput('');

    const userMessage = input.trim();
    const lower = userMessage.toLowerCase();
    const isRobotMessage = lower.startsWith('@robot') || lower.startsWith('@mir') || lower.includes('@mir') || lower.startsWith('mir ') || lower.startsWith('mir:');

    if (isRobotMessage) {
      const cleanMessage = userMessage
        .replace(/@robot/ig, '')
        .replace(/@mir/ig, '')
        .replace(/^mir[:\s]+/i, '')
        .trim();

      const response = await chatWithAIRobot({
        message: cleanMessage,
        robotPersonality: "A helpful and futuristic AI Cobot guide named Mir. You are friendly, collaborative, safety-focused, and concise."
      });

      await addDoc(messagesRef, {
        sender: 'Mir',
        text: response.response,
        timestamp: serverTimestamp(),
        isAI: true,
      });
    }
  };

  if (!mounted) {
    return null;
  }

  if (isMinimized) {
    return (
      <Button 
        onClick={() => setIsMinimized(false)}
        className="w-14 h-14 rounded-full shadow-2xl bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center transition-all hover:scale-110 active:scale-95"
      >
        <div className="relative">
          <MessageCircle className="w-7 h-7" />
          <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 border-2 border-primary rounded-full" />
        </div>
      </Button>
    );
  }

  return (
    <div className="w-full md:w-[450px] bg-card/95 backdrop-blur-xl border-2 rounded-3xl shadow-2xl overflow-hidden flex flex-col h-[450px] transition-all animate-in slide-in-from-bottom-4">
      <div className="p-4 border-b flex items-center justify-between bg-primary/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center">
            <MessageCircle className="w-4 h-4 text-primary" />
          </div>
          <h4 className="font-bold font-headline">Cobot Chat</h4>
        </div>
        <div className="flex items-center gap-1">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsMicOn(!isMicOn)}
            className={cn("h-8 w-8 rounded-lg", isMicOn ? "text-green-500 bg-green-50" : "text-muted-foreground")}
          >
            {isMicOn ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-muted-foreground">
            <Users className="w-4 h-4" />
          </Button>
          <div className="w-px h-4 bg-border mx-1" />
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsMinimized(true)}
            className="h-8 w-8 rounded-lg text-muted-foreground hover:bg-muted"
          >
            <Minus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <Tabs defaultValue="public" className="flex-1 flex flex-col overflow-hidden">
        <div className="px-4 pt-2">
          <TabsList className="w-full bg-muted/50 h-9 p-1 rounded-xl">
            <TabsTrigger value="public" className="flex-1 gap-2 rounded-lg text-xs"><Hash className="w-3 h-3" /> Public</TabsTrigger>
            <TabsTrigger value="friends" className="flex-1 gap-2 rounded-lg text-xs"><Users className="w-3 h-3" /> Friends</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="public" className="flex-1 overflow-hidden p-0 m-0">
          <ScrollArea className="h-full px-4 pt-4" ref={scrollRef}>
            <div className="space-y-4 mb-4">
              {messages.map((msg) => {
                const isOwnMessage = msg.sender === userName;
                const senderLabel = isOwnMessage ? 'คุณ' : msg.sender;

                return (
                  <div key={msg.id} className={`flex flex-col ${isOwnMessage ? 'items-end' : 'items-start'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-bold uppercase tracking-wider ${msg.isAI ? 'text-primary' : 'text-muted-foreground'}`}>
                        {senderLabel}
                      </span>
                      <span className="text-[10px] text-muted-foreground/50">
                        {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm shadow-sm ${
                      isOwnMessage
                        ? 'bg-primary text-primary-foreground rounded-tr-none'
                        : msg.isAI
                          ? 'bg-secondary/10 border border-secondary/20 text-foreground rounded-tl-none font-medium italic'
                          : 'bg-muted/80 text-foreground rounded-tl-none'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        </TabsContent>
        <TabsContent value="friends" className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          No active friend chats
        </TabsContent>
      </Tabs>

      <div className="p-4 border-t bg-card/50">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type @Mir or @Robot to chat with Cobot..." 
              className="pr-10 bg-background border shadow-inner rounded-xl h-11 focus-visible:ring-primary"
            />
            <Button variant="ghost" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground h-8 w-8 hover:bg-transparent">
              <Smile className="w-4 h-4" />
            </Button>
          </div>
          <Button onClick={handleSend} className="bg-primary hover:bg-primary/90 text-white rounded-xl h-11 w-11 p-0 shadow-lg shadow-primary/20 transition-transform active:scale-90">
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
