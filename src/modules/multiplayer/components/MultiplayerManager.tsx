"use client";

import React, { useEffect } from 'react';
import { useMultiplayer } from '@/modules/multiplayer/hooks/useMultiplayer';
import type { PlayerTransform, RemotePlayerState } from '@/modules/multiplayer/services/multiplayer.service';

interface MultiplayerManagerRenderProps {
  remotePlayers: RemotePlayerState[];
  sendTransform: (transform: PlayerTransform) => void;
  getTransformRef: (socketId: string) => React.MutableRefObject<PlayerTransform> | undefined;
}

interface MultiplayerManagerProps {
  roomId: string;
  localName: string;
  localColor: string;
  initialTransform: PlayerTransform;
  children: (props: MultiplayerManagerRenderProps) => React.ReactNode;
}

export function MultiplayerManager({
  roomId,
  localName,
  localColor,
  initialTransform,
  children,
}: MultiplayerManagerProps) {
  const { connect, disconnect, remotePlayers, sendTransform, getTransformRef } = useMultiplayer({
    roomId,
    name: localName,
    color: localColor,
  });

  const initialTransformRef = React.useRef(initialTransform);

  useEffect(() => {
    initialTransformRef.current = initialTransform;
  }, [initialTransform]);

  useEffect(() => {
    connect(initialTransformRef.current);
    return () => {
      disconnect();
    };
  }, [connect, disconnect]);

  return <>{children({ remotePlayers, sendTransform, getTransformRef })}</>;
}
