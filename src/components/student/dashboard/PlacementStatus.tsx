'use client';

import React, { useState } from 'react';
import { CheckCircle, AlertCircle, Clock, TrendingUp } from 'lucide-react';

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

export default PlacementStatus;
