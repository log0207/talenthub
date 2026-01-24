import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

/**
 * Validates the request body against a Zod schema.
 * @param req The Next.js request object.
 * @param schema The Zod schema to validate against.
 * @returns The parsed data or a NextResponse with error details.
 */
export async function validateRequest<T>(
    req: NextRequest,
    schema: z.Schema<T>
): Promise<{ data: T; error?: never } | { data?: never; error: NextResponse }> {
    try {
        const body = await req.json();
        const parsed = schema.safeParse(body);

        if (!parsed.success) {
            return {
                error: NextResponse.json(
                    { error: 'Validation Error', details: parsed.error.flatten() },
                    { status: 400 }
                ),
            };
        }

        return { data: parsed.data };
    } catch (error) {
        return {
            error: NextResponse.json(
                { error: 'Invalid Request Body' },
                { status: 400 }
            ),
        };
    }
}
