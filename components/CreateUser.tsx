'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function CreateUser() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [name, setName] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string>('');

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId.trim() || !name.trim()) return;

    try {
      setCreating(true);
      setCreateError('');
      await api.createUser(userId, name);
      
      // Redirect to main page with the new userId
      router.push(`/?userId=${encodeURIComponent(userId)}`);
    } catch (error: any) {
      console.error('Error creating user:', error);
      const errorMessage = error?.message || 'Failed to create user. Please try again.';
      setCreateError(errorMessage);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white border-4 border-black p-6 w-96">
        <h3 className="text-2xl font-bold mb-4">Create User</h3>
        <form onSubmit={handleCreateUser}>
          <div className="mb-4">
            <label className="block font-bold mb-2">User ID:</label>
            <input
              type="text"
              value={userId}
              onChange={(e) => {
                setUserId(e.target.value);
                setCreateError('');
              }}
              className={`w-full p-2 border-4 text-lg ${
                createError ? 'border-red-500' : 'border-black'
              }`}
              placeholder="Enter user ID"
              required
            />
          </div>
          
          <div className="mb-4">
            <label className="block font-bold mb-2">Name:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setCreateError('');
              }}
              className={`w-full p-2 border-4 text-lg ${
                createError ? 'border-red-500' : 'border-black'
              }`}
              placeholder="Enter your name"
              required
            />
            {createError && (
              <p className="mt-2 text-red-600 text-sm">{createError}</p>
            )}
          </div>
          
          <div className="flex gap-2">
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
  );
}

