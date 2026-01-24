'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function updateApplicationStatus(
    applicationId: string,
    status: 'pending' | 'reviewing' | 'interviewing' | 'offered' | 'rejected' | 'hired',
    jobId: string
) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: 'Not authenticated' };
    }

    const { error } = await supabase
        .from('applications')
        .update({ status })
        .eq('id', applicationId);
    // Add recruiter check via job ownership RLS or explicit check if critical
    // But RLS on applications table usually allows updates by job owner (tenant_id check)

    if (error) {
        return { error: 'Failed to update status' };
    }

    revalidatePath(`/dashboard/recruiter/jobs/${jobId}/applications`);
    return { success: true };
}
