"use client"

import { useState, useEffect, useRef } from "react";
import Editor from '@monaco-editor/react'
import { apiFetch, authenticatedFetch, executeCode } from '@/lib/api'
import { useNavigate, useParams, Link } from "react-router-dom";
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Check, Code2, Terminal, Fullscreen, Minimize2, Lightbulb, Play, Send } from 'lucide-react'
import { useQueryClient } from "@tanstack/react-query";
import { QueryKeys } from "@/hooks/react-query/keys";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import InterviewLayout from "./InterviewLayout";

interface TestCase {
  input: string;
  output: string;
  expectedOutput?: string;
}

interface CodingChallenge {
  id: string;
  title: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  sampleTestCases: TestCase[];
  hiddenTestCases: TestCase[];
}

interface CodingInterviewData {
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  experienceLevel: string;
  numberOfQuestions: number;
  role: string;
  challenges: CodingChallenge[];
}

interface InterviewResults {
  scores: number[];
  averageScore: number;
  passed: boolean;
  totalScore: number;
}

export default function CodingInterview({ interviewId: providedInterviewId }: { interviewId?: string }) {
  const navigate = useNavigate();
  const params = useParams();
  const queryClient = useQueryClient();
  const interviewHistoryRoute = "/dashboard?tab=interview_history";
  
  const [interviewData, setInterviewData] = useState<CodingInterviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [interviewId, setInterviewId] = useState<string>("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [completionResults, setCompletionResults] = useState<InterviewResults | null>(null);
  const [showCompletion, setShowCompletion] = useState(false);
  const [currentChallengeIndex, setCurrentChallengeIndex] = useState(0);
  const [questionScores, setQuestionScores] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [totalTime, setTotalTime] = useState<number>(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  
  const [language, setLanguage] = useState<'python'|'javascript'>('python');
  const [code, setCode] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [output, setOutput] = useState<string>('Run the code to see results.');
  const [testResults, setTestResults] = useState<{ passed: number; total: number } | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [fontSize, setFontSize] = useState<number>(14);
  const [allPassed, setAllPassed] = useState(false);

  const timerRef = useRef<any>(null);
  const latestQuestionScoresRef = useRef<number[]>([]);

  useEffect(() => {
    const fetchInterviewData = async () => {
      try {
        setLoading(true);
        const id = providedInterviewId || params.id || '';
        setInterviewId(id);
        const response = await authenticatedFetch(`interview/get/${id}/`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to fetch interview data");
        }

        if (data.questions && Array.isArray(data.questions)) {
          setInterviewData({
            title: data.name || "Coding Interview",
            difficulty: data.difficulty_level || "Medium",
            experienceLevel: "Intermediate",
            numberOfQuestions: data.questions.length,
            role: data.role || "Developer",
            challenges: data.questions
          });

          const aptitudeCount = (data.questions || []).filter((q:any) => q.type === 'aptitude').length;
          const codingCount = (data.questions || []).length - aptitudeCount;
          const totalTimeSec = (aptitudeCount * 60) + (codingCount * 15 * 60);
          setTotalTime(totalTimeSec);

          const timerKey = `interview_timer_${id}`;
          const stored = localStorage.getItem(timerKey);
          if (stored) {
            const endAt = parseInt(stored, 10) || 0;
            const remaining = Math.max(0, Math.round((endAt - Date.now()) / 1000));
            setTimeLeft(remaining > 0 ? remaining : totalTimeSec);
          } else {
            const newEnd = Date.now() + totalTimeSec * 1000;
            localStorage.setItem(timerKey, String(newEnd));
            setTimeLeft(totalTimeSec);
          }

          try {
            const startRes = await apiFetch('/interview/session/start/', {
              method: 'POST',
              body: JSON.stringify({ interviewId: id }),
            });
            if (startRes.ok) {
              const startData = await startRes.json();
              if (startData && startData.sessionId) setSessionId(String(startData.sessionId));
            }
          } catch (e) {}
        } else {
          throw new Error("Invalid coding interview data structure");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInterviewData();
  }, [providedInterviewId, params.id]);

  useEffect(() => {
    if (timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleAutoSubmit();
            return 0;
          }
          setElapsedTime(e => e + 1);
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timeLeft]);

  const handleAutoSubmit = () => {
    const finalScores = latestQuestionScoresRef.current;
    const overallScore = calculateOverallScore(finalScores);
    handleInterviewComplete({
      scores: finalScores,
      averageScore: overallScore,
      passed: overallScore >= 70,
      totalScore: overallScore,
    });
  };

  const calculateQuestionScore = (passed: number, total: number) => total > 0 ? Math.round((passed / total) * 100) : 0;
  const calculateOverallScore = (scores: number[]) => scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  const runCode = async () => {
    setIsRunning(true);
    setOutput('Running code...');
    const challenge = interviewData!.challenges[currentChallengeIndex];
    const allTests = [...(challenge.sampleTestCases || []), ...(challenge.hiddenTestCases || [])];
    
    let passed = 0;
    const results: string[] = [];

    for (let i = 0; i < allTests.length; i++) {
      const t = allTests[i];
      try {
        const res = await executeCode({ language, code, input: t.input });
        if (res.stderr) results.push(`Test ${i + 1}: Error - ${res.stderr}`);
        else {
          const actual = (res.stdout || '').toString().trim();
          const expected = (t.output || t.expectedOutput || '').toString().trim();
          if (actual === expected) { passed++; results.push(`Test ${i + 1}: PASSED`); }
          else results.push(`Test ${i + 1}: FAILED - Expected: "${expected}", Got: "${actual}"`);
        }
      } catch (err) { results.push(`Test ${i + 1}: Error - ${String(err)}`); }
    }

    setTestResults({ passed, total: allTests.length });
    setOutput(results.join('\n'));
    setAllPassed(passed === allTests.length);
    setIsRunning(false);
  };

  const submitCode = async () => {
    const challenge = interviewData!.challenges[currentChallengeIndex];
    const score = calculateQuestionScore(testResults?.passed || 0, (challenge.sampleTestCases?.length || 0) + (challenge.hiddenTestCases?.length || 0));
    const nextScores = [...questionScores];
    nextScores[currentChallengeIndex] = score;
    setQuestionScores(nextScores);
    latestQuestionScoresRef.current = nextScores;

    if (currentChallengeIndex < interviewData!.challenges.length - 1) {
      setCurrentChallengeIndex(prev => prev + 1);
      setCode('');
      setOutput('Run the code to see results.');
      setTestResults(null);
      setAllPassed(false);
    } else {
      const overall = calculateOverallScore(nextScores);
      handleInterviewComplete({
        scores: nextScores,
        averageScore: overall,
        passed: overall >= 70,
        totalScore: overall,
      });
    }
  };

  const handleInterviewComplete = async (results: InterviewResults) => {
    try {
      await apiFetch('/interview/submit/', {
        method: "POST",
        body: JSON.stringify({
          interviewId,
          totalScore: results.averageScore,
          sessionId,
          submissions: interviewData?.challenges.map((c, i) => ({ problemId: c.id, code, language, status: results.scores[i] >= 70 ? 'passed' : 'submitted' })),
          feedback: `Coding interview completed. Score: ${results.averageScore}%`,
        }),
      });
      localStorage.removeItem(`interview_timer_${interviewId}`);
      setCompletionResults(results);
      setShowCompletion(true);
      navigate(interviewHistoryRoute);
    } catch (e) {
      toast.error("Failed to save results");
    }
  };

  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  if (error) return <div className="h-screen flex items-center justify-center text-red-500">{error}</div>;

  const currentChallenge = interviewData!.challenges[currentChallengeIndex];

  return (
    <InterviewLayout
      title={interviewData!.title}
      elapsedTime={elapsedTime}
      onEndSession={() => navigate(interviewHistoryRoute)}
    >
      <div className="flex flex-col gap-6 h-full overflow-hidden">
        {/* Challenge Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 overflow-hidden">
          <Card className="rounded-[2rem] border-none shadow-xl bg-white dark:bg-gray-900 flex flex-col overflow-hidden">
            <CardHeader className="border-b border-gray-50 dark:border-gray-800">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-bold flex items-center gap-2">
                  <Code2 className="w-5 h-5 text-indigo-600" />
                  {currentChallenge.title}
                </CardTitle>
                <div className="flex gap-2">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-600 border border-indigo-100">
                    Question {currentChallengeIndex + 1}/{interviewData!.challenges.length}
                  </span>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Problem Statement</h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">{currentChallenge.description}</p>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Constraints</h3>
                  <code className="text-sm bg-gray-50 dark:bg-gray-800 px-3 py-1 rounded-md text-indigo-600">{currentChallenge.constraints}</code>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-2">Sample Test Cases</h3>
                  <div className="space-y-3">
                    {currentChallenge.sampleTestCases?.map((t, i) => (
                      <div key={i} className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 space-y-2">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase">Input</span>
                            <pre className="text-xs mt-1 font-mono">{t.input}</pre>
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-gray-400 uppercase">Output</span>
                            <pre className="text-xs mt-1 font-mono">{t.output || t.expectedOutput}</pre>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Editor Section */}
          <Card className={`rounded-[2rem] border-none shadow-xl bg-[#1E1E1E] flex flex-col overflow-hidden ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}>
            <div className="h-14 bg-[#252526] border-b border-[#333] flex items-center justify-between px-6 shrink-0">
              <div className="flex items-center gap-4">
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span className="text-sm font-bold text-gray-300">Editor</span>
                <select 
                  className="bg-transparent text-xs text-gray-400 border-none outline-none cursor-pointer hover:text-white"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                >
                  <option value="python">Python 3</option>
                  <option value="javascript">JavaScript</option>
                </select>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={() => setShowHint(!showHint)} className="text-gray-400 hover:text-white">
                  <Lightbulb className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={() => setIsFullscreen(!isFullscreen)} className="text-gray-400 hover:text-white">
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Fullscreen className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            
            <div className="flex-1 min-h-[400px]">
              <Editor
                height="100%"
                language={language}
                theme="vs-dark"
                value={code}
                onChange={(v) => setCode(v || '')}
                options={{
                  fontSize,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  padding: { top: 20 },
                  automaticLayout: true,
                }}
              />
            </div>

            {/* Output Area */}
            <div className="h-1/3 bg-[#1e1e1e] border-t border-[#333] flex flex-col shrink-0">
              <div className="px-6 py-3 border-b border-[#333] flex items-center justify-between bg-[#252526]">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Output</span>
                {testResults && (
                  <Badge className={allPassed ? "bg-emerald-500" : "bg-rose-500"}>
                    {testResults.passed}/{testResults.total} Passed
                  </Badge>
                )}
              </div>
              <ScrollArea className="flex-1 p-6 font-mono text-xs text-gray-300">
                <pre className="whitespace-pre-wrap">{output}</pre>
              </ScrollArea>
              <div className="p-4 bg-[#252526] flex gap-3 shrink-0">
                <Button 
                  onClick={runCode} 
                  disabled={isRunning}
                  className="flex-1 bg-white hover:bg-gray-100 text-black font-bold rounded-xl gap-2 h-12"
                >
                  <Play className="w-4 h-4 fill-current" />
                  {isRunning ? 'Running...' : 'Run Tests'}
                </Button>
                <Button 
                  onClick={submitCode}
                  disabled={isRunning || !code}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl gap-2 h-12"
                >
                  <Send className="w-4 h-4" />
                  Save & Next
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </InterviewLayout>
  );
}
