"use client";

import React, { useEffect, useState } from 'react'
import { useParams, useLocation } from 'react-router-dom';
import { authenticatedFetch } from '@/lib/api';
import CodingInterview from '@/components/student/interview/CodingInterview';
import ChatInterview from '@/components/student/interview/ChatInterview';
import AptitudeInterview from '@/components/student/interview/AptitudeInterview';
import Interview from '@/components/student/interview/interview';
import LiveVoiceInterview from '@/components/student/LiveVoiceInterview';
import { ProctoringWrapper } from '@/components/proctoring';

const InterviewPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const prechecked = location.state?.prechecked === true;
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInterview = async () => {
      try {
        if (!id) {
          throw new Error('Interview id is required');
        }

        if (id === 'mock-session') {
          setData({ id: 'mock-session', name: 'Mock Interview', interview_type: 'voice' });
          setLoading(false);
          return;
        }

        const response = await authenticatedFetch(`interview/preview/${id}/`);
        const responseData = await response.json();

        if (!response.ok) {
          throw new Error(`Failed to fetch interview: ${responseData.error || response.statusText}`);
        }

        setData(responseData);
      } catch (err) {
        console.error('Error loading interview:', err);
        if (err instanceof Error && err.message.includes('Unauthorized')) {
          setError('Your session has expired. Please log in again.');
        } else {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      } finally {
        setLoading(false);
      }
    };

    loadInterview();
  }, [id]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading interview...</div>;
  }

  if (error) {
    return <div className="flex items-center justify-center min-h-screen text-red-500">Error: {error}</div>;
  }

  if (!data || !id) {
    return <div className="flex items-center justify-center min-h-screen">No interview data found</div>;
  }

  const rawType = (data?.interview_type || data?.interviewType || data?.type || '').toString();
  const normalizedType = rawType.toLowerCase();

  const isMock = id === 'mock-session' || data?.source === 'practice' || !data?.assignedToCurrentUser;

  // Check if deadline has passed
  const endDateStr = data?.end_date || data?.endDate;
  if (endDateStr) {
    const endDate = new Date(endDateStr);
    const now = new Date();
    if (endDate < now) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen">
          <div className="text-2xl font-bold text-red-500 mb-4">Deadline Passed</div>
          <p className="text-gray-600">You can no longer attend this interview as the deadline has passed.</p>
        </div>
      );
    }
  }

  // Route to the appropriate sub-component based on type or data structure
  // Retrieve proctoring enabled state
  const proctorEnabled = typeof data?.proctoring_enabled === 'boolean' ? data.proctoring_enabled : (typeof data?.proctoringEnabled === 'boolean' ? data.proctoringEnabled : false);

  // Wrapped with ProctoringWrapper for monitoring and security
  if (normalizedType.includes('coding') || data?.questions?.challenges) {
    return (
      <ProctoringWrapper
        type="coding"
        interviewId={id}
        autoStart={prechecked}
        previewData={data}
        enablePermissionCheck={proctorEnabled}
        enableTabMonitoring={proctorEnabled}
        enableFullscreen={proctorEnabled}
        autoRequestFullscreen={proctorEnabled}
        blockCopyPaste={proctorEnabled}
        blockRightClick={proctorEnabled}
        blockDeveloperTools={proctorEnabled}
      >
        <CodingInterview interviewId={id} />
      </ProctoringWrapper>
    );
  }

  if (normalizedType.includes('aptitude')) {
    return (
      <ProctoringWrapper
        type="aptitude"
        interviewId={id}
        autoStart={prechecked}
        previewData={data}
        enablePermissionCheck={proctorEnabled}
        enableTabMonitoring={proctorEnabled}
        enableFullscreen={proctorEnabled}
        autoRequestFullscreen={proctorEnabled}
        blockCopyPaste={proctorEnabled}
        blockRightClick={proctorEnabled}
        blockDeveloperTools={proctorEnabled}
      >
        <AptitudeInterview interviewId={id} />
      </ProctoringWrapper>
    );
  }

  if (normalizedType.includes('voice') || normalizedType === 'ai' || normalizedType.includes('live')) {
    return (
      <ProctoringWrapper
        type="voice"
        interviewId={id}
        autoStart={prechecked}
        isMock={isMock}
        previewData={data}
        enablePermissionCheck={proctorEnabled}
        enableTabMonitoring={proctorEnabled}
        enableFullscreen={proctorEnabled}
        autoRequestFullscreen={proctorEnabled}
        blockCopyPaste={proctorEnabled}
        blockRightClick={proctorEnabled}
        blockDeveloperTools={proctorEnabled}
      >
        <LiveVoiceInterview isMock={isMock} />
      </ProctoringWrapper>
    );
  }
  if (normalizedType.includes('gemini') || normalizedType.includes('chat') || (Array.isArray(data?.questions) && data.questions[0]?.options)) {
    return <ChatInterview interviewId={id} />;
  }

  // Default to the old legacy Interview component for backward compatibility
  return <Interview interviewData={{
    id: id!,
    name: data?.name || 'Interview Session',
    difficulty: data?.difficultyLevel || data?.difficulty || 'Medium',
    role: data?.role || 'Candidate',
    duration: data?.duration_minutes || data?.durationMinutes || 30,
    interviewType: normalizedType
  }} />;
};

export default InterviewPage;
