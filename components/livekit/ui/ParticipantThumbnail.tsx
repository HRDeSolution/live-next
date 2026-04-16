import React, { useRef, useEffect, useState } from 'react';
import styles from './RoomMain.module.scss';

interface ParticipantThumbnailProps {
  participantId: string;
  targetUserId?: string;
  name: string;
  videoTrack?: any;
  audioTrack?: any;
  isSpeaking?: boolean;
  isHandRaised?: boolean;
  isMuted?: boolean;
  isVideoOff?: boolean;
  avatarUrl?: string;
  isHost?: boolean;
  isScreenSharing?: boolean;
  isWhiteboarding?: boolean;
  isLocalParticipant?: boolean;
  isSelected?: boolean;
  currentUserIsHost?: boolean;
  isRecording?: boolean;
  onKickParticipant?: (participant: any) => void;
  onLowerHand?: (targetUserId: string) => void;
  onForceMuteParticipant?: (participantId: string) => void;
  onForceCameraOffParticipant?: (participantId: string) => void;
  onClick?: () => void;
}

export const ParticipantThumbnail: React.FC<ParticipantThumbnailProps> = ({
  participantId,
  targetUserId,
  name,
  videoTrack,
  audioTrack,
  isSpeaking = false,
  isHandRaised = false,
  isMuted = false,
  isVideoOff = false,
  avatarUrl,
  isHost = false,
  isScreenSharing = false,
  isWhiteboarding = false,
  isLocalParticipant = false,
  isSelected = false,
  currentUserIsHost = false,
  isRecording = false,
  onKickParticipant,
  onLowerHand,
  onForceMuteParticipant,
  onForceCameraOffParticipant,
  onClick,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [shouldShake, setShouldShake] = useState(false);
  const previousHandRaised = useRef(isHandRaised);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !videoTrack || isVideoOff) {
      if (el && videoTrack) {
        try {
          videoTrack.detach(el);
        } catch {}
      }
      return;
    }

    if (el.offsetWidth === 0) {
      const timer = setTimeout(() => { 
        if (el.offsetWidth > 0 && !isVideoOff) {
          videoTrack.detach(el);
          videoTrack.attach(el);
        }
      }, 800);
      return () => clearTimeout(timer);
    }

    videoTrack.detach(el);
    videoTrack.attach(el);

    return () => {
      videoTrack.detach(el);
    };
  }, [videoTrack, isVideoOff]);

  useEffect(() => {
    if (!audioRef.current || !audioTrack) return;
    
    if (isLocalParticipant || participantId === 'local') {
      audioRef.current.muted = true;
      audioRef.current.volume = 0;
      return;
    }
    
    try {
      audioTrack.detach(audioRef.current);
    } catch {}
    audioTrack.attach(audioRef.current);
    audioRef.current.muted = false;
    
    return () => {
      try {
        if (audioRef.current && audioTrack) {
          audioTrack.detach(audioRef.current);
        }
      } catch {}
    };
  }, [audioTrack, participantId, isLocalParticipant]);
  
  useEffect(() => {
    if (isHandRaised && !previousHandRaised.current) {
      setShouldShake(true);
      const timer = setTimeout(() => {
        setShouldShake(false);
      }, 500);
      return () => clearTimeout(timer);
    }
    previousHandRaised.current = isHandRaised;
  }, [isHandRaised]);

  const thumbnailClasses = [
    styles['participant-thumbnail'],
    isSpeaking ? styles['speaking'] : '',
    isHandRaised ? styles['hand-raised-border'] : '',
    shouldShake ? styles['shake-once'] : '',
    isSelected ? styles['selected'] : '',
  ].filter(Boolean).join(' ');

  return (
    <div 
      className={thumbnailClasses}
      onClick={onClick}
    >
      <audio ref={audioRef} autoPlay playsInline style={{ display: 'none' }} />
      
      <div className={styles['thumbnail-video-container']}>
        {!isVideoOff && videoTrack ? (
          <video
            ref={videoRef}
            className={styles['thumbnail-video']}
            autoPlay
            playsInline
            muted
          />
        ) : (
          <div className={styles['thumbnail-avatar']}>
            {avatarUrl ? (
              <img src={avatarUrl} alt={name} className={styles['avatar-image']} />
            ) : (
              <div className={styles['avatar-placeholder']}>
                {name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Host controls overlay - appears on hover */}
      {currentUserIsHost && !isLocalParticipant && (
        <div className={styles['thumbnail-host-controls']}>
          {isHandRaised && onLowerHand && (
            <button
              onClick={(e) => { e.stopPropagation(); onLowerHand(targetUserId || participantId); }}
              className={`${styles['ctrl-btn']} ${styles['ctrl-lower-hand']}`}
              title="Lower hand"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 11V6a2 2 0 0 0-4 0v1"/>
                <path d="M14 10V4a2 2 0 0 0-4 0v2"/>
                <path d="M10 10.5V6a2 2 0 0 0-4 0v8"/>
                <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-5.9-2.4L2.3 15a1.4 1.4 0 0 1 2-2l1.7 2"/>
              </svg>
            </button>
          )}
          <button
            onClick={(e) => { e.stopPropagation(); onForceMuteParticipant && onForceMuteParticipant(participantId); }}
            className={`${styles['ctrl-btn']} ${styles['ctrl-mute']}`}
            title="Mute participant"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="1" y1="1" x2="23" y2="23"/>
              <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>
              <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2c0 .76-.13 1.49-.36 2.18"/>
              <line x1="12" y1="19" x2="12" y2="23"/>
              <line x1="8" y1="23" x2="16" y2="23"/>
            </svg>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onForceCameraOffParticipant && onForceCameraOffParticipant(participantId); }}
            className={`${styles['ctrl-btn']} ${styles['ctrl-camera']}`}
            title="Turn off camera"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="1" y1="1" x2="23" y2="23"/>
              <path d="M21 21H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3m3-3h6l2 3h4a2 2 0 0 1 2 2v9.34m-7.72-2.06a4 4 0 1 1-5.56-5.56"/>
            </svg>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onKickParticipant && onKickParticipant({ participantId, name }); }}
            className={`${styles['ctrl-btn']} ${styles['ctrl-kick']}`}
            title="Remove participant"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="8.5" cy="7" r="4"/>
              <line x1="18" y1="8" x2="23" y2="13"/>
              <line x1="23" y1="8" x2="18" y2="13"/>
            </svg>
          </button>
        </div>
      )}

      {/* Hand raise indicator badge - small dot, top-left */}
      {isHandRaised && (
        <div className={styles['hand-badge']}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18 11V6a2 2 0 0 0-4 0v1l0 0V4a2 2 0 0 0-4 0v2l0 0V6a2 2 0 0 0-4 0v8l-1.8-1.6a1.4 1.4 0 0 0-2 2l3.8 4.4C7.5 21.1 9.2 22 12 22h2a8 8 0 0 0 8-8v-6a2 2 0 0 0-4 0v3"/>
          </svg>
        </div>
      )}

      {/* Whiteboard indicator */}
      {isWhiteboarding && (
        <div className={styles['whiteboard-badge']}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
          </svg>
        </div>
      )}

      {/* Bottom info bar */}
      <div className={styles['thumbnail-info']}>
        <div className={styles['thumbnail-info-row']}>
          <div className={styles['participant-name']}>
            {isHost && <span className={styles['host-badge']}>HOST</span>}
            <span className={styles['name-text']}>{name}</span>
          </div>
          
          <div className={styles['thumbnail-indicators']}>
            {isVideoOff && (
              <div className={`${styles['indicator']} ${styles['camera-off']}`} title="Camera off">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="1" y1="1" x2="23" y2="23"/>
                  <path d="M21 21H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h3m3-3h6l2 3h4a2 2 0 0 1 2 2v9.34m-7.72-2.06a4 4 0 1 1-5.56-5.56"/>
                </svg>
              </div>
            )}

            {isMuted && (
              <div className={`${styles['indicator']} ${styles['mic-off']}`}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="1" y1="1" x2="23" y2="23"/>
                  <path d="M9 9v3a3 3 0 0 0 5.12 2.12"/>
                  <path d="M15 9.34V4a3 3 0 0 0-5.94-.6"/>
                </svg>
              </div>
            )}
            
            {isScreenSharing && (
              <div className={`${styles['indicator']} ${styles['screen-sharing']}`} title="Screen sharing">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20 18c1.1 0 1.99-.9 1.99-2L22 6c0-1.1-.9-2-2-2H4c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2H0v2h24v-2h-4zM4 6h16v10H4V6z"/>
                </svg>
              </div>
            )}

            {isSpeaking && (
              <div className={`${styles['indicator']} ${styles['speaking-wave']}`}>
                <span className={styles['wave-bar']}></span>
                <span className={styles['wave-bar']}></span>
                <span className={styles['wave-bar']}></span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
