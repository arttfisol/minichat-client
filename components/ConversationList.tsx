'use client';

import { useState, useEffect, useCallback } from 'react';
import { Conversation, User } from '@/types';
import { api } from '@/lib/api';
import { formatTime, getOtherParticipant } from '@/lib/utils';

interface ConversationWithName extends Conversation {
  otherParticipantName: string;
}

interface ConversationListProps {
  userId: string;
  onSelectConversation: (conversation: ConversationWithName) => void;
  selectedConversationId: number | null;
  triggerRefresh?: number;
}

export default function ConversationList({
  userId,
  onSelectConversation,
  selectedConversationId,
  triggerRefresh,
}: ConversationListProps) {
  const [conversations, setConversations] = useState<ConversationWithName[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [participantId, setParticipantId] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string>('');

  const loadConversations = useCallback(
    async (skip: number = 0, append: boolean = false) => {
      try {
        setLoading(true);
        const response = await api.getConversations(userId, 10, skip);
        
        // Get participant names from users array
        const conversationsWithNames = response.data.map((conv) => {
          const otherParticipantId = getOtherParticipant(conv.participants, userId);
          const otherUser = conv.users.find((u) => u._id === otherParticipantId);
          const displayName = otherUser?.name?.trim() || 'Unknown';
          
          return {
            ...conv,
            otherParticipantName: displayName,
          };
        });

        if (append) {
          setConversations((prev) => [...prev, ...conversationsWithNames]);
        } else {
          setConversations(conversationsWithNames);
        }

        setHasMore(response.skip + response.data.length < response.total);
      } catch (error) {
        console.error('Error loading conversations:', error);
      } finally {
        setLoading(false);
      }
    },
    [userId]
  );

  useEffect(() => {
    loadConversations();
  }, [loadConversations, triggerRefresh]);

  const handleLoadMore = () => {
    loadConversations(conversations.length, true);
  };

  const handleCreateConversation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!participantId.trim()) return;

    try {
      setCreating(true);
      setCreateError('');
      const newConv = await api.createConversation(userId, participantId);
      
      // Get participant name from users array
      const otherParticipantId = getOtherParticipant(newConv.participants, userId);
      const otherUser = newConv.users.find((u) => u._id === otherParticipantId);
      const otherParticipantName = otherUser?.name?.trim() || 'Unknown';

      const convWithName = {
        ...newConv,
        otherParticipantName,
      };

      setConversations((prev) => [convWithName, ...prev]);
      setShowNewChatModal(false);
      setParticipantId('');
      setCreateError('');
      onSelectConversation(convWithName);
    } catch (error: any) {
      console.error('Error creating conversation:', error);
      const errorMessage = error?.message || 'Failed to create conversation. Please try again.';
      setCreateError(errorMessage);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="w-full h-full border-r-4 border-black flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 border-b-4 border-black">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-2xl font-bold">Chats</h2>
          <button
            onClick={() => {
              setShowNewChatModal(true);
              setCreateError('');
              setParticipantId('');
            }}
            className="px-4 py-2 bg-white border-4 border-black text-lg font-bold hover:bg-gray-100 active:translate-y-1"
          >
            new chat
          </button>
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {loading && conversations.length === 0 ? (
          <div className="p-4 text-center">Loading...</div>
        ) : conversations.length === 0 ? (
          <div className="p-4 text-center text-gray-500">No conversations yet</div>
        ) : (
          <>
            {conversations.map((conv) => (
              <div
                key={conv._id}
                onClick={() => onSelectConversation(conv)}
                className={`p-4 border-b-4 border-black cursor-pointer hover:bg-gray-50 ${
                  selectedConversationId === conv._id ? 'bg-gray-100' : 'bg-white'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg">{conv.otherParticipantName}</h3>
                  <span className="text-sm">{formatTime(conv.updatedAt)}</span>
                </div>
                <p className="text-gray-600 truncate h-6">
                  {conv.lastDesc || '\u00A0'}
                </p>
              </div>
            ))}
            {hasMore && (
              <div className="p-4 text-center">
                <button
                  onClick={handleLoadMore}
                  disabled={loading}
                  className="px-4 py-2 bg-white border-4 border-black font-bold hover:bg-gray-100 active:translate-y-1 disabled:opacity-50"
                >
                  {loading ? 'Loading...' : 'Load more'}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* New Chat Modal */}
      {showNewChatModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white border-4 border-black p-6 w-96">
            <h3 className="text-2xl font-bold mb-4">New Chat</h3>
            <form onSubmit={handleCreateConversation}>
              <div className="mb-4">
                <label className="block font-bold mb-2">Participant ID:</label>
                <input
                  type="text"
                  value={participantId}
                  onChange={(e) => {
                    setParticipantId(e.target.value);
                    setCreateError(''); // Clear error when user types
                  }}
                  className={`w-full p-2 border-4 text-lg ${
                    createError ? 'border-red-500' : 'border-black'
                  }`}
                  placeholder="Enter user ID"
                  required
                />
                {createError && (
                  <p className="mt-2 text-red-600 text-sm">{createError}</p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowNewChatModal(false);
                    setParticipantId('');
                    setCreateError('');
                  }}
                  className="flex-1 px-4 py-2 bg-white border-4 border-black font-bold hover:bg-gray-100 active:translate-y-1"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 px-4 py-2 bg-white border-4 border-black font-bold hover:bg-gray-100 active:translate-y-1 disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

