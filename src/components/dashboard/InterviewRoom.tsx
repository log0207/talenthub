'use client';

import { useState, useEffect } from 'react';
import { JitsiMeeting } from '@jitsi/react-sdk';
import { getInterviewToken } from '@/app/dashboard/actions';

interface InterviewRoomProps {
    roomName: string;
    userName: string;
    userEmail?: string;
    onEnd?: () => void;
}

export default function InterviewRoom({ roomName, userName, userEmail, onEnd }: InterviewRoomProps) {
    const [loading, setLoading] = useState(true);
    const [jwt, setJwt] = useState<string | null>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchToken = async () => {
            try {
                const token = await getInterviewToken(roomName);
                setJwt(token);
            } catch (err) {
                console.error('Failed to get interview token:', err);
                setError('Failed to join secure interview room.');
            } finally {
                setLoading(false);
            }
        };

        fetchToken();
    }, [roomName]);

    if (error) {
        return (
            <div className="h-full w-full bg-slate-900 rounded-2xl flex items-center justify-center text-white">
                <p className="text-red-400">{error}</p>
            </div>
        );
    }

    if (loading || !jwt) {
        return (
            <div className="h-full w-full bg-slate-900 rounded-2xl overflow-hidden relative flex items-center justify-center text-white">
                <div className="animate-spin h-8 w-8 border-4 border-violet-500 border-t-transparent rounded-full mr-3"></div>
                Connecting to secure interview room...
            </div>
        );
    }

    return (
        <div className="h-full w-full bg-slate-900 rounded-2xl overflow-hidden relative">
            <JitsiMeeting
                domain="meet.jit.si"
                roomName={roomName}
                jwt={jwt}
                configOverwrite={{
                    startWithAudioMuted: true,
                    disableModeratorIndicator: true,
                    startScreenSharing: true,
                    enableEmailInStats: false,
                }}
                interfaceConfigOverwrite={{
                    DISABLE_JOIN_LEAVE_NOTIFICATIONS: true,
                    TOOLBAR_BUTTONS: [
                        'microphone',
                        'camera',
                        'closedcaptions',
                        'desktop',
                        'fullscreen',
                        'fodeviceselection',
                        'hangup',
                        'profile',
                        'chat',
                        'recording',
                        'livestreaming',
                        'etherpad',
                        'sharedvideo',
                        'settings',
                        'raisehand',
                        'videoquality',
                        'filmstrip',
                        'invite',
                        'feedback',
                        'stats',
                        'shortcuts',
                        'tileview',
                        'videobackgroundblur',
                        'download',
                        'help',
                        'mute-everyone',
                        'security',
                    ],
                }}
                userInfo={{
                    displayName: userName,
                    email: userEmail || 'guest@talenthub.com'
                }}
                onApiReady={(externalApi) => {
                    // externalApi.addEventListener('videoConferenceLeft', () => {
                    //     if (onEnd) onEnd();
                    // });
                }}
                getIFrameRef={(iframeRef) => {
                    iframeRef.style.height = '100%';
                    iframeRef.style.width = '100%';
                }}
            />
        </div>
    );
}
