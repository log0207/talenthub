'use client';

import { useEffect, useState, useRef } from 'react';
import Link from 'next/link';

export default function MeetingRoom({
    roomName,
    userName,
    userEmail
}: {
    roomName: string;
    userName: string;
    userEmail: string;
}) {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const jitsiContainerRef = useRef<HTMLDivElement>(null);
    const apiRef = useRef<any>(null);

    const directJitsiLink = `https://meet.jit.si/${roomName}`;

    useEffect(() => {
        let script: HTMLScriptElement | null = null;
        let timeoutId: NodeJS.Timeout;

        const loadJitsi = () => {
            script = document.createElement('script');
            script.src = 'https://meet.jit.si/external_api.js';
            script.async = true;

            // Set a timeout for loading
            timeoutId = setTimeout(() => {
                if (loading) {
                    setError('Jitsi is taking too long to load. You can join directly via the link below.');
                    setLoading(false);
                }
            }, 10000); // 10 second timeout

            script.onload = () => {
                clearTimeout(timeoutId);
                initJitsi();
            };

            script.onerror = () => {
                clearTimeout(timeoutId);
                setError('Failed to load Jitsi. Please use the direct link below to join the meeting.');
                setLoading(false);
            };

            document.body.appendChild(script);
        };

        const initJitsi = () => {
            try {
                if (!jitsiContainerRef.current) {
                    setError('Meeting container not found');
                    setLoading(false);
                    return;
                }

                const domain = 'meet.jit.si';
                const options = {
                    roomName: roomName,
                    width: '100%',
                    height: '100%',
                    parentNode: jitsiContainerRef.current,
                    userInfo: {
                        displayName: userName,
                        email: userEmail
                    },
                    configOverwrite: {
                        prejoinPageEnabled: false,
                        startWithAudioMuted: true,
                        startWithVideoMuted: true,
                        disableDeepLinking: true,
                    },
                    interfaceConfigOverwrite: {
                        TOOLBAR_BUTTONS: [
                            'microphone', 'camera', 'closedcaptions', 'desktop', 'fullscreen',
                            'fodeviceselection', 'hangup', 'profile', 'chat', 'recording',
                            'livestreaming', 'etherpad', 'sharedvideo', 'settings', 'raisehand',
                            'videoquality', 'filmstrip', 'invite', 'feedback', 'stats', 'shortcuts',
                            'tileview', 'videobackgroundblur', 'download', 'help', 'mute-everyone',
                            'security'
                        ],
                        SHOW_JITSI_WATERMARK: false,
                        SHOW_WATERMARK_FOR_GUESTS: false,
                    },
                };

                // @ts-ignore
                if (typeof window.JitsiMeetExternalAPI === 'undefined') {
                    setError('Jitsi API not available. Please use the direct link below.');
                    setLoading(false);
                    return;
                }

                // @ts-ignore
                apiRef.current = new window.JitsiMeetExternalAPI(domain, options);

                apiRef.current.addEventListeners({
                    readyToClose: () => {
                        window.location.href = '/dashboard';
                    },
                    videoConferenceLeft: () => {
                        window.location.href = '/dashboard';
                    },
                    videoConferenceJoined: () => {
                        setLoading(false);
                    }
                });

                // Set loading to false after a short delay even if videoConferenceJoined doesn't fire
                setTimeout(() => setLoading(false), 3000);

            } catch (err) {
                console.error('Jitsi initialization error:', err);
                setError('Failed to initialize meeting. Please use the direct link below.');
                setLoading(false);
            }
        };

        loadJitsi();

        return () => {
            clearTimeout(timeoutId);
            if (apiRef.current) {
                try {
                    apiRef.current.dispose();
                } catch (e) {
                    console.error('Error disposing Jitsi:', e);
                }
            }
            if (script && document.body.contains(script)) {
                document.body.removeChild(script);
            }
        };
    }, [roomName, userName, userEmail]);

    return (
        <div className="h-[calc(100vh-80px)] w-full bg-slate-900 relative">
            {loading && !error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-violet-500 border-t-transparent mb-4"></div>
                    <p className="text-lg font-medium">Loading Meeting Room...</p>
                    <p className="text-sm text-slate-400 mt-2">This may take a few seconds</p>
                </div>
            )}

            {error && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10 p-6">
                    <div className="max-w-md text-center">
                        <div className="text-5xl mb-4">📹</div>
                        <h2 className="text-xl font-bold mb-2">Meeting Room Issue</h2>
                        <p className="text-slate-300 mb-6">{error}</p>
                        <div className="space-y-3">
                            <a
                                href={directJitsiLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block w-full px-6 py-3 bg-violet-600 text-white font-medium rounded-xl hover:bg-violet-700 transition-colors"
                            >
                                Join via Jitsi Meet →
                            </a>
                            <Link
                                href="/dashboard"
                                className="inline-block w-full px-6 py-3 border border-slate-600 text-slate-300 font-medium rounded-xl hover:bg-slate-800 transition-colors"
                            >
                                Back to Dashboard
                            </Link>
                        </div>
                        <p className="text-xs text-slate-500 mt-4">
                            Direct link: <code className="text-slate-400">{directJitsiLink}</code>
                        </p>
                    </div>
                </div>
            )}

            <div
                ref={jitsiContainerRef}
                id="jitsi-container"
                className={`h-full w-full ${error ? 'hidden' : ''}`}
            />
        </div>
    );
}
