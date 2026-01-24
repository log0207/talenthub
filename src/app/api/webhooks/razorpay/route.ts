import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: NextRequest) {
    const WEBHOOK_SECRET = process.env.RAZORPAY_WEBHOOK_SECRET;
    const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!WEBHOOK_SECRET || !SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
        console.error('Server configuration error: Missing secrets');
        return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const signature = request.headers.get('x-razorpay-signature');
    const body = await request.text();

    if (!signature) {
        return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
    }

    const expectedSignature = crypto
        .createHmac('sha256', WEBHOOK_SECRET)
        .update(body)
        .digest('hex');

    if (expectedSignature !== signature) {
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const payload = JSON.parse(body);
    const event = payload.event;

    if (event === 'payment.captured' || event === 'order.paid') {
        const payment = payload.payload.payment.entity;
        const orderId = payment.order_id;
        const notes = payment.notes;

        if (!notes?.userId || !notes?.planId) {
            console.error('Missing userId or planId in payment notes');
            return NextResponse.json({ status: 'ok', message: 'Ignored: Missing metadata' });
        }

        const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        });

        const { userId, planId } = notes;

        // Idempotency: Check if subscription already recorded for this Order ID
        const { data: existing } = await supabase
            .from('subscriptions')
            .select('id, status')
            .eq('order_id', orderId)
            .single();

        if (existing && existing.status === 'completed') {
            return NextResponse.json({ status: 'ok', message: 'Already processed' });
        }

        // Fetch user profile to get tenant_id if needed
        const { data: profile } = await supabase
            .from('profiles')
            .select('tenant_id')
            .eq('id', userId)
            .single();

        // Upsert Subscription
        const { error: subError } = await supabase.from('subscriptions').upsert({
            user_id: userId,
            tenant_id: profile?.tenant_id,
            plan: planId,
            order_id: orderId,
            payment_id: payment.id,
            amount: payment.amount, // in paise
            currency: payment.currency,
            status: 'completed'
        }, { onConflict: 'order_id' });

        if (subError) {
            console.error('Webhook: Failed to upsert subscription:', subError);
            return NextResponse.json({ error: 'DB Error' }, { status: 500 });
        }

        // Update Profile
        await supabase.from('profiles').update({
            subscription_plan: planId,
            subscription_status: 'active',
            subscription_expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }).eq('id', userId);
    }

    return NextResponse.json({ status: 'ok' });
}
