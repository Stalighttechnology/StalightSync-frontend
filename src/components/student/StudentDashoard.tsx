"use client";

import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import Loader from "@/components/ui/loader";
import React, { Fragment, Suspense, useEffect, useEffect as useReactEffect, useMemo, useRef, useState, useState as useReactState } from "react";
import StudentJobs from "@/components/student/Jobs";
import StudentMyApplications from "@/components/student/MyApplications";
import { ColumnDef, PaginationState, SortingState, flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable } from "@tanstack/react-table";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Activity, AlertCircle, ArrowDown, ArrowRight, ArrowUp, ArrowUpDown, Award, Briefcase, Check, CheckCircle, CheckCircle2, ChevronRight, Clock, Code, Code2, Database, Edit3, FileText, GraduationCap, Lock, Mic, Save, Shield, Sparkles, Trash2, TrendingUp, Trophy, User, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartConfig, ChartContainer } from "@/components/ui/chart";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FetchInterviewHistory, FetchMockInterviews } from "@/hooks/react-query/functions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Cell, Legend, Pie, PieChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip as RechartsTooltip } from "recharts";
import { QueryKeys } from "@/hooks/react-query/keys";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { UseQueryResult, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiFetch, fetchCurrentUserProblemSubmissionsCached as fetchCurrentUserProblemSubmissions, getCurrentUser } from "@/lib/api";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { problemsData } from "@/lib/problems-data";
import { toast } from "sonner";

// --- FeedbackDialog.tsx ---


function FeedBackDialog({ feedBack, interviewtitle }: { feedBack: string | null, interviewtitle: string }) {
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="outline" className="!bg-white hover:!bg-[#e7e9fb] !text-[#1d243c] !border-gray-300">View</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{interviewtitle}</DialogTitle>
                    <DialogDescription>
                        {feedBack || "No feedback available"}
                    </DialogDescription>
                </DialogHeader>

            </DialogContent>
        </Dialog>
    )
}



// --- InterviewCompletionPopup.tsx ---


interface InterviewCompletionPopupProps {
  averageScore: number;
  passed: boolean;
  scores: number[];
  totalScore: number;
  onReturnToDashboard: () => void;
}

const InterviewCompletionPopup = ({
  averageScore,
  passed,
  scores,
  totalScore,
  onReturnToDashboard,
}: InterviewCompletionPopupProps) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const handleReturn = () => {
    onReturnToDashboard?.();
    try {
      queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview] });
      queryClient.invalidateQueries({ queryKey: [QueryKeys.fetch_interview_history] });
    } catch (e) {
      // ignore
    }
    navigate('/dashboard');
  };

  const numericScores = Array.isArray(scores) ? scores.map(s => Number(s) || 0) : [];
  const bestScore = numericScores.length ? Math.max(...numericScores) : 0;
  const worstScore = numericScores.length ? Math.min(...numericScores) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob" />
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000" />
        <div className="absolute -bottom-8 left-1/2 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000" />
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className={`h-32 bg-gradient-to-r ${passed ? 'from-green-500 to-emerald-600' : 'from-blue-500 to-cyan-600'} relative overflow-hidden`}>
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white dark:bg-gray-800 rounded-full -mr-20 -mt-20" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white dark:bg-gray-800 rounded-full -ml-16 -mb-16" />
            </div>
          </div>

          <div className="px-8 py-12 text-center relative -mt-16">
            <div className="mb-6 flex justify-center">
              <div className="relative">
                <div className={`w-32 h-32 rounded-full flex items-center justify-center ${passed ? 'bg-green-100 dark:bg-green-900/50' : 'bg-blue-100 dark:bg-blue-900/50'} shadow-lg`}>
                  {passed ? (
                    <Trophy className="w-16 h-16 text-green-600 dark:text-green-400 animate-bounce" />
                  ) : (
                    <CheckCircle className="w-16 h-16 text-blue-600 dark:text-blue-400 animate-pulse" />
                  )}
                </div>
                <div className="absolute top-0 right-0 text-5xl animate-spin" style={{ animationDuration: '3s' }}>
                  ✨
                </div>
              </div>
            </div>

            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              {passed ? 'Interview Completed!' : 'Interview Completed'}
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
              {passed
                ? 'Congratulations! You performed exceptionally well!'
                : 'Great effort! Keep practicing to improve your score.'}
            </p>

            <div className="mb-8 grid grid-cols-3 gap-4">
              <div className={`p-4 rounded-xl ${passed ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800' : 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800'}`}>
                <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">Average Score</div>
                <div className={`text-3xl font-bold ${passed ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'}`}>
                  {averageScore}%
                </div>
              </div>

              <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20 border-2 border-purple-200 dark:border-purple-800">
                <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">Total Score</div>
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  {totalScore}
                </div>
              </div>

              <div className={`p-4 rounded-xl ${passed ? 'bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-200 dark:border-emerald-800' : 'bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-200 dark:border-orange-800'}`}>
                <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">Status</div>
                <div className={`text-2xl font-bold ${passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-orange-600 dark:text-orange-400'}`}>
                  {passed ? 'PASSED' : 'PENDING'}
                </div>
              </div>
            </div>

            <div className="mb-8 bg-gray-50 dark:bg-gray-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Question Breakdown</h3>
              <div className="flex flex-wrap justify-center gap-2">
                {scores.map((score, index) => (
                  <div
                    key={index}
                    className={`px-3 py-2 rounded-lg font-semibold text-sm ${
                      score >= 70
                        ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300'
                        : 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-700 dark:text-yellow-300'
                    }`}
                  >
                    Q{index + 1}: {score}%
                  </div>
                ))}
              </div>
            </div>

            <div className="mb-8 border-t border-gray-200 dark:border-gray-600 pt-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Zap className="w-5 h-5 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">{bestScore}</span>% Best Score
                  </p>
                </div>
                <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                  <Zap className="w-5 h-5 text-orange-600 dark:text-orange-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-semibold">{worstScore}</span>% Needs Improvement
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={handleReturn}
              className={`w-full px-8 py-3 rounded-xl font-semibold text-white text-lg transition-all duration-300 transform hover:scale-105 ${
                passed
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 hover:shadow-lg hover:shadow-green-500/50'
                  : 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:shadow-lg hover:shadow-blue-500/50'
              }`}
            >
              Return to Dashboard
            </button>

            <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">
              {passed
                ? 'Your results have been saved. Check your dashboard for detailed feedback.'
                : 'Keep practicing! Review the feedback and try again to improve your score.'}
            </p>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0, 0) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }

        .animate-blob {
          animation: blob 7s infinite;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  );
};



// --- SubmissionSuccessPopup.tsx ---


interface SubmissionSuccessPopupProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  message?: string;
  primaryButtonText?: string;
  secondaryButtonText?: string;
  onSecondaryAction?: () => void;
  secondaryActionHref?: string;
}

