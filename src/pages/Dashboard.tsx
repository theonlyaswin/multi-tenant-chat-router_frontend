import React, { useState, useEffect, useRef } from 'react';
import { useStore } from '../store/useStore';
import { useChat } from '../hooks/useChat';
import { LogOut, Send, User as UserIcon } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

export const Dashboard: React.FC = () => {
    const { user, logout } = useStore();
    const navigate = useNavigate();
    const {
        conversations,
        messages,
        activeConversationId,
        setActiveConversationId,
        sendMessage,
        loading
    } = useChat();

    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;
        await sendMessage(input);
        setInput('');
    };

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="flex h-screen bg-background overflow-hidden">
            {/* Sidebar */}
            <div className="w-1/4 bg-surface border-r border-gray-700 flex flex-col">
                <div className="p-4 border-b border-gray-700 font-bold text-lg flex justify-between items-center text-white">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs">
                            {user?.department?.[0]}
                        </div>
                        <span>{user?.department} Team</span>
                    </div>
                    <button onClick={handleLogout} title="Logout" className="hover:bg-gray-700 p-1 rounded">
                        <LogOut size={18} className="text-gray-400 hover:text-white" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {conversations.length === 0 && (
                        <div className="text-center text-gray-500 mt-10">No conversations</div>
                    )}
                    {conversations.map(chat => (
                        <div
                            key={chat.id}
                            onClick={() => setActiveConversationId(chat.id)}
                            className={clsx(
                                "p-3 rounded cursor-pointer transition flex flex-col gap-1",
                                activeConversationId === chat.id ? "bg-primary/20 border border-primary/50" : "bg-gray-800/50 hover:bg-gray-700 border border-transparent"
                            )}
                        >
                            <div className="font-semibold text-white flex justify-between">
                                <span>{chat.customerName || chat.customerContact}</span>
                                <span className="text-xs text-gray-400 font-normal">
                                    {new Date(chat.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <div className="text-sm text-gray-400 truncate">
                                {chat.messages?.[0]?.content || 'Start of conversation'}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col relative">
                {!activeConversationId ? (
                    <div className="flex-1 flex items-center justify-center text-gray-500 flex-col gap-4">
                        <UserIcon size={48} className="opacity-20" />
                        <p>Select a conversation to start messaging</p>
                    </div>
                ) : (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-gray-700 bg-surface/50 backdrop-blur text-white font-semibold flex items-center gap-2 shadow-sm">
                            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                                {conversations.find(c => c.id === activeConversationId)?.customerName?.[0]}
                            </div>
                            <span>{conversations.find(c => c.id === activeConversationId)?.customerName}</span>
                            <span className="text-gray-500 text-sm font-normal">
                                ({conversations.find(c => c.id === activeConversationId)?.customerContact})
                            </span>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0B1121]">
                            {loading && <div className="text-center text-gray-500">Loading history...</div>}
                            {messages.map(msg => {
                                const isMe = msg.senderType === 'AGENT';
                                return (
                                    <div key={msg.id} className={clsx("flex", isMe ? "justify-end" : "justify-start")}>
                                        <div className={clsx(
                                            "p-3 rounded-2xl max-w-md shadow-md",
                                            isMe ? "bg-primary text-white rounded-tr-none" : "bg-gray-800 text-gray-200 rounded-tl-none"
                                        )}>
                                            <div className="text-sm">{msg.content}</div>
                                            <div className="text-[10px] opacity-50 text-right mt-1">
                                                {new Date(msg.createdAt).toLocaleTimeString()}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSend} className="p-4 bg-surface border-t border-gray-700 flex gap-2">
                            <input
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                className="flex-1 bg-gray-900 border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-primary transition-all"
                                placeholder="Type a reply..."
                            />
                            <button
                                type="submit"
                                disabled={!input.trim()}
                                className="bg-primary hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-lg transition-colors"
                            >
                                <Send size={20} />
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};
