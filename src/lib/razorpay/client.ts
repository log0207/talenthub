/**
 * @feature payments:razorpay
 * @aiNote Razorpay server-side client. NEVER import on client side.
 * @security Key secret must NEVER be exposed to browser.
 */
import Razorpay from 'razorpay';

let razorpayInstance: Razorpay | null = null;

/**
 * @aiNote Singleton pattern for Razorpay client.
 * @security Lazy initialization prevents key exposure during SSR.
 */
export function getRazorpayClient(): Razorpay {
    if (!razorpayInstance) {
        razorpayInstance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID!,
            key_secret: process.env.RAZORPAY_KEY_SECRET!,
        });
    }
    return razorpayInstance;
}

/**
 * @aiNote Creates a Razorpay order for checkout.
 * @businessRule Amount is in paise (₹100 = 10000)
 * @security Order ID is stored in database before returning to client.
 */
export async function createRazorpayOrder(params: {
    amount: number;
    currency?: string;
    receipt: string;
    notes?: Record<string, string>;
}) {
    const razorpay = getRazorpayClient();

    const order = await razorpay.orders.create({
        amount: params.amount,
        currency: params.currency || 'INR',
        receipt: params.receipt,
        notes: params.notes || {},
    });

    return order;
}

/**
 * @feature payments:razorpay-key
 * @aiNote Returns the public Razorpay key for client-side checkout.
 * @security Only the KEY_ID (public) - never the secret.
 */
export function getRazorpayKeyId(): string {
    return process.env.RAZORPAY_KEY_ID || '';
}
