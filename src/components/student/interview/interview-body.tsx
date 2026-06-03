"use client";
import { useLiveSession } from "@/hooks/useLiveSession";
import { getCurrentUser } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import React, { useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";

type InterviewBodyprops = {
    id: string
    questions: string;
    startInterview: boolean;
    handleLastMessageChange: (message: string) => void;
    isHangingUp: boolean;
    apiKey?: string;
    topics?: string[];
    difficulty?: string;
    duration?: number;
    noOfQuestions?: number;
    role?: string;
    name?: string;
}

const InterviewBody = ({
    id,
    questions,
    startInterview,
    handleLastMessageChange,
    isHangingUp,
    topics = [],
    difficulty = 'Medium',
    duration = 30,
    noOfQuestions = 8,
    role = 'Candidate',
    name = 'Mock Interview',
}: InterviewBodyprops) => {

    const [user, setUser] = useState<any>(null);
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [activeInterviewId, setActiveInterviewId] = useState<string>(id);

    useEffect(() => {
        getCurrentUser().then(setUser).catch((error) => {
            console.error('Error parsing user data:', error);
        });
    }, []);

    const [conversation, setConversation] = React.useState<string[]>([]);

    const handleMessage = (message: string, isUser: boolean) => {
        setConversation(prev => [...prev, `${isUser ? 'You' : 'Interviewer'}: ${message}`]);
        handleLastMessageChange(message);
    };

    const { connect, disconnect, volume, quotaBlockedUntil, isQuotaBlocked, clearQuotaBlock } = useLiveSession(handleMessage);

    const [isCompleting, setIsCompleting] = React.useState(false);
    const [completedRedirected, setCompletedRedirected] = React.useState(false);

    const handlehangUp = useCallback(async () => {
        setIsCompleting(true);
        try {
            await disconnect();
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview] }),
                queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview_history] }),
            ]);
            setCompletedRedirected(true);
            if (activeInterviewId && activeInterviewId !== 'mock-session') {
                navigate(`/learn-practice/mock-interview/report/${activeInterviewId}`);
            } else {
                navigate("/dashboard");
            }
        } catch (error) {
            console.error("Error completing interview:", error);
        } finally {
            setIsCompleting(false);
        }
    }, [activeInterviewId, disconnect, queryClient, navigate])

    useEffect(() => {
        if (startInterview) {
            const startSession = async () => {
                const startParams = {
                    topics,
                    difficulty,
                    duration,
                    noOfQuestions,
                    name,
                    role,
                };
                const data = await connect(startParams);
                if (data?.interviewId) {
                    setActiveInterviewId(String(data.interviewId));
                }
            };
            startSession();
        }
    }, [startInterview, questions, topics, difficulty, duration, noOfQuestions, name, role, connect])

    useEffect(() => {
        if (isHangingUp) {
            handlehangUp();
        }
    }, [isHangingUp, handlehangUp])

    useEffect(() => {
        if (isHangingUp && !isCompleting && !completedRedirected) {
            navigate("/dashboard");
        }
    }, [isHangingUp, isCompleting, navigate, completedRedirected])

    return (
        <section className="flex items-center justify-center gap-6 z-60">
            {isQuotaBlocked && quotaBlockedUntil && (
                <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-60 flex items-center gap-3">
                    <div className="bg-red-600 text-white px-4 py-2 rounded shadow">
                        <span className="font-semibold">Quota limit reached.</span>
                        <span className="ml-2">Please try again in {Math.max(0, Math.ceil((quotaBlockedUntil - Date.now())/1000))}s.</span>
                    </div>
                    <button
                        onClick={() => clearQuotaBlock()}
                        className="bg-white text-red-600 px-3 py-1 rounded shadow-sm border border-red-600"
                    >
                        Retry
                    </button>
                </div>
            )}
            {isCompleting && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg text-center border border-gray-200 dark:border-gray-700">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400 mx-auto mb-4"></div>
                        <p className="text-lg font-semibold text-gray-900 dark:text-white">Generating your feedback...</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Please wait while we analyze your interview</p>
                    </div>
                </div>
            )}

            <div className="flex flex-col items-center justify-center h-100 w-full max-w-xl p-6 border-2 border-black rounded-[45px] bg-[#e7e9fb] shadow-md ">
                <div className="relative w-60 h-60 flex items-center justify-center">
                    {
                        volume > 10 &&
                        <div className="absolute w-28 h-28 bg-[#f78c74]/45 rounded-full animate-ping z-10" />
                    }
                    <img
                        src="/robot-orange.png"
                        alt="Stalight Sync Interviewer"
                        width={240}
                        height={240}
                        className="rounded-full animate-pulse p-4 z-20 pointer-events-none"
                    />
                </div>
                <span className="text-xl font-semibold text-center">Stalight Sync Interviewer</span>
            </div>

            <div className="hidden md:flex flex-col items-center justify-center h-100 w-full max-w-xl p-6 border-2 border-black rounded-[45px] bg-[#e7e9fb] shadow-md gap-4">
                <img
                    src={user?.image || "/profile-image.png"}
                    alt="User Image"
                    width={180}
                    height={180}
                    className="rounded-full pointer-events-none"
                />
                <span className="text-xl font-semibold text-center">
                    {user?.name || "You"} (You)
                </span>
            </div>
        </section>
    );

}

export default InterviewBody
