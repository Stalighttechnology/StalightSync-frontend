"use client"
import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Interview from '@/components/student/interview/interview'
import { authenticatedFetch } from '@/lib/api'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'

const topics = ['Java', 'Python', 'SQL', 'System Design', 'Softskills', 'PowerBI']
const difficulties = ['Easy', 'Medium', 'Hard', 'Mixed']
const durations = [15, 30, 45, 60]

export default function MockInterviewPage() {
  const navigate = useNavigate()
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Java'])
  const [difficulty, setDifficulty] = useState('Medium')
  const [duration, setDuration] = useState(30)
  const [isRunning, setIsRunning] = useState(false)
  const [isStarting, setIsStarting] = useState(false)
  const [apiKeyMasked, setApiKeyMasked] = useState<string | null>(null)
  const [apiKeyModalOpen, setApiKeyModalOpen] = useState(false)
  const [keyInput, setKeyInput] = useState('')
  const [interviewData, setInterviewData] = useState<any>(null)

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) => (prev.includes(topic) ? prev.filter((x) => x !== topic) : [...prev, topic]))
  }

  const fetchKeyStatus = async () => {
    const res = await authenticatedFetch('profile/gemini-key/')
    if (res.ok) {
      const data = await res.json()
      setApiKeyMasked(data.masked || null)
      return data.has_key
    }
    return false
  }

  const openKeyModal = async () => {
    await fetchKeyStatus()
    setApiKeyModalOpen(true)
  }

  const saveKey = async () => {
    try {
      const res = await authenticatedFetch('profile/gemini-key/set/', {
        method: 'POST',
        body: JSON.stringify({ gemini_key: keyInput }),
      })
      if (res.ok) {
        await fetchKeyStatus()
        setApiKeyModalOpen(false)
      }
    } catch (error) {
      console.error('saveKey error', error)
    }
  }

  const deleteKey = async () => {
    const res = await authenticatedFetch('profile/gemini-key/delete/', { method: 'DELETE' })
    if (res.ok) {
      setApiKeyMasked(null)
      setApiKeyModalOpen(false)
    }
  }

  const handleStart = async () => {
    setIsStarting(true)
    try {
      const has = await fetchKeyStatus()
      if (!has) {
        setApiKeyModalOpen(true)
        setIsStarting(false)
        return
      }

      const payload = {
        name: `Mock Interview - ${selectedTopics.join(', ') || 'General'}`,
        type: 'General',
        interviewType: 'Live Voice Interview',
        difficultyLevel: difficulty,
        duration: duration,
        techStack: selectedTopics.join(', '),
        jobRole: 'Candidate',
        skills: selectedTopics.join(', '),
        recordingEnabled: false,
        transcriptEnabled: true,
        questionDistribution: { technical: 80, behavioral: 10, hr: 10 }
      };

      const res = await authenticatedFetch('interview/gemini/', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        navigate(`/interview/${data.id}`, { state: { prechecked: true } });
      } else {
        const err = await res.json();
        console.error("Failed to create mock interview:", err);
        toast.error(`Failed to create interview: ${err.error || err.message || 'Unknown error'}`);
      }
      setIsStarting(false)
    } catch (error) {
      console.error('handleStart error', error)
      setIsStarting(false)
    }
  }

  if (isRunning && interviewData) {
    return (
      <div className="p-6">
        <Interview interviewData={interviewData} />
      </div>
    )
  }

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="outline" size="sm" onClick={() => navigate(-1)} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">Mock Interview Setup</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Topics</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {topics.map((topic) => (
                <button
                  key={topic}
                  onClick={() => toggleTopic(topic)}
                  className={`px-3 py-1 rounded ${selectedTopics.includes(topic) ? 'bg-blue-500 text-white' : 'bg-gray-100'}`}
                >
                  {topic}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <label className="block mb-2">Difficulty</label>
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="w-full p-2 border rounded">
                {difficulties.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4">
              <label className="block mb-2">Duration (minutes)</label>
              <select value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} className="w-full p-2 border rounded">
                {durations.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleStart} className="!bg-[#1d243c] hover:!bg-black !text-white" disabled={isStarting}>
                {isStarting ? 'Starting...' : 'Start Mock Interview'}
              </Button>
              <Button onClick={openKeyModal} variant="outline" className="!bg-white hover:!bg-[#e7e9fb] !text-[#1d243c] !border-gray-300">
                Manage Gemini Key
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {apiKeyModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded shadow-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-2">Gemini API Key</h2>
            {apiKeyMasked && <p className="mb-2">Current Key: {apiKeyMasked}</p>}
            <input value={keyInput} onChange={(e) => setKeyInput(e.target.value)} placeholder="Paste your Gemini API key" className="w-full p-2 border rounded mb-2" />
            <div className="flex gap-2">
              <Button onClick={saveKey} className="!bg-[#1d243c] hover:!bg-black !text-white">
                Save Key
              </Button>
              <Button onClick={deleteKey} variant="destructive" className="!text-white">
                Delete Key
              </Button>
              <Button onClick={() => setApiKeyModalOpen(false)} variant="ghost" className="!text-[#1d243c] hover:!bg-[#e7e9fb]">
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

