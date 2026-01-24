import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { PLAN_LIMITS, PLAN_PRICES, getNextPlan } from '@/lib/plans';

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ plan: 'Free', payments: [], limits: PLAN_LIMITS.seeker.Free, usage: {} });
        }

        // Fetch user profile with tenant info
        const { data: profile } = await supabase
            .from('profiles')
            .select('*, tenant:tenants(*)')
            .eq('id', user.id)
            .single();

        if (!profile) {
            return NextResponse.json({ plan: 'Free', payments: [], limits: PLAN_LIMITS.seeker.Free, usage: {} });
        }

        // Determine plan based on role
        let plan = 'Free';
        let expiresAt = null;

        if (profile.role === 'recruiter' || profile.role === 'admin' || profile.role === 'hr_admin') {
            // Recruiters get plan from tenant
            plan = (profile.tenant as any)?.subscription_tier || 'Free';
            expiresAt = (profile.tenant as any)?.subscription_expires_at;
        } else {
            // Seekers get plan from profile
            plan = profile.subscription_plan || 'Free';
            expiresAt = profile.subscription_expires_at;
        }

        const role = profile.role || 'candidate';
        const roleKey = role === 'candidate' ? 'seeker' : 'recruiter';

        // Get limits
        const planLimits = PLAN_LIMITS[roleKey as keyof typeof PLAN_LIMITS];
        const limits = planLimits[plan as keyof typeof planLimits] || planLimits.Free;

        // Get next plan
        const nextPlan = getNextPlan(role, plan);
        const planPrices = PLAN_PRICES[roleKey as keyof typeof PLAN_PRICES];
        const nextPlanPrice = nextPlan ? planPrices[nextPlan as keyof typeof planPrices] : null;

        // Fetch payment history from subscriptions table (if it exists)
        let paymentHistory: any[] = [];
        try {
            // Only query if we have valid IDs
            let query = supabase
                .from('subscriptions')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(10);

            if (profile.tenant_id) {
                query = query.or(`user_id.eq.${user.id},tenant_id.eq.${profile.tenant_id}`);
            } else {
                query = query.eq('user_id', user.id);
            }

            const { data: subscriptions, error } = await query;

            if (!error && subscriptions) {
                paymentHistory = subscriptions.map(s => ({
                    id: s.id,
                    plan: s.plan,
                    amount: s.amount,
                    date: s.created_at,
                    status: s.status === 'completed' ? 'Paid' : s.status,
                }));
            }
        } catch {
            // Subscriptions table might not exist yet, continue with empty history
        }

        return NextResponse.json({
            plan,
            status: 'active',
            expires_at: expiresAt,
            usage: {
                applications_this_month: 0,
                hr_contacts_used: 0,
                candidate_views_this_month: 0,
                direct_contacts_used: 0,
            },
            limits,
            payments: paymentHistory,
            nextPlan,
            nextPlanPrice,
        });
    } catch (error) {
        console.error('Subscription fetch error:', error);
        return NextResponse.json({ plan: 'Free', payments: [], limits: PLAN_LIMITS.seeker.Free, usage: {} });
    }
}
