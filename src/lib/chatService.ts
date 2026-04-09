import { db } from "./firebase";
import {
  collection,
  addDoc,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  getDocs
} from "firebase/firestore";

export interface ChatMessage {
  id?: string;
  chatRoomId: string;
  senderId: string;
  senderName: string;
  senderRole: "employee" | "candidate";
  text: string;
  timestamp: Timestamp | null;
}

// Generate a consistent chat room ID from a referral request ID
export function getChatRoomId(requestId: string): string {
  return `chat_${requestId}`;
}

// Send a message to a chat room
export async function sendMessage(
  chatRoomId: string,
  senderId: string,
  senderName: string,
  senderRole: "employee" | "candidate",
  text: string
) {
  const messagesRef = collection(db, "chats", chatRoomId, "messages");
  await addDoc(messagesRef, {
    chatRoomId,
    senderId,
    senderName,
    senderRole,
    text,
    timestamp: serverTimestamp(),
  });
}

// Subscribe to real-time messages in a chat room
export function subscribeToMessages(
  chatRoomId: string,
  callback: (messages: ChatMessage[]) => void
) {
  const messagesRef = collection(db, "chats", chatRoomId, "messages");
  const q = query(messagesRef, orderBy("timestamp", "asc"));

  return onSnapshot(q, (snapshot) => {
    const messages: ChatMessage[] = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as ChatMessage[];
    callback(messages);
  });
}

// Get all chat rooms for a user (by checking referral requests)
export async function getUserChatRooms(userId: string, role: "employee" | "candidate") {
  // This pulls from localStorage referral requests that are accepted
  // In a production app, this would query Firestore
  const storedRequests = JSON.parse(localStorage.getItem('referralRequests') || '[]');
  const mockRequestsRaw = await import("./mockDb").then(m => m.mockRequests);
  const allRequests = [...mockRequestsRaw, ...storedRequests];
  
  const field = role === "employee" ? "employeeId" : "candidateId";
  return allRequests.filter(
    (r: any) => r[field] === userId && r.status === "accepted"
  );
}
