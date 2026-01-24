'use client';

import { useState, useEffect, useRef } from 'react';
import { useChat } from '@/hooks/useChat';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { searchUsers } from '@/app/dashboard/messages/actions';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Send, Video, MessageSquare, ArrowLeft, MoreVertical, Phone } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
    id: string;
    sender_id: string;
    receiver_id: string;
    content: string;
    created_at: string;
    is_read: boolean;
}
interface User {
    id: string;
    name: string;
    avatar_url?: string;
    role?: string;
    lastMessage?: string;
    lastMessageTime?: string;
    unreadCount?: number;
}

interface ChatInterfaceProps {
    initialConversations?: User[];
    currentUser: { id: string; name: string; tenant_id?: string };
    initialPartnerId?: string;
}

export default function ChatInterface({
    initialConversations = [],
    currentUser,
    initialPartnerId
}: ChatInterfaceProps) {
    const [conversations, setConversations] = useState(initialConversations);
    const [selectedPartnerId, setSelectedPartnerId] = useState<string | undefined>(initialPartnerId);
    const [showSidebar, setShowSidebar] = useState(true);

    // Search State
    const [isSearching, setIsSearching] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState<User[]>([]);
    const [searchLoading, setSearchLoading] = useState(false);

    const { messages, loading, sendMessage } = useChat(currentUser.id, selectedPartnerId, currentUser.tenant_id);
    const [newMessage, setNewMessage] = useState('');

    // Auto-scroll ref
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const messagesContainerRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    // On mobile, hide sidebar when a chat is selected
    useEffect(() => {
        if (selectedPartnerId && window.innerWidth < 768) {
            setShowSidebar(false);
        }
    }, [selectedPartnerId]);

    const handleSearch = async (query: string) => {
        setSearchQuery(query);
        if (query.length < 2) {
            setSearchResults([]);
            return;
        }

        setSearchLoading(true);
        try {
            const results = await searchUsers(query);
            setSearchResults(results);
        } catch (error) {
            console.error('Search error', error);
        } finally {
            setSearchLoading(false);
        }
    };

    const startNewChat = (user: User) => {
        const existing = conversations.find(c => c.id === user.id);
        if (!existing) {
            setConversations([user, ...conversations]);
        }
        setSelectedPartnerId(user.id);
        setIsSearching(false);
        setSearchQuery('');
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        await sendMessage(newMessage);
        setNewMessage('');
    };

    const handleBackToList = () => {
        setShowSidebar(true);
        setSelectedPartnerId(undefined);
    };

    const selectedPartner = conversations.find(c => c.id === selectedPartnerId);

    const formatTime = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    };

    return (
        <div className="flex h-[calc(100vh-8rem)] bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl shadow-slate-200/50 my-6 mx-4 md:mx-0">
            {/* Sidebar - Contacts */}
            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                    "flex flex-col w-full md:w-80 lg:w-96 border-r border-slate-100 bg-white absolute md:relative inset-0 z-10 md:z-auto transition-transform duration-300",
                    !showSidebar && "hidden md:flex"
                )}>
                {/* Header */}
                <div className="p-6 border-b border-slate-100 bg-white/50 backdrop-blur-sm sticky top-0 z-10">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                            <h2 className="font-bold text-slate-900 text-2xl tracking-tight">Messages</h2>
                            <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                                {conversations.length}
                            </span>
                        </div>
                        <button
                            onClick={() => setIsSearching(!isSearching)}
                            className="p-2 rounded-full hover:bg-slate-50 text-slate-400 hover:text-indigo-600 transition-colors"
                        >
                            {isSearching ? <ArrowLeft className="w-5 h-5" /> : <Search className="w-5 h-5" />}
                        </button>
                    </div>

                    <div className="relative group">
                        <input
                            type="text"
                            placeholder="Search people..."
                            value={searchQuery}
                            onChange={(e) => isSearching ? handleSearch(e.target.value) : null}
                            onClick={() => setIsSearching(true)}
                            className="w-full px-5 py-3 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-indigo-100 placeholder:text-slate-400 text-sm font-medium transition-all group-hover:bg-slate-100"
                        />
                        <Search className="w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    </div>
                </div>

                {/* Contact List */}
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                    {isSearching ? (
                        <div className="space-y-1">
                            {searchLoading && (
                                <div className="flex items-center justify-center py-12">
                                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-indigo-600 border-t-transparent"></div>
                                </div>
                            )}
                            {searchResults.map(user => (
                                <motion.button
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={user.id}
                                    onClick={() => startNewChat(user)}
                                    className="w-full p-3 flex items-center gap-4 hover:bg-slate-50 rounded-2xl transition-all group"
                                >
                                    <Avatar className="h-12 w-12 border-2 border-white shadow-sm group-hover:scale-105 transition-transform bg-indigo-100">
                                        <AvatarFallback className="bg-indigo-100 text-indigo-600 font-bold text-lg">
                                            {user.name?.[0]?.toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 text-left">
                                        <p className="font-semibold text-slate-900">{user.name}</p>
                                        <p className="text-xs text-slate-500 font-medium capitalize">{user.role}</p>
                                    </div>
                                </motion.button>
                            ))}
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {conversations.map((user) => (
                                <motion.button
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    key={user.id}
                                    onClick={() => setSelectedPartnerId(user.id)}
                                    className={cn(
                                        "w-full p-4 flex items-center gap-4 rounded-2xl transition-all relative overflow-hidden group",
                                        selectedPartnerId === user.id
                                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20 scale-[1.02]"
                                            : "hover:bg-slate-50 text-slate-700"
                                    )}
                                >
                                    <Avatar className={cn("h-12 w-12 border-2 shadow-sm transition-transform bg-indigo-100", selectedPartnerId === user.id ? "border-indigo-400" : "border-white")}>
                                        <AvatarFallback className={cn("font-bold text-lg", selectedPartnerId === user.id ? "bg-indigo-500 text-white" : "bg-indigo-100 text-indigo-600")}>
                                            {user.name?.[0]?.toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="flex-1 text-left min-w-0 z-10">
                                        <p className={cn("font-semibold truncate", selectedPartnerId === user.id ? "text-white" : "text-slate-900")}>
                                            {user.name}
                                        </p>
                                        <p className={cn("text-xs truncate font-medium mt-0.5", selectedPartnerId === user.id ? "text-indigo-200" : "text-slate-500")}>
                                            {user.lastMessage || 'Start a conversation'}
                                        </p>
                                    </div>
                                    {selectedPartnerId === user.id && (
                                        <motion.div
                                            layoutId="active-chat"
                                            className="absolute inset-0 bg-indigo-600 -z-0"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}
                                </motion.button>
                            ))}
                        </div>
                    )}
                </div>
            </motion.div>

            {/* Main Chat Area */}
            <div className={cn(
                "flex-1 flex-col bg-slate-50/50 backdrop-blur-3xl relative",
                !showSidebar || selectedPartnerId ? "flex" : "hidden md:flex"
            )}>
                {selectedPartnerId ? (
                    <>
                        {/* Chat Header */}
                        <div className="h-20 px-6 border-b border-slate-200/60 bg-white/80 backdrop-blur-md flex items-center justify-between shadow-sm z-20 sticky top-0">
                            <div className="flex items-center gap-4">
                                <button
                                    onClick={handleBackToList}
                                    className="md:hidden p-2 -ml-2 rounded-xl hover:bg-slate-100 transition-colors"
                                >
                                    <ArrowLeft className="w-5 h-5 text-slate-600" />
                                </button>
                                <div className="relative">
                                    <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm bg-indigo-100">
                                        <AvatarFallback className="bg-indigo-100 text-indigo-600 font-bold">
                                            {selectedPartner?.name?.[0]?.toUpperCase()}
                                        </AvatarFallback>
                                    </Avatar>
                                </div>
                                <div>
                                    <h3 className="font-bold text-slate-900">{selectedPartner?.name}</h3>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors"
                                    title="Voice Call"
                                >
                                    <Phone className="w-5 h-5" />
                                </button>
                                <button
                                    onClick={async () => {
                                        const roomName = `TalentHub-${Math.random().toString(36).substring(7)}`;
                                        const link = `https://meet.jit.si/${roomName}`;
                                        await sendMessage(`📹 Join my video meeting: ${link}`);
                                        window.open(link, '_blank');
                                    }}
                                    className="p-2.5 rounded-xl hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 transition-colors"
                                    title="Video Call"
                                >
                                    <Video className="w-5 h-5" />
                                </button>
                                <button className="p-2.5 rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors">
                                    <MoreVertical className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div
                            ref={messagesContainerRef}
                            className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6"
                        >
                            {loading ? (
                                <div className="flex items-center justify-center h-full">
                                    <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent"></div>
                                </div>
                            ) : messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full opacity-50">
                                    <div className="w-24 h-24 bg-indigo-50 rounded-3xl flex items-center justify-center mb-4 rotate-12">
                                        <MessageSquare className="w-10 h-10 text-indigo-300" />
                                    </div>
                                    <p className="text-slate-500 font-medium">No messages yet</p>
                                    <p className="text-slate-400 text-sm">Start the conversation!</p>
                                </div>
                            ) : (
                                <>
                                    {messages.map((msg, index) => {
                                        const isMe = msg.sender_id === currentUser.id;
                                        const showTime = index === 0 ||
                                            new Date(msg.created_at).getTime() - new Date(messages[index - 1].created_at).getTime() > 300000;

                                        return (
                                            <motion.div
                                                initial={{ opacity: 0, y: 10 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                key={msg.id}
                                            >
                                                {showTime && (
                                                    <div className="flex items-center gap-4 my-6">
                                                        <div className="h-px bg-slate-200 flex-1" />
                                                        <span className="text-xs font-medium text-slate-400 uppercase tracking-widest">
                                                            {formatTime(msg.created_at)}
                                                        </span>
                                                        <div className="h-px bg-slate-200 flex-1" />
                                                    </div>
                                                )}
                                                <div className={cn("flex gap-3", isMe ? "justify-end" : "justify-start")}>
                                                    {!isMe && (
                                                        <Avatar className="h-8 w-8 mt-auto hidden sm:block bg-slate-200">
                                                            <AvatarFallback className="bg-slate-200 text-slate-600 text-xs font-bold">
                                                                {selectedPartner?.name?.[0]?.toUpperCase()}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                    )}
                                                    <div className={cn(
                                                        "max-w-[75%] px-5 py-3.5 rounded-3xl text-[15px] leading-relaxed shadow-sm",
                                                        isMe
                                                            ? "bg-indigo-600 text-white rounded-br-none"
                                                            : "bg-white text-slate-700 border border-slate-200/60 rounded-bl-none"
                                                    )}>
                                                        {msg.content}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </>
                            )}
                        </div>

                        {/* Input Area */}
                        <div className="p-4 md:p-6 bg-white border-t border-slate-200/60">
                            <form
                                onSubmit={handleSend}
                                className="flex items-end gap-2 bg-slate-50 p-2 rounded-3xl border border-slate-200 focus-within:bg-white focus-within:border-indigo-300 focus-within:ring-4 focus-within:ring-indigo-100 transition-all shadow-inner"
                            >
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Type your message..."
                                    className="flex-1 bg-transparent border-none focus:ring-0 px-4 py-3 min-h-[50px] max-h-32 resize-none placeholder:text-slate-400 text-slate-700 font-medium"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-600/20 active:scale-95 m-1"
                                >
                                    <Send className="w-5 h-5" />
                                </button>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="hidden md:flex flex-col items-center justify-center h-full text-center p-8">
                        <div className="w-32 h-32 bg-indigo-50 rounded-full flex items-center justify-center mb-6 relative">
                            <div className="absolute inset-0 bg-indigo-100 rounded-full animate-ping opacity-20" />
                            <MessageSquare className="w-12 h-12 text-indigo-500" />
                        </div>
                        <h3 className="text-2xl font-bold text-slate-900 mb-3">Welcome to Messages</h3>
                        <p className="text-slate-500 max-w-sm leading-relaxed">
                            Select a conversation from the sidebar to chat with candidates, recruiters, or team members.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
