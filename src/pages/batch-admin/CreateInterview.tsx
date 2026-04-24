"use client";

import React, { useState } from 'react'
import CreateInterviewForm from '@/forms/CreateInterviewForm'
import AptitudeInterviewForm from '@/forms/AptitudeForm'
import CodingInterviewForm from '@/forms/CodingForm'
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, Code, Brain } from 'lucide-react';

const CreateInterviewTab = () => {
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const interviewTypes = [
    {
      id: 'live-voice',
      title: 'Live Voice Interview',
      description: 'Interactive voice-based technical interviews',
      icon: Mic,
      color: 'bg-blue-500'
    },
    {
      id: 'coding',
      title: 'Coding Interview',
      description: 'Programming challenges and coding assessments',
      icon: Code,
      color: '!bg-[#1d243c]'
    },
    {
      id: 'aptitude',
      title: 'Aptitude Interview',
      description: 'Logical reasoning and aptitude tests',
      icon: Brain,
      color: 'bg-purple-500'
    }
  ];

  if (selectedType === 'live-voice') {
    return (
      <div className="flex items-center bg-white/60 dark:bg-gray-800/60 z-10 p-5 rounded-4xl flex-1 w-full justify-center">
        <div className="w-full max-w-4xl">
          <Button
            onClick={() => setSelectedType(null)}
            variant="outline"
            className="mb-4"
          >
            ← Back to Interview Types
          </Button>
          <CreateInterviewForm interviewType="Live Voice Interview" />
        </div>
      </div>
    );
  }

  if (selectedType === 'coding') {
    return (
      <div className="flex items-center bg-white/60 dark:bg-gray-800/60 z-10 p-5 rounded-4xl flex-1 w-full justify-center">
        <div className="w-full max-w-6xl">
          <Button
            onClick={() => setSelectedType(null)}
            variant="outline"
            className="mb-4"
          >
            ← Back to Interview Types
          </Button>
          <CodingInterviewForm />
        </div>
      </div>
    );
  }

  if (selectedType === 'aptitude') {
    return (
      <div className="flex items-center bg-white/60 dark:bg-gray-800/60 z-10 p-5 rounded-4xl flex-1 w-full justify-center">
        <div className="w-full max-w-6xl">
          <Button
            onClick={() => setSelectedType(null)}
            variant="outline"
            className="mb-4"
          >
            ← Back to Interview Types
          </Button>
          <AptitudeInterviewForm />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center bg-white/60 dark:bg-gray-800/60 z-10 p-5 rounded-4xl flex-1 w-full justify-center">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Create Interview
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Choose the type of interview you want to create
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {interviewTypes.map((type) => {
            const IconComponent = type.icon;
            return (
              <Card
                key={type.id}
                className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-105 border-2 hover:border-blue-300 dark:hover:border-blue-600"
              >
                <CardHeader className="text-center pb-4">
                  <div className={`w-16 h-16 ${type.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <IconComponent className="w-8 h-8 !text-white stroke-[2.5]" />
                  </div>
                  <CardTitle className="text-lg">{type.title}</CardTitle>
                  <CardDescription>{type.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <Button
                    onClick={() => {
                      if (type.id === 'live-voice') {
                        setSelectedType('live-voice');
                      } else if (type.id === 'aptitude') {
                        setSelectedType('aptitude');
                      } else if (type.id === 'coding') {
                        setSelectedType('coding');
                      }
                    }}
                    className={`w-full ${
                      type.id === 'live-voice' || type.id === 'aptitude' || type.id === 'coding'
                        ? 'bg-blue-600 hover:bg-blue-700'
                        : 'bg-gray-400 cursor-not-allowed'
                    }`}
                    disabled={false}
                  >
                    Create Interview
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default CreateInterviewTab

