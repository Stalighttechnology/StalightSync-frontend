"use client";

import React, { useState } from 'react'
import CreateInterviewForm from '@/forms/CreateInterviewForm'
import AptitudeInterviewForm from '@/forms/AptitudeForm'
import CodingInterviewForm from '@/forms/CodingForm'
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft } from 'lucide-react';

const CreateInterviewTab = () => {
  const [selectedType, setSelectedType] = useState<string | null>(null);

  const interviewTypes = [
    {
      id: 'live-voice',
      title: 'Live Voice Interview',
      description: 'Interactive voice-based technical interviews with real-time feedback.',
      icon: 'Live Voice Interview.png',
    },
    {
      id: 'coding',
      title: 'Coding Interview',
      description: 'Programming challenges, data structures, and algorithmic assessments.',
      icon: 'Coding Interview.png',
    },
    {
      id: 'aptitude',
      title: 'Aptitude Interview',
      description: 'Logical reasoning, quantitative, and analytical aptitude tests.',
      icon: 'aptitude.png',
    }
  ];

  if (selectedType === 'live-voice') {
    return (
      <div className="flex flex-col bg-[#F5F6FA] dark:bg-gray-950 min-h-full p-6 lg:p-8 flex-1 w-full font-sans antialiased">
        <div className="w-full max-w-4xl mx-auto">
          <Button
            onClick={() => setSelectedType(null)}
            variant="outline"
            className="mb-6 h-10 px-4 rounded-lg border-[#E5E7EB] dark:border-gray-800 text-[#6B7280] hover:text-[#1F2937] dark:hover:text-white bg-[#FFFFFF] dark:bg-gray-900 shadow-sm hover:bg-[#F5F6FA] dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Interview Types
          </Button>
          <CreateInterviewForm interviewType="Live Voice Interview" />
        </div>
      </div>
    );
  }

  if (selectedType === 'coding') {
    return (
      <div className="flex flex-col bg-[#F5F6FA] dark:bg-gray-950 min-h-full p-6 lg:p-8 flex-1 w-full font-sans antialiased">
        <div className="w-full max-w-6xl mx-auto">
          <Button
            onClick={() => setSelectedType(null)}
            variant="outline"
            className="mb-6 h-10 px-4 rounded-lg border-[#E5E7EB] dark:border-gray-800 text-[#6B7280] hover:text-[#1F2937] dark:hover:text-white bg-[#FFFFFF] dark:bg-gray-900 shadow-sm hover:bg-[#F5F6FA] dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Interview Types
          </Button>
          <CodingInterviewForm />
        </div>
      </div>
    );
  }

  if (selectedType === 'aptitude') {
    return (
      <div className="flex flex-col bg-[#F5F6FA] dark:bg-gray-950 min-h-full p-6 lg:p-8 flex-1 w-full font-sans antialiased">
        <div className="w-full max-w-6xl mx-auto">
          <Button
            onClick={() => setSelectedType(null)}
            variant="outline"
            className="mb-6 h-10 px-4 rounded-lg border-[#E5E7EB] dark:border-gray-800 text-[#6B7280] hover:text-[#1F2937] dark:hover:text-white bg-[#FFFFFF] dark:bg-gray-900 shadow-sm hover:bg-[#F5F6FA] dark:hover:bg-gray-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Interview Types
          </Button>
          <AptitudeInterviewForm />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-[#F5F6FA] dark:bg-gray-950 min-h-full p-6 lg:p-10 flex-1 w-full items-center font-sans antialiased">
      <div className="w-full max-w-5xl mt-4">
        
        {/* Header Section */}
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-semibold text-[#1F2937] dark:text-white mb-3 tracking-tight">
            Create Interview
          </h2>
          <p className="text-base text-[#6B7280] dark:text-gray-400">
            Choose the format of the assessment you want to setup.
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {interviewTypes.map((type) => {
            const IconComponent = type.icon;
            return (
              <Card
                key={type.id}
                className="group flex flex-col bg-[#FFFFFF] dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-800 rounded-2xl shadow-sm hover:shadow-md hover:border-[#6C3EF4]/40 transition-all duration-300"
              >
                <CardContent className="p-8 flex flex-col flex-grow text-center">
                  
                  {/* Icon Container */}
                  <div className="w-22 h-22 rounded-xl bg-[#6C3EF4]/10 dark:bg-[#6C3EF4]/20 flex items-center justify-center mx-auto mb-6 group-hover:scale-105 transition-transform duration-300">
                    <img src={`/images/${encodeURIComponent(type.icon)}`} alt={type.title} className="w-16 h-16 object-contain" />
                  </div>
                  
                  {/* Text Content */}
                  <div className="mb-8">
                    <h3 className="text-xl font-semibold text-[#1F2937] dark:text-white mb-2 tracking-tight">
                      {type.title}
                    </h3>
                    <p className="text-sm text-[#6B7280] dark:text-gray-400 leading-relaxed">
                      {type.description}
                    </p>
                  </div>
                  
                  {/* Action Button - Pushed to bottom via mt-auto */}
                  <div className="mt-auto pt-4 w-full">
                    <Button
                      onClick={() => {
                        if (type.id === 'live-voice') setSelectedType('live-voice');
                        else if (type.id === 'aptitude') setSelectedType('aptitude');
                        else if (type.id === 'coding') setSelectedType('coding');
                      }}
                      className="w-full h-11 rounded-xl text-sm font-medium tracking-wide bg-[#FFFFFF] dark:bg-gray-900 border border-[#E5E7EB] dark:border-gray-700 text-[#1F2937] dark:text-white hover:bg-[#6C3EF4] hover:text-[#FFFFFF] hover:border-[#6C3EF4] shadow-sm transition-all duration-300"
                    >
                      Select Format
                    </Button>
                  </div>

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
