import { useEffect, useRef, useState } from 'react';
import { ChatIcon, CloseIcon, SendIcon } from '../common/Icons';

export function MeetingChatPanel({
  isOpen,
  onClose,
  messages = [],
  onSendMessage,
  currentUserName = 'You',
  peerId = null,
}) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || sending) return;
    setSending(true);
    const ok = await onSendMessage?.(text);
    setSending(false);
    if (ok !== false) {
      setDraft('');
    }
  };

  return (
    <aside className="fixed inset-0 z-40 sm:static sm:inset-auto sm:w-88 lg:w-96 bg-[#131622] border-l border-[#23273A] flex flex-col">
      <div className="px-5 py-4 border-b border-[#23273A] flex items-start justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">Meeting chat</h2>
          <p className="text-xs text-[#9CA3AF]">Visible to both participants</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close chat"
          className="p-1.5 rounded-lg text-[#9CA3AF] hover:text-white hover:bg-[#22263A] transition-colors cursor-pointer"
        >
          <CloseIcon className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 flex flex-col">
        {messages.length === 0 ? (
          <div className="my-auto flex flex-col items-center text-center px-4">
            <div className="w-10 h-10 rounded-xl bg-[#212538] text-[#9CA3AF] flex items-center justify-center mb-3">
              <ChatIcon className="w-5 h-5" />
            </div>
            <p className="text-sm font-semibold text-white">No messages yet</p>
            <p className="mt-1 text-xs text-[#9CA3AF] max-w-[200px]">
              Say hello to start the conversation.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((msg) => {
              const isSelf =
                msg.isSelf ?? (peerId ? msg.from !== peerId : msg.name === currentUserName);
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 mb-1 text-[11px] text-[#9CA3AF]">
                    <span className="font-medium text-[#D1D5DB]">
                      {isSelf ? 'You' : msg.name}
                    </span>
                    {msg.sentAt && (
                      <span>
                        {new Date(msg.sentAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                  <div
                    className={`px-3.5 py-2 rounded-2xl text-xs sm:text-sm max-w-[85%] break-words ${
                      isSelf
                        ? 'bg-[#5B3DF5] text-white rounded-br-xs'
                        : 'bg-[#212538] text-[#E5E7EB] rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-3.5 border-t border-[#23273A] flex items-center gap-2"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Write a message..."
          className="flex-1 px-3.5 py-2.5 text-sm text-white placeholder-[#6B7280] bg-[#1B1E2E] border border-[#2C3147] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#5B3DF5]"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="w-10 h-10 rounded-xl bg-[#252A3E] hover:bg-[#5B3DF5] text-white inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
        >
          <SendIcon className="w-4 h-4" />
        </button>
      </form>
    </aside>
  );
}
