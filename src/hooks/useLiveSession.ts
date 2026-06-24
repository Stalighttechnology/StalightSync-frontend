import { useState, useRef, useCallback, useEffect } from 'react';
import { ConnectionState } from '../lib/types';
import { apiFetch } from '../lib/api';

export const useLiveSession = (onMessage?: (message: string, isUser: boolean) => void) => {
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.DISCONNECTED);
  const [error, setError] = useState<string | null>(null);
  const [volume, setVolume] = useState<number>(0);
  const [quotaBlockedUntil, setQuotaBlockedUntil] = useState<number | null>(null);

  const recognitionRef = useRef<any>(null);
  const recognitionRetriesRef = useRef<number>(0);
  const connectedRef = useRef<boolean>(false);
  const sessionIdRef = useRef<string | null>(null);
  const connectingRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  const speak = async (text: string) => {
    try {
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(text);
        const voices = window.speechSynthesis.getVoices();

        const selectedVoice =
          voices.find(v => v.name.includes('George')) ||
          voices[0];

        if (selectedVoice) {
          utter.voice = selectedVoice;
        }

        utter.lang = selectedVoice?.lang || 'en-GB';
        utter.rate = 0.9;
        utter.pitch = 1;
        utter.volume = 1;
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utter);
      }
    } catch (e) {
      console.warn('TTS error', e);
    }
  };

  const disconnect = useCallback(async () => {
    try {
      connectedRef.current = false;
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
        recognitionRef.current = null;
      }
      if (sessionIdRef.current) {
        // call complete (proxy)
        await apiFetch('/interview/live/complete/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: sessionIdRef.current })
        });
        sessionIdRef.current = null;
      }
    } catch (e) {
      console.warn('disconnect error', e);
    }
    setConnectionState(ConnectionState.DISCONNECTED);
    setVolume(0);
  }, []);

  const connect = useCallback(async (startParams: any) => {
    // Prevent concurrent starts
    if (connectingRef.current || connectionState === ConnectionState.CONNECTED) return;
    connectingRef.current = true;
    try {
      setConnectionState(ConnectionState.CONNECTING);

      // Start server-side live interview (proxy through Next.js server)
      const res = await apiFetch('/interview/live/start/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(startParams)
      });

      if (!res.ok) throw new Error('Failed to start interview session');
      const data = await res.json();
      sessionIdRef.current = String(data.sessionId);

      // Send first question to UI and speak it
      const first = data.firstQuestion;
      const firstText = first?.question || first?.title || 'Welcome to your mock interview.';
      if (onMessage) onMessage(firstText, false);
      await speak(firstText);

      // Setup speech recognition
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = async (event: any) => {
          const transcript = event.results[event.results.length - 1][0].transcript;
          if (onMessage) onMessage(transcript, true);

          // send transcript to server to get evaluation and next question
            try {
            // if quota is blocked on client, skip sending ask requests
            if (quotaBlockedUntil && Date.now() < quotaBlockedUntil) {
              console.warn('Client blocked due to quota until', new Date(quotaBlockedUntil).toISOString());
              return;
            }

            const askRes = await apiFetch('/interview/live/ask/', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ sessionId: sessionIdRef.current, userTranscript: transcript })
            });

            if (askRes.status === 429) {
              try {
                const body = await askRes.json();
                if (body?.error === 'quota_exceeded') {
                  const retry = Number(body?.retry_after) || 60;
                  const until = Date.now() + retry * 1000;
                  setQuotaBlockedUntil(until);
                  setError('Quota limit reached');
                  console.warn('Server reported quota_exceeded, blocking client until', new Date(until).toISOString());
                  return;
                }
              } catch (e) {
                console.warn('Failed to parse 429 body', e);
              }
            }

            if (askRes.ok) {
              const askData = await askRes.json();
              const evalText = askData.evaluation || askData.scores?.evaluation || '';
              const tip = askData.tip || '';
              const nextQ = askData.nextQuestion;

              if (evalText && onMessage) onMessage(evalText + (tip ? ' Tip: ' + tip : ''), false);
              if (evalText) await speak(evalText + (tip ? ' Tip: ' + tip : ''));

              if (nextQ) {
                const nextText = nextQ.question || nextQ.title || nextQ;
                if (onMessage) onMessage(nextText, false);
                await speak(nextText);
              }
            }
          } catch (e) {
            console.error('ask error', e);
          }
        };

        recognition.onerror = (e: any) => {
          // Handle common SpeechRecognition errors gracefully and retry on transient network errors
          try {
            const errCode = e?.error || '';
            if (errCode === 'aborted' || errCode === 'no-speech') return;

            if (errCode === 'network') {
              console.warn('recognition network error, attempting retry', e);
              recognitionRetriesRef.current = (recognitionRetriesRef.current || 0) + 1;
              const retries = recognitionRetriesRef.current;
              // Try a few times with incremental backoff
              if (retries <= 3 && connectedRef.current) {
                setTimeout(() => {
                  try {
                    recognition.start();
                  } catch (err) {
                    console.warn('recognition restart after network failed', err);
                  }
                }, 1000 * retries);
                return;
              }
              setError('Speech recognition network error');
              return;
            }
          } catch (err) {
            // fall through to generic warning
          }
          console.warn('recognition error', e);
        };

        recognition.onend = () => {
          recognitionRetriesRef.current = 0;
          // If we are still connected, try to restart recognition after a short delay
          if (connectedRef.current) {
            try {
              setTimeout(() => {
                try { recognition.start(); } catch (err) { console.warn('recognition restart failed', err); }
              }, 250);
            } catch (err) {
              console.warn('recognition onend handler error', err);
            }
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      }

      connectedRef.current = true;
      setConnectionState(ConnectionState.CONNECTED);
      return data;
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to start session');
      setConnectionState(ConnectionState.ERROR);
      await disconnect();
      return null;
    } finally {
      connectingRef.current = false;
    }
  }, [disconnect, onMessage]);

  const clearQuotaBlock = useCallback(() => {
    setQuotaBlockedUntil(null);
    setError(null);
  }, []);

  return {
    connect,
    disconnect,
    connectionState,
    error,
    volume,
    quotaBlockedUntil,
    isQuotaBlocked: !!(quotaBlockedUntil && Date.now() < quotaBlockedUntil),
    clearQuotaBlock
  };
};
