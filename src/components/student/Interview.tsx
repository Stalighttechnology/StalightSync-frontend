"use client";

import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { authenticatedFetch } from '@/lib/api';
import CodingInterview from '@/components/student/interview/CodingInterview';
import ChatInterview from '@/components/student/interview/ChatInterview';
import AptitudeInterview from '@/components/student/interview/AptitudeInterview';
import VoiceInterview from '@/components/student/interview/VoiceInterview';

const InterviewPage = () => {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInterview = async () => {
      try {
        if (!id) {
          throw new Error('Interview id is required');
        }

        const response = await authenticatedFetch(`interview/get/${id}/`);
        const responseData = await response.json();

        if (!response.ok) {
          throw new Error(`Failed to fetch interview: ${responseData.error || response.statusText}`);
        }

        setData(responseData);
      } catch (err) {
        console.error('Error loading interview:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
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

  // Route to the appropriate sub-component based on type or data structure
  if (normalizedType.includes('coding') || data?.questions?.challenges) {
    return <CodingInterview interviewId={id} />;
  }

  if (normalizedType.includes('aptitude')) {
    return <AptitudeInterview interviewId={id} />;
  }

  if (normalizedType.includes('gemini') || normalizedType.includes('chat') || (Array.isArray(data?.questions) && data.questions[0]?.options)) {
    return <ChatInterview interviewId={id} />;
  }

  // Default to VoiceInterview if it's a mock session or similar
  return <VoiceInterview InterViewData={data} startInterview={true} />;
};

export default InterviewPage;
