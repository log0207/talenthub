/**
 * @feature payments:webhook-security
 * @aiNote Razorpay webhook verification using HMAC.
 * @security CRITICAL - Always verify before processing payment events.
 */
import crypto from 'crypto';

/**
 * @aiNote Verifies Razorpay webhook signature using HMAC SHA256.
 * @security NEVER process webhook without valid signature.
 * @businessRule Signature = HMAC_SHA256(payload, webhook_secret)
 */
export function verifyRazorpayWebhook(
    payload: string,
    signature: string,
    secret?: string
): boolean {
    const webhookSecret = secret || process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
        console.error('RAZORPAY_WEBHOOK_SECRET not configured');
        return false;
    }

    const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(payload)
        .digest('hex');

    return crypto.timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(expectedSignature)
    );
}

/**
 * @aiNote Verifies Razorpay payment signature from checkout.
 * @security Used to verify client-side payment completion is authentic.
 */
export function verifyPaymentSignature(params: {
    orderId: string;
    paymentId: string;
    signature: string;
}): boolean {
    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
        console.error('RAZORPAY_KEY_SECRET not configured');
        return false;
    }

    const body = `${params.orderId}|${params.paymentId}`;
    const expectedSignature = crypto
        .createHmac('sha256', secret)
        .update(body)
        .digest('hex');

    try {
        return crypto.timingSafeEqual(
            Buffer.from(params.signature),
            Buffer.from(expectedSignature)
        );
    } catch {
        return false;
    }
}
