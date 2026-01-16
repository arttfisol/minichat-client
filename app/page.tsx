'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { createSocketConnection, setupSocketListeners } from '@/lib/socket';
import { User, SocketMessage } from '@/types';
import CreateUser from '@/components/CreateUser';
import ConversationList from '@/components/ConversationList';
import MessagePanel from '@/components/MessagePanel';
import { Socket } from 'socket.io-client';

interface ConversationWithName {
  _id: number;
  participants: string[];
  participantKey: string;
  lastDesc: string | null;
  createdAt: string;
  updatedAt: string;
  otherParticipantName: string;
}

interface MessageWithSender {
  _id: string;
  desc: string;
  type: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  createdAt: string;
  updatedAt: string;
}

export default function Home() {
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');

  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [selectedConversation, setSelectedConversation] =
    useState<ConversationWithName | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [conversationRefresh, setConversationRefresh] = useState(0);
  const [newMessage, setNewMessage] = useState<MessageWithSender | null>(null);

  // Check authorization
  useEffect(() => {
    const checkAuth = async () => {
      if (!userId) {
        setAuthorized(false);
        return;
      }

      try {
        const userInfo = await api.getUserInfo(userId);
        setUser(userInfo);
        setAuthorized(true);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          setAuthorized(false);
        } else {
          setAuthorized(false);
        }
      }
    };

    checkAuth();
  }, [userId]);

  // Setup Socket.IO
  useEffect(() => {
    if (!authorized || !userId) return;

    const socketInstance = createSocketConnection(userId);
    setSocket(socketInstance);

    setupSocketListeners(socketInstance, (message: SocketMessage) => {
      console.log('New message received:', message);
      
      // Trigger conversation refresh to update the list
      setConversationRefresh(prev => prev + 1);
      
      // If the message is for the currently selected conversation, add it to messages
      if (selectedConversation && message.conversationId === selectedConversation._id) {
        const otherParticipantId = selectedConversation.participants.find(p => p !== userId);
        const senderName = message.senderId === userId 
          ? (user?.name || 'You')
          : selectedConversation.otherParticipantName;
        
        setNewMessage({
          _id: message._id,
          desc: message.desc || '',
          type: message.type,
          conversationId: message.conversationId.toString(),
          senderId: message.senderId,
          senderName: senderName,
          createdAt: message.createdAt,
          updatedAt: message.updatedAt,
        });
      }
    });

    return () => {
      socketInstance.disconnect();
    };
  }, [authorized, userId, selectedConversation]);

  if (authorized === null) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-2xl font-bold">Loading...</div>
      </div>
    );
  }

  if (!authorized) {
    return <CreateUser />;
  }

  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b-4 border-black p-4">
        <h1 className="text-3xl font-bold text-right" style={{ letterSpacing: '0.2em' }}>
          welcome, {user?.name || 'User'}!
        </h1>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side - Conversations */}
        <div className="w-[400px]">
          <ConversationList
            userId={userId!}
            onSelectConversation={setSelectedConversation}
            selectedConversationId={selectedConversation?._id || null}
            triggerRefresh={conversationRefresh}
          />
        </div>

        {/* Right Side - Messages */}
        <div className="flex-1">
          <MessagePanel
            userId={userId!}
            conversationId={selectedConversation?._id || null}
            conversationName={selectedConversation?.otherParticipantName || ''}
            userName={user?.name || 'You'}
            newMessage={newMessage}
          />
        </div>
      </div>
    </div>
  );
}

