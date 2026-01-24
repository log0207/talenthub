import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
        return NextResponse.json({ users: [] });
    }

    const supabase = await createClient();
    const { data: { user: currentUser } } = await supabase.auth.getUser();

    if (!currentUser) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Search profiles
    // We want to find users matching the name/email.
    // AND apply visibility rules:
    // - Candidates can see agencies/recruiters? (Maybe or maybe not, usually yes for messaging)
    // - Agencies can see Candidates (Global)
    // - Agencies can see own staff (Tenant)

    // For simplicity, let's search public profiles generally, but RLS will filter what they essentially can't see?
    // Actually RLS for `profiles` for `select` is:
    // 1. Own profile
    // 2. System admin (all)
    // 3. Agency (admin/hr/recruiter) -> Global Candidates + Own Staff

    // So if current user is Agency, they will see candidates and colleagues.
    // If current user is Candidate, they will see... currently RLS says "Users can view own profile".
    // We need to allow Candidates to see Recruiters?
    // Step 187 RLS for profiles didn't explicitly allow Candidates to view Recruiters.
    // It only allowed "Agencies can view Global Candidates".
    // We might need to update RLS or assume Candidates only initiate chat if they applied?
    // Or maybe we allow searching for anyone (public directory)?
    // Let's implement the search first.

    const { data: users, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, role, avatar_url')
        .ilike('full_name', `%${query}%`)
        .neq('id', currentUser.id) // Exclude self
        .limit(10);

    if (error) {
        console.error('Search error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Map to expected format
    const results = users.map(u => ({
        id: u.id, // Supabase uses UUID
        name: u.full_name || u.email, // Fallback
        email: u.email,
        image: u.avatar_url,
        role: u.role
    }));

    return NextResponse.json({ users: results });
}
