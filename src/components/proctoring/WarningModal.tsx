/**
 * WarningModal Component
 * Displays interview violations and warnings to the user
 */

import React from 'react';
import {
  AlertCircle,
  Eye,
  Copy,
  Zap,
  Monitor,
  X,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ViolationState } from './types';
import { getViolationSummary, getViolationLevel } from './violationTracker';

interface WarningModalProps {
  isOpen: boolean;
  violations: ViolationState;
  onClose: () => void;
  onContinue?: () => void;
  showDetails?: boolean;
}

const ViolationIcon: React.FC<{ type: string }> = ({ type }) => {
  const iconProps = { className: 'w-4 h-4' };

  switch (type) {
    case 'TAB_SWITCH':
      return <Eye {...iconProps} className="w-4 h-4 text-blue-500" />;
    case 'WINDOW_BLUR':
      return <Monitor {...iconProps} className="w-4 h-4 text-amber-500" />;
    case 'COPY_ATTEMPT':
    case 'PASTE_ATTEMPT':
      return <Copy {...iconProps} className="w-4 h-4 text-red-500" />;
    case 'FULLSCREEN_EXIT':
      return <Zap {...iconProps} className="w-4 h-4 text-purple-500" />;
    case 'DEVELOPER_TOOLS':
      return <AlertCircle {...iconProps} className="w-4 h-4 text-red-600" />;
    default:
      return <AlertCircle {...iconProps} className="w-4 h-4 text-gray-500" />;
  }
};

const getLevelColor = (level: 'none' | 'low' | 'moderate' | 'high' | 'critical'): string => {
  switch (level) {
    case 'none':
      return 'text-green-600';
    case 'low':
      return 'text-blue-600';
    case 'moderate':
      return 'text-amber-600';
    case 'high':
      return 'text-orange-600';
    case 'critical':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
};

const getLevelBgColor = (level: 'none' | 'low' | 'moderate' | 'high' | 'critical'): string => {
  switch (level) {
    case 'none':
      return 'bg-green-50 border-green-200';
    case 'low':
      return 'bg-blue-50 border-blue-200';
    case 'moderate':
      return 'bg-amber-50 border-amber-200';
    case 'high':
      return 'bg-orange-50 border-orange-200';
    case 'critical':
      return 'bg-red-50 border-red-200';
    default:
      return 'bg-gray-50 border-gray-200';
  }
};

export const WarningModal: React.FC<WarningModalProps> = ({
  isOpen,
  violations,
  onClose,
  onContinue,
  showDetails = true,
}) => {
  const level = getViolationLevel(violations);
  const summary = getViolationSummary(violations);

  if (!isOpen) return null;

  return (
    <div className="fixed top-4 right-4 z-[9999] w-full max-w-[400px] animate-in slide-in-from-right-8 fade-in duration-300">
      <Card className="bg-white dark:bg-gray-800 border-amber-200 dark:border-amber-900/50 shadow-2xl overflow-hidden">
        <CardHeader className="pb-3 bg-amber-50/50 dark:bg-amber-900/10">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${getLevelBgColor(level)}`}>
              <AlertCircle className={`w-6 h-6 ${getLevelColor(level)}`} />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold text-amber-900 dark:text-amber-100">
                Monitoring Alert
              </CardTitle>
              <CardDescription className="text-xs mt-1 text-amber-700/80 dark:text-amber-200/80">
                Activity detected that may violate exam policies
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 pt-4">
          {/* Violation Summary */}
          <div className={`p-4 rounded-lg border ${getLevelBgColor(level)}`}>
            <div className="flex items-start gap-3">
              <Shield className={`w-5 h-5 mt-0.5 flex-shrink-0 ${getLevelColor(level)}`} />
              <div>
                <p className={`font-semibold ${getLevelColor(level)}`}>
                  {level === 'none'
                    ? 'No Violations'
                    : level === 'critical'
                    ? 'Critical Violations Detected'
                    : level === 'high'
                    ? 'High-Risk Activity Detected'
                    : 'Activity Detected'}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {summary}
                </p>
              </div>
            </div>
          </div>

          {/* Detailed Violation List */}
          {showDetails && violations.totalViolations > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Recent Activity:
              </p>
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 space-y-2 max-h-[200px] overflow-y-auto">
                {violations.violations.slice(-5).map((violation, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs">
                    <ViolationIcon type={violation.type} />
                    <span className="text-gray-700 dark:text-gray-300">
                      {violation.type.replace(/_/g, ' ').toLowerCase()}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400 ml-auto">
                      {new Date(violation.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Warning Message */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30 rounded-lg p-3">
            <p className="text-sm text-amber-900 dark:text-amber-200">
              ⚠️ Continued violations may result in interview disqualification. Please ensure you remain on this window throughout the interview.
            </p>
          </div>
        </CardContent>

        <div className="flex gap-3 justify-end bg-gray-50 dark:bg-gray-800/50 p-4 border-t border-gray-100 dark:border-gray-800">
          {onContinue && (
            <Button
              variant="outline"
              onClick={() => {
                onContinue();
                onClose();
              }}
              className="border-gray-300 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-700"
            >
              Continue
            </Button>
          )}
          <Button
            onClick={onClose}
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            Acknowledge
          </Button>
        </div>
      </Card>
    </div>
  );
};

export default WarningModal;
