import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../lib/api';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export const useWebSocketNotifications = () => {
    const { isAuthenticated } = useAuth();
    const queryClient = useQueryClient();
    const wsRef = useRef<WebSocket | null>(null);

    useEffect(() => {
        if (import.meta.env.VITE_WS_ENABLED === 'false') {
            return;
        }
        if (!isAuthenticated) {
            if (wsRef.current) {
                wsRef.current.close();
                wsRef.current = null;
            }
            return;
        }

        const token = sessionStorage.getItem('access_token') || localStorage.getItem('access_token');
        if (!token) return;

        const envWsUrl = import.meta.env.VITE_WS_URL;
        let wsUrl: string;
        if (envWsUrl) {
            const cleanWsUrl = envWsUrl.endsWith('/') ? envWsUrl : `${envWsUrl}/`;
            wsUrl = `${cleanWsUrl}?token=${token}`;
        } else {
            // Convert http:// to ws:// and https:// to wss://
            // Strip out /api suffix if present from API_URL
            const baseUrl = API_URL.replace(/\/api\/?$/, '');
            const wsProtocol = baseUrl.startsWith('https') ? 'wss://' : 'ws://';
            const wsBaseUrl = baseUrl.replace(/^https?:\/\//, wsProtocol);
            wsUrl = `${wsBaseUrl}/ws/notifications/?token=${token}`;
        }

        const connect = () => {
            const ws = new WebSocket(wsUrl);
            wsRef.current = ws;

            ws.onopen = () => {
                console.log("✅ WebSocket Connected!");
            };

            ws.onmessage = (event) => {
                try {
                    console.log("📩 WS notification received:", event.data);
                    const data = JSON.parse(event.data);
                    if (data.event === 'announcement.created') {
                        toast(`New: ${data.data?.title || 'Announcement'}`, {
                            description: data.data?.message,
                        });
                        queryClient.invalidateQueries({ queryKey: ['announcements'] });
                        window.dispatchEvent(new CustomEvent('announcement_refresh', { detail: data }));
                    } else if (data.event === 'announcement.updated') {
                        if (data.data?.is_active !== false) {
                            toast(`Updated: ${data.data?.title || 'Announcement'}`, {
                                description: data.data?.message,
                            });
                        }
                        queryClient.invalidateQueries({ queryKey: ['announcements'] });
                        if (data.data?.id) {
                            queryClient.invalidateQueries({ queryKey: ['announcement', String(data.data.id)] });
                        }
                        window.dispatchEvent(new CustomEvent('announcement_refresh', { detail: data }));
                    } else if (data.event === 'announcement.deleted') {
                        queryClient.invalidateQueries({ queryKey: ['announcements'] });
                        if (data.data?.id) {
                            queryClient.invalidateQueries({ queryKey: ['announcement', String(data.data.id)] });
                        }
                        window.dispatchEvent(new CustomEvent('announcement_refresh', { detail: data }));
                    }
                } catch (err) {
                    console.error('Error parsing websocket message', err);
                }
            };

            ws.onclose = (event) => {
                // Don't reconnect if it was closed normally
                if (event.code === 1000 || event.code === 1001) return;

                // Try reconnecting after 5 seconds
                setTimeout(() => {
                    const tokenCheck = sessionStorage.getItem('access_token') || localStorage.getItem('access_token');
                    if (tokenCheck && wsRef.current?.readyState !== WebSocket.OPEN) {
                        connect();
                    }
                }, 5000);
            };
        };

        connect();

        return () => {
            if (wsRef.current) {
                wsRef.current.close();
                wsRef.current = null;
            }
        };
    }, [isAuthenticated, queryClient]);
};
