import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { useAuth } from '../services/authContext';
import { Message, Conversation } from '../types';
import {
  MessageCircle,
  Send,
  ShieldCheck,
  MapPin,
  Clock,
  Sparkles,
  Info,
  Layers,
  CheckCheck,
} from 'lucide-react';

export const MessagingPage: React.FC = () => {
  const { currentUser } = useAuth();
  const [searchParams] = useSearchParams();

  const initialConvId = searchParams.get('convId') || '';
  const recipientIdParam = searchParams.get('recipientId') || '';
  const listingIdParam = searchParams.get('listingId') || '';
  const bookingIdParam = searchParams.get('bookingId') || '';

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string>(initialConvId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateData = () => {
      const allConvs = storageService.getConversations();
      const userConvs = allConvs.filter((c) =>
        currentUser ? c.participantIds.includes(currentUser.id) : false
      );
      setConversations(userConvs);

      if (!activeConvId && userConvs.length > 0) {
        setActiveConvId(userConvs[0].id);
      }
    };
    updateData();
    const unsub = storageService.subscribe(updateData);
    return unsub;
  }, [currentUser, activeConvId]);

  useEffect(() => {
    if (activeConvId) {
      setMessages(storageService.getMessages(activeConvId));
    }
  }, [activeConvId, conversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const activeConv = conversations.find((c) => c.id === activeConvId);
  const recipientId = activeConv
    ? activeConv.participantIds.find((id) => id !== currentUser?.id) || ''
    : recipientIdParam;
  const recipient = storageService.getUserById(recipientId);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !currentUser || !recipientId) return;

    const convId = activeConvId || `conv-${currentUser.id}-${recipientId}`;
    storageService.sendMessage(
      convId,
      currentUser,
      recipientId,
      messageText.trim(),
      bookingIdParam || activeConv?.bookingId,
      listingIdParam || activeConv?.listingId
    );

    setMessageText('');
    setActiveConvId(convId);
  };

  const quickPrompts = [
    'I have arrived at the pickup locality.',
    'Is the equipment fully charged with all cables ready?',
    'What time is best for the return inspection tomorrow?',
    'Thanks! Everything is working great.',
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-900">In-App Rental Messaging</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Coordinate equipment pickup, questions, and inspection scheduling inside the secure platform
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[600px]">
        {/* CONVERSATION LIST (4 Cols) */}
        <div className="md:col-span-4 border-r border-slate-200 flex flex-col">
          <div className="p-4 border-b border-slate-100 bg-slate-50/50">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Conversations</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
            {conversations.length === 0 ? (
              <div className="text-center py-16 text-slate-400 p-4">
                <MessageCircle className="w-10 h-10 mx-auto text-slate-300 stroke-1 mb-2" />
                <p className="text-xs font-medium">No active chats yet</p>
                <p className="text-[11px] text-slate-400 mt-1">Start a conversation from any equipment details page.</p>
              </div>
            ) : (
              conversations.map((conv) => {
                const otherUserId = conv.participantIds.find((id) => id !== currentUser?.id) || '';
                const otherUser = storageService.getUserById(otherUserId);
                const isSelected = conv.id === activeConvId;

                return (
                  <div
                    key={conv.id}
                    onClick={() => setActiveConvId(conv.id)}
                    className={`p-3.5 rounded-2xl cursor-pointer transition mb-1 ${
                      isSelected ? 'bg-brand-50 border border-brand-200' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={otherUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                        alt="User"
                        className="w-10 h-10 rounded-xl object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-xs font-bold text-navy-900 truncate">
                            {otherUser?.name || 'Neighbour'}
                          </h4>
                          <span className="text-[10px] text-slate-400">
                            {new Date(conv.lastMessageTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        {conv.listingTitle && (
                          <span className="text-[10px] text-brand-700 font-semibold truncate block">
                            {conv.listingTitle}
                          </span>
                        )}
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">{conv.lastMessage}</p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* ACTIVE CHAT WINDOW (8 Cols) */}
        <div className="md:col-span-8 flex flex-col justify-between h-[600px]">
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
            <div className="flex items-center gap-3">
              <img
                src={recipient?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80'}
                alt="Recipient"
                className="w-9 h-9 rounded-xl object-cover"
              />
              <div>
                <h3 className="text-xs font-bold text-navy-900">{recipient?.name || 'Neighbour Member'}</h3>
                <span className="text-[10px] text-emerald-700 font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" /> Verified Identity • {recipient?.locality || 'Bhilai'}
                </span>
              </div>
            </div>

            {/* Anti-Bypass Value Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-brand-50 border border-brand-200 text-brand-800 rounded-full text-[10px] font-bold">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-600" />
              <span>Rental Protected by ₹100% Refundable Deposit</span>
            </div>
          </div>

          {/* Messages Flow */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* Anti-disintermediation platform incentive callout */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2.5 max-w-lg mx-auto">
              <Info className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Platform Safety Notice:</strong> Always keep communications and bookings on NeighbourRent. Completing rentals through the platform protects your deposit, generates binding digital agreements, and provides evidence arbitration in case of disputes.
              </p>
            </div>

            {messages.map((msg) => {
              const isMine = msg.senderId === currentUser?.id;

              return (
                <div key={msg.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-xs sm:max-w-md p-3.5 rounded-2xl text-xs space-y-1 shadow-xs ${
                      isMine
                        ? 'bg-brand-600 text-white rounded-br-none'
                        : 'bg-slate-100 text-slate-800 rounded-bl-none'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.content}</p>
                    <div
                      className={`text-[9px] flex items-center gap-1 justify-end ${
                        isMine ? 'text-brand-200' : 'text-slate-400'
                      }`}
                    >
                      <span>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {isMine && <CheckCheck className="w-3 h-3 text-brand-200" />}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Bar */}
          <div className="px-4 py-2 bg-slate-50/80 border-t border-slate-100 flex items-center gap-2 overflow-x-auto">
            <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">Quick:</span>
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setMessageText(prompt)}
                className="px-2.5 py-1 rounded-full bg-white hover:bg-slate-100 border border-slate-200 text-[10px] text-slate-700 whitespace-nowrap transition"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Message Input Box */}
          <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 flex items-center gap-2 bg-white">
            <input
              type="text"
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              placeholder="Type your message to coordinate pickup or return..."
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!messageText.trim()}
              className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition disabled:opacity-40 flex items-center gap-1.5 shadow-sm"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
