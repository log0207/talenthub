import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export type Message = {
    id: string;
    sender_id: string;
    receiver_id: string;
    content: string;
    created_at: string;
    is_read: boolean;
    tenant_id?: string;
};

export function useChat(currentUserId: string, otherUserId?: string, tenantId?: string) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();

    useEffect(() => {
        if (!currentUserId) return;

        // Fetch initial messages
        const fetchMessages = async () => {
            setLoading(true);
            let query = supabase
                .from('messages')
                .select('*')
                .or(`sender_id.eq.${currentUserId},receiver_id.eq.${currentUserId}`)
                .order('created_at', { ascending: true });

            if (otherUserId) {
                // Filter conversation between two users
                query = query.or(`and(sender_id.eq.${otherUserId},receiver_id.eq.${currentUserId}),and(sender_id.eq.${currentUserId},receiver_id.eq.${otherUserId})`);
            }

            // If tenant context is important for separating conversations (e.g. Candidate talking to Agency A vs Agency B)
            // But currently messages ID is unique. 
            // We might want to filter by tenant_id if available to avoid mixing contexts for the Candidate?
            // A candidate might talk to Recruiter A (Tenant A) and Recruiter B (Tenant B).
            // The Recruiter A should definitely not see Recruiter B's messages.
            // RLS "View own messages" handles this because Recruiter A is not sender/receiver in B's chat.
            // So we rely on sender/receiver ID primarily.

            const { data, error } = await query;
            if (error) {
                console.error('Error fetching messages:', error);
            } else {
                setMessages(data || []);
            }
            setLoading(false);
        };

        fetchMessages();

        // Realtime subscription
        const channel = supabase
            .channel('chat_room')
            .on(
                'postgres_changes',
                {
                    event: 'INSERT',
                    schema: 'public',
                    table: 'messages',
                    filter: otherUserId
                        ? `sender_id=in.(${currentUserId},${otherUserId})`
                        : undefined
                },
                (payload) => {
                    const newMessage = payload.new as Message;
                    // Client-side filtering double check
                    if (otherUserId) {
                        const isRelevant =
                            (newMessage.sender_id === currentUserId && newMessage.receiver_id === otherUserId) ||
                            (newMessage.sender_id === otherUserId && newMessage.receiver_id === currentUserId);

                        if (isRelevant) {
                            setMessages((prev) => [...prev, newMessage]);
                        }
                    } else {
                        setMessages((prev) => [...prev, newMessage]);
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [currentUserId, otherUserId]);

    const sendMessage = async (content: string) => {
        if (!currentUserId) {
            console.error('sendMessage: currentUserId is missing');
            return;
        }
        if (!otherUserId) {
            console.error('sendMessage: otherUserId is missing');
            return;
        }
        if (!content.trim()) return;

        const payload: any = {
            sender_id: currentUserId,
            receiver_id: otherUserId,
            content,
        };

        // If we are an Agency User, we should tag the message with our tenant_id
        if (tenantId) {
            payload.tenant_id = tenantId;
        }

        const { error } = await supabase.from('messages').insert(payload);

        if (error) {
            console.error('Error sending message:', error, 'Payload:', payload);
            alert(`Error sending message: ${error.message}`); // Visible feedback
            throw error;
        }
    };

    return { messages, loading, sendMessage };
}
