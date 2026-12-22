import type { ProfileTarget } from "../../profile/validations/publicProfile";

interface ChatParticipants {
  currentUserUid: string;
  participantUid?: string;
  requesterUid?: string;
  driverUid?: string;
  recipientRole?: string;
}

export function getChatProfile({
  currentUserUid,
  participantUid,
  requesterUid,
  driverUid,
  recipientRole,
}: ChatParticipants): ProfileTarget | undefined {
  if (!currentUserUid || participantUid === currentUserUid) return;

  if (participantUid) {
    if (participantUid === requesterUid) return { uid: participantUid, role: "requester" };
    if (participantUid === driverUid) return { uid: participantUid, role: "driver" };
    // Several drivers can have separate conversations about one request.
    if (currentUserUid === requesterUid) return { uid: participantUid, role: "driver" };
    if (currentUserUid === driverUid) return { uid: participantUid, role: "requester" };
    if (recipientRole === "driver" || recipientRole === "requester") {
      return { uid: participantUid, role: recipientRole };
    }
    return;
  }

  if (requesterUid && requesterUid !== currentUserUid) {
    return { uid: requesterUid, role: "requester" };
  }
  if (!requesterUid && driverUid && driverUid !== currentUserUid) {
    return { uid: driverUid, role: "driver" };
  }
}
