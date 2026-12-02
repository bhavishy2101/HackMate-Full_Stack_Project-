// ============================================================
// MESSAGES & REAL-TIME CHAT PAGE COMPONENT
// Features:
// - Live Socket.IO communication (1-to-1 DMs and Team rooms)
// - Split-pane interface (Left: Conversation List, Right: Active Chat)
// - Mobile responsive switcher: smooth back-button toggle
// - Green dot live presence indicators (isUserOnline from SocketContext)
// - Real-time typing indicators
// - Instant auto-scroll to latest messages
// - Auto message read status updating
// ============================================================
import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Shield, MessageSquare, Send, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { chatAPI } from '../services/api';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useNotifications } from '../context/NotificationContext';
import { getInitials, formatRelativeTime } from '../utils/helpers';

export const MessagesPage = () => {
  useDocumentTitle('Messages & Chat');

  const { user } = useAuth();
  const { socket, isUserOnline } = useSocket();
  const { setUnreadMessageCount } = useNotifications();
  const location = useLocation();

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [showMobileChat, setShowMobileChat] = useState(false);

  const messagesContainerRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Scroll only the messages container to bottom (never the outer window)
  const scrollToBottom = () => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  };

  // Fetch all conversations for the user
  const fetchConversations = async () => {
    try {
      const res = await chatAPI.getConversations();
      const list = res.data.data.conversations || [];
      setConversations(list);

      // Select requested ?conv= from URL if present, otherwise first conversation
      const requestedConvId = new URLSearchParams(location.search).get('conv');
      if (requestedConvId) {
        const target = list.find((c) => c._id === requestedConvId);
        if (target) {
          selectConversation(target);
          return;
        }
      }
      if (!activeConv && list.length > 0) {
        selectConversation(list[0]);
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setLoadingConvs(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  // Fetch message history for the active conversation
  const selectConversation = async (conv) => {
    setActiveConv(conv);
    setShowMobileChat(true);
    setLoadingMessages(true);
    try {
      // Join Socket.IO conversation room
      if (socket) {
        socket.emit('join_conversation', conv._id);
      }

      const res = await chatAPI.getMessages(conv._id);
      setMessages(res.data.data.messages || []);

      // Decrement/clear unread count locally and sync navbar badge
      setConversations((prev) => {
        const updated = prev.map((c) => (c._id === conv._id ? { ...c, unreadCount: 0 } : c));
        setUnreadMessageCount(updated.reduce((sum, c) => sum + (c.unreadCount || 0), 0));
        return updated;
      });
    } catch (err) {
      console.error('Error loading messages:', err);
    } finally {
      setLoadingMessages(false);
      setTimeout(scrollToBottom, 100);
    }
  };

  // ── Real-Time Socket Event Listeners ────────────────────────
  useEffect(() => {
    if (!socket) return;

    const joinRooms = () => {
      if (activeConv?._id) {
        socket.emit('join_conversation', activeConv._id);
      }
      conversations.forEach((c) => {
        if (c?._id) socket.emit('join_conversation', c._id);
      });
    };

    joinRooms();
    socket.on('connect', joinRooms);

    // Receive message
    const handleReceiveMessage = (message) => {
      if (activeConv && String(message.conversationId) === String(activeConv._id)) {
        setMessages((prev) => {
          if (message._id && prev.some((m) => m._id === message._id)) return prev;
          return [...prev, message];
        });
        setTimeout(scrollToBottom, 50);
      }

      // Update conversation list preview
      setConversations((prev) =>
        prev.map((conv) => {
          if (conv._id === message.conversationId) {
            return {
              ...conv,
              lastMessage: message.content,
              lastMessageAt: message.createdAt,
              unreadCount:
                activeConv && activeConv._id === conv._id
                  ? 0
                  : (conv.unreadCount || 0) + 1,
            };
          }
          return conv;
        })
      );
    };

    // Typing indicators
    const handleUserTyping = ({ userId, conversationId }) => {
      if (activeConv && activeConv._id === conversationId && userId !== user._id) {
        setTypingUsers((prev) => new Set([...prev, userId]));
      }
    };

    const handleUserStopTyping = ({ userId, conversationId }) => {
      if (activeConv && activeConv._id === conversationId) {
        setTypingUsers((prev) => {
          const next = new Set(prev);
          next.delete(userId);
          return next;
        });
      }
    };

    socket.on('receive_message', handleReceiveMessage);
    socket.on('user_typing', handleUserTyping);
    socket.on('user_stop_typing', handleUserStopTyping);

    return () => {
      socket.off('connect', joinRooms);
      socket.off('receive_message', handleReceiveMessage);
      socket.off('user_typing', handleUserTyping);
      socket.off('user_stop_typing', handleUserStopTyping);
    };
  }, [socket, activeConv, conversations, user]);

  // Handle typing event dispatch
  const handleInputChange = (e) => {
    setNewMessage(e.target.value);
    if (!socket || !activeConv) return;

    socket.emit('typing', { conversationId: activeConv._id });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { conversationId: activeConv._id });
    }, 1500);
  };

  // Helper to get partner user for DM
  const getPartnerUser = (conv) => {
    if (!conv) return null;
    if (conv.isTeamChat) return null;
    const parts = conv.participantIds || conv.participants || [];
    return parts.find((p) => (p._id || p) !== user?._id);
  };

  const activePartner = getPartnerUser(activeConv);
  const isPartnerOnline = activePartner ? isUserOnline(activePartner._id) : false;

  // Send message (works both live via Socket.IO and in mock mode)
  const handleSendMessage = (e) => {
    e.preventDefault();
    const content = newMessage.trim();
    if (!content || !activeConv) return;

    if (socket) {
      // Live Socket.IO communication
      socket.emit('send_message', {
        conversationId: activeConv._id,
        content,
      });
      socket.emit('stop_typing', { conversationId: activeConv._id });
    } else {
      // Mock / Offline mode fallback: append locally
      const localMsg = {
        _id: `msg_${Date.now()}`,
        conversationId: activeConv._id,
        senderId: { _id: user?._id, name: user?.name, avatar: user?.avatar },
        content,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, localMsg]);

      // Update conversation preview
      setConversations((prev) =>
        prev.map((c) =>
          c._id === activeConv._id
            ? { ...c, lastMessage: content, lastMessageAt: new Date().toISOString() }
            : c
        )
      );

      // In mock mode, simulate a friendly reply from partner after 1.2s
      const partner = getPartnerUser(activeConv);
      if (partner) {
        setTimeout(() => {
          const replyMsg = {
            _id: `msg_reply_${Date.now()}`,
            conversationId: activeConv._id,
            senderId: { _id: partner._id, name: partner.name, avatar: partner.avatar },
            content: `Thanks for reaching out! Let's build something awesome together.`,
            createdAt: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, replyMsg]);
          setConversations((prev) =>
            prev.map((c) =>
              c._id === activeConv._id
                ? { ...c, lastMessage: replyMsg.content, lastMessageAt: replyMsg.createdAt }
                : c
            )
          );
          setTimeout(scrollToBottom, 50);
        }, 1200);
      }
    }

    setNewMessage('');
    setTimeout(scrollToBottom, 50);
  };

  return (
    <div className="h-[calc(100vh-10rem)] min-h-[500px] bg-white rounded-lg border border-zinc-200 shadow-sm overflow-hidden flex flex-col md:flex-row">
      {/* ── Left Pane: Conversation List ─────────────────────── */}
      <div
        className={`w-full md:w-80 lg:w-96 border-r border-zinc-200 flex flex-col bg-zinc-50 ${
          showMobileChat ? 'hidden md:flex' : 'flex'
        }`}
      >
        <div className="p-4 border-b border-zinc-200 bg-white">
          <h2 className="text-lg font-black text-zinc-950">Chats & Discussions</h2>
          <p className="text-xs text-zinc-400 mt-0.5">Real-time team & 1-on-1 collaboration</p>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto divide-y divide-zinc-200 p-2 space-y-1">
          {loadingConvs ? (
            <p className="text-xs text-zinc-500 p-4">Loading conversations...</p>
          ) : conversations.length === 0 ? (
            <div className="p-6 text-center text-xs text-zinc-500">
              No conversations yet. Start a team or connect with a teammate to begin chatting!
            </div>
          ) : (
            conversations.map((conv) => {
              const partner = getPartnerUser(conv);
              const isSelected = activeConv?._id === conv._id;
              const online = partner ? isUserOnline(partner._id) : false;

              return (
                <button
                  key={conv._id}
                  type="button"
                  onClick={() => selectConversation(conv)}
                  className={`w-full p-3 rounded-md flex items-center gap-3 text-left transition-all ${
                    isSelected
                      ? 'bg-white shadow-sm border border-zinc-300 font-semibold'
                      : 'hover:bg-zinc-100'
                  }`}
                >
                  {/* Avatar / Presence Icon */}
                  <div className="relative flex-shrink-0">
                    {conv.isTeamChat ? (
                      <div className="w-12 h-12 rounded-md bg-zinc-950 text-white font-extrabold flex items-center justify-center shadow-sm">
                        <Shield className="w-6 h-6" />
                      </div>
                    ) : partner?.avatarUrl ? (
                      <img
                        src={partner.avatarUrl}
                        alt={partner.name}
                        className="w-12 h-12 rounded-md object-cover border border-zinc-200 shadow-sm"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-md bg-zinc-950 text-white font-bold text-sm flex items-center justify-center shadow-sm">
                        {getInitials(partner?.name || 'User')}
                      </div>
                    )}
                    {/* Online Dot */}
                    {!conv.isTeamChat && (
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-surface-900 ${
                          online ? 'bg-zinc-950' : 'bg-zinc-600'
                        }`}
                        title={online ? 'Online' : 'Offline'}
                      ></span>
                    )}
                  </div>

                  {/* Conv Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-zinc-950 truncate">
                        {conv.isTeamChat ? `Team: ${conv.teamId?.name}` : partner?.name || 'Chat'}
                      </span>
                      {conv.lastMessageAt && (
                        <span className="text-[10px] text-zinc-500 font-normal">
                          {formatRelativeTime(conv.lastMessageAt)}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 truncate mt-0.5">
                      {conv.lastMessage || 'No messages yet'}
                    </p>
                  </div>

                  {/* Unread Badge */}
                  {conv.unreadCount > 0 && (
                    <span className="w-5 h-5 rounded-md bg-zinc-950 text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                      {conv.unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* ── Right Pane: Active Chat Window ───────────────────── */}
      <div
        className={`flex-1 flex flex-col bg-white ${
          showMobileChat ? 'flex' : 'hidden md:flex'
        }`}
      >
        {activeConv ? (
          <>
            {/* Chat Window Header */}
            <div className="p-4 border-b border-zinc-200 flex items-center justify-between bg-white shadow-sm">
              <div className="flex items-center gap-3">
                {/* Mobile Back Button */}
                <button
                  type="button"
                  onClick={() => setShowMobileChat(false)}
                  className="md:hidden p-1.5 rounded-md hover:bg-zinc-100 text-zinc-400 mr-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <div className="relative">
                  {activeConv.isTeamChat ? (
                    <div className="w-10 h-10 rounded-md bg-zinc-950 text-white flex items-center justify-center">
                      <Shield className="w-5 h-5" />
                    </div>
                  ) : activePartner?.avatarUrl ? (
                    <img
                      src={activePartner.avatarUrl}
                      alt={activePartner.name}
                      className="w-10 h-10 rounded-md object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-md bg-zinc-950 text-white font-bold text-xs flex items-center justify-center">
                      {getInitials(activePartner?.name || 'User')}
                    </div>
                  )}
                  {!activeConv.isTeamChat && (
                    <span
                      className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-surface-900 ${
                        isPartnerOnline ? 'bg-zinc-950' : 'bg-zinc-600'
                      }`}
                    ></span>
                  )}
                </div>

                <div>
                  <h3 className="font-bold text-sm text-zinc-950 leading-tight">
                    {activeConv.isTeamChat
                      ? `Team: ${activeConv.teamId?.name}`
                      : activePartner?.name}
                  </h3>
                  <span className="text-[11px] text-zinc-500">
                    {activeConv.isTeamChat
                      ? 'Team Room'
                      : activePartner?.isAdmin
                      ? 'Platform Administrator'
                      : isPartnerOnline
                      ? 'Active now'
                      : 'Offline'}
                  </span>
                </div>
              </div>
            </div>

            {/* Messages Area */}
            <div ref={messagesContainerRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-zinc-50">
              {loadingMessages ? (
                <p className="text-center text-xs text-zinc-500 py-8">Loading history...</p>
              ) : messages.length === 0 ? (
                <div className="text-center py-12 text-zinc-500 text-xs">
                  Say hello! This is the start of your conversation.
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine =
                    (msg.senderId?._id || msg.senderId) === user._id;

                  return (
                    <div
                      key={msg._id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      {!isMine && (
                        <span className="text-[10px] text-zinc-500 font-bold mb-1 ml-1">
                          {msg.senderId?.name}
                        </span>
                      )}
                      <div
                        className={`max-w-xs sm:max-w-md px-4 py-2.5 rounded-md text-sm leading-relaxed ${
                          isMine
                            ? 'bg-zinc-950 text-white shadow-sm'
                            : 'bg-white text-zinc-800 border border-zinc-200 shadow-sm'
                        }`}
                      >
                        {msg.content}
                      </div>
                      <span className="text-[9px] text-zinc-500 mt-1 px-1">
                        {formatRelativeTime(msg.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}

              {/* Typing indicator */}
              {typingUsers.size > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-zinc-950 italic">
                  <span className="">● ● ●</span>
                  <span>Someone is typing...</span>
                </div>
              )}
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 sm:p-4 border-t border-zinc-200 bg-white flex items-center gap-2"
            >
              <input
                type="text"
                value={newMessage}
                onChange={handleInputChange}
                placeholder="Type a message (Press Enter to send)..."
                className="flex-1 rounded-md border border-zinc-200 bg-zinc-50 text-zinc-950 placeholder-zinc-400 py-2.5 px-4 text-sm focus:border-zinc-600 outline-none"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="px-5 py-2.5 bg-zinc-100 hover:bg-white disabled:bg-zinc-100 text-zinc-950 disabled:text-zinc-500 font-semibold text-xs rounded-md transition-colors flex items-center gap-1.5"
              >
                <span>Send</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-zinc-500">
            <MessageSquare className="w-12 h-12 text-zinc-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-zinc-700">Select a conversation from the left to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesPage;

