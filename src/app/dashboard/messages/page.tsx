import { createClient } from '@/lib/supabase/server';
import { getConversations } from './actions';
import ChatInterface from '@/components/dashboard/ChatInterface';

export default async function MessagesPage({ searchParams }: { searchParams?: Promise<{ partnerId?: string }> }) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // We need to fetch the user's profile to get tenant_id if available, and name
    const { data: profile } = await supabase.from('profiles').select('*').eq('id', user?.id).single();

    const params = await searchParams;
    let conversations = [];
    try {
        conversations = await getConversations();
    } catch (e) {
        console.error('Failed to load conversations:', e);
    }

    const currentUser = {
        id: user?.id || '',
        name: profile?.full_name || user?.email || 'User',
        tenant_id: profile?.tenant_id,
        avatar_url: profile?.avatar_url
    };

    return (
        <div className="p-2 md:p-6 h-[calc(100vh-4rem)] md:h-[calc(100vh-5rem)] flex flex-col">

            <div className="flex-1 min-h-0 relative">
                <ChatInterface
                    initialConversations={conversations}
                    currentUser={currentUser}
                    initialPartnerId={params?.partnerId}
                />
            </div>
        </div>
    );
}

