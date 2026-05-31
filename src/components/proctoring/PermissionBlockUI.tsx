/**
 * PermissionBlockUI Component
 * Displayed when required permissions are not granted
 */

import React from 'react';
import {
  AlertCircle,
  Camera,
  Mic,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface PermissionBlockUIProps {
  missingPermissions: string[];
  onRetry: () => void;
  isLoading?: boolean;
}

export const PermissionBlockUI: React.FC<PermissionBlockUIProps> = ({
  missingPermissions,
  onRetry,
  isLoading = false,
}) => {
  const hasCamera = missingPermissions.includes('camera');
  const hasMicrophone = missingPermissions.includes('microphone');

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 p-4">
      <Card className="w-full max-w-md border-red-200 dark:border-red-900/30 shadow-lg">
        <CardHeader className="bg-red-50 dark:bg-red-900/10 border-b border-red-200 dark:border-red-900/30">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
              <Lock className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <CardTitle className="text-red-900 dark:text-red-200">
              Permissions Required
            </CardTitle>
          </div>
        </CardHeader>

        <CardContent className="pt-6 space-y-6">
          {/* Error Message */}
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900/30 rounded-lg p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-900 dark:text-red-200 text-sm">
                Interview Access Blocked
              </p>
              <p className="text-red-800 dark:text-red-300 text-xs mt-1">
                Your interview cannot proceed without the required permissions. Please grant access to continue.
              </p>
            </div>
          </div>

          {/* Required Permissions List */}
          <div className="space-y-3">
            <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">
              Required Permissions:
            </p>

            {hasCamera && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Camera className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    Camera Access
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    For interview monitoring
                  </p>
                </div>
                <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                  NOT GRANTED
                </span>
              </div>
            )}

            {hasMicrophone && (
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <Mic className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    Microphone Access
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    For interview monitoring
                  </p>
                </div>
                <span className="text-xs font-semibold text-red-600 dark:text-red-400">
                  NOT GRANTED
                </span>
              </div>
            )}
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900/30 rounded-lg p-4 space-y-2">
            <p className="font-semibold text-blue-900 dark:text-blue-200 text-sm flex items-center gap-2">
              <span>💡</span> How to Grant Permissions
            </p>
            <ol className="text-xs text-blue-900 dark:text-blue-200 space-y-1 list-decimal list-inside">
              <li>Look for a permissions popup when you click "Retry"</li>
              <li>Click "Allow" to grant access to your camera/microphone</li>
              <li>If the popup doesn't appear, check your browser settings</li>
            </ol>
          </div>

          {/* Retry Button */}
          <Button
            onClick={onRetry}
            disabled={isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800 text-white font-semibold h-10 rounded-lg flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Checking Permissions...
              </>
            ) : (
              <>
                Retry
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>

          {/* Alternative Help */}
          <p className="text-xs text-center text-gray-600 dark:text-gray-400">
            Having trouble? Check your browser's camera/microphone settings in the address bar.
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default PermissionBlockUI;
