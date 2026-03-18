export const getParticipantIdentity = (participant: any): string | null => {
  return participant?.user?._id || participant?.userId || participant?.identity || participant?._id || null;
};

export const getParticipantUserId = (participant: any): string | null => {
  return participant?.user?._id || participant?.userId || participant?.identity || null;
};

export const getParticipantBackendId = (participant: any): string | null => {
  return participant?.backendId || participant?._id || null;
};

export const matchesParticipantIdentity = (participant: any, targetId: string): boolean => {
  const identity = getParticipantIdentity(participant);
  const participantId = participant?._id;
  const userId = participant?.userId;

  return identity === targetId || participantId === targetId || userId === targetId || participant?.user?._id === targetId;
};
