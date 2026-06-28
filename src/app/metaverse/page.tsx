
"use client"

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc, serverTimestamp } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { MetaverseSidebar } from '@/components/metaverse/MetaverseSidebar';
import { MapItem } from '@/components/metaverse/Building';
import { useToast } from '@/hooks/use-toast';
import { getFirestoreDb, getFirebaseStorage } from '@/lib/firebase';
import { createSocket } from '@/modules/multiplayer/services/multiplayer.service';

// Dynamically import heavy 3D and interactive components
const MapViewport = dynamic(() => import('@/components/metaverse/MapViewport').then(mod => mod.MapViewport), { 
  ssr: false,
  loading: () => <div className="flex-1 bg-muted/20 animate-pulse flex items-center justify-center text-muted-foreground font-headline">Loading World...</div>
});

const ChatSystem = dynamic(() => import('@/modules/chat/components/ChatSystem').then(mod => mod.ChatSystem), { 
  ssr: false 
});

const AssetControls = dynamic(() => import('@/components/metaverse/AssetControls').then(mod => mod.AssetControls), { 
  ssr: false 
});

export default function MetaversePage() {
  const { toast } = useToast();
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [roomId, setRoomId] = useState('meta-kyoto-01');
  const [userName, setUserName] = useState('ผู้เข้าร่วม');
  const [participants, setParticipants] = useState<{ id: string; name: string; role: string; email?: string; lastSeen?: Date; x?: number; z?: number }[]>([]);
  const [participantAvatars, setParticipantAvatars] = useState<MapItem[]>([]);
  const participantIdRef = useRef(
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  );

  const createInitialItems = (guest: boolean): MapItem[] => [
    { id: 'base-0', type: 'baseplate', x: 0, y: 0, z: 0, scale: 1, name: 'Main Baseplate', color: '#f8f9fa', visible: true, intensity: 1 },
    { id: '1', type: 'building', x: -10, z: -10, scale: 3, name: 'Main HQ', color: '#6d28d9', intensity: 1, visible: true },
    {
      id: '2',
      type: 'avatar',
      x: 0,
      z: 0,
      scale: 1,
      name: guest ? 'คุณ (ผู้เข้าร่วม)' : 'คุณ (เจ้าของ)',
      color: guest ? '#0ea5e9' : '#7c3aed',
      visible: true,
    },
    {
      id: 'owner-1',
      type: 'avatar',
      x: -4,
      z: 1,
      scale: 1,
      name: guest ? 'เจ้าของ' : 'AI Host',
      color: guest ? '#7c3aed' : '#f97316',
      visible: true,
    },
    { id: '3', type: 'robot', x: 5, z: -5, scale: 1.2, name: 'AI Cobot Helper', color: '#ffffff', intensity: 1, visible: true },
    { id: 'friend-1', type: 'avatar', x: -3, z: 4, scale: 1, name: 'เพื่อน: Ami', color: '#db2777', visible: true },
    { id: 'friend-2', type: 'avatar', x: 4, z: 2, scale: 1, name: 'เพื่อน: Pichet', color: '#059669', visible: true },
    { id: '5', type: 'building', x: 12, z: 12, scale: 4, name: 'Warehouse A1', color: '#4f46e5', intensity: 1, visible: true },
  ];

  const [items, setItems] = useState<MapItem[]>(() => createInitialItems(false));
  const socketRef = useRef<ReturnType<typeof createSocket> | null>(null);

  const cleanFirestoreData = (data: Record<string, unknown>) => {
    return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const join = params.get('join');
    const guestEmail = params.get('guestEmail') ?? undefined;
    const room = join || 'meta-kyoto-01';
    setRoomId(room);
    const guest = Boolean(join);
    setIsGuest(guest);
    setUserName(guest
      ? guestEmail
        ? `ผู้เข้าร่วม (${guestEmail.split('@')[0]})`
        : `ผู้เข้าร่วม-${participantIdRef.current.slice(0, 4)}`
      : 'เจ้าของ');
    setItems(createInitialItems(guest));
  }, []);

  useEffect(() => {
    if (!roomId) return;

    const db = getFirestoreDb();
    if (!db) return;
    const itemsRef = collection(db, 'rooms', roomId, 'items');
    const itemsQuery = query(itemsRef);
    const unsubscribe = onSnapshot(itemsQuery, async (snapshot) => {
      console.log('[firestore] items snapshot', roomId, snapshot.size, snapshot.docs.map((docItem) => docItem.id));
      if (snapshot.empty) {
        const initialItems = createInitialItems(isGuest);
        await Promise.all(initialItems.map((item) =>
          setDoc(doc(itemsRef, item.id), {
            ...cleanFirestoreData(item as unknown as Record<string, unknown>),
            updatedAt: serverTimestamp(),
          })
        ));
        setItems(initialItems);
        return;
      }

      const liveItems = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...(docItem.data() as Omit<MapItem, 'id'>),
      }));

      const defaultWorldItemIds = createInitialItems(false).map((item) => item.id);
      const missingDefaults = createInitialItems(false)
        .filter((item) => !liveItems.some((liveItem) => liveItem.id === item.id));
      if (missingDefaults.length > 0) {
        await Promise.all(missingDefaults.map((item) =>
          setDoc(doc(itemsRef, item.id), {
            ...cleanFirestoreData(item as unknown as Record<string, unknown>),
            updatedAt: serverTimestamp(),
          })
        ));
        liveItems.push(...missingDefaults);
      }

      const fallbackAvatars = createInitialItems(isGuest);
      ['2', 'owner-1'].forEach((requiredId) => {
        if (!liveItems.some((item) => item.id === requiredId)) {
          const fallback = fallbackAvatars.find((item) => item.id === requiredId);
          if (fallback) liveItems.push(fallback);
        }
      });

      setItems((prevItems) => {
        const customSocketItems = prevItems.filter((item) =>
          !liveItems.some((liveItem) => liveItem.id === item.id) &&
          !defaultWorldItemIds.includes(item.id)
        );
        return [...liveItems, ...customSocketItems];
      });
    });

    return () => unsubscribe();
  }, [roomId, isGuest]);

  // Socket connection for instant room item events
  useEffect(() => {
    if (!roomId) return;

    const socket = socketRef.current ?? createSocket();
    socketRef.current = socket;

    const handleConnect = () => {
      console.log('[socket] connect', roomId, socket.id);
      socket.emit('room:join', roomId);
    };

    const handleConnectError = (error: any) => {
      console.error('[socket] connect_error', error);
    };

    const handleItemAdded = (item: any) => {
      console.log('[socket] room:item:added', item?.id);
      setItems((prev) => {
        if (prev.find((p) => p.id === item.id)) return prev;
        return [...prev, item];
      });
    };

    const handleItemUpdated = (item: any) => {
      console.log('[socket] room:item:updated', item?.id);
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, ...item } : p)));
    };

    const handleItemRemoved = ({ itemId }: { itemId: string }) => {
      console.log('[socket] room:item:removed', itemId);
      setItems((prev) => prev.filter((p) => p.id !== itemId));
    };

    socket.on('connect', handleConnect);
    socket.on('connect_error', handleConnectError);
    socket.on('room:item:added', handleItemAdded);
    socket.on('room:item:updated', handleItemUpdated);
    socket.on('room:item:removed', handleItemRemoved);

    socket.connect();

    return () => {
      socket.off('connect', handleConnect);
      socket.off('connect_error', handleConnectError);
      socket.off('room:item:added', handleItemAdded);
      socket.off('room:item:updated', handleItemUpdated);
      socket.off('room:item:removed', handleItemRemoved);
      try { socket.disconnect(); } catch (e) {}
      socketRef.current = null;
    };
  }, [roomId]);

  const persistItemUpdate = async (id: string, updates: Partial<MapItem>) => {
    if (!roomId) return;
    const db = getFirestoreDb();
    if (!db) return;
    const itemRef = doc(db, 'rooms', roomId, 'items', id);
    await setDoc(itemRef, {
      ...cleanFirestoreData(updates),
      updatedAt: serverTimestamp(),
    }, { merge: true });
    try {
      const updated = { id, ...updates };
      console.log('[socket] emit room:item:update', id);
      socketRef.current?.emit('room:item:update', { roomId, item: updated });
    } catch (e) {
      console.warn('[socket] emit room:item:update failed', e);
    }
  };

  useEffect(() => {
    if (!roomId) return;

    const db = getFirestoreDb();
    if (!db) return;
    const participantRef = doc(db, 'rooms', roomId, 'participants', participantIdRef.current);
    const initialX = Math.floor(Math.random() * 24) - 12;
    const initialZ = Math.floor(Math.random() * 24) - 12;

    const registerParticipant = async () => {
      const params = new URLSearchParams(window.location.search);
      const guestEmail = params.get('guestEmail') ?? undefined;

      await setDoc(participantRef, cleanFirestoreData({
        name: userName,
        email: guestEmail,
        role: isGuest ? 'guest' : 'owner',
        joinedAt: serverTimestamp(),
        lastSeen: serverTimestamp(),
        x: initialX,
        z: initialZ,
      }));
    };

    registerParticipant();

    const heartbeat = window.setInterval(() => {
      setDoc(participantRef, { lastSeen: serverTimestamp() }, { merge: true });
    }, 30000);

    const removeParticipant = async () => {
      if (db) {
        await deleteDoc(participantRef).catch(() => null);
      }
    };

    window.addEventListener('beforeunload', removeParticipant);

    return () => {
      clearInterval(heartbeat);
      window.removeEventListener('beforeunload', removeParticipant);
      void removeParticipant();
    };
  }, [roomId, isGuest, userName]);

  useEffect(() => {
    if (!roomId) return;

    const db = getFirestoreDb();
    if (!db) {
      setParticipants([]);
      return;
    }
    const participantsRef = collection(db, 'rooms', roomId, 'participants');
    const participantsQuery = query(participantsRef, orderBy('joinedAt'));
    const unsubscribe = onSnapshot(participantsQuery, (snapshot) => {
      const participantsData = snapshot.docs.map((docItem) => {
        const data = docItem.data();
        return {
          id: docItem.id,
          name: (data as any).name || 'ผู้เข้าร่วม',
          email: (data as any).email || undefined,
          role: (data as any).role || 'guest',
          lastSeen: (data as any).lastSeen?.toDate?.() || undefined,
          x: typeof (data as any).x === 'number' ? (data as any).x : undefined,
          z: typeof (data as any).z === 'number' ? (data as any).z : undefined,
        };
      });

      setParticipants(participantsData);
      setParticipantAvatars(participantsData
        .filter((participant) => participant.id !== participantIdRef.current)
        .map((participant, index) => ({
          id: participant.id,
          type: 'avatar',
          x: participant.x ?? -8 + index * 3,
          z: participant.z ?? -8 + index * 3,
          y: 0,
          scale: 1,
          name: participant.name,
          color: participant.role === 'owner' ? '#7c3aed' : '#0ea5e9',
          visible: true,
        })));
    });

    return () => unsubscribe();
  }, [roomId]);

  const uploadAssetFile = async (itemId: string, file: File) => {
    const storage = getFirebaseStorage();
    if (!storage) {
      throw new Error('Firebase Storage is not available');
    }

    const storageRef = ref(storage, `rooms/${roomId}/items/${itemId}/${file.name}`);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  };

  const getModelFormatFromFile = (file: File) => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    return extension || undefined;
  };

  const addRoomItem = async (item: MapItem, file?: File): Promise<MapItem | null> => {
    if (!roomId) return null;
    const db = getFirestoreDb();
    if (!db) return null;

    let persistedItem = { ...item };
    if (file) {
      const modelUrl = await uploadAssetFile(item.id, file);
      persistedItem = { ...persistedItem, modelUrl, modelFormat: getModelFormatFromFile(file) };
    }

    const itemRef = doc(collection(db, 'rooms', roomId, 'items'), item.id);
    console.log('[firestore] set room item', roomId, item.id, persistedItem);
    try {
      await setDoc(itemRef, {
        ...cleanFirestoreData(persistedItem as unknown as Record<string, unknown>),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.warn('[firestore] set room item failed', roomId, item.id, error);
    }

    try {
      console.log('[socket] emit room:item:add', item.id);
      socketRef.current?.emit('room:item:add', { roomId, item: persistedItem });
    } catch (e) {
      console.warn('[socket] emit room:item:add failed', e);
    }

    return persistedItem;
  };

  const handleAddBuilding = async (name: string) => {
    const newBuilding: MapItem = {
      id: Date.now().toString(),
      type: 'building',
      x: (Math.random() * 30) - 15,
      z: (Math.random() * 30) - 15,
      scale: 2,
      name: name,
      color: `hsl(${Math.random() * 360}, 70%, 60%)`,
      intensity: 1,
      modelUrl: null,
      visible: true,
    };

    const persisted = await addRoomItem(newBuilding);
    if (persisted) {
      setItems((prev) => [...prev, persisted]);
    }

    toast({
      title: 'Building Created',
      description: `${name} has been added to the map.`,
    });
  };

  const handleAddCobot = async (name: string) => {
    const newCobot: MapItem = {
      id: Date.now().toString(),
      type: 'robot',
      x: (Math.random() * 20) - 10,
      z: (Math.random() * 20) - 10,
      scale: 1,
      name: name,
      color: '#ffffff',
      intensity: 1,
      visible: true,
    };

    const persisted = await addRoomItem(newCobot);
    if (persisted) {
      setItems((prev) => [...prev, persisted]);
    }

    toast({
      title: 'AI Cobot Deployed',
      description: `${name} is now active in the metaverse.`,
    });
  };

  const handleAddAIAgent = async (name: string) => {
    const newAgent: MapItem = {
      id: Date.now().toString(),
      type: 'ai_agent',
      x: (Math.random() * 10) - 5,
      z: (Math.random() * 10) - 5,
      y: 0,
      scale: 1,
      name: name,
      color: '#f97316',
      intensity: 1,
      visible: true,
    };

    const persisted = await addRoomItem(newAgent);
    if (persisted) {
      setItems((prev) => [...prev, persisted]);
    }

    toast({
      title: 'AI Agent Robot Deployed',
      description: `${name} is ready for collaboration.`,
    });
  };

  const handleAddLedScreen = async (name: string) => {
    const newScreen: MapItem = {
      id: Date.now().toString(),
      type: 'led_screen',
      x: (Math.random() * 15) - 7.5,
      z: (Math.random() * 15) - 7.5,
      y: 3,
      scale: 1,
      name: name,
      color: '#a855f7',
      intensity: 1.5,
      visible: true,
    };

    const persisted = await addRoomItem(newScreen);
    if (persisted) {
      setItems((prev) => [...prev, persisted]);
    }

    toast({
      title: 'LED Screen Deployed',
      description: `${name} is now visible on the map.`,
    });
  };

  const handleUpdateItem = (id: string, updates: Partial<MapItem>) => {
    if (isGuest) {
      toast({
        title: 'ผู้เข้าร่วมไม่มีสิทธิ์แก้ไข',
        description: 'ในขณะนี้คุณสามารถชมและแชทได้เท่านั้น เจ้าของจะเป็นผู้แก้ไขแผนที่',
      });
      return;
    }

    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
    void persistItemUpdate(id, updates);
  };

  const handleSelectItem = (id: string | null) => {
    setSelectedItemId(id);
  };

  const userStatusText = isGuest
    ? `คุณเข้าร่วมในฐานะผู้ชมของ ${roomId}: สามารถสำรวจและแชทได้ แต่ไม่ใช่เจ้าของ`
    : 'คุณเป็นเจ้าของ Map และสามารถจัดการทรัพยากรได้อย่างเต็มที่';

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full overflow-hidden bg-background">
        <MetaverseSidebar 
          onAddBuilding={handleAddBuilding} 
          onAddCobot={handleAddCobot}
          onAddAIAgent={handleAddAIAgent}
          onAddLedScreen={handleAddLedScreen}
          items={items}
          onSelectItem={handleSelectItem}
          selectedItemId={selectedItemId}
          isGuest={isGuest}
        />
        <SidebarInset className="flex flex-col relative overflow-hidden">
          {isGuest && (
            <div className="absolute top-6 left-6 right-6 z-20">
              <div className="rounded-3xl border border-primary/20 bg-primary/10 text-primary px-4 py-3 text-sm shadow-lg backdrop-blur-md">
                {userStatusText}
              </div>
            </div>
          )}
          <div className="flex-1 relative bg-muted/20">
            <MapViewport 
              roomId={roomId}
              items={[...items, ...participantAvatars]} 
              onUpdateItem={handleUpdateItem} 
              selectedItemId={selectedItemId}
              onSelectItem={handleSelectItem}
              onUploadAsset={uploadAssetFile}
            />
            
            <div className="absolute top-6 left-6 right-6 flex justify-between items-start pointer-events-none">
              <div className="bg-card/90 backdrop-blur-md border-2 rounded-2xl p-4 shadow-2xl pointer-events-auto">
                <h3 className="text-[10px] font-bold text-primary uppercase tracking-[0.2em] mb-1">Neo Kyoto District</h3>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm font-semibold">{participants.length} คนเข้าร่วม</span>
                  </div>
                </div>
                <div className="mt-3 text-xs text-muted-foreground">
                  {participants.slice(0, 3).map((participant) => (
                    <span key={participant.id} className="inline-flex items-center mr-2">
                      <span className="h-2 w-2 rounded-full bg-primary mr-1"></span>
                      {participant.email ? `${participant.name} (${participant.email.split('@')[0]})` : participant.name}
                    </span>
                  ))}
                  {participants.length > 3 ? `+${participants.length - 3} คน` : ''}
                </div>
              </div>

              <div className="flex flex-col gap-2 pointer-events-auto">
                <AssetControls onUpload={async (item, file) => {
                  const persistedItem = await addRoomItem(item, file);
                  if (persistedItem) {
                    setItems((prev) => [...prev, persistedItem]);
                  }
                }} />
              </div>
            </div>

            <div className="absolute bottom-6 right-6 flex flex-col items-end gap-4 pointer-events-none">
              <div className="pointer-events-auto">
                 <ChatSystem roomId={roomId} userName={userName} />
              </div>
            </div>
          </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
