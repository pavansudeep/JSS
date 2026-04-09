"use client";

import { useState, useEffect, useRef } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { sendMessage, subscribeToMessages, getChatRoomId, ChatMessage } from "@/lib/chatService";

interface ChatBoxProps {
  requestId: string;
  currentUserId: string;
  currentUserName: string;
  currentUserRole: "employee" | "candidate";
  otherUserName: string;
  onClose: () => void;
}

export default function ChatBox({
  requestId,
  currentUserId,
  currentUserName,
  currentUserRole,
  otherUserName,
  onClose,
}: ChatBoxProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatRoomId = getChatRoomId(requestId);

  useEffect(() => {
    const unsubscribe = subscribeToMessages(chatRoomId, (msgs) => {
      setMessages(msgs);
    });
    return () => unsubscribe();
  }, [chatRoomId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      await sendMessage(chatRoomId, currentUserId, currentUserName, currentUserRole, text.trim());
      setText("");
    } catch (err) {
      console.error("Failed to send message:", err);
    }
    setSending(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-700 shadow-2xl overflow-hidden flex flex-col" style={{ maxHeight: "420px" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-2">
          <div className="bg-purple-500/20 p-1.5 rounded-lg">
            <MessageCircle size={16} className="text-purple-400" />
          </div>
          <span className="font-semibold text-sm text-white">{otherUserName}</span>
          <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
        </div>
        <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors p-1">
          <X size={18} />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 min-h-[200px]" style={{ maxHeight: "280px" }}>
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full py-8 text-center">
            <MessageCircle size={32} className="text-slate-600 mb-2" />
            <p className="text-slate-500 text-sm">No messages yet</p>
            <p className="text-slate-600 text-xs mt-1">Say hi to start the conversation!</p>
          </div>
        )}
        {messages.map((msg, i) => {
          const isMe = msg.senderId === currentUserId;
          return (
            <div key={msg.id || i} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[75%] px-4 py-2.5 text-sm leading-relaxed ${
                  isMe
                    ? "bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-2xl rounded-br-md shadow-lg shadow-purple-500/10"
                    : "bg-slate-800 text-slate-200 rounded-2xl rounded-bl-md border border-slate-700"
                }`}
              >
                {!isMe && (
                  <p className="text-[10px] text-purple-400 font-semibold mb-0.5">{msg.senderName}</p>
                )}
                <p>{msg.text}</p>
                <p className="text-[10px] mt-1 opacity-50">
                  {msg.timestamp
                    ? new Date(msg.timestamp.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : "sending..."}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Input */}
      <div className="px-3 py-3 border-t border-slate-800 bg-slate-900/80">
        <div className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            type="text"
            placeholder="Type a message..."
            className="flex-1 p-3 bg-slate-800 border border-slate-700 rounded-xl focus:outline-none focus:border-purple-500 text-sm text-white placeholder:text-slate-500"
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:hover:bg-purple-600 text-white px-4 rounded-xl transition-all shadow-lg shadow-purple-500/20"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