const SubmissionSuccessPopup = ({
  isOpen,
  onClose,
  title = 'Problem Solved!',
  subtitle = 'Successfully Completed!',
  message = 'Your code has been saved and marked as completed. Great job!',
  primaryButtonText = 'Continue Coding',
  secondaryButtonText,
  onSecondaryAction,
  secondaryActionHref,
}: SubmissionSuccessPopupProps) => {
  const [showCheckmark, setShowCheckmark] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowCheckmark(false);
      const timer = setTimeout(() => setShowCheckmark(true), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
          <div
            className={`w-40 h-40 bg-purple-400 rounded-full opacity-0 transition-all duration-500 ${
              showCheckmark ? 'opacity-20 scale-100' : 'scale-50'
            }`}
            style={{
              filter: 'blur(40px)',
            }}
          />
        </div>
      </div>

      <div className="relative z-10 bg-white dark:bg-gray-800 rounded-3xl shadow-2xl overflow-hidden max-w-md w-full">
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 px-8 pt-8 pb-6 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 dark:bg-gray-700/10 rounded-full -mr-16 -mt-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 dark:bg-gray-700/10 rounded-full -ml-12 -mb-12" />

          <div className="relative z-10 flex justify-center mb-4">
            <div
              className={`relative w-20 h-20 transition-all duration-500 ${
                showCheckmark ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
              }`}
            >
              <div className="absolute inset-0 bg-white dark:bg-gray-800 rounded-full animate-pulse" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Check className="w-12 h-12 text-purple-600 font-bold" strokeWidth={3} />
              </div>
            </div>
          </div>

          <h2
            className={`text-3xl font-bold text-white transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            {title}
          </h2>
        </div>

        <div className="px-8 py-8 text-center space-y-6">
          <div
            className={`transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            <p className="text-2xl font-bold text-purple-600 mb-2">{subtitle}</p>
            <p className="text-gray-600">{message}</p>
          </div>

          <div
            className={`bg-purple-50 rounded-xl p-4 transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
            style={{
              transitionDelay: '100ms',
            }}
          >
            <div className="flex items-center justify-center gap-2 text-purple-700">
              <div className="w-2 h-2 bg-purple-600 rounded-full" />
              <span className="font-medium">All test cases passed</span>
              <div className="w-2 h-2 bg-purple-600 rounded-full" />
            </div>
          </div>

          <div
            className={`space-y-3 transition-all duration-500 transform ${
              showCheckmark ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
            style={{
              transitionDelay: '200ms',
            }}
          >
            <button
              onClick={onClose}
              className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105"
            >
              {primaryButtonText}
            </button>
            {secondaryButtonText && secondaryActionHref ? (
              <Link
                to={secondaryActionHref}
                onClick={onSecondaryAction}
                className="block w-full px-6 py-3 bg-white text-purple-700 font-semibold rounded-xl border border-purple-200 hover:bg-purple-50 transition-all duration-300"
              >
                {secondaryButtonText}
              </Link>
            ) : null}
            {secondaryButtonText && !secondaryActionHref && onSecondaryAction ? (
              <button
                onClick={onSecondaryAction}
                className="w-full px-6 py-3 bg-white text-purple-700 font-semibold rounded-xl border border-purple-200 hover:bg-purple-50 transition-all duration-300"
              >
                {secondaryButtonText}
              </button>
            ) : null}
            <p className="text-xs text-gray-500">
              You can code and submit again if you want to improve your solution
            </p>
          </div>
        </div>

        <div className="absolute top-0 right-0 w-1 h-20 bg-gradient-to-b from-purple-400 to-transparent" />
      </div>
    </div>
  );
};



// --- PlacementStatus.tsx ---


interface PlacementStatusProps {
  status?: 'applied' | 'Placement Status' | 'offer_received' | 'rejected' | 'not_applied';
  companyName?: string;
  position?: string;
  appliedDate?: string;
  userName?: string;
}

const PlacementStatus = ({
  status = 'not_applied',
  companyName = 'Your Target Company',
  position = 'Software Engineer',
  appliedDate = new Date().toLocaleDateString(),
  userName = 'User',
}: PlacementStatusProps) => {
  const [showCodeReview, setShowCodeReview] = useState(false);
  const [submittedCode, setSubmittedCode] = useState('');

  const getStatusConfig = (stat: string) => {
    switch (stat) {
      case 'applied':
        return {
          icon: Clock,
          color: 'bg-blue-100',
          textColor: 'text-blue-700',
          bgColor: 'bg-blue-50',
          label: 'Application Submitted',
          message: 'Your application is being reviewed',
        };
      case 'Placement Status':
        return {
          icon: AlertCircle,
          color: 'bg-yellow-100',
          textColor: 'text-yellow-700',
          bgColor: 'bg-yellow-50',
          label: 'Placement Status',
          message: 'Waiting for recruiter feedback',
        };
      case 'offer_received':
        return {
          icon: CheckCircle,
          color: 'bg-green-100',
          textColor: 'text-green-700',
          bgColor: 'bg-green-50',
          label: 'Offer Received! 🎉',
          message: 'Congratulations! You received an offer',
        };
      case 'rejected':
        return {
          icon: AlertCircle,
          color: 'bg-red-100',
          textColor: 'text-red-700',
          bgColor: 'bg-red-50',
          label: 'Application Status',
          message: 'Keep practicing and apply again!',
        };
      default:
        return {
          icon: TrendingUp,
          color: 'bg-gray-100',
          textColor: 'text-gray-700',
          bgColor: 'bg-gray-50',
          label: 'Ready to Apply',
          message: 'Complete your preparation and apply to companies',
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div className="w-full">
      {/* Main Status Card */}
      <div className={`rounded-2xl p-6 border border-gray-200 dark:border-gray-700 ${config.bgColor} dark:bg-gray-800/60 shadow-sm`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4 flex-1">
            <div className={`p-3 rounded-full ${config.color} dark:bg-gray-700`}>
              <Icon className={`w-6 h-6 ${config.textColor} dark:text-gray-300`} />
            </div>
            <div className="flex-1">
              <h3 className={`font-semibold text-lg ${config.textColor} dark:text-white`}>
                {config.label}
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{config.message}</p>
              {status !== 'not_applied' && (
                <div className="mt-3 space-y-1">
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    <span className="font-medium">Position:</span> {position} at {companyName}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    <span className="font-medium">Applied:</span> {appliedDate}
                  </p>
                </div>
              )}
            </div>
          </div>
          {status === 'offer_received' && (
            <div className="text-4xl animate-bounce">✨</div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap gap-3">
          {status !== 'not_applied' && (
            <>
              <button
                onClick={() => setShowCodeReview(!showCodeReview)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
              >
                {showCodeReview ? 'Hide' : 'Review'} Submitted Code
              </button>
              <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors">
                View Interview Feedback
              </button>
            </>
          )}
          {status === 'offer_received' && (
            <button className="px-4 py-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors">
              Accept Offer
            </button>
          )}
          {status === 'not_applied' && (
            <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors">
              Start Interview Now
            </button>
          )}
        </div>
      </div>

      {/* Code Review Section */}
      {showCodeReview && status !== 'not_applied' && (
        <div className="mt-6 rounded-2xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm p-6">
          <div className="mb-4">
            <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Previously Submitted Code</h4>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              Review your submitted code and make improvements if needed
            </p>
          </div>

          {/* Code Editor Area */}
          <div className="bg-slate-950 rounded-lg p-4 mb-4 min-h-56 font-mono text-sm">
            <pre className="text-slate-100 overflow-x-auto">
{`// Your submitted code
function solution(arr) {
  // Write your solution here
  return arr.map(x => x * 2);
}

// Test cases passed: 8/10
console.log(solution([1, 2, 3])); // [2, 4, 6]`}
            </pre>
          </div>

          {/* Feedback Section */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 mb-4">
            <h5 className="font-medium text-blue-900 dark:text-blue-100 mb-2">Feedback from Interviewer:</h5>
            <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
              <li>✓ Good logic and approach</li>
              <li>→ Could optimize time complexity from O(n²) to O(n)</li>
              <li>→ Add more edge case handling</li>
            </ul>
          </div>

          {/* Resubmit Section */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Submit Improved Code:
            </label>
            <textarea
              value={submittedCode}
              onChange={(e) => setSubmittedCode(e.target.value)}
              placeholder="Paste your improved code here..."
              className="w-full h-40 p-3 border border-gray-300 dark:border-gray-600 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="flex gap-3">
            <button className="px-4 py-2 bg-green-600 hover:bg-green-700 dark:bg-green-700 dark:hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors">
              Submit Improved Code
            </button>
            <button
              onClick={() => setShowCodeReview(false)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 text-sm font-medium transition-colors"
            >
              Cancel
            </button>
          </div>

          {/* Success Message Modal */}
          {submittedCode && (
            <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
              <div>
                <p className="font-medium text-green-900 dark:text-green-100">Successfully Completed!</p>
                <p className="text-sm text-green-800 dark:text-green-200">Your code has been saved and submitted for review.</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};



// --- InterviewHistoryTable.tsx ---

export type InterviewHistoryType = {
  id: string
  name: string
  createdAt: Date
  role: string
  interviewType: string
  difficultyLevel: string
  feedBack: string | null
  totalScore?: number | null
  createdBy?: string | number | { id?: string | number | null } | null
}

type InterviewHistoryTableProps = {
  globalFilterValue: string
  query: UseQueryResult<any, Error>
}

function InterviewHistoryTable({ globalFilterValue, query }: InterviewHistoryTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  // Local copy so deleted rows vanish instantly without a refetch
  const [localData, setLocalData] = useState<InterviewHistoryType[]>([])

  useEffect(() => {
    if (query.data) setLocalData(query.data)
  }, [query.data])

  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user?.id != null) setCurrentUserId(String(user.id))
    })
  }, [])

  useEffect(() => {
    setGlobalFilter(globalFilterValue.trim() || "")
  }, [globalFilterValue])

  /** Only allow deletion if the student created the interview themselves */
  const canDelete = (interview: InterviewHistoryType): boolean => {
    if (currentUserId == null) return false
    if (interview.createdBy != null) {
      const creatorId =
        typeof interview.createdBy === "object"
          ? interview.createdBy?.id
          : interview.createdBy
      if (creatorId != null) {
        return String(creatorId) === currentUserId
      }
    }
    return interview.role === "Candidate"
  }
  const [confirmDialog, setConfirmDialog] = useState<{
  isOpen: boolean
  interviewId: string | null
  interviewTitle: string
}>({
  isOpen: false,
  interviewId: null,
  interviewTitle: "",
})
  const handleDelete = (interview: InterviewHistoryType) => {
  setConfirmDialog({
    isOpen: true,
    interviewId: interview.id,
    interviewTitle: interview.name,
  })
}
  const confirmDelete = async () => {
  if (!confirmDialog.interviewId) return

  try {
    setDeletingId(confirmDialog.interviewId)

    const res = await apiFetch("/admin/interviews/", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interviewId: confirmDialog.interviewId }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || "Failed to delete interview")
    }

    setLocalData((prev) =>
      prev.filter((i) => i.id !== confirmDialog.interviewId)
    )

    toast.success("Interview deleted")

    setConfirmDialog({
      isOpen: false,
      interviewId: null,
      interviewTitle: "",
    })

  } catch (error) {
    toast.error(error instanceof Error ? error.message : "Failed to delete interview")
  } finally {
    setDeletingId(null)
  }
}
const closeConfirmDialog = () => {
  setConfirmDialog({
    isOpen: false,
    interviewId: null,
    interviewTitle: "",
  })
}

  const columns: ColumnDef<InterviewHistoryType>[] = [
    {
      accessorKey: "id",
      header: () => null,
      cell: () => null,
      enableSorting: false,
      enableHiding: true,
    },
    {
      accessorKey: "name",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Name
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      cell: ({ row }) => <div className="capitalize">{row.getValue("name")}</div>,
      size: 100,
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Completed Date
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      enableSorting: true,
      cell: ({ row }) => (
        <div className="lowercase">
          {new Date(row.getValue<Date>("createdAt")).toLocaleDateString()}
        </div>
      ),
      size: 100,
    },
    {
      accessorKey: "role",
      header: () => "Role",
      cell: ({ row }) => <div className="lowercase">{row.getValue("role")}</div>,
      size: 100,
    },
    {
      accessorKey: "interviewType",
      header: () => "Interview Type",
      cell: ({ row }) => <div className="lowercase">{row.getValue("interviewType")}</div>,
      size: 120,
    },
    {
      accessorKey: "difficultyLevel",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Difficulty Level
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      cell: ({ row }) => {
        const type: "Easy" | "Medium" | "Hard" = row.getValue("difficultyLevel")
        return (
          <div
            className={`flex rounded-4xl max-w-[120px] justify-center items-center text-center ${
              type === "Easy"
                ? "bg-[#46c6c2]"
                : type === "Medium"
                ? "bg-[#ffb700]"
                : "bg-[#f63737]"
            }`}
          >
            <span className="text-center p-2">{row.getValue("difficultyLevel")}</span>
          </div>
        )
      },
      enableSorting: true,
      size: 100,
      maxSize: 100,
    },
    {
      accessorKey: "totalScore",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Score
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      enableSorting: true,
      cell: ({ row }) => {
        const score = row.getValue<number | null>("totalScore")
        return <span>{typeof score === "number" && Number.isFinite(score) ? `${Math.round(score)}/100` : "---"}</span>
      },
      size: 80,
    },
    
    {
      // Delete column — only visible for student-created (mock) interviews
      id: "actions",
      header: () => null,
      cell: ({ row }) => {
        const interview = row.original
        if (!canDelete(interview)) return null
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(interview)}
            disabled={deletingId === interview.id}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
            title="Delete interview"
          >
            {deletingId === interview.id ? (
              <span className="text-xs">Deleting…</span>
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </Button>
        )
      },
      size: 50,
    },
  ]

  const table = useReactTable({
    columns,
    data: localData,
    state: { sorting, globalFilter, pagination },
    initialState: { columnVisibility: { id: false } },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getFilteredRowModel: getFilteredRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: false,
  })

  return (
    <div className="space-y-4 bg-white dark:bg-gray-800 min-h-[465px] flex flex-col justify-between px-10 py-4 rounded-4xl z-50 border border-gray-200 dark:border-gray-700">
      {query.isFetching ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader />
        </div>
      ) : query.isError ? (
        <div className="flex justify-center items-center min-h-[400px] text-red-600 dark:text-red-400">
          Failed to load interview history. Please refresh.
        </div>
      ) : localData.length === 0 ? (
        <div className="flex justify-center items-center min-h-[400px] text-gray-600 dark:text-gray-300">
          No submitted interviews yet.
        </div>
      ) : (
        <>
          <Table className="w-full h-full overflow-auto">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      style={{ width: header.getSize() }}
                      className="p-2 bg-transparent text-left border-b-2 border-gray-400 border-dotted"
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className="h-full">
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  className="p-4 border-none rounded-[45px] hover:bg-[#e7e9fb]"
                  key={row.id}
                >
                  {row.getVisibleCells().map((cell, i) => {
                    const isFirst = i === 0
                    const isLast = i === row.getVisibleCells().length - 1
                    return (
                      <TableCell
                        key={cell.id}
                        style={{ width: cell.column.getSize() }}
                        className={`p-4 ${isFirst ? "rounded-l-[45px]" : ""} ${
                          isLast ? "rounded-r-[45px]" : ""
                        }`}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600 dark:text-gray-400">
              {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount().toLocaleString()}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="!bg-white hover:!bg-[#e7e9fb] !text-[#1d243c] !border-gray-300"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="!bg-white hover:!bg-[#e7e9fb] !text-[#1d243c] !border-gray-300"
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
      <ConfirmationDialog
  isOpen={confirmDialog.isOpen}
  onClose={closeConfirmDialog}
  onConfirm={confirmDelete}
  title="Delete Interview"
  description={`Are you sure you want to delete "${confirmDialog.interviewTitle}"? This cannot be undone.`}
  confirmText="Delete"
  isLoading={deletingId === confirmDialog.interviewId}
/>
    </div>
  )
}


// --- InterviewHistory.tsx ---




const InterviewHistory = () => {
    const [globalFilter, setglobalFilter] = useState("");

    const queryResult = useQuery({
        queryKey: [QueryKeys.fetch_interview_history],
        queryFn: FetchInterviewHistory,
        staleTime: 0,
        gcTime: 10 * 60 * 1000, 
        refetchOnWindowFocus: false,
        refetchOnMount: true,
        refetchOnReconnect: false,
        refetchInterval: false,
    });

    return (
        <Card className="flex border-none h-full gap-0 bg-[#c1cbef] dark:bg-gray-800 z-10 pt-0 px-0 rounded-4xl pb-0 w-full">
            <CardHeader className="flex py-4 justify-end flex-row">
                <Input
                    className="p-5 bg-white dark:bg-gray-800 rounded-full text-sm max-w-sm active:outline-none active:ring-0 focus:outline-none focus:ring-0 focus:ring-offset-0 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    placeholder="Search Completed Interviews"
                    value={globalFilter}
                    onChange={(e) => setglobalFilter(e.target.value)}
                />
            </CardHeader>
            <CardContent className="w-full h-full py-0 px-0">
                <InterviewHistoryTable globalFilterValue={globalFilter} query={queryResult} />
            </CardContent>
        </Card>
    );
}



// --- LearnPractice.tsx ---


interface TopicData {
  name: string
  solved: number
  total: number
  description: string
  difficulty: 'Easy' | 'Medium' | 'Hard'
}

const initialCodingTopics: Omit<TopicData, 'solved'>[] = [
  { name: 'Conditional statements, loops', total: 30, description: 'Coding problem set', difficulty: 'Easy' },
  { name: 'Arrays', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'String', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Recursion', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
  { name: 'Searching', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Sorting', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Linked list', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Stack', total: 30, description: 'Coding problem set', difficulty: 'Easy' },
  { name: 'Queue', total: 30, description: 'Coding problem set', difficulty: 'Easy' },
  { name: 'Hashing', total: 30, description: 'Coding problem set', difficulty: 'Medium' },
  { name: 'Trees', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
  { name: 'Heap', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
  { name: 'Graphs', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
  { name: 'Dynamic programming', total: 30, description: 'Coding problem set', difficulty: 'Hard' },
]

const topicSlugByName: Record<string, string> = {
  'Conditional statements, loops': 'conditional-statements-loops',
  Arrays: 'arrays',
  String: 'string',
  Recursion: 'recursion',
  Searching: 'searching',
  Sorting: 'sorting',
  'Linked list': 'linked-list',
  Stack: 'stack',
  Queue: 'queue',
  Hashing: 'hashing',
  Trees: 'trees',
  Heap: 'heap',
  Graphs: 'graphs',
  'Dynamic programming': 'dynamic-programming',
}

const LearnPracticeSection = () => {
  const navigate = useNavigate()
  const [codingTopics, setCodingTopics] = useState<TopicData[]>([])

  useEffect(() => {
    const loadTopicProgress = async () => {
      try {
        const submissions = await fetchCurrentUserProblemSubmissions()
        const solvedProblems = new Set<string>()

        submissions.forEach((submission: any) => {
          if (submission?.problemType === 'coding' && submission?.topic && submission?.problemId) {
            solvedProblems.add(`coding-${submission.topic}-${submission.problemId}`)
          }
        })

        const topicsWithSolved = initialCodingTopics.map((topic) => {
          const slug = topicSlugByName[topic.name] || topic.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          const topicProblems = problemsData[slug] || []
          const solvedFromBackend = topicProblems.filter((problem) =>
            solvedProblems.has(`coding-${slug}-${problem.id}`)
          ).length

          let solvedFromLocal = 0
          for (let i = 1; i <= topic.total; i++) {
            if (typeof window !== 'undefined' && localStorage.getItem(`solved-${slug}-${i}`) === 'true') {
              solvedFromLocal++
            }
          }

          return { ...topic, solved: Math.max(solvedFromBackend, solvedFromLocal) }
        })

        setCodingTopics(topicsWithSolved)
      } catch (error) {
        console.error('Error loading learn practice topic progress:', error)

        const fallbackTopics = initialCodingTopics.map((topic) => {
          const slug = topicSlugByName[topic.name] || topic.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
          let solved = 0
          for (let i = 1; i <= topic.total; i++) {
            if (typeof window !== 'undefined' && localStorage.getItem(`solved-${slug}-${i}`) === 'true') {
              solved++
            }
          }
          return { ...topic, solved }
        })

        setCodingTopics(fallbackTopics)
      }
    }

    loadTopicProgress()
  }, [])

  const totalSolved = codingTopics.reduce((sum, topic) => sum + topic.solved, 0)
  const totalProblems = codingTopics.reduce((sum, topic) => sum + topic.total, 0)
  const overallProgress = totalProblems > 0 ? Math.round((totalSolved / totalProblems) * 100) : 0

  const handlePracticeClick = (topicName: string) => {
    const slug = topicSlugByName[topicName] || topicName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    navigate(`/learn-practice/${slug}`)
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-emerald-50 text-emerald-700 border border-emerald-100'
      case 'Medium': return 'bg-amber-50 text-amber-700 border border-amber-100'
      case 'Hard': return 'bg-rose-50 text-rose-700 border border-rose-100'
      default: return 'bg-[#F5F6FA] text-[#6B7280] border border-[#E5E7EB]'
    }
  }

  return (
    <div className="w-full min-h-screen bg-[#F5F6FA] font-sans selection:bg-[#6C3EF4]/20 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-8 pb-10">
        
        {/* ================= HEADER SECTION ================= */}
        <div className="bg-[#FFFFFF] rounded-2xl p-8 sm:p-10 border border-[#E5E7EB] shadow-sm flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between">
          
          <div className="flex-1 w-full">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1F2937] tracking-tight mb-2">
              Coding Practice
            </h1>
            <p className="text-[#6B7280] text-base font-medium mb-6">
              Master algorithms and data structures through structured practice.
            </p>

            <div className="max-w-xl bg-[#F5F6FA] p-5 rounded-xl border border-[#E5E7EB]">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-[#1F2937] uppercase tracking-wider">
                  Overall Progress
                </span>
                <span className="text-lg font-bold text-[#6C3EF4]">
                  {overallProgress}%
                </span>
              </div>
              <div className="w-full bg-[#E5E7EB] rounded-full h-2.5 overflow-hidden">
                <div
                  className="h-full bg-[#6C3EF4] rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${overallProgress}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="flex gap-4 w-full lg:w-auto">
            <div className="flex-1 lg:flex-none min-w-[140px] bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-6 shadow-sm flex flex-col items-center justify-center">
              <p className="text-3xl font-extrabold text-[#1F2937] mb-1">{totalSolved}</p>
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider text-center">Problems Solved</p>
            </div>
            <div className="flex-1 lg:flex-none min-w-[140px] bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-6 shadow-sm flex flex-col items-center justify-center">
              <p className="text-3xl font-extrabold text-[#1F2937] mb-1">{totalProblems}</p>
              <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider text-center">Total Problems</p>
            </div>
          </div>
        </div>

        {/* ================= TOPICS GRID ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {codingTopics.map((topic, index) => {
            const percentage = Math.round((topic.solved / topic.total) * 100)
            const isCompleted = percentage === 100
            const isStarted = topic.solved > 0

            return (
              <Card
                key={index}
                className="group bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col h-full overflow-hidden"
              >
                {/* HEADER */}
                <CardHeader className="flex-grow p-6">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <CardTitle className="text-lg font-bold text-[#1F2937] leading-tight group-hover:text-[#6C3EF4] transition-colors">
                      {topic.name}
                    </CardTitle>
                    <span className={`px-2.5 py-1 text-[10px] uppercase tracking-widest font-bold rounded-md whitespace-nowrap ${getDifficultyColor(topic.difficulty)}`}>
                      {topic.difficulty}
                    </span>
                  </div>
                  <p className="text-sm text-[#6B7280] font-medium leading-relaxed">
                    {topic.description}
                  </p>
                </CardHeader>

                {/* FOOTER */}
                <CardContent className="p-6 pt-0 mt-auto">
                  <div className="mb-6">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-xl font-bold text-[#1F2937]">
                        {percentage}%
                      </span>
                      <span className="text-sm font-semibold text-[#6B7280]">
                        {topic.solved} / {topic.total}
                      </span>
                    </div>

                    <div className="w-full bg-[#F5F6FA] rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ease-out ${
                          isCompleted ? 'bg-emerald-500' : 'bg-[#6C3EF4]'
                        }`}
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>

                  <Button
                    onClick={() => handlePracticeClick(topic.name)}
                    className="w-full py-5 rounded-xl font-semibold !text-white hover:!text-white active:!text-white focus:!text-white bg-[#6C3EF4] hover:bg-[#5A32D6] focus:outline-none focus:ring-2 focus:ring-[#6C3EF4] focus:ring-offset-2 transition-all shadow-sm"
                  >
                    {isCompleted ? 'Review Problems' : isStarted ? 'Continue Practice' : 'Start Practice'}
                  </Button>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* ================= FOOTER ================= */}
        <div className="bg-[#FFFFFF] rounded-2xl p-8 border border-[#E5E7EB] text-center shadow-sm mt-4">
          <h3 className="text-lg font-bold text-[#1F2937] mb-2">Practice Guidelines</h3>
          <p className="text-[#6B7280] text-sm font-medium max-w-2xl mx-auto">
            Focus on understanding core concepts before moving to complex problems. Regular practice builds strong algorithmic thinking skills.
          </p>
        </div>

      </div>
    </div>
  )
}



// --- LearnPracticeTab.tsx ---


const LearnPracticeTab = () => {
  const [codingProgress, setCodingProgress] = useState(0)
  const [sqlProgress, setSqlProgress] = useState(0)

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const submissions = await fetchCurrentUserProblemSubmissions()
        if (!submissions.length) {
          setCodingProgress(0)
          setSqlProgress(0)
          return
        }

        // Get unique solved problems by topic and problemId
        const solvedProblems = new Set<string>()
        submissions.forEach((submission: any) => {
          const key = `${submission.problemType}-${submission.topic}-${submission.problemId}`
          solvedProblems.add(key)
        })

        // Calculate coding progress
        const codingTopics = [
          'conditional-statements-loops', 'arrays', 'string', 'recursion', 'searching', 
          'sorting', 'linked-list', 'stack', 'queue', 'hashing', 'trees', 'heap', 
          'graphs', 'dynamic-programming'
        ]
        
        const sqlTopics = [
          'sql-basics', 'where-clause', 'order-by', 'aggregate-functions', 
          'group-by', 'joins', 'subqueries', 'case-statement'
        ]

        const totalCodingProblems = codingTopics.reduce((sum, topic) => 
          sum + (problemsData[topic]?.length || 0), 0)
        
        const totalSqlProblems = sqlTopics.reduce((sum, topic) => 
          sum + (problemsData[topic]?.length || 0), 0)

        // Count coding problems solved
        let codingSolved = 0
        codingTopics.forEach(topic => {
          const topicProblems = problemsData[topic] || []
          topicProblems.forEach(problem => {
            const key = `coding-${topic}-${problem.id}`
            if (solvedProblems.has(key)) {
              codingSolved++
            }
          })
        })

        // Count SQL problems solved
        let sqlSolved = 0
        sqlTopics.forEach(topic => {
          const topicProblems = problemsData[topic] || []
          topicProblems.forEach(problem => {
            const key = `sql-${topic}-${problem.id}`
            if (solvedProblems.has(key)) {
              sqlSolved++
            }
          })
        })

        setCodingProgress(totalCodingProblems > 0 ? Math.round((codingSolved / totalCodingProblems) * 100) : 0)
        setSqlProgress(totalSqlProblems > 0 ? Math.round((sqlSolved / totalSqlProblems) * 100) : 0)
      } catch (error) {
        console.error('Error fetching progress:', error)
        setCodingProgress(0)
        setSqlProgress(0)
      }
    }

    fetchProgress()
  }, [])

  return (
    <div className="w-full h-full flex flex-col gap-8 pb-16 overflow-y-auto font-sans antialiased">
      
      {/* Header Section */}
      <div className="flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-4 duration-700 ease-out">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50/80 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 w-fit text-xs font-semibold tracking-wide border border-blue-200/50 dark:border-blue-800/50">
          <span>Skill Development</span>
        </div>
    
        <p className="text-gray-600 dark:text-gray-400 text-base font-normal max-w-2xl leading-relaxed">
          Enhance your technical capabilities through structured, interactive practice environments.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Coding Practice Card */}
        <Card className="group relative bg-white dark:bg-gray-900/50 border border-gray-200/80 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-400 ease-out overflow-hidden rounded-2xl flex flex-col h-full min-h-[420px]">
          <div className="absolute inset-0 bg-gradient-to-br from-orange-50/50 to-transparent dark:from-orange-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <CardHeader className="pb-2 relative z-10">
            <div className="flex justify-between items-start mb-3">
              <div className="p-2.5 bg-orange-100/80 dark:bg-orange-500/20 text-orange-600 dark:text-orange-400 rounded-xl group-hover:scale-105 transition-transform duration-400 ease-out shadow-sm border border-orange-200/50 dark:border-transparent">
                <Code2 className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Coding Practice</CardTitle>
            <p className="text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider mt-1">Core Skill</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['Algorithms', 'Data Structures', 'Interview-style'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[11px] font-medium tracking-wide bg-gray-100/80 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-md border border-gray-200/80 dark:border-gray-700">
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow relative z-10 pt-4 pb-6">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Progress</span>
                <span className="text-xl font-bold text-gray-900 dark:text-white tabular-nums">{codingProgress}%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 shadow-inner overflow-hidden">
                <div 
                  className="h-full rounded-full bg-orange-500 transition-all duration-1000 ease-out" 
                  style={{ width: `${codingProgress}%` }} 
                />
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-8 flex-grow">
              Build strong problem-solving skills through topic-wise coding challenges designed for real interview scenarios.
            </p>
            <Link to="/learn-practice/coding" className="mt-auto block">
              <Button
                className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold tracking-wide rounded-xl h-11 shadow-md shadow-orange-500/20 hover:shadow-lg hover:shadow-orange-500/30 transition-all duration-300 group/btn"
              >
                Continue Coding 
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

        {/* SQL Practice Card */}
        <Card className="group relative bg-white dark:bg-gray-900/50 border border-gray-200/80 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-400 ease-out overflow-hidden rounded-2xl flex flex-col h-full min-h-[420px]">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <CardHeader className="pb-2 relative z-10">
            <div className="flex justify-between items-start mb-3">
              <div className="p-2.5 bg-blue-100/80 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-xl group-hover:scale-105 transition-transform duration-400 ease-out shadow-sm border border-blue-200/50 dark:border-transparent">
                <Database className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">SQL Practice</CardTitle>
            <p className="text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider mt-1">Database Skill</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['Querying', 'Optimization', 'Data Modeling'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[11px] font-medium tracking-wide bg-gray-100/80 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-md border border-gray-200/80 dark:border-gray-700">
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow relative z-10 pt-4 pb-6">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Progress</span>
                <span className="text-xl font-bold text-gray-900 dark:text-white tabular-nums">{sqlProgress}%</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 shadow-inner overflow-hidden">
                <div 
                  className="h-full rounded-full bg-blue-600 transition-all duration-1000 ease-out" 
                  style={{ width: `${sqlProgress}%` }} 
                />
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-8 flex-grow">
              Practice SQL on real database tables with schema guidance and correctness-based evaluation.
            </p>
            <Link to="/learn-practice/sql" className="mt-auto block">
              <Button
                variant="outline"
                className="w-full bg-white dark:bg-gray-900 border border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-400 font-semibold tracking-wide rounded-xl h-11 transition-all duration-300 group/btn"
              >
                Continue SQL
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>
        
        {/* Mock Interview Card */}
        <Card className="group relative bg-white dark:bg-gray-900/50 border border-gray-200/80 dark:border-gray-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-400 ease-out overflow-hidden rounded-2xl flex flex-col h-full min-h-[420px]">
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-transparent dark:from-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
          <CardHeader className="pb-2 relative z-10">
            <div className="flex justify-between items-start mb-3">
              <div className="p-2.5 bg-emerald-100/80 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl group-hover:scale-105 transition-transform duration-400 ease-out shadow-sm border border-emerald-200/50 dark:border-transparent">
                <Mic className="w-5 h-5 stroke-[2.5]" />
              </div>
            </div>
            <CardTitle className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Mock Interview</CardTitle>
            <p className="text-gray-500 dark:text-gray-400 text-xs font-semibold uppercase tracking-wider mt-1">Live Interview</p>
            <div className="flex flex-wrap gap-2 mt-4">
              {['Timed', 'Voice', 'Face-to-face'].map((tag) => (
                <span key={tag} className="px-2.5 py-1 text-[11px] font-medium tracking-wide bg-gray-100/80 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-md border border-gray-200/80 dark:border-gray-700">
                  {tag}
                </span>
              ))}
            </div>
          </CardHeader>
          <CardContent className="flex flex-col flex-grow relative z-10 pt-4 pb-6">
            <div className="mb-6">
              <div className="flex justify-between items-end mb-2.5">
                <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Sessions</span>
                <span className="text-lg font-bold text-gray-900 dark:text-white tabular-nums">Ready</span>
              </div>
              <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-2 shadow-inner overflow-hidden">
                <div 
                  className="h-full rounded-full bg-emerald-500 w-full opacity-40" 
                />
              </div>
            </div>
            <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-8 flex-grow">
              Timed, realistic voice and face-to-face interview sessions with live feedback and a post-session report.
            </p>
            <Link to="/learn-practice/mock-interview" className="mt-auto block">
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold tracking-wide rounded-xl h-11 shadow-md shadow-emerald-500/20 hover:shadow-lg hover:shadow-emerald-500/30 transition-all duration-300 group/btn"
              >
                Start Mock Interview
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </Link>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}



// --- MockInterviewTable.tsx ---


export type MockInterviewType = {
  id: string
  name: string
  isCompleted: boolean | null
  createdAt: string
  role: string
  difficultyLevel: string
  interviewType: string
  createdBy?: string | number | { id?: string | number | null } | null
}

const difficultyLevelLevels: Record<string, string> = {
  Easy: "Easy",
  Medium: "Medium",
  Hard: "Hard",
}

type InterviewTableProps = {
  globalFilterValue: string
  query: UseQueryResult<any, Error>
}

function MockInterviewTable({ globalFilterValue, query }: InterviewTableProps) {
  const [sorting, setSorting] = useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = useState<any>("")
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: 5 })
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  // Local list so we can remove deleted rows immediately without waiting for a refetch
  const [localData, setLocalData] = useState<MockInterviewType[]>([])

  // Sync localData whenever the query result changes
  useEffect(() => {
  if (query.data) {
    const filtered = query.data.filter(
      (interview: MockInterviewType) => interview.isCompleted !== true
    )
    setLocalData(filtered)
  }
}, [query.data])

  // Resolve the current user's ID once
  useEffect(() => {
    getCurrentUser().then((user) => {
      if (user?.id != null) setCurrentUserId(String(user.id))
    })
  }, [])

  useEffect(() => {
    setGlobalFilter(globalFilterValue.trim() || "")
  }, [globalFilterValue])

  /** Only show delete when the student created the interview themselves */
  const canDelete = (interview: MockInterviewType): boolean => {
    if (currentUserId == null) return false
    // Primary check: creator match
    if (interview.createdBy != null) {
      const creatorId =
        typeof interview.createdBy === "object"
          ? interview.createdBy?.id
          : interview.createdBy
      if (creatorId != null) {
        return String(creatorId) === currentUserId
      }
    }
    // Fallback: role === "Candidate" means it was self-created via the mock flow
    return interview.role === "Candidate"
  }
  const [confirmDialog, setConfirmDialog] = useState<{
  isOpen: boolean
  interviewId: string | null
  interviewTitle: string
}>({
  isOpen: false,
  interviewId: null,
  interviewTitle: "",
})
  const handleDelete = (interview: MockInterviewType) => {
  setConfirmDialog({
    isOpen: true,
    interviewId: interview.id,
    interviewTitle: interview.name,
  })
}
    const confirmDelete = async () => {
  if (!confirmDialog.interviewId) return

  try {
    setDeletingId(confirmDialog.interviewId)

    const res = await apiFetch("/admin/interviews/", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ interviewId: confirmDialog.interviewId }),
    })

    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      throw new Error(err.error || "Failed to delete interview")
    }

    setLocalData((prev) =>
      prev.filter((i) => i.id !== confirmDialog.interviewId)
    )

    toast.success("Interview deleted")

    setConfirmDialog({
      isOpen: false,
      interviewId: null,
      interviewTitle: "",
    })

  } catch (error) {
    toast.error(error instanceof Error ? error.message : "Failed to delete interview")
  } finally {
    setDeletingId(null)
  }
}
    const closeConfirmDialog = () => {
  setConfirmDialog({
    isOpen: false,
    interviewId: null,
    interviewTitle: "",
  })
}

  const columns: ColumnDef<MockInterviewType>[] = [
    {
      accessorKey: "id",
      header: () => null,
      cell: () => null,
      enableSorting: false,
      enableHiding: true,
    },
    {
      accessorKey: "name",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Name
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      cell: ({ row }) => <div className="capitalize">{row.getValue("name")}</div>,
      size: 100,
    },
    {
      accessorKey: "createdAt",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Created Date
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const dateA = new Date(rowA.getValue<string>("createdAt"))
        const dateB = new Date(rowB.getValue<string>("createdAt"))
        return dateA.getTime() - dateB.getTime()
      },
      cell: ({ row }) => (
        <div className="lowercase">
          {new Date(row.getValue<string>("createdAt")).toLocaleDateString()}
        </div>
      ),
      size: 100,
    },
    {
      accessorKey: "role",
      header: () => "Role",
      cell: ({ row }) => <div className="lowercase">{row.getValue("role")}</div>,
      size: 100,
    },
    {
      accessorKey: "interviewType",
      header: () => "Interview Type",
      cell: ({ row }) => <div className="lowercase">{row.getValue("interviewType")}</div>,
      size: 120,
    },
    {
      accessorKey: "difficultyLevel",
      header: ({ column }) => {
        const isSorted = column.getIsSorted()
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(isSorted === "asc")}
            className="flex items-center gap-1"
          >
            Difficulty Level
            {isSorted === "asc" && <ArrowUp className="w-4 h-4" />}
            {isSorted === "desc" && <ArrowDown className="w-4 h-4" />}
            {!isSorted && <ArrowUpDown className="w-4 h-4 opacity-50" />}
          </Button>
        )
      },
      cell: ({ row }) => {
        const type: "Easy" | "Medium" | "Hard" = row.getValue("difficultyLevel")
        return (
          <div
            className={`flex rounded-4xl max-w-[120px] justify-center items-center text-center ${
              type === "Easy"
                ? "bg-[#46c6c2]"
                : type === "Medium"
                ? "bg-[#ffb700]"
                : "bg-[#f63737]"
            }`}
          >
            <span className="text-center p-2">{row.getValue("difficultyLevel")}</span>
          </div>
        )
      },
      enableSorting: true,
      size: 100,
      maxSize: 100,
    },
    {
      accessorKey: "isCompleted",
      header: () => "Status",
      cell: ({ row }) => {
        const status = row.getValue("isCompleted")
        const isInProgress = status === false || status == null
        if (isInProgress) {
          return (
            <div className="max-w-[160px]">
              <Link
                to={"/interview/" + row.getValue("id")}
                className="h-[38px] flex cursor-pointer py-4 px-4 rounded-full bg-[#1d243c] text-sm font-semibold text-center text-white hover:bg-black transition-colors duration-200"
              >
                <span className="relative flex items-center gap-2">
                  <span>Take Interview</span>
                  <span className="relative flex items-center size-3">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-200 opacity-75" />
                    <span className="relative inline-flex size-3 rounded-full bg-sky-400" />
                  </span>
                </span>
              </Link>
            </div>
          )
        }
        return (
          <div className="inline-flex items-center rounded-full bg-green-100 text-green-700 px-3 py-1 text-xs font-semibold border border-green-200">
            Submitted
          </div>
        )
      },
      maxSize: 100,
    },
    {
      // Delete action column — only renders a button when the student owns the interview
      id: "actions",
      header: () => null,
      cell: ({ row }) => {
        const interview = row.original
        if (!canDelete(interview)) return null
        return (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(interview)}
            disabled={deletingId === interview.id}
            className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
            title="Delete interview"
          >
            {deletingId === interview.id ? (
              <span className="text-xs">Deleting…</span>
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
          </Button>
        )
      },
      size: 50,
    },
  ]

  const table = useReactTable({
    columns,
    data: localData,
    state: { sorting, globalFilter, pagination },
    initialState: { columnVisibility: { id: false } },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    getFilteredRowModel: getFilteredRowModel(),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: false,
  })

  return (
    <div className="space-y-4 bg-white dark:bg-gray-800 min-h-[465px] flex flex-col justify-between px-10 py-4 rounded-4xl z-50 border border-gray-200 dark:border-gray-700">
      {query.isLoading || query.isFetching ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <Loader />
        </div>
      ) : query.isError ? (
        <div className="flex justify-center items-center min-h-[400px] text-red-600 dark:text-red-400">
          Failed to load interviews. Please refresh.
        </div>
      ) : localData.length === 0 ? (
        <div className="flex justify-center items-center min-h-[400px] text-gray-600 dark:text-gray-300">
          No interviews available yet.
        </div>
      ) : (
        <>
          <Table className="w-full h-full overflow-auto">
            <TableHeader>
              {table.getHeaderGroups().map((headerGroup) => (
                <TableRow key={headerGroup.id}>
                  {headerGroup.headers.map((header) => (
                    <TableHead
                      key={header.id}
                      style={{ width: header.getSize() }}
                      className="p-2 bg-transparent text-left border-b-2 border-gray-400 dark:border-gray-600 border-dotted text-gray-900 dark:text-white"
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  ))}
                </TableRow>
              ))}
            </TableHeader>
            <TableBody className="h-full">
              {table.getRowModel().rows.map((row) => (
                <TableRow
                  className="p-4 border-none rounded-[45px] hover:bg-[#e7e9fb] dark:hover:bg-gray-700"
                  key={row.id}
                >
                  {row.getVisibleCells().map((cell, i) => {
                    const isFirst = i === 0
                    const isLast = i === row.getVisibleCells().length - 1
                    return (
                      <TableCell
                        key={cell.id}
                        style={{ width: cell.column.getSize() }}
                        className={`p-4 text-gray-900 dark:text-white ${
                          isFirst ? "rounded-l-[45px]" : ""
                        } ${isLast ? "rounded-r-[45px]" : ""}`}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600 dark:text-gray-300">
              {table.getState().pagination.pageIndex + 1} of{" "}
              {table.getPageCount().toLocaleString()}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
      <ConfirmationDialog
  isOpen={confirmDialog.isOpen}
  onClose={closeConfirmDialog}
  onConfirm={confirmDelete}
  title="Delete Interview"
  description={`Are you sure you want to delete "${confirmDialog.interviewTitle}"? This cannot be undone.`}
  confirmText="Delete"
  isLoading={deletingId === confirmDialog.interviewId}
/>
    </div>
  )
}


// --- MockInterviewTab.tsx ---



const MockInterviewTab = () => {
  const [globalFilter, setGlobalFilter] = useState("");

  const queryResult = useQuery({
    queryKey: [QueryKeys.fetch_interview],
    queryFn: FetchMockInterviews,
    staleTime: 0,
    gcTime: 10 * 60 * 1000, 
    refetchOnWindowFocus: false, 
    refetchOnMount: true,
    refetchOnReconnect: false, 
    refetchInterval: false, 
  });

  return (
    <Card className="flex border-none h-full gap-0 bg-[#c1cbef] dark:bg-gray-800 z-10 pt-0 px-0 rounded-4xl pb-0 w-full">
      <CardHeader className="flex py-4 justify-end flex-row">
        <Input
          className="p-5 bg-white dark:bg-gray-700 rounded-full text-sm max-w-sm active:outline-none active:ring-0 focus:outline-none focus:ring-0 focus:ring-offset-0 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
          placeholder="Search Interviews"
          value={globalFilter}
          onChange={(e) => setGlobalFilter(e.target.value)}
        />
      </CardHeader>
      <CardContent className="w-full h-full py-0 px-0">
        <MockInterviewTable globalFilterValue={globalFilter} query={queryResult} />
      </CardContent>
    </Card>
  );
};



// --- CompleteProfileTab.tsx ---


interface ProfileData {
  summary?: string
  workExperience?: string
  projects?: string
  skills?: string
  education?: string
  certifications?: string
  batch?: string
}

interface ScoreData {
  score: number;
  maxScore: number;
  analysis: string;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  sections: {
    summary: { score: number; maxScore: number; feedback: string };
    experience: { score: number; maxScore: number; feedback: string };
    projects: { score: number; maxScore: number; feedback: string };
    skills: { score: number; maxScore: number; feedback: string };
    education: { score: number; maxScore: number; feedback: string };
    certifications: { score: number; maxScore: number; feedback: string };
  };
}

const chartConfig = {
  completion: {
    label: "Profile Completion"
  },
  remaining: {
    label: "Remaining"
  }
} satisfies ChartConfig

export const CompleteProfileTab = () => {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)
  const [rawProfileText, setRawProfileText] = useState('')
  const [isParsing, setIsParsing] = useState(false)
  const [userData, setUserData] = useState<any>(null)
  const [interviewStats, setInterviewStats] = useState({
    total: 0,
    completed: 0,
    inProgress: 0
  })
  const [formData, setFormData] = useState<ProfileData>({
    summary: '',
    workExperience: '',
    projects: '',
    skills: '',
    education: '',
    certifications: '',
    batch: ''
  })
  const [scoreData, setScoreData] = useState<ScoreData | null>(null)
  const [codingPerformancePct, setCodingPerformancePct] = useState<number | null>(null)
  const [interviewPerformancePct, setInterviewPerformancePct] = useState<number | null>(null)
  const [isScoring, setIsScoring] = useState(false)
  const [passwords, setPasswords] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [changingPassword, setChangingPassword] = useState(false)
  const [batchDetails, setBatchDetails] = useState<any>(null)

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }

    setChangingPassword(true)
    try {
      const response = await apiFetch('/auth/change-password/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldPassword: passwords.oldPassword,
          newPassword: passwords.newPassword
        })
      })

      if (response.ok) {
        toast.success('Password changed successfully')
        setPasswords({ oldPassword: '', newPassword: '', confirmPassword: '' })
      } else {
        const data = await response.json()
        toast.error(data.error || 'Failed to change password')
      }
    } catch (error) {
      console.error('Error changing password:', error)
      toast.error('Error changing password')
    } finally {
      setChangingPassword(false)
    }
  }

  const saveProfile = async (profileData: ProfileData) => {
    try {
      const response = await apiFetch('/profile/update/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(profileData)
      })
      if (response.ok) {
        loadProfile() 
        return true
      } else {
        toast.error('Failed to save profile')
        return false
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      toast.error('Error saving profile')
      return false
    }
  }

  const handleAIParsing = async () => {
    if (!rawProfileText.trim()) {
      toast.error('Please enter profile text to parse')
      return
    }

    setIsParsing(true)
    try {
      const response = await apiFetch('/profile/structure/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ rawProfileText })
      })

      if (response.ok) {
        const data = await response.json()
        setFormData(data.structuredProfile)
        await saveProfile(data.structuredProfile)
        toast.success('Profile structured and saved successfully!')
      } else {
        toast.error('Failed to structure profile')
      }
    } catch (error) {
      console.error('Error parsing profile:', error)
      toast.error('Error parsing profile')
    } finally {
      setIsParsing(false)
    }
  }

  useEffect(() => {
    loadProfile()
    loadUserData()
  }, [])

  const loadProfile = async () => {
    try {
      const response = await apiFetch('/profile/get/')
      if (response.ok) {
        const data = await response.json()
        console.debug('[profile] profile payload', data)
        if (data.profile) {
          const normalizedProfile = {
            summary: data.profile.summary || '',
            workExperience: data.profile.work_experience || data.profile.workExperience || '',
            projects: data.profile.projects || '',
            skills: data.profile.skills || '',
            education: data.profile.education || '',
            certifications: data.profile.certifications || '',
            batch: data.profile.batch || ''
          }

          setFormData({ ...normalizedProfile })

          const currentUser = await getCurrentUser()
          setUserData({
            ...currentUser,
            ...data.profile,
            role: currentUser?.role || data.profile.role,
          })

          if (currentUser?.batch?.id) {
            try {
              const batchRes = await apiFetch(`/batches/${currentUser.batch.id}/`)
              if (batchRes.ok) {
                const batchData = await batchRes.json()
                setBatchDetails(batchData)
              }
            } catch (e) {
              console.error('Error fetching batch details:', e)
            }
          }

          try {
            const perf = data.coding_performance
            if (perf && typeof perf.overall_pct === 'number') {
              setCodingPerformancePct(perf.overall_pct)
            } else {
              const subs = await fetchCurrentUserProblemSubmissions()
              const allSubs = Array.isArray(subs) ? subs : []

              const sqlSubs = allSubs.filter((s: any) => {
                const pt = String(s.problem_id || s.problemType || '').toLowerCase()
                const topic = String(s.topic || '').toLowerCase()
                return pt.includes('sql') || topic.includes('sql')
              })

              const codingSubs = allSubs.filter((s: any) => {
                const pt = String(s.problem_id || s.problemType || '').toLowerCase()
                const topic = String(s.topic || '').toLowerCase()
                return pt.includes('coding') || topic.includes('coding')
              })

              const isSuccess = (status?: string) => {
                if (!status) return false
                const st = String(status).toLowerCase()
                return st.includes('pass') || st.includes('accept') || st.includes('complete') || st.includes('correct') || st.includes('passed')
              }

              const sqlTotal = sqlSubs.length
              const sqlSuccess = sqlSubs.filter((s: any) => isSuccess(s.status)).length
              const sqlPct = sqlTotal > 0 ? Math.round((sqlSuccess / sqlTotal) * 100) : 0

              const codingTotal = codingSubs.length
              const codingSuccess = codingSubs.filter((s: any) => isSuccess(s.status)).length
              const codingPct = codingTotal > 0 ? Math.round((codingSuccess / codingTotal) * 100) : 0

              const overall = Math.round((sqlPct + codingPct) / 2)
              setCodingPerformancePct(overall)
            }
          } catch (e) {
            console.error('Error loading problem submissions for profile:', e)
            setCodingPerformancePct(null)
          }
        }
      }
    } catch (error) {
      console.error('Error loading profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadUserData = async () => {
    try {
      const res = await apiFetch('/dashboard/')
      if (!res.ok) {
        console.error('Dashboard fetch failed', res.status)
        return
      }
      const payload = await res.json()
      console.debug('[profile] dashboard payload', payload)

      const interviewStatsResult = payload?.user_stats?.interviews ?? { total: 0, completed: 0, in_progress: 0 }
      setInterviewStats({
        total: interviewStatsResult.total,
        completed: interviewStatsResult.completed,
        inProgress: interviewStatsResult.in_progress
      })

      try {
        const allSubs = Array.isArray(payload?.problem_submissions) ? payload.problem_submissions : []

        const sqlSubs = allSubs.filter((s: any) => {
          const pt = String(s.problem_id || s.problemType || '').toLowerCase()
          const topic = String(s.topic || '').toLowerCase()
          return pt.includes('sql') || topic.includes('sql')
        })

        const codingSubs = allSubs.filter((s: any) => {
          const pt = String(s.problem_id || s.problemType || '').toLowerCase()
          const topic = String(s.topic || '').toLowerCase()
          return pt.includes('coding') || topic.includes('coding')
        })

        const isSuccess = (status?: string) => {
          if (!status) return false
          const st = String(status).toLowerCase()
          return st.includes('pass') || st.includes('accept') || st.includes('complete') || st.includes('correct') || st.includes('accept') || st.includes('passed')
        }

        const sqlTotal = sqlSubs.length
        const sqlSuccess = sqlSubs.filter((s: any) => isSuccess(s.status)).length
        const sqlPct = sqlTotal > 0 ? Math.round((sqlSuccess / sqlTotal) * 100) : 0

        const codingTotal = codingSubs.length
        const codingSuccess = codingSubs.filter((s: any) => isSuccess(s.status)).length
        const codingPct = codingTotal > 0 ? Math.round((codingSuccess / codingTotal) * 100) : 0

        const overall = Math.round((sqlPct + codingPct) / 2)
        setCodingPerformancePct(overall)
      } catch (e) {
        console.error('Error computing practice percentages', e)
        setCodingPerformancePct(null)
      }

      try {
        const feedbacks = Array.isArray(payload?.feedback) ? payload.feedback : []

        const parsed = feedbacks.map((f: any) => {
          try {
            return JSON.parse(f.feedback)
          } catch {
            return null
          }
        }).filter(Boolean)

        const scores = parsed
          .filter((f: any) => f.status === "completed")
          .map((f: any) => f.score || 0)

        const interviewAvg =
          scores.length > 0
            ? Math.round(scores.reduce((a: number, b: number) => a + b, 0) / scores.length)
            : 0

        setInterviewPerformancePct(interviewAvg)
      } catch (e) {
        console.error('Error computing interview average', e)
        setInterviewPerformancePct(null)
      }

    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Submitting form data:", formData)
    const success = await saveProfile(formData)
    if (success) {
      toast.success('Profile updated successfully!')
      setIsEditing(false)
    }
  }

  const calculateResumeScore = async () => {
    if (!hasData) {
      toast.error('Please complete your profile first')
      return
    }

    setIsScoring(true)
    try {
      const response = await apiFetch('/profile/score/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ profileData: formData })
      })

      if (response.ok) {
        const data = await response.json()
        setScoreData(data.scoreResult)
        toast.success('Resume scored successfully!')
      } else {
        toast.error('Failed to score resume')
      }
    } catch (error) {
      console.error('Error scoring resume:', error)
      toast.error('Error scoring resume')
    } finally {
      setIsScoring(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full flex justify-center items-center h-64 bg-[#F5F6FA] rounded-xl">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#6C3EF4]"></div>
      </div>
    )
  }

  const profileFields = ['summary', 'workExperience', 'projects', 'skills', 'education', 'certifications', 'batch']
  const hasData = profileFields.some(field => formData[field as keyof ProfileData] && typeof formData[field as keyof ProfileData] === 'string' && (formData[field as keyof ProfileData] as string).trim() !== '')

  const filledFields = profileFields.filter(field => formData[field as keyof ProfileData] && typeof formData[field as keyof ProfileData] === 'string' && (formData[field as keyof ProfileData] as string).trim() !== '').length
  const totalFields = 7 
  const progressPercentage = Math.round((filledFields / totalFields) * 100)

  // ---------------------------------------------------------------------------
  // ADMIN VIEW
  // ---------------------------------------------------------------------------
  if (userData?.role === 'admin' || userData?.role === 'batch_admin') {
    return (
      <div className='w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-white min-h-screen rounded-xl'>
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-[#F5F6FA] rounded-full flex items-center justify-center border border-[#E5E7EB]">
              <Shield className="w-8 h-8 text-[#6C3EF4]" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-[#1F2937]">
                {userData.name || userData.username}
              </h1>
              <div className="flex items-center gap-3 mt-2 text-[#6B7280] font-medium">
                <Badge variant="outline" className="capitalize text-[#6C3EF4] border-[#6C3EF4] bg-[#FFFFFF]">
                  {userData.role.replace('_', ' ')}
                </Badge>
                <span className="text-[#E5E7EB]">�</span>
                <span>{userData.email}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="pb-4 border-b border-[#F5F6FA]">
              <CardTitle className="flex items-center gap-2 text-lg text-[#1F2937]">
                <User className="w-5 h-5 text-[#6C3EF4]" />
                Account Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-6">
              <div>
                <Label className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Username</Label>
                <p className="font-medium text-[#1F2937] mt-1">{userData.username}</p>
              </div>
              <div>
                <Label className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Email Address</Label>
                <p className="font-medium text-[#1F2937] mt-1">{userData.email}</p>
              </div>
              <div>
                <Label className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Role</Label>
                <p className="font-medium text-[#1F2937] capitalize mt-1">
                  {userData.role.replace('_', ' ')}
                </p>
              </div>
              {(userData.batchName || userData.batch) && (
                <div>
                  <Label className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider">Assigned Batch</Label>
                  <p className="font-medium text-[#1F2937] mt-1">
                    {userData.batchName || userData.batch}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="pb-4 border-b border-[#F5F6FA]">
              <CardTitle className="flex items-center gap-2 text-lg text-[#1F2937]">
                <Lock className="w-5 h-5 text-[#6C3EF4]" />
                Security Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-[#1F2937]" htmlFor="admin-oldPassword">Current Password</Label>
                  <Input
                    id="admin-oldPassword"
                    type="password"
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[#1F2937]" htmlFor="admin-newPassword">New Password</Label>
                  <Input
                    id="admin-newPassword"
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF]"
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[#1F2937]" htmlFor="admin-confirmPassword">Confirm New Password</Label>
                  <Input
                    id="admin-confirmPassword"
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF]"
                    required
                  />
                </div>
                <div className="pt-4">
                  <Button
                    type="submit"
                    className="w-full bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm"
                    disabled={changingPassword}
                  >
                    <Lock className="w-4 h-4" />
                    {changingPassword ? 'Updating...' : 'Update Password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // READ VIEW
  // ---------------------------------------------------------------------------
  if (!isEditing && hasData) {
    return (
      <div className='w-full max-w-6xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-white min-h-screen rounded-xl'>
        {/* Header Section */}
        <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-[#1F2937]">Profile Dashboard</h1>
              <p className="text-[#6B7280] text-base mt-2">Manage your professional identity and track your growth.</p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setIsEditing(true)}
                className='bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium rounded-lg px-6 py-2.5 transition-all shadow-sm flex items-center gap-2'
              >
                <Edit3 className="w-4 h-4" /> Edit Profile
              </Button>
            </div>
          </div>
        </div>

        {/* Batch Information Card */}
        {batchDetails && (
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1">
                  <div className="p-3 bg-[#F5F6FA] rounded-xl shrink-0 border border-[#E5E7EB]">
                    <GraduationCap className="w-6 h-6 text-[#6C3EF4]" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-[#1F2937] mb-1">
                      {batchDetails.name}
                    </h3>
                    {batchDetails.description && (
                      <p className="text-[#6B7280] text-sm mb-4 leading-relaxed">
                        {batchDetails.description}
                      </p>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {batchDetails.start_date && (
                        <div className="bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                          <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Start Date</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {new Date(batchDetails.start_date).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {batchDetails.end_date && (
                        <div className="bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                          <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1">End Date</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {new Date(batchDetails.end_date).toLocaleDateString()}
                          </p>
                        </div>
                      )}
                      {batchDetails.instructor && (
                        <div className="bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                          <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Instructor</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {batchDetails.instructor}
                          </p>
                        </div>
                      )}
                      {batchDetails.batch_size && (
                        <div className="bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                          <p className="text-xs font-semibold text-[#6B7280] uppercase tracking-wider mb-1">Batch Size</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {batchDetails.batch_size} students
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Profile Health</p>
              <div className="flex items-end gap-2 mb-3">
                <span className="text-3xl font-bold text-[#1F2937]">{progressPercentage}%</span>
              </div>
              <div className="bg-[#F5F6FA] rounded-full h-2 w-full overflow-hidden border border-[#E5E7EB]">
                <div
                  className="bg-[#6C3EF4] h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Interviews</p>
                  <span className="text-3xl font-bold text-[#1F2937]">{interviewStats.total}</span>
                </div>
                <div className="p-2.5 bg-[#F5F6FA] rounded-xl text-[#6C3EF4] border border-[#E5E7EB]">
                  <Briefcase className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-[#6B7280] mt-3 font-medium">Total Conducted</p>
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Interview Perf</p>
                  <span className="text-3xl font-bold text-[#1F2937]">{interviewPerformancePct ?? 0}%</span>
                </div>
                <div className="p-2.5 bg-[#F5F6FA] rounded-xl text-[#6C3EF4] border border-[#E5E7EB]">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-[#6B7280] mt-3 font-medium">Average Score</p>
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mb-2">Coding Perf</p>
                  <span className="text-3xl font-bold text-[#1F2937]">{codingPerformancePct ?? 0}%</span>
                </div>
                <div className="p-2.5 bg-[#F5F6FA] rounded-xl text-[#6C3EF4] border border-[#E5E7EB]">
                  <Code className="w-5 h-5" />
                </div>
              </div>
              <p className="text-sm text-[#6B7280] mt-3 font-medium">Average Success</p>
            </CardContent>
          </Card>
        </div>

        {/* Resume Score Section */}
        {scoreData ? (
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="pb-0 pt-6 px-8 flex flex-row items-center justify-between">
              <CardTitle className="text-xl text-[#1F2937]">Resume Strength Analysis</CardTitle>
              <Button variant="ghost" onClick={() => setScoreData(null)} className="text-[#6B7280] hover:text-[#1F2937] hover:bg-[#F5F6FA] font-medium border border-transparent hover:border-[#E5E7EB] rounded-lg">
                Close Detailed View
              </Button>
            </CardHeader>
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-8 border-b border-[#F5F6FA] pb-8">
                <div className="text-center md:text-left flex-shrink-0">
                  <p className="text-5xl font-extrabold text-[#6C3EF4]">{scoreData.score}</p>
                  <p className="text-sm font-medium text-[#6B7280] uppercase tracking-wider mt-1">out of {scoreData.maxScore}</p>
                </div>
                <div className="flex-1 w-full">
                  <div className="w-full bg-[#F5F6FA] rounded-full h-3 mb-3 border border-[#E5E7EB]">
                    <div
                      className="bg-[#6C3EF4] h-full rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${(scoreData.score / scoreData.maxScore) * 100}%` }}
                    />
                  </div>
                  <p className="text-[#1F2937] text-sm leading-relaxed">{scoreData.analysis}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                <div className="bg-[#F5F6FA] p-6 rounded-xl border border-[#E5E7EB]">
                  <h4 className="font-bold text-[#1F2937] flex items-center gap-2 mb-4">
                    <span className="w-2 h-2 rounded-full bg-[#6C3EF4]" />
                    Key Strengths
                  </h4>
                  <ul className="space-y-2">
                    {scoreData.strengths.map((strength, index) => (
                      <li key={index} className="text-[#6B7280] text-sm flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 mt-0.5 text-[#6C3EF4] flex-shrink-0" />
                        <span>{strength}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="bg-[#FFFFFF] p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
                  <h4 className="font-bold text-[#1F2937] flex items-center gap-2 mb-4">
                    <span className="w-2 h-2 rounded-full bg-[#1F2937]" />
                    Areas to Improve
                  </h4>
                  <ul className="space-y-2">
                    {scoreData.weaknesses.map((weakness, index) => (
                      <li key={index} className="text-[#6B7280] text-sm flex items-start gap-2">
                        <ChevronRight className="w-4 h-4 mt-0.5 text-[#1F2937] flex-shrink-0" />
                        <span>{weakness}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-[#1F2937] mb-4">Actionable Recommendations</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {scoreData.recommendations.map((recommendation, index) => (
                    <div key={index} className="p-4 border border-[#E5E7EB] rounded-xl bg-[#FFFFFF] shadow-sm text-sm text-[#6B7280] leading-relaxed">
                      {recommendation}
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardContent className="flex flex-col md:flex-row items-center justify-between p-8 gap-6">
              <div>
                <h3 className="text-xl font-bold text-[#1F2937]">AI Resume Analysis</h3>
                <p className="text-[#6B7280] text-sm mt-2 max-w-lg leading-relaxed">
                  Evaluate your profile against industry standards. Get a detailed score, strength analysis, and personalized recommendations to improve your visibility.
                </p>
              </div>
              <Button
                onClick={calculateResumeScore}
                disabled={isScoring}
                className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium px-8 py-2.5 rounded-lg transition-all shadow-sm flex items-center gap-2 whitespace-nowrap"
              >
                <Activity className="w-4 h-4" />
                {isScoring ? 'Analyzing Profile...' : 'Run Analysis'}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Structured Profile Display */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-[#1F2937] px-2 pt-4">Professional Details</h2>

          {formData.summary && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <User className="w-5 h-5 text-[#6C3EF4]" />
                  Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-[#6B7280] whitespace-pre-line leading-relaxed text-sm md:text-base">{formData.summary}</p>
              </CardContent>
            </Card>
          )}

          {formData.workExperience && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <Briefcase className="w-5 h-5 text-[#6C3EF4]" />
                  Experience
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                {formData.workExperience.split('\n\n').filter(exp => exp.trim()).map((experience, index) => (
                  <div key={index} className="pb-6 border-b border-[#F5F6FA] last:border-0 last:pb-0">
                    <div className="whitespace-pre-line text-[#1F2937] leading-relaxed">
                      {experience.trim().split('\n').map((line, i) => (
                        i === 0 ? <strong key={i} className="block text-lg mb-1">{line}</strong> : 
                        i === 1 ? <span key={i} className="block text-sm text-[#6C3EF4] font-medium mb-3">{line}</span> :
                        <span key={i} className="block text-[#6B7280] text-sm mb-1">{line}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {formData.projects && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <Code className="w-5 h-5 text-[#6C3EF4]" />
                  Projects
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 grid gap-6 grid-cols-1 lg:grid-cols-2">
                {formData.projects.split('\n\n').filter(project => project.trim()).map((project, index) => {
                  const lines = project.trim().split('\n');
                  const title = lines[0] || 'Untitled';
                  const description = lines.slice(1).join('\n').trim();

                  return (
                    <div key={index} className="p-5 border border-[#E5E7EB] rounded-xl bg-[#F5F6FA] hover:shadow-sm transition-shadow">
                      <h4 className="text-base font-bold text-[#1F2937] mb-2">{title}</h4>
                      {description && (
                        <p className="text-[#6B7280] whitespace-pre-line text-sm leading-relaxed">{description}</p>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}

          {formData.skills && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <Award className="w-5 h-5 text-[#6C3EF4]" />
                  Skills
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex flex-wrap gap-2.5">
                  {formData.skills.split(',').filter(skill => skill.trim()).map((skill, index) => (
                    <span key={index} className="px-4 py-1.5 bg-[#F5F6FA] text-[#1F2937] rounded-full text-sm font-medium border border-[#E5E7EB] shadow-sm hover:border-[#6C3EF4] transition-colors cursor-default">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {formData.education && (
              <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
                <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                  <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-[#6C3EF4]" />
                    Education
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-5">
                  {formData.education.split('\n\n').filter(edu => edu.trim()).map((education, index) => (
                    <div key={index} className="whitespace-pre-line text-[#6B7280] text-sm leading-relaxed">
                      {education.trim().split('\n').map((line, i) => (
                        i === 0 ? <strong key={i} className="block text-[#1F2937] text-base mb-1">{line}</strong> : <span key={i} className="block">{line}</span>
                      ))}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {formData.certifications && (
              <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
                <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                  <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                    <FileText className="w-5 h-5 text-[#6C3EF4]" />
                    Certifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <ul className="space-y-4">
                    {formData.certifications.split('\n').filter(cert => cert.trim()).map((certification, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm text-[#6B7280] bg-[#F5F6FA] p-3 rounded-xl border border-[#E5E7EB]">
                        <CheckCircle2 className="w-4 h-4 text-[#6C3EF4] mt-0.5 flex-shrink-0" />
                        <span className="font-medium text-[#1F2937]">{certification.trim()}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}
          </div>

          {formData.batch && !batchDetails && (
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-lg text-[#1F2937] flex items-center gap-2">
                  <GraduationCap className="w-5 h-5 text-[#6C3EF4]" />
                  Batch
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <p className="text-[#6B7280] whitespace-pre-line leading-relaxed text-sm bg-[#F5F6FA] p-4 rounded-xl border border-[#E5E7EB]">
                  {userData?.batch_name || formData.batch}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Change Password - Read View */}
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6 rounded-t-2xl">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#6C3EF4]" />
                Change Password
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handlePasswordChange} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="view-oldPassword">Current Password</Label>
                    <Input
                      id="view-oldPassword"
                      type="password"
                      value={passwords.oldPassword}
                      onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                      placeholder="��������"
                      className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF] shadow-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="view-newPassword">New Password</Label>
                    <Input
                      id="view-newPassword"
                      type="password"
                      value={passwords.newPassword}
                      onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                      placeholder="��������"
                      className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF] shadow-sm"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="view-confirmPassword">Confirm New Password</Label>
                    <Input
                      id="view-confirmPassword"
                      type="password"
                      value={passwords.confirmPassword}
                      onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                      placeholder="��������"
                      className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] bg-[#FFFFFF] shadow-sm"
                      required
                    />
                  </div>
                </div>
                <div className="pt-2 flex justify-end">
                  <Button
                    type="submit"
                    className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium rounded-lg transition-all flex items-center gap-2 px-6 shadow-sm w-full md:w-auto"
                    disabled={changingPassword}
                  >
                    <Lock className="w-4 h-4" />
                    {changingPassword ? 'Updating...' : 'Update Password'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // EDIT / ONBOARDING VIEW
  // ---------------------------------------------------------------------------
  return (
    <div className='w-full max-w-5xl mx-auto flex flex-col gap-6 p-4 md:p-8 bg-white min-h-screen rounded-xl'>
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 md:p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-[#1F2937]">
              {hasData ? 'Update Profile' : 'Setup Profile'}
            </h1>
            <p className="text-[#6B7280] text-base mt-2">Fill in your professional details to unlock personalized insights.</p>
          </div>
          <div className="hidden md:flex items-center justify-center">
            <img src={`/images/${encodeURIComponent('studentcap.png')}`} alt="student cap" className="w-24 h-24 md:w-24 md:h-24 object-contain" />
          </div>
        </div>
      </div>

      <Card className='bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl'>
        <CardHeader className="border-b border-[#F5F6FA] pb-4">
          <CardTitle className='text-lg text-[#1F2937] flex items-center gap-2'>
            <FileText className="w-5 h-5 text-[#6C3EF4]" />
            Smart Import
          </CardTitle>
        </CardHeader>
        <CardContent className='pt-6'>
          <Label htmlFor='rawProfile' className="text-sm font-semibold text-[#1F2937] mb-2 block uppercase tracking-wider">Paste Resume or LinkedIn Text</Label>
          <Textarea
            id='rawProfile'
            value={rawProfileText}
            onChange={(e) => setRawProfileText(e.target.value)}
            placeholder='Paste your raw resume text here. Our system will automatically categorize it into the right fields below...'
            rows={5}
            className='bg-[#F5F6FA] border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] resize-y rounded-xl mb-4 shadow-sm'
          />
          <div className="flex justify-end">
            <Button
              onClick={handleAIParsing}
              disabled={isParsing || !rawProfileText.trim()}
              className='bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium px-6 py-2.5 rounded-lg transition-all shadow-sm flex items-center gap-2'
            >
              <Sparkles className="w-4 h-4" />
              {isParsing ? 'Processing Details...' : 'Auto-Fill Fields'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className='space-y-6'>
        <div className="grid grid-cols-1 gap-6">
          
          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <GraduationCap className="w-4 h-4 text-[#6C3EF4]" /> Batch Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='batch'
                value={formData.batch || ''}
                onChange={handleChange}
                placeholder="Example: AI & Data Science Bootcamp 2024"
                rows={3}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <User className="w-4 h-4 text-[#6C3EF4]" /> Professional Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='summary'
                value={formData.summary || ''}
                onChange={handleChange}
                placeholder='A brief overview of your career, goals, and key highlights.'
                rows={4}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-[#6C3EF4]" /> Work Experience
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='workExperience'
                value={formData.workExperience || ''}
                onChange={handleChange}
                placeholder="Job Title at Company\nJan 2020 - Present\n� Responsibility one\n� Responsibility two\n\n(Separate roles with a blank line)"
                rows={6}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Code className="w-4 h-4 text-[#6C3EF4]" /> Projects
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='projects'
                value={formData.projects || ''}
                onChange={handleChange}
                placeholder="Project Name\n� Key feature or accomplishment\n� Tech stack used\n\n(Separate projects with a blank line)"
                rows={6}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Award className="w-4 h-4 text-[#6C3EF4]" /> Skills
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <Textarea
                name='skills'
                value={formData.skills || ''}
                onChange={handleChange}
                placeholder='React, TypeScript, Node.js, Python, AWS (Separate with commas)'
                rows={3}
                className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
              />
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#6C3EF4]" /> Education
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <Textarea
                  name='education'
                  value={formData.education || ''}
                  onChange={handleChange}
                  placeholder="Degree Name\nUniversity Name, Year\n� Relevant detail"
                  rows={5}
                  className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
                />
              </CardContent>
            </Card>

            <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
              <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
                <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#6C3EF4]" /> Certifications
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <Textarea
                  name='certifications'
                  value={formData.certifications || ''}
                  onChange={handleChange}
                  placeholder="AWS Solutions Architect (2023)\nScrum Master (2022)\n\n(One per line)"
                  rows={5}
                  className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm"
                />
              </CardContent>
            </Card>
          </div>

          <Card className="bg-[#FFFFFF] border border-[#E5E7EB] shadow-sm rounded-2xl overflow-hidden">
            <CardHeader className="bg-[#F5F6FA] border-b border-[#E5E7EB] py-4 px-6">
              <CardTitle className="text-base text-[#1F2937] flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#6C3EF4]" /> Change Password
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="edit-oldPassword">Current Password</Label>
                  <Input
                    id="edit-oldPassword"
                    type="password"
                    value={passwords.oldPassword}
                    onChange={(e) => setPasswords({ ...passwords, oldPassword: e.target.value })}
                    placeholder="��������"
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm bg-[#FFFFFF]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="edit-newPassword">New Password</Label>
                  <Input
                    id="edit-newPassword"
                    type="password"
                    value={passwords.newPassword}
                    onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                    placeholder="��������"
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm bg-[#FFFFFF]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[#1F2937] font-semibold text-xs uppercase tracking-wider" htmlFor="edit-confirmPassword">Confirm New Password</Label>
                  <Input
                    id="edit-confirmPassword"
                    type="password"
                    value={passwords.confirmPassword}
                    onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                    placeholder="��������"
                    className="border-[#E5E7EB] focus-visible:ring-[#6C3EF4] text-[#1F2937] shadow-sm bg-[#FFFFFF]"
                  />
                </div>
              </div>
              <div className="pt-4 flex justify-end">
                <Button
                  type="button"
                  onClick={handlePasswordChange}
                  className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium rounded-lg transition-all flex items-center gap-2 px-6 shadow-sm w-full md:w-auto"
                  disabled={changingPassword || !passwords.oldPassword || !passwords.newPassword}
                >
                  <Lock className="w-4 h-4" />
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="bg-[#FFFFFF] p-6 border border-[#E5E7EB] rounded-2xl shadow-md flex items-center justify-end gap-4 sticky bottom-6 z-10">
          {hasData && (
            <Button 
              type='button' 
              variant='outline' 
              onClick={() => setIsEditing(false)} 
              className="px-6 py-2.5 rounded-lg border-[#E5E7EB] text-[#1F2937] hover:text-[#1F2937] hover:bg-[#F5F6FA] transition-all font-medium"
            >
              Cancel
            </Button>
          )}
          <Button 
            type='submit' 
            className="bg-[#6C3EF4] hover:bg-[#5A32D6] text-white hover:text-white font-medium px-8 py-2.5 rounded-lg transition-all shadow-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            Save Profile
          </Button>
        </div>
      </form>
    </div>
  )
}



// --- DashboardTab.tsx ---










type DashboardHeaderProps = {
    completedInterViews: number,
    totalInterViews: number,
    userName?: string,
    completionPercentage?: number
}

const DashboardTabHeader = (props: DashboardHeaderProps) => {
    // Use the passed completionPercentage or default to 0
    const completionPercentage = props.completionPercentage ?? 0;
    
    return (
      <div className='flex gap-6 flex-col items-center md:items-start px-4 lg:px-0'>
        {/* The Welcome text has been removed from here */}
        
        <div className='flex w-full items-center md:flex-row flex-col gap-10 md:items-start justify-between mt-6'>

                <div className="flex justify-between items-center flex-col md:flex-row gap-2">
  {/* Interview */}
  <div className="flex z-10 gap-2 w-full flex-row md:flex-col justify-between items-center md:items-start">
    
    <h1 className='text-gray-900 dark:text-white'>Interview</h1>

    <div className="relative z-10 self-end w-[160px] md:w-[200px] bg-[#5a5f7a] dark:bg-[#4a4f5a] rounded-full overflow-hidden">

      {/* ✅ Animated Fill */}
      <div
        className="absolute top-0 left-0 h-full overflow-hidden transition-all duration-700 ease-out"
        style={{ width: `${completionPercentage}%` }}
      >
        <div className="w-full h-full bg-gradient-to-r from-blue-500 to-indigo-600 relative">

          {/* ✅ Moving slanted stripes */}
          <div className="absolute inset-0 bg-[repeating-linear-gradient(
            45deg,
            rgba(255,255,255,0.15) 0px,
            rgba(255,255,255,0.15) 6px,
            transparent 6px,
            transparent 12px
          )] animate-stripes"></div>

        </div>
      </div>

      {/* ✅ Percentage Text */}
      <div className="relative text-xl p-3 pl-5 text-white font-semibold drop-shadow-md">
        {completionPercentage}%
      </div>

    </div>
  </div>
</div>


                <div className='flex flex-wrap sm:flex-row justify-around items-center z-10 gap-12'>
                  <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/40 dark:bg-gray-800/40 border border-white/30 dark:border-gray-700 backdrop-blur-md shadow-md min-w-[120px]">
                    <span className='text-5xl md:text-6xl text-gray-900 dark:text-white'>{props.totalInterViews == 0 ? "00" : props.totalInterViews}</span>
                    <h2 className='text-sm text-gray-600 dark:text-gray-300 mt-1'>Interviews</h2>
                  </div>
                  <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/40 dark:bg-gray-800/40 border border-white/30 dark:border-gray-700 backdrop-blur-md shadow-md min-w-[120px]">
                    <span className='text-5xl md:text-6xl text-gray-900 dark:text-white'>{props.completedInterViews == 0 ? "00" : props.completedInterViews}</span>
                    <h2 className='text-sm text-gray-600 dark:text-gray-300 mt-1'>Completed Interviews</h2>
                  </div>
                </div>
            </div>
        </div>
    )
}



function InterviewProgressChart({ completedInterviews, inProgressInterviews }: { 
    completedInterviews: number, 
    inProgressInterviews: number 
}) {
    const hasData = completedInterviews > 0 || inProgressInterviews > 0;
    
    // Fallback data if everything is 0 to still show a beautiful empty chart
    const data = hasData ? [
        { name: "Completed", value: completedInterviews, color: "#10b981" }, // Emerald 500
        { name: "In Progress", value: inProgressInterviews, color: "#818cf8" }, // Indigo 400
    ] : [
        { name: "No Interviews", value: 1, color: "#e2e8f0" } // Slate 200
    ];

    return (
        <Card className="flex flex-col flex-1 h-[360px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
            <CardHeader className="pb-2 border-b border-gray-100 dark:border-gray-800/50">
                <CardTitle className="text-base font-bold text-gray-800 dark:text-gray-100">
                    Interview Progress Summary
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-6 relative">
                <div className="w-full h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={75}
                                outerRadius={95}
                                paddingAngle={hasData ? 5 : 0}
                                dataKey="value"
                                stroke="none"
                                cornerRadius={6}
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            {hasData && <RechartsTooltip 
                                cursor={{fill: 'transparent'}}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />}
                            <Legend 
                                verticalAlign="bottom" 
                                height={36}
                                iconType="circle"
                                formatter={(value) => <span className="text-sm font-medium text-gray-600 dark:text-gray-300 ml-1">{value}</span>}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}


const MOCK_DATA = [
    { type: "Problem Solving", value: 65 },
    { type: "System Design", value: 45 },
    { type: "Communication", value: 80 },
    { type: "Technical", value: 60 },
    { type: "Behavioral", value: 75 },
    { type: "Time Mgt", value: 50 },
]

function SkillsPerformanceChart({ ChartData }: any) {
    // Determine if we have valid real data to show
    const hasData = ChartData && Array.isArray(ChartData) && ChartData.length > 2;
    const dataToUse = hasData ? ChartData : MOCK_DATA;

    return (
        <Card className="flex flex-col flex-1 h-[360px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden relative">
            <CardHeader className="pb-2 border-b border-gray-100 dark:border-gray-800/50">
                <CardTitle className="text-base font-bold text-gray-800 dark:text-gray-100 flex justify-between items-center">
                    Skills Performance
                    {!hasData && <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-1 rounded uppercase tracking-wider">Demo Data</span>}
                </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col items-center justify-center p-6 relative">
                <div className="w-full h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={dataToUse}>
                            <PolarGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                            <PolarAngleAxis 
                                dataKey="type" 
                                tick={{ fill: '#64748b', fontSize: 11 }}
                            />
                            <Radar
                                name="Score"
                                dataKey="value"
                                stroke="#8b5cf6"
                                strokeWidth={2}
                                fill="#8b5cf6"
                                fillOpacity={0.4}
                            />
                            <RechartsTooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                
                {/* Optional overlay indicating data is a placeholder */}
                {!hasData && (
                    <div className="absolute inset-x-0 bottom-0 top-[60px] bg-white/20 dark:bg-gray-900/20 backdrop-blur-[1px] flex items-center justify-center rounded-b-2xl pointer-events-none">
                        <div className="bg-white/90 dark:bg-gray-800/90 px-4 py-2 rounded-full shadow-sm border border-gray-200 dark:border-gray-700">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Take interviews to see stats
                            </p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}


type LeaderboardUser = {
  id: string;
  name: string | null;
  image: string | null;
  totalScore: number;
};

function LeaderBoard({ leaderboard }: { leaderboard?: any[] }) {
  const [visibleIndex, setVisibleIndex] = useState(-1);
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);

  useEffect(() => {
  const delays = [300, 600, 900];
  delays.forEach((delay, i) => {
    setTimeout(() => {
      setVisibleIndex(i);
    }, delay);
  });

  fetchLeaderboardData();

}, []);  // ✅ REMOVE dependency

  const fetchLeaderboardData = async () => {
    try {
      const response = await apiFetch('/leaderboard/');
      const data = await response.json();
      // Filter to students only, then take top 3
      const students = (data || [])
  .filter((u: any) => (u.role || '').toLowerCase() === 'student')
  .sort((a: any, b: any) =>
  ((b.total_score || 0) / (b.interview_count || 1)) -
  ((a.total_score || 0) / (a.interview_count || 1))
);

// ✅ get max score among all users
const maxScore = Math.max(...students.map((u: any) => u.total_score || 0), 1);

setLeaderboardData(
  students.slice(0, 3).map((u: any) => {
    const avgScore =
      (u.total_score || 0) / (u.interview_count || 1);

    return {
      id: String(u.id ?? ''),
      name: u.name ?? u.first_name ?? u.username ?? null,
      image: u.image ?? null,
      totalScore: Math.round(avgScore)   // ✅ average
    };
  })
);
    } catch (error) {
      console.error('Error fetching leaderboard data:', error);
      setLeaderboardData([]);
    }
  };

  // Convert leaderboard data to the format expected by the UI
  const getItemsFromLeaderboardData = () => {
    return leaderboardData.map((user, index) => {
      // Medal images based on ranking
      let imagepath = '';
      switch (index) {
        case 0: imagepath = 'gold-medal.png'; break;
        case 1: imagepath = 'silver-medal.png'; break;
        case 2: imagepath = 'bronze-medal.png'; break;
      }

      // Background colors based on ranking
      let bg = '#e7e9fb';
      switch (index) {
        case 0: bg = '#1d243c'; break;
        case 1: bg = '#5a5f7a'; break;
        case 2: bg = '#898da5'; break;
      }

      // Z-index and offsets for visual stacking
      let z = 'z-0';
      let offset = '';
      switch (index) {
        case 0: z = 'z-30'; break;
        case 1: z = 'z-20'; offset = '-mt-4'; break;
        case 2: z = 'z-10'; offset = '-mt-5'; break;
      }

      return {
        id: user.id,
        label: user.name || 'Anonymous',
        score: user.totalScore,
        image: user.image,
        bg,
        z,
        offset,
        imagepath
      };
    });
  };

  const items = getItemsFromLeaderboardData();

  return (
    <Card className="flex z-10 flex-col min-w-2xs min-h-[380px] h-full rounded-4xl select-none border border-white/30 dark:border-gray-700 bg-white/40 dark:bg-gray-800/40 backdrop-blur-md shadow-xl">
      <React.Fragment>
        <CardHeader className="items-center pb-0">
          <CardTitle className="student-heading text-gray-900 dark:text-white">Leader Boards</CardTitle>
        </CardHeader>
        <CardContent className="items-center flex justify-center flex-col px-8">
          {items.length > 0 ? (
            items.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className={`relative ${item.z} p-6 flex items-end flex-row rounded-4xl text-white text-xl transition-all duration-500 ease-out transform
                  ${item.offset}
                  ${visibleIndex >= index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
                `}
                style={{ backgroundColor: item.bg }}
              >
                <div className="w-10 h-10 mr-3 rounded-full overflow-hidden">
                  {item.image ? (
                    <img 
                      src={item.image} 
                      alt={`${item.label} avatar`} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/logo.png';
                      }}
                    />
                  ) : (
                    <div className="bg-gray-200 dark:bg-gray-600 border-2 border-dashed rounded-full w-full h-full flex items-center justify-center">
                      <span className="text-xs text-gray-500 dark:text-gray-400">?</span>
                    </div>
                  )}
                </div>
                <span className="p-2">{item.label}</span>
                <span className="p-2 font-bold">{item.score}%</span>
                <img src={`/${item.imagepath}`} className='self-end w-[50px] h-[50px]' alt={`${index + 1} place medal`} />
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400">
              No leaderboard data available yet. Complete coding or SQL problems to see rankings!
            </div>
          )}
        </CardContent>
      </React.Fragment>
    </Card>
  );
}



// AI-generated content functions
async function generateMotivationalQuote() {
  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Generate a short, inspiring motivational quote about perseverance, success, or personal growth. 
      Return ONLY the quote text and author, separated by a dash. 
      Format: "Quote text" - Author Name
      Keep it under 150 characters total.
      Make it relevant for someone preparing for job interviews or career development.`
    });
    return text.trim();
  } catch (error) {
    // Fallback quotes
    const fallbackQuotes = [
      '"Success is not final, failure is not fatal: It is the courage to continue that counts." - Winston Churchill',
      '"The only way to do great work is to love what you do." - Steve Jobs',
      '"Believe you can and you\'re halfway there." - Theodore Roosevelt',
      '"The future belongs to those who believe in the beauty of their dreams." - Eleanor Roosevelt'
    ];
    return fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
  }
}

async function generateSkillTips(weakSkills: string[]) {
  if (weakSkills.length === 0) return null;
  
  try {
    const { text } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Generate 2-3 specific, actionable tips for improving these interview skills: ${weakSkills.join(', ')}.
      
      CRITICAL: Return ONLY a valid JSON array of strings. No markdown, no code blocks, no extra text.
      Each tip should be concise (under 100 characters) and focus on practical advice for job interviews.
      
      Example output: ["Practice explaining your thought process out loud", "Use the STAR method for behavioral questions"]
      
      Do not include any text before or after the JSON array.`
    });
    
    // Clean the response - remove any markdown code blocks or extra text
    let cleanText = text.trim();
    
    // Remove markdown code blocks if present
    if (cleanText.includes('```json')) {
      cleanText = cleanText.split('```json')[1]?.split('```')[0]?.trim() || cleanText;
    } else if (cleanText.includes('```')) {
      cleanText = cleanText.split('```')[1]?.split('```')[0]?.trim() || cleanText;
    }
    
    // Try to find JSON array in the text
    const jsonMatch = cleanText.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      cleanText = jsonMatch[0];
    }
    
    try {
      const parsed = JSON.parse(cleanText);
      if (Array.isArray(parsed)) {
        return parsed.filter(tip => typeof tip === 'string' && tip.trim().length > 0).slice(0, 3);
      }
    } catch {
      // If parsing fails, try to extract individual tips
      const lines = cleanText.split('\n').map(line => line.trim())
        .filter(line => line.length > 0 && !line.startsWith('??') && !line.startsWith('-') && !line.startsWith('�'))
        .filter(line => line.length < 150) // Reasonable tip length
        .slice(0, 3);
      
      return lines.length > 0 ? lines : null;
    }
  } catch (error) {
    // Fallback tips based on skills
    const fallbackTips: { [key: string]: string[] } = {
      'Problem Solving': ['Break down complex problems into smaller steps', 'Practice algorithmic thinking daily'],
      'System Design': ['Study common design patterns and architectures', 'Practice explaining system trade-offs'],
      'Communication Skills': ['Practice speaking clearly and confidently', 'Record yourself answering questions'],
      'Technical Accuracy': ['Review fundamental concepts regularly', 'Explain concepts in simple terms'],
      'Behavioral Responses': ['Use the STAR method for all responses', 'Prepare stories from your experience'],
      'Time Management': ['Practice under time constraints', 'Prioritize key points in responses']
    };
    
    const tips: string[] = [];
    weakSkills.forEach(skill => {
      const skillTips = fallbackTips[skill] || ['Focus on consistent practice'];
      tips.push(...skillTips.slice(0, 1)); // Take 1 tip per skill
    });
    
    return tips.slice(0, 3);
  }
}

const DashboardTab = () => {
  const [Data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [motivationalQuote, setMotivationalQuote] = useState<string>("");
  const [skillTips, setSkillTips] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const currentUser = await getCurrentUser()
        if (!currentUser?.id) {
          setData(null)
          return
        }

        const res = await apiFetch('/dashboard/')
        if (!res.ok) {
          console.error('Failed to fetch dashboard bundle', res.status)
          setData(null)
          return
        }
        const bundle = await res.json()
        console.debug('[dashboard] dashboard payload', bundle)

        const normalizedData = {
          user: {
            ...currentUser,
            ...bundle.user,
            name: bundle.user?.name || currentUser?.name || 'User',
          },
          interviews: Array.isArray(bundle.interviews) ? bundle.interviews : [],
          feedBack: Array.isArray(bundle.feedback) ? bundle.feedback : [],
          problemSubmissions: Array.isArray(bundle.problem_submissions) ? bundle.problem_submissions : [],
          stats: bundle.user_stats || {},
          leaderboard: Array.isArray(bundle.leaderboard) ? bundle.leaderboard : [],
        }

        setData(normalizedData)
      } catch (error) {
        console.error('Error fetching data:', error);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (Data) {
      console.log("FEEDBACK DATA:", Data?.feedBack)
      // Generate AI content on client
      generateMotivationalQuote().then(setMotivationalQuote);
      const weakSkills = getWeakestSkills();
      if (weakSkills.length > 0) {
        generateSkillTips(weakSkills).then(tips => setSkillTips(tips || []));
      }
    }
  }, [Data]);

  if (loading) {
    return <Loader />;
  }
  
  const parsedFeedback = Data?.feedBack?.map((f: any) => {
    try {
      return JSON.parse(f.feedback);
    } catch {
      return {};
    }
  }) || [];
  
  const totalInterViews = Data?.interviews?.length || 0;

  const completedInterViews =
    parsedFeedback.filter((f: any) => f.status === "completed").length;

  const inProgressInterViews =
    totalInterViews - completedInterViews;
    
  // Calculate completion percentage based on average feedback score
  const completionPercentage: number =
    parsedFeedback.length > 0
      ? Math.round(
          parsedFeedback.reduce((sum: number, f: any) => sum + (f.score || 0), 0) /
          parsedFeedback.length
        )
      : 0;

  const chartData = parsedFeedback.map((f: any, i: number) => ({
    type: `Interview ${i + 1}`,
    value: f.score || 0,
  }));

  // Get weakest skills for development suggestions
  const getWeakestSkills = () => {
    if (!chartData || chartData.length === 0) return [];
    
    return chartData
      .filter((skill: any) => skill.value < 50)
      .sort((a: any, b: any) => a.value - b.value)
      .map((skill: any) => skill.type)
      .slice(0, 3) 
  };

  const weakestSkills = getWeakestSkills();

  // Calculate submission streak data
  const calculateStreakData = () => {
    if (!Data?.problemSubmissions) return { currentStreak: 0, longestStreak: 0, submissionDates: [], submissionCounts: {} };

    // Get problem submissions with their submission dates
    const problemSubmissions = Data.problemSubmissions || [];
    const problemDates = problemSubmissions
      .map((submission: any) => new Date(submission.submitted_at || submission.created_at))
      .filter((date: Date) => !isNaN(date.getTime()));

    if (problemDates.length === 0) return { currentStreak: 0, longestStreak: 0, submissionDates: [], submissionCounts: {} };

    // Create submission count map
    const submissionCounts: { [key: string]: number } = {};
    problemDates.forEach((date: Date) => {
      const dateStr = date.toISOString().split('T')[0];
      submissionCounts[dateStr] = (submissionCounts[dateStr] || 0) + 1;
    });

    // Get unique days with submissions
    const uniqueDays = Object.keys(submissionCounts)
      .map(dateStr => new Date(dateStr))
      .sort((a, b) => a.getTime() - b.getTime());

    // Calculate current streak (consecutive days from today backwards)
    let currentStreak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let checkDate = new Date(today);

    // loop from last (latest date)
    for (let i = uniqueDays.length - 1; i >= 0; i--) {
      const day = new Date(uniqueDays[i]);
      day.setHours(0, 0, 0, 0);

      if (day.getTime() === checkDate.getTime()) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else if (day < checkDate) {
        break;
      }
    }

    // Calculate longest streak
    let longestStreak = 0;
    let tempStreak = 1;
    
    for (let i = 1; i < uniqueDays.length; i++) {
      const prevDay = new Date(uniqueDays[i - 1]);
      const currentDay = new Date(uniqueDays[i]);
      const diffTime = prevDay.getTime() - currentDay.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    return { currentStreak, longestStreak, submissionDates: uniqueDays, submissionCounts };
  };

  const streakData = calculateStreakData();

  return (
    <Suspense fallback={<Loader />}>
       <div className='w-full flex flex-col gap-5'>
        <div>
          <DashboardTabHeader 
            completedInterViews={completedInterViews} 
            totalInterViews={totalInterViews} 
            userName={Data?.user?.name ?? ''}
            completionPercentage={completionPercentage}
          />
        </div>

        <div className='grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch'>
          <InterviewProgressChart 
            completedInterviews={completedInterViews}
            inProgressInterviews={inProgressInterViews} 
          />
          <SkillsPerformanceChart ChartData={chartData} />
          <LeaderBoard leaderboard={Data?.leaderboard} />
        </div>

        {/* Motivational Quote Section */}
        <div className="relative overflow-hidden bg-gradient-to-r from-[#f8f9ff] to-[#f3f5ff] dark:from-indigo-950/20 dark:to-purple-950/20 rounded-2xl p-5 border border-indigo-50 dark:border-indigo-800/30 shadow-[0_2px_10px_-3px_rgba(0,0,0,0.05)] transition-all duration-300 hover:shadow-md hover:-translate-y-1 group flex items-center gap-5 min-h-[90px]">
          
          {/* Background Mountain Graphic */}
          <div className="absolute right-0 bottom-0 h-full w-[70%] sm:w-[400px] pointer-events-none select-none z-0">
            <svg viewBox="0 0 400 100" className="absolute right-0 bottom-0 h-full w-full object-cover object-right-bottom opacity-100 dark:opacity-50" preserveAspectRatio="none">
              <defs>
                <linearGradient id="mountainFade" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="20%" stopColor="#e0e7ff" stopOpacity="0.5" />
                  <stop offset="100%" stopColor="#c7d2fe" stopOpacity="0.9" />
                </linearGradient>
                <linearGradient id="mountainFadeFront" x1="0%" y1="0%" x2="100%" y2="0%">
                   <stop offset="0%" stopColor="transparent" />
                   <stop offset="30%" stopColor="#c7d2fe" stopOpacity="0.7" />
                   <stop offset="100%" stopColor="#a5b4fc" stopOpacity="1" />
                </linearGradient>
              </defs>
              
              {/* Back Peak (Lowered) */}
              <path d="M140,100 L250,55 L360,100 Z" fill="url(#mountainFade)" />
              {/* Middle Peak (Lowered) */}
              <path d="M210,100 L295,65 L380,100 Z" fill="url(#mountainFade)" />
              {/* Front Peak with Flag (Lowered & corrected) */}
              <path d="M280,100 L340,45 L400,100 Z" fill="url(#mountainFadeFront)" />
              
              {/* Flag Pole (Adjusted to new peak) */}
              <line x1="340" y1="45" x2="340" y2="25" stroke="#818cf8" strokeWidth="2.5" />
              {/* Flag (Adjusted to new pole height) */}
              <path d="M340,25 L355,30 L340,35 Z" fill="#6366f1" />
            </svg>
          </div>

          {/* Quote Icon */}
          <div className="relative z-10 flex-shrink-0 w-12 h-12 bg-[#ebefff] dark:bg-indigo-900/60 rounded-full flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-indigo-700 dark:text-indigo-400">
              <path d="M9.983 3V11H5.483C5.483 13.761 7.722 16 10.483 16V20C5.513 20 1.483 15.971 1.483 11V3H9.983ZM20.983 3V11H16.483C16.483 13.761 18.722 16 21.483 16V20C16.513 20 12.483 15.971 12.483 11V3H20.983Z" fill="currentColor"/>
            </svg>
          </div>

          {/* Text Content */}
          <div className="relative z-10 flex-1 pr-16 sm:pr-40">
            <h3 className="text-base font-semibold text-[#1e293b] dark:text-white mb-1">Keep Pushing Forward!</h3>
            <p className="text-sm text-[#64748b] dark:text-slate-400 italic">
              {motivationalQuote || "Loading..."}
            </p>
          </div>
        </div>

        {/* Skills Development Section */}
        {weakestSkills.length > 0 && (
          <div className="bg-linear-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl p-6 border border-green-100 dark:border-green-800/50">
            <div className="mb-4">
              <h3 className="font-semibold text-gray-800 dark:text-white">Today's Skills to Develop</h3>
            </div>
            <div className="space-y-2">
              {weakestSkills.map((skill: string, index: number) => (
                <div key={skill} className="flex items-center gap-3 bg-white/60 dark:bg-gray-800/60 rounded-lg p-3">
                  <div className="w-6 h-6 bg-green-100 dark:bg-green-900/50 rounded-full flex items-center justify-center text-xs font-semibold text-green-700 dark:text-green-300">
                    {index + 1}
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {skill}
                  </span>
                  <div className="ml-auto text-xs text-gray-500 dark:text-gray-400">
                    Focus Area
                  </div>
                </div>
              ))}
            </div>
            {skillTips && skillTips.length > 0 && (
              <div className="mt-4">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">?? Quick Tips:</h4>
                <ul className="space-y-1">
                  {skillTips.map((tip: string, index: number) => (
                    <li key={index} className="text-xs text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <span className="text-green-600 dark:text-green-400 mt-1">�</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-4 text-xs text-gray-600 dark:text-gray-400">
              <span>Practice these skills in your next interview to improve your overall performance!</span>
            </div>
          </div>
        )}

        {/* Improved Submission Streak Section */}
        <div className="bg-white dark:bg-[#0f172a] rounded-2xl p-6 md:p-8 border border-gray-100 dark:border-gray-800 shadow-sm relative overflow-hidden group">
          {/* Decorative background glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none transition-opacity duration-700 group-hover:bg-emerald-500/10"></div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 relative z-10">
            <div>
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                </svg>
                Submission Activity
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Track your consistency and practice history</p>
            </div>
            <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1.5 rounded-full border border-emerald-100 dark:border-emerald-800/50 shadow-sm w-fit">
              Current Year
            </div>
          </div>
          
          {/* Enhanced Streak Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 relative z-10">
            {/* Current Streak Card */}
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-800/80 dark:to-gray-800/40 p-5 rounded-2xl border border-orange-100 dark:border-gray-700/60 flex items-center gap-5 transition-transform hover:scale-[1.02] duration-300">
              <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-900 shadow-sm flex items-center justify-center">
                <span className="text-2xl animate-pulse">??</span>
              </div>
              <div>
                <div className="text-3xl font-extrabold text-orange-600 dark:text-orange-400 leading-tight">{streakData.currentStreak}</div>
                <div className="text-xs font-bold text-orange-800/50 dark:text-orange-300/60 uppercase tracking-wider mt-0.5">Current Streak</div>
              </div>
            </div>

            {/* Longest Streak Card */}
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-800/80 dark:to-gray-800/40 p-5 rounded-2xl border border-emerald-100 dark:border-gray-700/60 flex items-center gap-5 transition-transform hover:scale-[1.02] duration-300">
              <div className="w-14 h-14 rounded-full bg-white dark:bg-gray-900 shadow-sm flex items-center justify-center">
                <span className="text-2xl">??</span>
              </div>
              <div>
                <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 leading-tight">{streakData.longestStreak}</div>
                <div className="text-xs font-bold text-emerald-800/50 dark:text-emerald-300/60 uppercase tracking-wider mt-0.5">Longest Streak</div>
              </div>
            </div>
          </div>
          
          {/* GitHub-style Contribution Calendar */}
          <div className="bg-gray-50/50 dark:bg-gray-900/50 rounded-xl p-5 md:p-6 border border-gray-100 dark:border-gray-800 overflow-hidden relative z-10">
            <div className="overflow-x-auto pb-4 custom-scrollbar">
              <div className="min-w-[750px] pr-4">
                
                {/* Month labels */}
                <div className="relative text-[11px] font-medium text-gray-500 dark:text-gray-400 mb-2 h-4 w-full">
                  {(() => {
                    const currentYear = new Date().getFullYear();
                    const startDate = new Date(currentYear, 0, 1);
                    const endDate = new Date(currentYear, 11, 31);
                    
                    const months: { name: string; position: number }[] = [];
                    
                    for (let month = 0; month < 12; month++) {
                      const monthDate = new Date(currentYear, month, 1);
                      const daysFromStart = Math.floor((monthDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
                      const weekNumber = Math.floor(daysFromStart / 7);
                      const positionPercent = (weekNumber / 53) * 100;
                      
                      months.push({
                        name: monthDate.toLocaleDateString('en-US', { month: 'short' }),
                        position: positionPercent
                      });
                    }
                    
                    return months.map((month, index) => (
                      <span 
                        key={`${month.name}-${index}`} 
                        className="absolute text-center"
                        style={{ 
                          left: `${month.position}%`,
                        }}
                      >
                        {month.name}
                      </span>
                    ));
                  })()}
                </div>
                
                {/* Calendar Grid Container */}
                <div className="flex gap-2">
                  
                  {/* Day of Week Labels */}
                  <div className="flex flex-col justify-between text-[10px] text-gray-400 dark:text-gray-500 font-medium py-1">
                    <span></span>
                    <span>Mon</span>
                    <span></span>
                    <span>Wed</span>
                    <span></span>
                    <span>Fri</span>
                    <span></span>
                  </div>

                  {/* Grid squares mapping exactly as original logic but customized styling */}
                  <div className="grid gap-[3px] flex-1" style={{ gridTemplateColumns: 'repeat(53, minmax(0, 1fr))' }}>
                    {(() => {
                      const currentYear = new Date().getFullYear();
                      const startDate = new Date(currentYear, 0, 1);
                      const endDate = new Date(currentYear, 11, 31);
                      const totalDays = Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
                      
                      const days = [];
                      for (let dow = 0; dow < 7; dow++) {
                        for (let w = 0; w < 53; w++) {
                          const d = w * 7 + dow;
                          if (d < totalDays) {
                            days.push({ id: d, valid: true });
                          } else {
                            days.push({ id: d, valid: false });
                          }
                        }
                      }
                      
                      return days.map((dayItem) => {
                        if (!dayItem.valid) {
                          return <div key={`empty-${dayItem.id}`} className="w-full aspect-square"></div>;
                        }

                        const d = dayItem.id;
                        const date = new Date(startDate);
                        date.setDate(startDate.getDate() + d);
                        const dateStr = date.toISOString().split('T')[0];
                        const submissionCount = streakData.submissionCounts[dateStr] || 0;
                        
                        // Dynamic styling based on activity intensity
                        let boxClass = "bg-gray-100 dark:bg-gray-800 border-gray-200/50 dark:border-gray-700/50"; 
                        
                        if (submissionCount > 0) {
                          if (submissionCount === 1) boxClass = "bg-emerald-200 dark:bg-emerald-900/60 border-emerald-300/30 dark:border-emerald-800/30";
                          else if (submissionCount === 2) boxClass = "bg-emerald-400 dark:bg-emerald-700/80 border-emerald-500/30 dark:border-emerald-600/30";
                          else if (submissionCount === 3) boxClass = "bg-emerald-500 dark:bg-emerald-500 border-emerald-600/30 dark:border-emerald-400/30";
                          else boxClass = "bg-emerald-600 dark:bg-emerald-400 border-emerald-700/30 dark:border-emerald-300/30 shadow-[0_0_8px_rgba(16,185,129,0.4)]";
                        }
                        
                        return (
                          <div
                            key={d}
                            className={`w-full aspect-square rounded-[3px] border transition-all duration-300 cursor-pointer hover:scale-125 hover:z-10 hover:ring-2 hover:ring-emerald-400/50 hover:ring-offset-1 dark:hover:ring-offset-gray-900 ${boxClass}`}
                            title={`${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}\n${submissionCount} submission${submissionCount !== 1 ? 's' : ''}`}
                          />
                        );
                      });
                    })()}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Elegant Legend */}
            <div className="flex items-center justify-end text-[11px] font-medium text-gray-500 dark:text-gray-400 mt-5 pt-3 border-t border-gray-200/60 dark:border-gray-700/50">
              <div className="flex items-center gap-2">
                <span>Less</span>
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-[2px] bg-gray-100 dark:bg-gray-800 border border-gray-200/50 dark:border-gray-700/50"></div>
                  <div className="w-3 h-3 rounded-[2px] bg-emerald-200 dark:bg-emerald-900/60 border border-emerald-300/30 dark:border-emerald-800/30"></div>
                  <div className="w-3 h-3 rounded-[2px] bg-emerald-400 dark:bg-emerald-700/80 border border-emerald-500/30 dark:border-emerald-600/30"></div>
                  <div className="w-3 h-3 rounded-[2px] bg-emerald-500 dark:bg-emerald-500 border border-emerald-600/30 dark:border-emerald-400/30"></div>
                  <div className="w-3 h-3 rounded-[2px] bg-emerald-600 dark:bg-emerald-400 border border-emerald-700/30 dark:border-emerald-300/30"></div>
                </div>
                <span>More</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Suspense>
  )
}



// --- Main Dashboard ---

const StudentDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const allowedTabs = useMemo(
  () => new Set([
    'dashboard',
    'attend_interview',
    'learn_practice',
    'interview_history',
    'jobs',
    'applications',
    'complete_profile'
  ]),
  []
)

  const activeTab = useMemo(() => {
    const requestedTab = searchParams.get('tab') || 'dashboard'
    return allowedTabs.has(requestedTab) ? requestedTab : 'dashboard'
  }, [allowedTabs, searchParams])

  const handleTabChange = (value: string) => {
    setSearchParams({ tab: value }, { replace: true })
  }

  return (
    <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
      <TabsContent value="dashboard">
        <DashboardTab />
      </TabsContent>
      <TabsContent value="attend_interview">
        <MockInterviewTab />
      </TabsContent>
      <TabsContent value="learn_practice">
        <LearnPracticeTab />
      </TabsContent>
      <TabsContent value="interview_history">
        <InterviewHistory />
      </TabsContent>
      <TabsContent value="jobs">
        <StudentJobs />
      </TabsContent>

      <TabsContent value="applications">
        <StudentMyApplications />
      </TabsContent>
      <TabsContent value="complete_profile">
        <CompleteProfileTab />
      </TabsContent>
    </Tabs>
  )
}



export default StudentDashboard;
