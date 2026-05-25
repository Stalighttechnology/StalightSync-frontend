import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { Button } from "@/components/ui/button";
import Editor from "@monaco-editor/react";
import { executeCode as runCode } from "@/lib/api";
import "@/code/styles/coding-interview.css";

// --- Code Editor Component ---

const CodeEditor = forwardRef(({ roomId, onSubmit, isRunning }, ref) => {
    const [language, setLanguage] = useState("javascript");
    const [theme, setTheme] = useState("vs-dark");
    const [fontSize, setFontSize] = useState(14);
    const [code, setCode] = useState("");
    const editorRef = useRef(null);

    useImperativeHandle(ref, () => ({
        getCode: () => code,
        setCode: (newCode) => setCode(newCode),
        getLanguage: () => language,
    }));

    const handleEditorDidMount = (editor) => {
        editorRef.current = editor;
    };

    return (
        <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
                <div className="flex items-center gap-4">
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="cpp">C++</option>
                        <option value="java">Java</option>
                    </select>
                    <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800">
                        <button 
                            onClick={() => setFontSize(Math.max(10, fontSize - 1))} 
                            className="text-xs font-medium text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                        >
                            A−
                        </button>
                        <span className="text-xs font-mono font-medium text-slate-500 dark:text-slate-400">{fontSize}px</span>
                        <button 
                            onClick={() => setFontSize(Math.min(24, fontSize + 1))} 
                            className="text-xs font-medium text-slate-600 transition-colors hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400"
                        >
                            A+
                        </button>
                    </div>
                </div>
                <Button
                    size="sm"
                    className="bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-sm hover:from-emerald-700 hover:to-emerald-800"
                    onClick={() => onSubmit(code, language)}
                    disabled={isRunning}
                >
                    {isRunning ? "Submitting..." : "Submit Solution"}
                </Button>
            </div>
            <div className="flex-1 bg-[#1e1e1e]">
                <Editor
                    height="100%"
                    language={language}
                    theme={theme}
                    value={code}
                    onChange={(value) => setCode(value || "")}
                    onMount={handleEditorDidMount}
                    options={{
                        minimap: { enabled: false },
                        fontSize: fontSize,
                        lineNumbers: "on",
                        roundedSelection: false,
                        scrollBeyondLastLine: false,
                        automaticLayout: true,
                        fontFamily: "'Fira Code', 'Consolas', 'Monaco', monospace",
                        fontLigatures: true,
                        padding: { top: 16, bottom: 16 },
                    }}
                />
            </div>
        </div>
    );
});

CodeEditor.displayName = "CodeEditor";

// --- Main Coding Interview Component ---

