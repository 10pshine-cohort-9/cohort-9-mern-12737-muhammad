import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useUser } from '@clerk/clerk-react';
import { io } from 'socket.io-client';

const useSocketSync = () => {
  const { user, isLoaded } = useUser();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoaded || !user) return;

    const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    
    const socket = io(socketUrl, {
      auth: {
        userId: user.id
      },
      transports: ['websocket', 'polling']
    });

    socket.on('connect', () => {
      console.log('Socket.IO sync connected');
    });

    socket.on('notes_changed', (data) => {
      console.log('Real-time notes update received:', data);
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      if (data.noteId) {
        queryClient.invalidateQueries({ queryKey: ['note', String(data.noteId)] });
        queryClient.invalidateQueries({ queryKey: ['note', Number(data.noteId)] });
      }
    });

    socket.on('folders_changed', (data) => {
      console.log('Real-time folders update received:', data);
      queryClient.invalidateQueries({ queryKey: ['folders'] });
      queryClient.invalidateQueries({ queryKey: ['notes'] });
    });

    socket.on('disconnect', () => {
      console.log('Socket.IO sync disconnected');
    });

    return () => {
      socket.disconnect();
    };
  }, [user, isLoaded, queryClient]);
};

export default useSocketSync;
