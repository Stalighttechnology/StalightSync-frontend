'use client';

import React from 'react';
import { CheckCircle, Trophy, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeys } from '@/hooks/react-query/keys';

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

export default InterviewCompletionPopup;
