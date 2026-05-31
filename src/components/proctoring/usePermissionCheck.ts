/**
 * usePermissionCheck Hook
 * Checks and requests camera/microphone permissions
 */

import { useState, useCallback, useEffect, useMemo } from 'react';
import { UsePermissionCheckReturn, PermissionStatus, MediaPermissions } from './types';

export const usePermissionCheck = (): UsePermissionCheckReturn => {
  const [permissions, setPermissions] = useState<MediaPermissions>({
    camera: PermissionStatus.PROMPT,
    microphone: PermissionStatus.PROMPT,
  });
  const [isChecking, setIsChecking] = useState(false);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);

  const stopMediaStream = useCallback(() => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }
  }, [mediaStream]);

  /**
   * Check current permission status using the Permissions API
   */
  const checkPermissions = useCallback(
    async (requireCamera: boolean, requireMicrophone: boolean): Promise<boolean> => {
      if (!navigator.permissions) {
        // Fallback if Permissions API not available
        console.warn('Permissions API not available');
        return true;
      }

      setIsChecking(true);
      const statusMap: MediaPermissions = {
        camera: PermissionStatus.PROMPT,
        microphone: PermissionStatus.PROMPT,
      };

      try {
        // Check camera permission
        if (requireCamera) {
          try {
            const cameraStatus = await navigator.permissions.query({ name: 'camera' as any });
            statusMap.camera = cameraStatus.state as PermissionStatus;
          } catch (err) {
            console.warn('Camera permission check failed:', err);
            statusMap.camera = PermissionStatus.ERROR;
          }
        }

        // Check microphone permission
        if (requireMicrophone) {
          try {
            const micStatus = await navigator.permissions.query({ name: 'microphone' as any });
            statusMap.microphone = micStatus.state as PermissionStatus;
          } catch (err) {
            console.warn('Microphone permission check failed:', err);
            statusMap.microphone = PermissionStatus.ERROR;
          }
        }

        setPermissions(statusMap);
        setIsChecking(false);

        // Return true if all required permissions are granted
        const allGranted =
          (!requireCamera || statusMap.camera === PermissionStatus.GRANTED) &&
          (!requireMicrophone || statusMap.microphone === PermissionStatus.GRANTED);

        return allGranted;
      } catch (err) {
        console.error('Permission check error:', err);
        setIsChecking(false);
        return false;
      }
    },
    []
  );

  /**
   * Request permissions from user
   */
  const requestPermissions = useCallback(
    async (requireCamera: boolean, requireMicrophone: boolean): Promise<boolean> => {
      const constraints: MediaStreamConstraints = {};

      if (requireCamera) {
        constraints.video = {
          width: { ideal: 1280 },
          height: { ideal: 720 },
        };
      }

      if (requireMicrophone) {
        constraints.audio = true;
      }

      try {
        // Request media stream (this triggers permission prompt)
        const stream = await navigator.mediaDevices.getUserMedia(constraints);

        // DO NOT stop tracks immediately. Keep them alive.
        setMediaStream(stream);

        // Update permission status
        const statusMap: MediaPermissions = { ...permissions };
        if (requireCamera) statusMap.camera = PermissionStatus.GRANTED;
        if (requireMicrophone) statusMap.microphone = PermissionStatus.GRANTED;
        setPermissions(statusMap);

        return true;
      } catch (err: any) {
        const errorName = err?.name || '';
        const statusMap: MediaPermissions = { ...permissions };

        if (errorName === 'NotAllowedError') {
          // User denied permission
          if (requireCamera) statusMap.camera = PermissionStatus.DENIED;
          if (requireMicrophone) statusMap.microphone = PermissionStatus.DENIED;
        } else if (errorName === 'NotFoundError') {
          // No device found
          console.warn('Media device not found:', err);
        }

        setPermissions(statusMap);
        console.error('Permission request failed:', err);
        return false;
      }
    },
    [permissions]
  );

  return useMemo(
    () => ({
      permissions,
      isChecking,
      mediaStream,
      checkPermissions,
      requestPermissions,
      stopMediaStream,
    }),
    [permissions, isChecking, mediaStream, checkPermissions, requestPermissions, stopMediaStream]
  );
};
