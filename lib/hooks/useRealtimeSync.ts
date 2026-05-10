import { useState, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

interface SyncEvent {
    configId: number;
    timestamp: string;
    status: string;
    message?: string;
    stats?: any;
    error?: string;
}

export function useRealtimeSync(configId?: number) {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [connected, setConnected] = useState(false);
    const [syncEvents, setSyncEvents] = useState<SyncEvent[]>([]);
    const [lastEvent, setLastEvent] = useState<SyncEvent | null>(null);

    useEffect(() => {
        const newSocket = io('http://localhost:3000/google-sheets', {
            transports: ['websocket'],
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5,
        });

        newSocket.on('connect', () => {
            console.log('WebSocket connected');
            setConnected(true);

            if (configId) {
                newSocket.emit('subscribe:config', configId);
            }
        });

        newSocket.on('disconnect', () => {
            console.log('WebSocket disconnected');
            setConnected(false);
        });

        newSocket.on('sync:started', (data: SyncEvent) => {
            console.log('Sync started:', data);
            setLastEvent(data);
            setSyncEvents((prev) => [data, ...prev].slice(0, 20));
        });

        newSocket.on('sync:progress', (data: SyncEvent) => {
            console.log('Sync progress:', data);
            setLastEvent(data);
        });

        newSocket.on('sync:completed', (data: SyncEvent) => {
            console.log('Sync completed:', data);
            setLastEvent(data);
            setSyncEvents((prev) => [data, ...prev].slice(0, 20));
        });

        newSocket.on('sync:failed', (data: SyncEvent) => {
            console.log('Sync failed:', data);
            setLastEvent(data);
            setSyncEvents((prev) => [data, ...prev].slice(0, 20));
        });

        newSocket.on('data:updated', (data: any) => {
            console.log('Data updated:', data);
        });

        newSocket.on('config:changed', (data: any) => {
            console.log('Config changed:', data);
        });

        setSocket(newSocket);

        return () => {
            if (configId) {
                newSocket.emit('unsubscribe:config', configId);
            }
            newSocket.close();
        };
    }, [configId]);

    const subscribeToConfig = (id: number) => {
        if (socket && connected) {
            socket.emit('subscribe:config', id);
        }
    };

    const unsubscribeFromConfig = (id: number) => {
        if (socket && connected) {
            socket.emit('unsubscribe:config', id);
        }
    };

    return {
        socket,
        connected,
        syncEvents,
        lastEvent,
        subscribeToConfig,
        unsubscribeFromConfig,
    };
}
