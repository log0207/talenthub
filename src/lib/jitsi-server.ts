import crypto from 'crypto';

interface JitsiUser {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    moderator?: boolean;
}

function base64Url(str: string): string {
    return Buffer.from(str)
        .toString('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');
}

export function generateJitsiJwt(user: JitsiUser, roomName: string) {
    const APP_ID = process.env.JITSI_APP_ID;
    const SECRET = process.env.JITSI_SECRET || 'local-secret';

    const header = {
        alg: 'HS256',
        typ: 'JWT'
    };

    const payload = {
        context: {
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                avatar: user.avatar,
            },
            features: {
                recording: false,
                livestreaming: false,
                'screen-sharing': true,
            }
        },
        aud: 'jitsi',
        iss: APP_ID || 'talenthub',
        sub: APP_ID || 'talenthub',
        room: roomName,
        moderator: user.moderator || false,
        exp: Math.floor(Date.now() / 1000) + 7200, // 2 hours
        nbf: Math.floor(Date.now() / 1000) - 10
    };

    const encodedHeader = base64Url(JSON.stringify(header));
    const encodedPayload = base64Url(JSON.stringify(payload));

    const signature = crypto
        .createHmac('sha256', SECRET)
        .update(`${encodedHeader}.${encodedPayload}`)
        .digest('base64')
        .replace(/=/g, '')
        .replace(/\+/g, '-')
        .replace(/\//g, '_');

    return `${encodedHeader}.${encodedPayload}.${signature}`;
}
