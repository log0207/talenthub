import Razorpay from 'razorpay';
import { NextRequest, NextResponse } from 'next/server';
import { requireUser } from '@/lib/auth-checks';

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID!,
    key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

const PLAN_PRICES: Record<string, number> = {
    // Job Seeker Plans (in paise)
    'seeker-starter': 29900,
    'seeker-pro': 79900,
    'seeker-premium': 149900,
    // Recruiter Plans
    'recruiter-basic': 199900,
    'recruiter-business': 499900,
    'recruiter-enterprise': 999900,
};

export async function POST(request: NextRequest) {
    try {
        const { user } = await requireUser();

        const { planId } = await request.json();

        if (!PLAN_PRICES[planId]) {
            return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
        }

        const order = await razorpay.orders.create({
            amount: PLAN_PRICES[planId],
            currency: 'INR',
            receipt: `rcpt_${Date.now()}`,
            notes: {
                userId: user.id,
                planId: planId,
            },
        });

        return NextResponse.json({
            orderId: order.id,
            amount: order.amount,
            currency: order.currency,
            keyId: process.env.RAZORPAY_KEY_ID,
        });
    } catch (error) {
        console.error('Razorpay order error:', error);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}
