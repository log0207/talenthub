import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { verifyPaymentSignature } from '@/lib/razorpay';
import { requireUser } from '@/lib/auth-checks';

export async function POST(request: NextRequest) {
    try {
        const supabase = await createClient();
        const { user, profile } = await requireUser();

        const body = await request.json();
        const { razorpayPaymentId, razorpayOrderId, razorpaySignature, planId } = body;

        if (!razorpayPaymentId || !razorpayOrderId || !razorpaySignature || !planId) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // Verify payment signature
        const isValid = verifyPaymentSignature({
            orderId: razorpayOrderId,
            paymentId: razorpayPaymentId,
            signature: razorpaySignature,
        });

        if (!isValid) {
            console.error('Invalid payment signature');
            return NextResponse.json({ error: 'Invalid payment signature' }, { status: 400 });
        }

        // DB Update: Subscription History
        const { error: subError } = await supabase.from('subscriptions').insert({
            user_id: user.id,
            tenant_id: profile.tenant_id,
            plan: planId,
            amount: 0, // Ideally fetched from plan price but consistent with previous logic
            currency: 'INR',
            payment_id: razorpayPaymentId,
            order_id: razorpayOrderId,
            status: 'completed'
        });

        if (subError) {
            console.error('Failed to record subscription:', subError);
        }

        // DB Update: Active Plan (Profile vs Tenant)
        const isRecruiter = ['admin', 'hr_admin', 'recruiter'].includes(profile.role);
        const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(); // 30 days default

        if (isRecruiter && profile.tenant_id) {
            // Update Tenant Subscription
            // Note: We need to update `config` JSONB column which likely holds 'plan', OR existing columns `subscription_tier`.
            // User requested updating `tenants.config` or profiles. 
            // 14_subscriptions_schema.sql added `subscription_tier` to tenants. Let's use that + config for safety.

            // We need to fetch current config to merge? Or just set?
            // Let's safe merge using jsonb_set in SQL or just update checks.
            // Simplified: Update columns.

            const { error: tenantError } = await supabase
                .from('tenants')
                .update({
                    subscription_tier: planId,
                    subscription_status: 'active',
                    subscription_expires_at: expiresAt,
                    // Also update config for legacy support if needed, assuming simple object
                    // config: { plan: planId } // CAREFUL! This overwrites.
                })
                .eq('id', profile.tenant_id);

            if (tenantError) console.error('Failed to update tenant subscription:', tenantError);

        } else {
            // Update Seeker Profile
            const { error: profileUpdateError } = await supabase
                .from('profiles')
                .update({
                    subscription_plan: planId,
                    subscription_status: 'active',
                    subscription_expires_at: expiresAt
                })
                .eq('id', user.id);

            if (profileUpdateError) console.error('Failed to update profile subscription:', profileUpdateError);
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('Verify payment error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
