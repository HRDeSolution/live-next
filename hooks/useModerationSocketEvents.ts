import { useEffect } from 'react';

interface UseModerationSocketEventsParams {
  socket: any;
  wsConnected: boolean;
  currentUser: any;
  liveKitService: any;
  setMicEnabled: (enabled: boolean) => void;
  setCameraEnabled: (enabled: boolean) => void;
  setParticipants: (updater: (prev: any[]) => any[]) => void;
  setIsHostState: (isHost: boolean) => void;
  matchesParticipantId: (participant: any, targetId: string) => boolean;
  onKicked: () => void;
  onHostTransfer?: () => void;
  onAuthError?: () => void;
}

export const useModerationSocketEvents = ({
  socket,
  wsConnected,
  currentUser,
  liveKitService,
  setMicEnabled,
  setCameraEnabled,
  setParticipants,
  setIsHostState,
  matchesParticipantId,
  onKicked,
  onHostTransfer,
  onAuthError,
}: UseModerationSocketEventsParams) => {
  useEffect(() => {
    if (!socket || !wsConnected) return;

    const handleKicked = async () => {
      try {
        const local = liveKitService?.room?.localParticipant;
        if (local) {
          await local.setMicrophoneEnabled(false);
          await local.setCameraEnabled(false);
        }
      } catch {
        // ignore and continue redirect flow
      }
      onKicked();
    };

    const handleForceMute = async (data?: any) => {
      const currentUserId = String(currentUser?._id || currentUser?.id || '');
      const targetUserId = String(data?.targetUserId || '');
      if (targetUserId && (!currentUserId || targetUserId !== currentUserId)) {
        return;
      }

      try {
        const local = liveKitService?.room?.localParticipant;
        if (local) {
          await local.setMicrophoneEnabled(false);
        }
      } catch {
        // keep UI conservative
      }

      setMicEnabled(false);
      setParticipants((prev) =>
        prev.map((p) =>
          matchesParticipantId(p, currentUser?._id || currentUser?.id)
            ? { ...p, micState: 'MUTED_BY_HOST' }
            : p,
        ),
      );
    };

    const handleForceCameraOff = async (data?: any) => {
      const currentUserId = String(currentUser?._id || currentUser?.id || '');
      const targetUserId = String(data?.targetUserId || '');
      if (targetUserId && (!currentUserId || targetUserId !== currentUserId)) {
        return;
      }

      try {
        const local = liveKitService?.room?.localParticipant;
        if (local) {
          await local.setCameraEnabled(false);
        }
      } catch {
        // keep UI conservative
      }

      setCameraEnabled(false);
      setParticipants((prev) =>
        prev.map((p) =>
          matchesParticipantId(p, currentUser?._id || currentUser?.id)
            ? { ...p, cameraState: 'OFF_BY_HOST' }
            : p,
        ),
      );
    };

    const handleHostTransfer = (data: any) => {
      const transferredUserId = currentUser?._id || currentUser?.id;
      if (data?.userId === transferredUserId) {
        setIsHostState(true);
        onHostTransfer?.();
      }
    };

    const handleSocketError = (error: any) => {
      if (!error?.message) return;
      if (
        error.message.includes('UNAUTHENTICATED') ||
        error.message.includes('No authentication token') ||
        error.message.includes('Invalid authentication token') ||
        error.message.includes('Connection failed') ||
        error.message.includes('User not found')
      ) {
        onAuthError?.();
      }
    };

    socket.on('KICKED', handleKicked);
    socket.on('FORCE_MUTE', handleForceMute);
    socket.on('FORCE_CAMERA_OFF', handleForceCameraOff);
    socket.on('host-transfer', handleHostTransfer);
    socket.on('ERROR', handleSocketError);

    return () => {
      socket.off('KICKED', handleKicked);
      socket.off('FORCE_MUTE', handleForceMute);
      socket.off('FORCE_CAMERA_OFF', handleForceCameraOff);
      socket.off('host-transfer', handleHostTransfer);
      socket.off('ERROR', handleSocketError);
    };
  }, [
    socket,
    wsConnected,
    currentUser,
    liveKitService,
    setMicEnabled,
    setCameraEnabled,
    setParticipants,
    setIsHostState,
    matchesParticipantId,
    onKicked,
    onHostTransfer,
    onAuthError,
  ]);
};
