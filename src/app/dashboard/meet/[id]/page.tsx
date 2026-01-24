import { createClient } from '@/lib/supabase/server';
import InterviewRoom from '@/components/dashboard/InterviewRoom';
import { notFound, redirect } from 'next/navigation';

interface MeetPageProps {
    params: {
        id: string;
    };
}

export default async function MeetPage({ params }: MeetPageProps) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/auth/login');
    }

    const { id } = params;

    const { data: interview } = await supabase
        .from('interviews')
        .select('*')
        .eq('id', id)
        .single();

    if (!interview) {
        notFound();
    }

    // Verify participant
    const isParticipant = interview.candidate_id === user.id || interview.interviewer_id === user.id;
    if (!isParticipant) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-slate-50">
                <div className="text-center p-8 bg-white rounded-2xl shadow-sm border border-slate-200">
                    <h1 className="text-xl font-bold text-slate-900 mb-2">Access Denied</h1>
                    <p className="text-slate-500">You are not a participant in this meeting.</p>
                </div>
            </div>
        );
    }

    // Get user details for the call
    const { data: profile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('id', user.id)
        .single();

    const userName = profile?.full_name || user.email?.split('@')[0] || 'Guest';

    return (
        <div className="h-[calc(100vh-64px)] bg-slate-900">
            <InterviewRoom
                roomName={interview.meeting_link.split('/').pop() || id}
                userName={userName}
                userEmail={user.email}
            />
        </div>
    );
}
