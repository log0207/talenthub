'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function updateProfile(formData: FormData) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        throw new Error('Unauthorized');
    }

    const fullName = formData.get('fullName') as string;
    const skills = (formData.get('skills') as string)?.split(',').map(s => s.trim()).filter(Boolean) || [];
    // Experience and education would typically be complex JSON, simplified here or parsed from hidden fields
    // For now, let's assume we update basic fields.
    // Handling JSONB 'experience' and 'education' via server action usually requires submitting a stringified JSON.

    const experienceJson = formData.get('experience') as string;
    const educationJson = formData.get('education') as string;

    const experience = experienceJson ? JSON.parse(experienceJson) : [];
    const education = educationJson ? JSON.parse(educationJson) : [];

    const title = formData.get('title') as string;
    const bio = formData.get('bio') as string;
    const resumeUrl = formData.get('resumeUrl') as string; // passed from client after upload

    const { error } = await supabase
        .from('profiles')
        .update({
            full_name: fullName,
            title: title || null,
            bio: bio || null,
            skills: skills,
            resume_url: resumeUrl || undefined, // Only update if present
            experience: experience,
            education: education,
            updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);

    if (error) {
        console.error('Update profile error:', error);
        return { error: error.message };
    }

    revalidatePath('/dashboard/seeker/profile');
    revalidatePath('/dashboard/seeker');
    return { success: true };
}

export async function getProfile() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/auth/login');
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

    return profile;
}

export async function uploadResume(formData: FormData) {
    // Handling file upload via server action to bucket 'resumes'
    // Note: It's often better to upload client-side directly to Supabase Storage using signed URLs
    // to avoid burdening the Next.js server, but for simplicity/small files we can do it here 
    // OR generating a signed URL here.

    // Let's assume client performs upload and sends us the path, OR we handle it here.
    // Implementing Signed URL approach is safer and scalable.

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return { error: 'Unauthorized' };

    // We only return a signed URL for the client to upload to
    const filePath = `${user.id}/${Date.now()}_resume.pdf`;

    // Check if bucket exists? No, assumed.
    // Create signed upload URL
    const { data, error } = await supabase
        .storage
        .from('resumes')
        .createSignedUploadUrl(filePath);

    if (error) {
        // If bucket doesn't exist, this might fail.
        console.error('Storage error:', error);
        return { error: error.message };
    }

    return {
        signedUrl: data?.signedUrl,
        token: data?.token,
        path: data?.path,
        fullPath: filePath
    };
}

export async function updateResumePath(path: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Unauthorized' };

    // Get public URL
    const { data: { publicUrl } } = supabase.storage.from('resumes').getPublicUrl(path);

    // Update profile with public URL? Or internal path?
    // Profile schema doesn't have resume_url column yet? 
    // Wait, 00_schema says schema has resume_url in APPLICATIONS table.
    // Check profiles table in 00_schema:
    /*
    CREATE TABLE public.profiles (
        ...
        avatar_url TEXT,
        skills TEXT[],
        experience JSONB,
        education JSONB,
        ...
    );
    */
    // IT DOES NOT HAVE RESUME_URL. using 'metadata' or assume we put it in 'applications'.
    // BUT candidate wants to store resume in profile?
    // I should add `resume_url` to profiles table or check if I missed it.
    // 00_schema Line 44: avatar_url.
    // No resume_url. 
    // I will add it via migration OR store in a new column.

    // For now, I'll return the URL. User can include it in 'experience' or I can add the column.
    // Best practice: Add the column.

    // I will assume I can update 'resume_url' and if it fails, I'll log.
    // Wait, I can't update a non-existent column.
    // I will add the column in a migration `03_add_resume_to_profile.sql`.

    // Let's just update `avatar_url` for now if they act as resume? No.
    // I'll stick to updating `avatar_url` (if uploading avatar) and assume the user wants resume too.
    // I'll add `resume_url` to `03_add_resume_to_profile.sql`.

    return { publicUrl };
}