const CodingInterview = ({ interviewData, onComplete }) => {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [testResults, setTestResults] = useState([]);
    const [isRunning, setIsRunning] = useState(false);
    const [timeLeft, setTimeLeft] = useState(null); 
    const [totalTime, setTotalTime] = useState(null); 
    const [scores, setScores] = useState([]);
    const [roomId, setRoomId] = useState("interview-" + Date.now());
    
    const editorRef = useRef(null);
    const manualInputRef = useRef("");
    const currentChallenge = interviewData.challenges[currentQuestionIndex];
    
    useEffect(() => {
        if (editorRef.current) {
            editorRef.current.setCode('');
        }
        setTestResults([]);
    }, [currentQuestionIndex]);
    
    useEffect(() => {
        if (interviewData && interviewData.challenges) {
            const aptitudeCount = interviewData.challenges.filter((q) => q.type === 'aptitude').length;
            const codingCount = interviewData.challenges.length - aptitudeCount;
            const totalTimeSec = (aptitudeCount * 60) + (codingCount * 15 * 60);
            setTimeLeft(totalTimeSec);
            setTotalTime(totalTimeSec);
        }
    }, [interviewData]);
    
    const timerRef = useRef(null);
    const hasStartedTimer = useRef(false);
    
    useEffect(() => {
        if (timeLeft && timeLeft > 0 && !hasStartedTimer.current) {
            hasStartedTimer.current = true;
            timerRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (!prev || prev <= 1) {
                        completeInterview();
                        if (timerRef.current) {
                            clearInterval(timerRef.current);
                            timerRef.current = null;
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
    }, [timeLeft]); 

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
        };
    }, []);
    
    const formatTime = (seconds) => {
        if (!seconds || seconds <= 0) return "00:00";
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const normalizeOutput = (value) => {
        if (value === null || value === undefined) return "";
        return value.toString().trim().toLowerCase();
    };

    const runSampleTests = async (code, language) => {
        setIsRunning(true);
        setTestResults([]);
        
        try {
            if (!currentChallenge) return;
            const testCases = currentChallenge.sampleTestCases;
            const results = [];
            let allTestsPassed = true;

            for (let i = 0; i < testCases.length; i++) {
                const testCase = testCases[i];
                const result = await runCode({ language, code, input: testCase.input });
                const rawActualOutput = result.stdout || "";
                const actualOutput = normalizeOutput(rawActualOutput);
                const expectedOutput = normalizeOutput(testCase.output);
                const testCasePassed = !result.stderr && actualOutput === expectedOutput;

                results.push({
                    testCaseIndex: i,
                    input: testCase.input,
                    expectedOutput: testCase.output,
                    actualOutput: rawActualOutput || "(empty)",
                    passed: testCasePassed,
                    error: result.stderr || null
                });

                if (!testCasePassed) allTestsPassed = false;
            }

            const passedCount = results.filter(r => r.passed).length;
            const totalCount = testCases.length;
            const questionScore = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;
            const newScores = [...scores];
            newScores[currentQuestionIndex] = questionScore;
            setScores(newScores);

            setTestResults(results.map((result, index) => ({
                ...result,
                expectedOutput: `Expected: ${result.expectedOutput}`,
                actualOutput: `Actual: ${result.actualOutput}${result.error ? `\nError: ${result.error}` : ''}`
            })));
        } catch (error) {
            console.error("Error running sample tests:", error);
        } finally {
            setIsRunning(false);
        }
    };
    
    const submitCode = async (code, language) => {
        setIsRunning(true);
        try {
            if (scores[currentQuestionIndex] === undefined) {
                await runSampleTests(code, language);
            }
            if (currentQuestionIndex < interviewData.challenges.length - 1) {
                setCurrentQuestionIndex(prev => prev + 1);
            } else {
                completeInterview();
            }
        } finally {
            setIsRunning(false);
        }
    };
    
    const completeInterview = () => {
        if (scores.length === 0) return;
        const totalScore = scores.reduce((sum, score) => sum + (score || 0), 0);
        const averageScore = scores.length > 0 ? Math.round(totalScore / scores.length) : 0;
        const passed = averageScore >= 70;
        if (onComplete) onComplete({ scores, averageScore, passed, totalScore });
    };

    const goToQuestion = (index) => {
        if (index >= 0 && index < interviewData.challenges.length) {
            setCurrentQuestionIndex(index);
            setTestResults([]);
        }
    };
    
    const getDifficultyColor = (difficulty) => {
        switch (difficulty) {
            case "Easy": return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300";
            case "Medium": return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-300";
            case "Hard": return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-300";
            default: return "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300";
        }
    };
    
    const timePercentage = totalTime ? ((totalTime - timeLeft) / totalTime) * 100 : 0;
    const timeColor = timePercentage > 80 ? 'text-rose-600 dark:text-rose-400' : timePercentage > 50 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-700 dark:text-slate-300';
    
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
            <div className="mx-auto flex min-h-screen w-full max-w-[1800px] flex-col px-4 py-6 lg:px-6">
                {/* Header */}
                <div className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">Live Coding Interview</span>
                            </div>
                            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{interviewData.title}</h1>
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                Question {currentQuestionIndex + 1} of {interviewData.challenges.length}
                            </p>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Time Remaining</p>
                                <p className={`text-3xl font-bold tabular-nums ${timeColor}`}>{formatTime(timeLeft)}</p>
                                <div className="mt-2 h-1.5 w-40 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
                                        style={{ width: `${timePercentage}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex flex-1 gap-6">
                    {/* Problem Statement - 40% */}
                    <section className="flex w-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900 lg:w-[40%]">
                        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                            <div className="space-y-1">
                                <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{currentChallenge.title}</h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Read the problem carefully before coding</p>
                            </div>
                            <span className={`rounded-lg border px-3 py-1 text-xs font-semibold ${getDifficultyColor(currentChallenge.difficulty)}`}>
                                {currentChallenge.difficulty}
                            </span>
                        </div>
                        <div className="flex-1 overflow-y-auto px-6 py-6">
                            <div className="prose prose-sm max-w-none dark:prose-invert">
                                <div className="mb-6">
                                    <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">Description</h3>
                                    <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{currentChallenge.description}</p>
                                </div>
                                <div>
                                    <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">Sample Test Case</h3>
                                    <div className="space-y-3">
                                        {currentChallenge.sampleTestCases.slice(0, 1).map((testCase, index) => (
                                            <div key={index} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/50">
                                                <div className="grid gap-3 p-4 sm:grid-cols-2">
                                                    <div>
                                                        <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Input</p>
                                                        <pre className="overflow-x-auto rounded-md bg-white px-3 py-2 text-xs font-mono text-slate-900 dark:bg-slate-900 dark:text-slate-100">{testCase.input}</pre>
                                                    </div>
                                                    <div>
                                                        <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Output</p>
                                                        <pre className="overflow-x-auto rounded-md bg-white px-3 py-2 text-xs font-mono text-slate-900 dark:bg-slate-900 dark:text-slate-100">{testCase.output}</pre>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Editor + Results - 60% */}
                    <section className="flex w-full flex-col gap-4 lg:w-[60%]">
                        {/* Code Editor - 60% height */}
                        <div className="h-[60%]">
                            <CodeEditor 
                                roomId={roomId} 
                                ref={editorRef}
                                onSubmit={submitCode}
                                isRunning={isRunning}
                            />
                        </div>

                        {/* Test Results - 40% height */}
                        <div className="flex h-[40%] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
                            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                                <div>
                                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Test Results</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">Run tests to validate your solution</p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => runSampleTests(editorRef.current?.getCode() || "", editorRef.current?.getLanguage() || "javascript")}
                                    disabled={isRunning}
                                    className="border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300 dark:hover:bg-blue-900/40"
                                >
                                    {isRunning ? "Running..." : "Run Test"}
                                </Button>
                            </div>
                            <div className="flex-1 overflow-y-auto px-4 py-4">
                                {testResults.length === 0 ? (
                                    <div className="flex h-full items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/30">
                                        <div className="text-center">
                                            <p className="text-sm font-medium text-slate-600 dark:text-slate-400">No results yet</p>
                                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-500">Click "Run Test" to execute test cases</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {testResults.map((result, index) => (
                                            <div key={index} className={`overflow-hidden rounded-lg border ${result.passed ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/20' : 'border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/20'}`}>
                                                <div className="flex items-center justify-between px-4 py-2.5">
                                                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                        Test Case {result.testCaseIndex + 1}
                                                    </p>
                                                    <span className={`rounded-md px-2.5 py-1 text-xs font-semibold ${result.passed ? 'bg-emerald-600 text-white dark:bg-emerald-500' : 'bg-rose-600 text-white dark:bg-rose-500'}`}>
                                                        {result.passed ? "Passed" : "Failed"}
                                                    </span>
                                                </div>
                                                <div className="grid gap-3 border-t px-4 py-3 sm:grid-cols-2" style={{ borderColor: result.passed ? 'rgb(167 243 208 / 0.3)' : 'rgb(254 205 211 / 0.3)' }}>
                                                    <div>
                                                        <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Input</p>
                                                        <pre className="overflow-x-auto rounded-md bg-white px-3 py-2 text-xs font-mono text-slate-900 dark:bg-slate-900 dark:text-slate-100">{result.input}</pre>
                                                    </div>
                                                    <div>
                                                        <p className="mb-1.5 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Your Output</p>
                                                        <pre className="overflow-x-auto rounded-md bg-white px-3 py-2 text-xs font-mono text-slate-900 dark:bg-slate-900 dark:text-slate-100">{result.actualOutput}</pre>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>
                </div>

                {/* Question Navigation */}
                <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-2">Questions:</span>
                        {interviewData.challenges.map((_, index) => (
                            <Button
                                key={index}
                                size="sm"
                                variant={index === currentQuestionIndex ? "default" : "outline"}
                                onClick={() => goToQuestion(index)}
                                className={`h-8 w-8 p-0 ${index === currentQuestionIndex ? 'bg-blue-600 text-white hover:bg-blue-700' : 'border-slate-200 hover:border-slate-300 dark:border-slate-700'}`}
                            >
                                {index + 1}
                            </Button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CodingInterview;