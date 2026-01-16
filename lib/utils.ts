export function formatTime(dateString: string): string {
  const date = new Date(dateString);
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return `${hours}:${minutes.toString().padStart(2, '0')}`;
}

export function getOtherParticipant(participants: string[], currentUserId: string): string {
  return participants.find(p => p !== currentUserId) || '';
}

