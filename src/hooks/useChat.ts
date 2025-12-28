import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';
import { useStore } from '../store/useStore';

const API_URL = 'http://localhost:3000/api';

export interface Message {
    id: string;
    content: string;
    senderType: 'CUSTOMER' | 'AGENT' | 'SYSTEM';
    createdAt: string;
    conversationId: string;
}

export interface Conversation {
    id: string;
    customerName: string;
    customerContact: string;
    status: string;
    department: string;
    updatedAt: string;
    messages: Message[];
}

export const useChat = () => {
    const { user } = useStore();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const socketRef = useRef<Socket | null>(null);

    // Fetch Conversations
    useEffect(() => {
        if (!user) return;

        const fetchConversations = async () => {
            try {
                const res = await axios.get(`${API_URL}/conversations`, {
                    params: {
                        tenantId: user.tenantId,
                        department: user.department
                    }
                });
                setConversations(res.data);
            } catch (err) {
                console.error('Failed to fetch conversations', err);
            }
        };

        fetchConversations();
    }, [user]);

    // Fetch Messages for Active Chat
    useEffect(() => {
        if (!activeConversationId) return;

        const fetchMessages = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`${API_URL}/conversations/${activeConversationId}/messages`);
                setMessages(res.data);
            } catch (err) {
                console.error('Failed to fetch messages', err);
            } finally {
                setLoading(false);
            }
        };

        fetchMessages();
    }, [activeConversationId]);

    // Socket Connection
    useEffect(() => {
        if (!user) return;

        const socket = io('http://localhost:3000');
        socketRef.current = socket;

        socket.on('connect', () => {
            console.log('Connected to socket');
            // Join Room
            socket.emit('join_room', `tenant_${user.tenantId}`);
        });

        socket.on('new_message', (data: { conversationId: string, message: Message, department: string }) => {
            console.log('New Message Received:', data);

            // Update Conversation List (Move to top or add new)
            setConversations(prev => {
                const exists = prev.find(c => c.id === data.conversationId);
                if (exists) {
                    return prev.map(c => c.id === data.conversationId ? { ...c, messages: [data.message], updatedAt: new Date().toISOString() } : c)
                        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
                } else {
                    // If new conversation, we might need to fetch it or construct it. 
                    // For simplicity, re-fetch or ignore for now if not in list.
                    // Ideally, the event should carry conversation details or we trigger a re-fetch.
                    // Let's simplified trigger re-fetch logic or just ignored if not matching filter.
                    return prev; // Placeholder
                }
            });

            // Update Active Chat Messages
            if (activeConversationId === data.conversationId) {
                setMessages(prev => [...prev, data.message]);
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [user, activeConversationId]);

    const sendMessage = async (content: string) => {
        if (!activeConversationId || !user) return;

        try {
            // Optimistic update? Better wait for server ack/echo via socket or response
            await axios.post(`${API_URL}/messages`, {
                conversationId: activeConversationId,
                content,
                senderType: 'AGENT'
            });
            // Add to messages if not coming via socket immediately (Socket usually broadcasts to sender too)
            // Our backend broadcasts to room 'tenant_X', so sender will receive it too.
            // So verify if we duplicate?
            // Usually good practice to await response then push, but if socket also sends it, we get dupe.
            // Backend: senderType: AGENT.
            // Let's rely on Socket for update to keep consistent.
        } catch (err) {
            console.error('Send Failed', err);
        }
    };

    return {
        conversations,
        messages,
        activeConversationId,
        setActiveConversationId,
        sendMessage,
        loading
    };
};
