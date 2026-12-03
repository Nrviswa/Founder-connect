import React, { useEffect, useState } from 'react';
import { Send, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import type { Profile } from '@/types';
import { Button, Input } from '@/components/ui/Primitives';

interface MessagesDrawerProps {
  partner: Profile;
  onClose: () => void;
}

export function MessagesDrawer({ partner, onClose }: MessagesDrawerProps) {
  const { currentProfile, messages, sendMessage, markMessagesRead } = useApp();
  const [text, setText] = useState('');

  useEffect(() => {
    markMessagesRead(partner.id);
  }, [partner.id]);

  if (!currentProfile) return null;

  const thread = messages.filter(
    (m) =>
      (m.sender_id === currentProfile.id && m.receiver_id === partner.id) ||
      (m.sender_id === partner.id && m.receiver_id === currentProfile.id)
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    sendMessage(partner.id, text);
    setText('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl shadow-xl border border-slate-200 flex flex-col max-h-[85vh]">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <p className="font-display font-semibold text-sm text-slate-900">
              {partner.full_name}
            </p>
            <p className="text-xs text-slate-500">{partner.company_name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/60">
          {thread.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-8">
              No messages yet. Say hello to {partner.full_name.split(' ')[0]}!
            </p>
          ) : (
            thread.map((m) => {
              const isMe = m.sender_id === currentProfile.id;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs ${
                      isMe
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white border border-slate-200 text-slate-800'
                    }`}
                  >
                    {m.content}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1">
                    {new Date(m.created_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {isMe && (m.read_at ? ' · Read' : ' · Sent')}
                  </span>
                </div>
              );
            })
          )}
        </div>

        <form onSubmit={handleSend} className="p-3 border-t border-slate-100 flex gap-2 bg-white">
          <Input
            placeholder="Write a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <Button type="submit" size="sm">
            <Send className="w-3.5 h-3.5" />
            Send
          </Button>
        </form>
      </div>
    </div>
  );
}
