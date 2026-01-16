'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Message, User } from '@/types';
import { api } from '@/lib/api';

interface MessageWithUser extends Message {
  senderName?: string;
}

interface MessagePanelProps {
  userId: string;
  conversationId: number | null;
  conversationName: string;
  userName: string;
  newMessage: {
    _id: string;
    desc: string;
    type: string;
    conversationId: string;
    senderId: string;
    senderName: string;
    createdAt: string;
    updatedAt: string;
  } | null;
}

export default function MessagePanel({
  userId,
  conversationId,
  conversationName,
  userName,
  newMessage,
}: MessagePanelProps) {
  const [messages, setMessages] = useState<MessageWithUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [shouldAutoScroll, setShouldAutoScroll] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isInitialLoadRef = useRef(true);
  const lastProcessedMessageIdRef = useRef<string>('');

  const scrollToBottom = (smooth: boolean = true) => {
    if (messagesContainerRef.current) {
      const scrollHeight = messagesContainerRef.current.scrollHeight;
      if (smooth) {
        messagesContainerRef.current.scrollTo({
          top: scrollHeight,
          behavior: 'smooth'
        });
      } else {
        messagesContainerRef.current.scrollTop = scrollHeight;
      }
    }
  };

  // Auto-scroll when shouldAutoScroll is true and messages change
  useEffect(() => {
    if (shouldAutoScroll && messages.length > 0) {
      // Use setTimeout to ensure DOM has updated
      setTimeout(() => {
        scrollToBottom(false);
        setShouldAutoScroll(false);
      }, 50);
    }
  }, [messages, shouldAutoScroll]);

  const loadMessages = useCallback(
    async (skip: number = 0, append: boolean = false, shouldScroll: boolean = false) => {
      if (!conversationId) return;

      try {
        setLoading(true);
        const response = await api.getMessages(userId, conversationId, 10, skip);

        // API returns newest first, but we need oldest first (newest at bottom)
        // So reverse the array
        const messagesWithNames = response.data
          .map((msg) => {
            const senderName = msg.senderId === userId ? userName : conversationName;
            return {
              ...msg,
              senderName,
            };
          })
          .reverse();

        if (append) {
          // When loading more (older messages), add to the beginning
          setMessages((prev) => [...messagesWithNames, ...prev]);
        } else {
          setMessages(messagesWithNames);
          // Scroll to bottom only on initial conversation load
          if (shouldScroll) {
            setShouldAutoScroll(true);
          }
        }

        setHasMore(response.skip + response.data.length < response.total);
      } catch (error) {
        console.error('Error loading messages:', error);
      } finally {
        setLoading(false);
      }
    },
    [conversationId, userId, userName, conversationName]
  );

  useEffect(() => {
    if (conversationId) {
      setMessages([]);
      setHasMore(false);
      lastProcessedMessageIdRef.current = ''; // Reset when changing conversation
      // Only scroll on initial load (conversation change)
      loadMessages(0, false, isInitialLoadRef.current);
      isInitialLoadRef.current = false;
    }
  }, [conversationId, loadMessages]);

  // Reset initial load flag when conversation changes
  useEffect(() => {
    isInitialLoadRef.current = true;
  }, [conversationId]);

  // Handle new message from socket
  useEffect(() => {
    if (newMessage && 
        newMessage.conversationId === conversationId?.toString() &&
        newMessage._id !== lastProcessedMessageIdRef.current) {
      
      lastProcessedMessageIdRef.current = newMessage._id;
      
      setMessages((prev) => {
        // Check if message already exists (avoid duplicates)
        const exists = prev.some(msg => msg._id === newMessage._id);
        if (exists) {
          console.log('Duplicate message prevented:', newMessage._id);
          return prev;
        }
        console.log('Adding new message from socket:', newMessage._id);
        return [...prev, newMessage];
      });
    }
  }, [newMessage, conversationId]);

  const handleLoadMore = () => {
    loadMessages(messages.length, true);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !conversationId || sending) return;

    try {
      setSending(true);
      const message = await api.sendMessage(
        userId,
        conversationId.toString(),
        messageInput
      );

      const messageWithName: MessageWithUser = {
        ...message,
        senderName: userName,
      };

      setMessages((prev) => {
        // Check if message already exists before adding
        if (prev.some(msg => msg._id === message._id)) {
          console.log('Message already exists, not adding:', message._id);
          return prev;
        }
        console.log('Adding sent message:', message._id);
        return [...prev, messageWithName];
      });
      
      setMessageInput('');
      
      // Trigger auto-scroll for sender
      setShouldAutoScroll(true);
    } catch (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message');
    } finally {
      setSending(false);
      // Keep focus on input after sending
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  };

  if (!conversationId) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-white relative">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-2">Message</h2>
          <p className="text-gray-500">Select a conversation to start chatting</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-white relative">
      {/* Header */}
      <div className="p-4 border-b-4 border-black">
        <h2 className="text-2xl font-bold">Message</h2>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 pb-24"
      >
        {hasMore && (
          <div className="text-center mb-4">
            <button
              onClick={handleLoadMore}
              disabled={loading}
              className="px-4 py-2 bg-white border-4 border-black font-bold hover:bg-gray-100 active:translate-y-1 disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Load more'}
            </button>
          </div>
        )}

        {messages.length === 0 && !loading ? (
          <div className="text-center text-gray-500">No messages yet</div>
        ) : (
          messages.map((message) => {
            const isOwn = message.senderId === userId;
            return (
              <div
                key={message._id}
                className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[70%] ${isOwn ? 'text-right' : 'text-left'}`}>
                  <div className="font-bold mb-1">
                    {isOwn ? 'You:' : `${message.senderName || 'Unknown'}:`}
                  </div>
                  <div
                    className={`p-3 border-4 border-black ${
                      isOwn ? 'bg-blue-100' : 'bg-gray-100'
                    }`}
                  >
                    {message.desc}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input - Fixed at bottom */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t-4 border-black bg-white">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            ref={inputRef}
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 p-3 border-4 border-black text-lg"
            disabled={sending}
          />
          <button
            type="submit"
            disabled={sending || !messageInput.trim()}
            className="px-6 py-3 bg-blue-500 text-white border-4 border-black font-bold hover:bg-blue-600 active:translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}

