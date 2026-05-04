"use client";

import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom';
import { authenticatedFetch } from '@/lib/api';
import InterviewContent from '@/components/student/interview/interview-content';
import CodingInterviewPage from './InterviewCoding';
import GeminiInterviewPage from './InterviewGemini';
import AptitudeInterviewPage from './InterviewAptitude';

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

  if (normalizedType.includes('coding') || data?.questions?.challenges) {
    return <CodingInterviewPage interviewId={id} />;
  }

  if (normalizedType.includes('aptitude')) {
    return <AptitudeInterviewPage interviewId={id} />;
  }

  if (normalizedType.includes('gemini') || (Array.isArray(data?.questions) && data.questions[0]?.options)) {
    return <GeminiInterviewPage interviewId={id} />;
  }

  return <InterviewContent data={data} />;
};

export default InterviewPage;

