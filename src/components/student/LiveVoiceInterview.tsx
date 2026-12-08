import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Loader2, Mic, MicOff, Send, PlayCircle, StopCircle, User, Bot, AlertCircle, Check } from "lucide-react";
import { authenticatedFetch } from "@/lib/api";
import { useProctoringContext } from "@/components/proctoring";
import { toast } from "sonner";

// Microphone Status Enum
type MicStatus = "listening" | "processing" | "speaking" | "blocked" | "idle";

interface TranscriptMessage {
  speaker: "AI" | "User";
  message: string;
  timestamp: string;
}

interface LiveVoiceInterviewProps {
  isMock?: boolean;
}

const exitFullscreenSafely = async () => {
  const doc = document as any;
  if (doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement) {
    try {
      if (doc.exitFullscreen) await doc.exitFullscreen();
      else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
      else if (doc.mozCancelFullScreen) await doc.mozCancelFullScreen();
      else if (doc.msExitFullscreen) await doc.msExitFullscreen();
    } catch (e) {
      console.error("Failed to exit fullscreen", e);
    }
  }
};

export default function LiveVoiceInterview({ isMock = false }: LiveVoiceInterviewProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const proctoring = useProctoringContext();

  const [isStarted, setIsStarted] = useState(false);
  const [allCompleted, setAllCompleted] = useState(false);
  const [isEnding, setIsEnding] = useState(false);
  const [showEndConfirm, setShowEndConfirm] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [micStatus, setMicStatus] = useState<MicStatus>("idle");
  const [currentQuestion, setCurrentQuestion] = useState<string>("Waiting to start...");
  const [transcript, setTranscript] = useState<TranscriptMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [totalQuestions, setTotalQuestions] = useState<number>(0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [generationMode, setGenerationMode] = useState<string>("standard");

  const transcriptEndRef = useRef<HTMLDivElement>(null);

  // Web Speech & Recording Refs
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesis | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const micStatusRef = useRef<MicStatus>("idle");

  useEffect(() => {
    micStatusRef.current = micStatus;
  }, [micStatus]);

  useEffect(() => {
    // Scroll to bottom of transcript
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [transcript]);

  // Initialize Web Speech API
  useEffect(() => {
    if (typeof window !== "undefined") {
      synthesisRef.current = window.speechSynthesis;
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        
        recognitionRef.current.onresult = (event: any) => {
          let finalTranscript = '';
          let currentInterim = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              currentInterim += event.results[i][0].transcript;
            }
          }
          if (finalTranscript) {
             setInputText(prev => (prev ? prev + " " : "") + finalTranscript.trim());
          }
          setInterimText(currentInterim);
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          if (event.error === 'not-allowed') {
            setMicStatus('blocked');
          }
        };

        // Automatically restart if it stops unexpectedly
        recognitionRef.current.onend = () => {
          if (micStatusRef.current === "listening") {
            try {
              recognitionRef.current.start();
            } catch (e) {
              console.error("Failed to auto-restart recognition", e);
            }
          }
        };
      }
    }

    return () => {
      // Cleanup
      if (synthesisRef.current) {
        synthesisRef.current.cancel();
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e) {}
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Pre-load voices on component mount
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  const speakText = (text: string) => {
    if (!synthesisRef.current) return;
    
    // Cancel any ongoing speech
    synthesisRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();

    const selectedVoice =
      voices.find(v => v.name.includes('George')) ||
      voices[0];

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.lang = selectedVoice?.lang || 'en-GB';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      setMicStatus("speaking");
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e) {}
      }
    };
    
    utterance.onend = () => {
      setMicStatus("listening");
      if (recognitionRef.current) {
        try { 
           recognitionRef.current.start(); 
        } catch(e) {
           console.error("Could not start recognition", e);
        }
      }
    };

    synthesisRef.current.speak(utterance);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.start();
    } catch (err) {
      console.error("Error accessing microphone:", err);
      setMicStatus("blocked");
      setError("Microphone access denied. Please allow microphone permissions.");
      throw err;
    }
  };

  const stopRecordingAndUpload = async () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      return new Promise<void>((resolve) => {
        mediaRecorderRef.current!.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          
          const formData = new FormData();
          formData.append("audio", audioBlob, "recording.webm");
          formData.append("session_id", String(sessionId));
          
          try {
            await authenticatedFetch(`/interviews/live/upload-audio/`, {
              method: "POST",
              body: formData,
            });
          } catch (err) {
            console.error("Failed to upload audio:", err);
          }
          resolve();
        };
        
        mediaRecorderRef.current!.stop();
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
        }
      });
    }
  };

  const handleStartInterview = async () => {
    // ... existing initialTranscript logic ...
    try {
      setMicStatus("processing");
      setError(null);

      if (!isMock) {
        try {
          await proctoring.triggerFullscreen();
        } catch (err: any) {
          setError(err.message);
          setMicStatus("idle");
          exitFullscreenSafely();
          return;
        }

        const started = await proctoring.startMonitoring();
        if (!started) {
          setError("Failed to start secure monitoring. Please check permissions.");
          setMicStatus("idle");
          exitFullscreenSafely();
          return;
        }
      }

      // Start mic and recording first
      await startRecording();

      const res = await authenticatedFetch(`/interviews/live/start/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interview_id: id }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to start interview");

      setIsStarted(true);
      setSessionId(data.session_id);
      setTotalQuestions(data.questions_count || 0);
      setCurrentIndex(data.current_index || 0);
      setGenerationMode(data.generation_mode || "standard");

      if (data.timeline && data.timeline.length > 0) {
        // Session Recovery: Load existing timeline
        const recoveredTranscript = data.timeline.map((msg: any) => ({
          speaker: msg.role === 'model' || msg.speaker === 'AI' ? 'AI' : 'User',
          type: msg.type || (msg.role === 'model' || msg.speaker === 'AI' ? 'question' : 'answer'),
          message: msg.content || msg.message,
          timestamp: msg.timestamp || new Date().toISOString()
        }));
        setTranscript(recoveredTranscript);
        setCurrentQuestion(data.question || "Welcome back to your interview.");
        if (recoveredTranscript[recoveredTranscript.length - 1].speaker === 'AI') {
          speakText(recoveredTranscript[recoveredTranscript.length - 1].message);
        }
      } else {
        // New session
        const firstQuestionText = data.first_question || data.question || "Welcome to the AI Voice Interview.";
        setCurrentQuestion(firstQuestionText);
        
        const initialTranscript: any[] = [];
        if (data.greeting) {
          initialTranscript.push({
            speaker: "AI",
            type: "welcome",
            message: data.greeting,
            timestamp: new Date().toISOString(),
          });
        }
        initialTranscript.push({
          speaker: "AI",
          type: "question",
          message: firstQuestionText,
          timestamp: new Date().toISOString(),
        });
        
        setTranscript(initialTranscript);
        
        // Speak the first question
        speakText(firstQuestionText);

      }
      
    } catch (err: any) {
      setError(err.message);
      setMicStatus("idle");
      exitFullscreenSafely();
    }
  };

  const handleSendMessage = async () => {
    const fullText = (inputText + " " + interimText).trim();
    if (!fullText) return;

    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch(e) {}
    }

    const userMessage = fullText;
    setInputText("");
    setInterimText("");
    
    // Add User message to transcript optimistically
    setTranscript((prev) => [
      ...prev,
      { speaker: "User", type: "answer", message: userMessage, timestamp: new Date().toISOString() },
    ]);

    try {
      setMicStatus("processing");
      const res = await authenticatedFetch(`/interviews/live/message/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          answer: userMessage,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send message");

      // Update current question and add AI response to transcript
      if (data.current_index !== undefined) {
        setCurrentIndex(data.current_index);
      }
      
      if (data.all_completed) {
        setAllCompleted(true);
        setCurrentQuestion("You have completed all questions.");
        setMicStatus("idle");
        speakText("You have completed all questions. You may now submit your interview.");
      } else if (data.next_question) {
        setCurrentQuestion(data.next_question);
        setTranscript((prev) => [
          ...prev,
          { speaker: "AI", type: "question", message: data.next_question, timestamp: new Date().toISOString() },
        ]);
        
        // Speak the next question
        speakText(data.next_question);
      } else {
        setMicStatus("idle");
      }
    } catch (err: any) {
      setError(err.message);
      setMicStatus("idle");
    }
  };

  const handleEndInterview = async (autoSubmit?: boolean) => {
    if (!autoSubmit) {
      setShowEndConfirm(true);
      return;
    }
    await confirmEndInterview(true);
  };

  const confirmEndInterview = async (autoSubmit?: boolean) => {
    setShowEndConfirm(false);
    try {
      setIsEnding(true);
      setMicStatus("processing");

      if (synthesisRef.current) {
        synthesisRef.current.cancel();
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e) {}
      }

      // Upload audio first (this also stops the microphone)
      await stopRecordingAndUpload();

      const res = await authenticatedFetch(`/interviews/live/end/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: sessionId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to end interview");

      // Complete session BEFORE exiting fullscreen to avoid false violations
      proctoring.completeSession();

      // Exit fullscreen if active
      exitFullscreenSafely();

      toast.success("Interview completed! Your report is being generated.");
      setTimeout(() => navigate(isMock ? '/learn-practice/mock-interview' : '/interview-history'), 100);
    } catch (err: any) {
      setError(err.message);
      setIsEnding(false);
      setMicStatus("idle");
    }
  };

  const renderMicStatus = () => {
    switch (micStatus) {
      case "listening":
        return <span className="flex items-center text-green-500"><Mic className="w-4 h-4 mr-1 animate-pulse" /> Listening</span>;
      case "processing":
        return <span className="flex items-center text-amber-500"><Loader2 className="w-4 h-4 mr-1 animate-spin" /> Processing</span>;
      case "speaking":
        return <span className="flex items-center text-primary"><PlayCircle className="w-4 h-4 mr-1.5 animate-pulse" /> AI Speaking</span>;
      case "blocked":
        return <span className="flex items-center text-red-500"><MicOff className="w-4 h-4 mr-1" /> Mic Blocked</span>;
      default:
        return <span className="flex items-center text-slate-500"><Mic className="w-4 h-4 mr-1" /> Ready</span>;
    }
  };

  const handleMicToggle = () => {
    if (micStatus === "listening") {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch(e) {}
      }
      setMicStatus("idle");
      if ((inputText + " " + interimText).trim()) {
        handleSendMessage();
      }
    } else if (micStatus === "idle" || micStatus === "speaking") {
      if (synthesisRef.current) {
        synthesisRef.current.cancel(); // stop AI speaking
      }
      if (recognitionRef.current) {
        try { recognitionRef.current.start(); } catch(e) {}
      }
      setMicStatus("listening");
    }
  };

  // Auto-submit after 1.5 seconds of silence
  useEffect(() => {
    const combinedLength = (inputText + " " + interimText).trim().length;
    if (micStatus === "listening" && combinedLength > 0) {
      const timeoutId = setTimeout(() => {
        handleSendMessage();
      }, 1500);
      return () => clearTimeout(timeoutId);
    }
  }, [inputText, interimText, micStatus]);

  useEffect(() => {
    proctoring.registerAutoSubmitHandler?.(async (autoSubmit?: boolean) => {
      if (sessionId) {
        setIsEnding(true);
        setMicStatus("processing");
        if (synthesisRef.current) synthesisRef.current.cancel();
        if (recognitionRef.current) { try { recognitionRef.current.stop(); } catch(e) {} }
        
        await stopRecordingAndUpload();

        await authenticatedFetch(`/interviews/live/end/`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId }),
        }).catch(console.error);
        
        exitFullscreenSafely();

        toast.success("Interview completed! Your report is being generated.");
        setTimeout(() => navigate(isMock ? '/learn-practice/mock-interview' : '/interview-history'), 100);
      } else {
        proctoring.completeSession();
        setTimeout(() => navigate(isMock ? '/learn-practice/mock-interview' : '/interview-history'), 100);
      }
    });
    return () => proctoring.registerAutoSubmitHandler?.(null);
  }, [proctoring, sessionId, navigate]);

  return (
    <div className="min-h-screen bg-slate-50/70 dark:bg-slate-950 p-4 md:p-8 flex flex-col items-center justify-center">
      <div className={`w-full space-y-6 ${!isStarted ? "max-w-xl" : "max-w-5xl"}`}>
        
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Live AI Voice Interview
            </h1>
            {!isStarted && (
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                AI-powered voice simulation and evaluation
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-full shadow-2xs text-xs font-semibold flex items-center">
              {renderMicStatus()}
            </div>
            {isStarted && (
              <Button variant="destructive" size="sm" onClick={() => handleEndInterview(false)} disabled={isEnding} className="rounded-xl">
                {isEnding ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <StopCircle className="w-4 h-4 mr-2" />}
                End Interview
              </Button>
            )}
          </div>
        </div>

        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/40 text-red-600 dark:text-red-400 p-4 rounded-xl flex items-center text-sm">
            <AlertCircle className="w-5 h-5 mr-2.5 shrink-0" />
            {error}
          </div>
        )}

        {!isStarted ? (
          <Card className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <CardHeader className="pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Mic className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">
                    Ready to Begin?
                  </CardTitle>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Ensure your audio setup is ready before starting the session.
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Please ensure your microphone is connected and working. You can speak naturally into your microphone or type your answers manually during the session.
              </p>
              <div className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 p-4 space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  <span>Find a quiet place so your voice is captured clearly.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  <span>Click the microphone button to start and stop speaking.</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                  <span>Your responses are transcribed and evaluated in real time.</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="px-6 py-4 bg-slate-50/70 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800">
              <Button
                onClick={handleStartInterview}
                className="w-full h-11 rounded-xl font-semibold text-sm bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
              >
                <PlayCircle className="w-4 h-4 mr-2" />
                Start Interview
              </Button>
            </CardFooter>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 h-[74vh] min-h-[540px]">
            
            {/* Transcript Area */}
            <Card className="lg:col-span-3 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm h-full overflow-hidden">
              <CardHeader className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 py-4 px-5 flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-base font-bold text-slate-900 dark:text-white">Conversation Transcript</CardTitle>
                <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                  {transcript.length} message{transcript.length !== 1 ? "s" : ""}
                </span>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50 dark:bg-slate-950/30">
                {transcript.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.speaker === "User" ? "justify-end" : "justify-start"}`}>
                    <div className={`flex max-w-[80%] ${msg.speaker === "User" ? "flex-row-reverse" : "flex-row"}`}>
                      <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center ${
                        msg.speaker === "User" ? "bg-primary/10 text-primary ml-3" : "bg-purple-100 text-purple-600 mr-3"
                      }`}>
                        {msg.speaker === "User" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </div>
                      <div className={`p-3 rounded-2xl ${
                        msg.speaker === "User" 
                          ? "bg-primary text-primary-foreground rounded-tr-none" 
                          : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 rounded-tl-none"
                      }`}>
                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                        <p className={`text-[10px] mt-1 ${msg.speaker === "User" ? "text-primary-foreground/75 text-right" : "text-slate-400"}`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={transcriptEndRef} />
              </CardContent>
              <CardFooter className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 p-4">
                <div className="flex w-full flex-col space-y-2.5">
                  {!allCompleted ? (
                    <>
                      <div className="flex items-center justify-center w-full">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className={`shrink-0 rounded-full w-13 h-13 shadow-sm transition-all duration-200 ${
                            micStatus === 'listening'
                              ? 'bg-red-500 text-white border-red-500 hover:bg-red-600 hover:text-white scale-105 shadow-md shadow-red-500/20'
                              : 'bg-primary/10 text-primary border-primary/25 hover:bg-primary hover:text-primary-foreground'
                          }`}
                          onClick={handleMicToggle}
                          title={micStatus === 'listening' ? "Stop Speaking & Submit" : "Start Speaking"}
                          disabled={allCompleted || micStatus === "processing"}
                        >
                          {micStatus === 'listening' ? <Mic className="w-5 h-5 animate-pulse" /> : <Mic className="w-5 h-5" />}
                        </Button>
                      </div>
                      
                      <div className="text-center min-h-[18px]">
                        {micStatus === 'listening' && (inputText + " " + interimText).trim().length > 0 ? (
                           <p className="text-xs font-medium text-slate-500 italic">
                             Heard: "{(inputText + " " + interimText).trim().length > 80 ? (inputText + " " + interimText).trim().substring(0, 80) + '...' : (inputText + " " + interimText).trim()}"
                           </p>
                        ) : micStatus === 'listening' ? (
                          <p className="text-xs font-semibold text-emerald-600 animate-pulse">
                            Listening... Click microphone again when finished.
                          </p>
                        ) : micStatus === 'speaking' ? (
                          <p className="text-xs font-medium text-primary">
                            AI is speaking... Click microphone to interrupt or reply.
                          </p>
                        ) : micStatus === 'processing' ? (
                          <p className="text-xs font-medium text-amber-600">
                            Processing your response...
                          </p>
                        ) : (
                          <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
                            Click the microphone to start speaking
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center p-2">
                      <div className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-1.5 rounded-full mb-3 text-xs font-bold flex items-center">
                        <Check className="w-4 h-4 mr-1.5" /> All Questions Completed
                      </div>
                      <Button onClick={() => handleEndInterview(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 h-10 rounded-xl font-semibold text-xs shadow-sm">
                        Submit Interview
                      </Button>
                    </div>
                  )}
                </div>
              </CardFooter>
            </Card>
            
            {/* AI Question Area */}
            <Card className="lg:col-span-2 flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm h-full overflow-hidden bg-gradient-to-b from-primary/[0.03] to-white dark:from-primary/[0.06] dark:to-slate-900">
              <CardHeader className="border-b border-slate-100 dark:border-slate-800 py-4 px-5 flex flex-row items-center justify-between gap-2 space-y-0 bg-white/80 dark:bg-slate-900/80">
                <CardTitle className="text-base font-bold flex items-center gap-2 whitespace-nowrap text-slate-900 dark:text-white">
                  <Bot className="w-4 h-4 text-primary shrink-0" /> Current Question
                </CardTitle>
                {totalQuestions > 0 && (
                  <span className="px-2.5 py-1 bg-primary/10 text-primary rounded-full text-[11px] font-bold whitespace-nowrap shrink-0">
                    Question {Math.max(1, Math.min(transcript.filter((t: any) => t.type === 'question').length, totalQuestions))} of {totalQuestions}
                  </span>
                )}
              </CardHeader>
              <CardContent className="flex-1 flex flex-col items-center justify-center p-6 text-center">
                <div className="space-y-5 max-w-sm">
                  {micStatus === "speaking" ? (
                    <div className="flex justify-center">
                      <div className="flex items-center justify-center space-x-1.5 h-10">
                        <div className="w-1.5 h-4 bg-primary rounded-full animate-[bounce_1s_infinite_0ms]"></div>
                        <div className="w-1.5 h-7 bg-primary rounded-full animate-[bounce_1s_infinite_200ms]"></div>
                        <div className="w-1.5 h-10 bg-primary rounded-full animate-[bounce_1s_infinite_400ms]"></div>
                        <div className="w-1.5 h-6 bg-primary rounded-full animate-[bounce_1s_infinite_600ms]"></div>
                        <div className="w-1.5 h-4 bg-primary rounded-full animate-[bounce_1s_infinite_800ms]"></div>
                      </div>
                    </div>
                  ) : (
                    <div className="w-11 h-11 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                      <Bot className="w-5 h-5" />
                    </div>
                  )}
                  <p className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100 leading-relaxed">
                    {currentQuestion}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Custom End Confirmation Modal */}
      {showEndConfirm && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">End Interview?</h2>
            <p className="text-slate-500 dark:text-slate-400 mb-6">
              Are you sure you want to end the interview? You won't be able to return to it once it has ended.
            </p>
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => setShowEndConfirm(false)}
                className="border-slate-300 dark:border-slate-700"
              >
                Cancel
              </Button>
              <Button
                onClick={() => confirmEndInterview(true)}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Yes, End Interview
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
