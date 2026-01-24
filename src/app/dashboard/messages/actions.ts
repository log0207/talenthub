'use server';

import { createClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth-checks';
import { z } from 'zod';

// =============================================================================
// VALIDATION SCHEMAS
// =============================================================================

const userIdSchema = z.string().uuid('Invalid user ID');

const sendMessageSchema = z.object({
    receiverId: z.string().uuid('Invalid receiver ID'),
    content: z.string().min(1, 'Message cannot be empty').max(5000, 'Message too long'),
});

const searchQuerySchema = z.string().min(2, 'Search query must be at least 2 characters').max(100);

// =============================================================================
// CONVERSATION ACTIONS
// =============================================================================

export async function getConversations() {
    const { user, profile } = await requireUser();

    const supabase = await createClient();

    // Fetch all messages involving the user, ordered by time
    const { data: messages, error } = await supabase
        .from('messages')
        .select(`
            id,
            content,
            created_at,
            sender_id,
            receiver_id,
            is_read,
            sender:sender_id(full_name, avatar_url, role),
            receiver:receiver_id(full_name, avatar_url, role)
        `)
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching conversations:', error);
        return [];
    }

    // Process to get unique conversations
    const conversationMap = new Map();

    messages.forEach((msg: any) => {
        const otherUser = msg.sender_id === user.id ? msg.receiver : msg.sender;
        const otherUserId = msg.sender_id === user.id ? msg.receiver_id : msg.sender_id;

        if (!conversationMap.has(otherUserId)) {
            conversationMap.set(otherUserId, {
                id: otherUserId,
                name: otherUser?.full_name || 'Unknown User',
                avatar_url: otherUser?.avatar_url,
                role: otherUser?.role,
                lastMessage: msg.content,
                lastMessageTime: msg.created_at,
                unreadCount: (msg.receiver_id === user.id && !msg.is_read) ? 1 : 0
            });
        } else {
            // Add to unread count if applicable
            if (msg.receiver_id === user.id && !msg.is_read) {
                const conv = conversationMap.get(otherUserId);
                conv.unreadCount += 1;
            }
        }
    });

    return Array.from(conversationMap.values());
}

export async function sendMessage(formData: FormData) {
    const { user } = await requireUser();

    // Parse and validate form data
    const rawData = {
        receiverId: formData.get('receiverId') as string,
        content: formData.get('content') as string,
    };

    const validated = sendMessageSchema.safeParse(rawData);
    if (!validated.success) {
        return { error: validated.error.errors[0].message };
    }

    // SECURITY: Prevent sending messages to self
    if (validated.data.receiverId === user.id) {
        return { error: 'Cannot send message to yourself' };
    }

    const supabase = await createClient();

    // SECURITY: Verify receiver exists
    const { data: receiver } = await supabase
        .from('profiles')
        .select('id, is_active')
        .eq('id', validated.data.receiverId)
        .single();

    if (!receiver) {
        return { error: 'Recipient not found' };
    }

    if (receiver.is_active === false) {
        return { error: 'Cannot message inactive user' };
    }

    const { error } = await supabase.from('messages').insert({
        sender_id: user.id,
        receiver_id: validated.data.receiverId,
        content: validated.data.content,
        is_read: false,
    });

    if (error) {
        console.error('Error sending message:', error);
        return { error: error.message };
    }

    return { success: true };
}

export async function searchUsers(query: string) {
    const { user, profile } = await requireUser();

    // Validate query
    const validated = searchQuerySchema.safeParse(query);
    if (!validated.success) {
        return [];
    }

    const supabase = await createClient();

    // SECURITY: Sanitize search input
    const sanitizedQuery = query.replace(/[%_]/g, '');

    // Build query based on user's role
    let searchQuery = supabase
        .from('profiles')
        .select('id, full_name, email, role, avatar_url')
        .ilike('full_name', `%${sanitizedQuery}%`)
        .neq('id', user.id)
        .eq('is_active', true) // Only show active users
        .limit(10);

    // SECURITY: Role-based filtering
    // - Candidates can only search for HR/recruiters in tenants they've applied to, or HR staff
    // - Recruiters/HR can search for candidates and same-tenant staff
    // - System admins can search anyone

    if (profile.role === 'candidate') {
        // Candidates can message: HR staff (platform) and recruiters from companies they applied to
        // For simplicity, allow messaging any recruiter/HR (they initiated contact via application)
        searchQuery = searchQuery.in('role', ['recruiter', 'hr_admin', 'admin']);
    } else if (profile.role === 'system') {
        // System admins can search anyone
        // No additional filters
    } else if (profile.tenant_id) {
        // Tenant staff can search:
        // 1. Candidates (for outreach)
        // 2. Same-tenant colleagues
        // 3. Platform HR (for support)
        
        // This is a simplified approach - in production, you might want stricter controls
        searchQuery = searchQuery.or(
            `role.eq.candidate,tenant_id.eq.${profile.tenant_id},role.in.(hr_admin,admin,system)`
        );
    }

    const { data: profiles, error } = await searchQuery;

    if (error) {
        console.error('Error searching users:', error);
        return [];
    }

    return profiles.map(p => ({
        id: p.id,
        name: p.full_name,
        email: p.email,
        role: p.role,
        avatar_url: p.avatar_url
    }));
}

export async function getMessages(partnerId: string) {
    const { user } = await requireUser();

    // Validate partner ID
    const validated = userIdSchema.safeParse(partnerId);
    if (!validated.success) {
        return [];
    }

    const supabase = await createClient();

    const { data: messages, error } = await supabase
        .from('messages')
        .select(`
            id,
            content,
            created_at,
            sender_id,
            receiver_id,
            is_read
        `)
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${partnerId}),and(sender_id.eq.${partnerId},receiver_id.eq.${user.id})`)
        .order('created_at', { ascending: true });

    if (error) {
        console.error('Error fetching messages:', error);
        return [];
    }

    // Mark messages as read when fetching
    const unreadMessageIds = messages
        .filter(m => m.receiver_id === user.id && !m.is_read)
        .map(m => m.id);

    if (unreadMessageIds.length > 0) {
        await supabase
            .from('messages')
            .update({ is_read: true })
            .in('id', unreadMessageIds);
    }

    return messages;
}

export async function markMessagesAsRead(partnerId: string) {
    const { user } = await requireUser();

    // Validate partner ID
    const validated = userIdSchema.safeParse(partnerId);
    if (!validated.success) {
        return { error: 'Invalid partner ID' };
    }

    const supabase = await createClient();

    const { error } = await supabase
        .from('messages')
        .update({ is_read: true })
        .eq('sender_id', partnerId)
        .eq('receiver_id', user.id)
        .eq('is_read', false);

    if (error) {
        console.error('Error marking messages as read:', error);
        return { error: error.message };
    }

    return { success: true };
}

export async function getUnreadCount() {
    const { user } = await requireUser();

    const supabase = await createClient();

    const { count, error } = await supabase
        .from('messages')
        .select('*', { count: 'exact', head: true })
        .eq('receiver_id', user.id)
        .eq('is_read', false);

    if (error) {
        console.error('Error getting unread count:', error);
        return 0;
    }

    return count || 0;
}
