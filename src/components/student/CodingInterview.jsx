import { useState, useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { Button } from "@/components/ui/button";
import Editor from "@monaco-editor/react";
import { executeCode as runCode } from "@/lib/api";
import "@/code/styles/coding-interview.css";

// --- Sub-components (Inlined for consolidation) ---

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
        <div className="coding-editor-container flex h-full flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className="flex items-center justify-between border-b bg-slate-50 px-4 py-2">
                <div className="flex items-center gap-4">
                    <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="rounded border bg-white px-2 py-1 text-sm focus:outline-none"
                    >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="cpp">C++</option>
                        <option value="java">Java</option>
                    </select>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setFontSize(Math.max(10, fontSize - 1))} className="text-xs hover:text-blue-600">A-</button>
                        <span className="text-xs font-mono">{fontSize}px</span>
                        <button onClick={() => setFontSize(Math.min(24, fontSize + 1))} className="text-xs hover:text-blue-600">A+</button>
                    </div>
                </div>
                <Button
                    size="sm"
                    className="bg-green-600 hover:bg-green-700 text-white"
                    onClick={() => onSubmit(code, language)}
                    disabled={isRunning}
                >
                    {isRunning ? "Submitting..." : "Submit Solution"}
                </Button>
            </div>
            <div className="flex-1">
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
                    }}
                />
            </div>
        </div>
    );
});

CodeEditor.displayName = "CodeEditor";

// --- Main Page ---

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
            case "Easy": return "coding-interview-difficulty-easy";
            case "Medium": return "coding-interview-difficulty-medium";
            case "Hard": return "coding-interview-difficulty-hard";
            default: return "text-gray-600 bg-gray-100";
        }
    };
    
    return (
        <div className="coding-interview-shell min-h-screen bg-slate-50 overflow-y-auto">
            <div className="mx-auto flex min-h-screen w-full max-w-375 flex-col">
                {/* Header */}
                <div className="coding-interview-header flex items-center justify-between border-b bg-white px-6 py-4 shadow-sm">
                    <div>
                        <p className="text-sm uppercase tracking-wide text-slate-500">Live Coding Interview</p>
                        <h1 className="text-2xl font-semibold text-slate-900">{interviewData.title}</h1>
                        <p className="text-sm text-slate-500">Question {currentQuestionIndex + 1} of {interviewData.challenges.length}</p>
                    </div>
                    <div className="flex items-end gap-4">
                        <div className="text-right">
                            <p className="text-xs text-slate-500">Time Remaining</p>
                            <p className="text-3xl font-bold text-rose-500">{formatTime(timeLeft)}</p>
                            <div className="mt-2 h-2 w-48 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-rose-500 transition-all"
                                    style={{ width: `${totalTime ? ((totalTime - timeLeft) / totalTime) * 100 : 0}%` }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="coding-interview-body flex flex-1 flex-col gap-6 px-4 pb-10 pt-4 lg:pt-6">
                    <div className="grid flex-1 gap-6 min-h-180 lg:grid-cols-[1.05fr,1fr]">
                        {/* Question Panel */}
                        <section className="coding-interview-question-card flex min-h-105 flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
                            <div className="flex items-start justify-between border-b px-6 py-4">
                                <div>
                                    <h2 className="text-xl font-semibold text-slate-900">{currentChallenge.title}</h2>
                                    <p className="text-sm text-slate-500">Review the prompt and sample cases before you begin coding.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`coding-interview-difficulty-pill ${getDifficultyColor(currentChallenge.difficulty)}`}>{currentChallenge.difficulty}</span>
                                </div>
                            </div>
                            <div className="coding-interview-scrollarea flex-1 overflow-y-auto px-6 py-6">
                                <div className="space-y-6 text-slate-700">
                                    <div>
                                        <h3 className="coding-interview-section-title">Description</h3>
                                        <p>{currentChallenge.description}</p>
                                    </div>
                                    <div>
                                        <h3 className="coding-interview-section-title">Sample Test Cases</h3>
                                        <div className="space-y-4">
                                            {currentChallenge.sampleTestCases.slice(0, 1).map((testCase, index) => (
                                                <div key={index} className="coding-interview-test-case space-y-4 rounded-xl border bg-slate-50 p-4">
                                                    <div className="grid gap-4 lg:grid-cols-2">
                                                        <div>
                                                            <p className="coding-interview-micro-label">Input</p>
                                                            <pre className="coding-interview-pre">{testCase.input}</pre>
                                                        </div>
                                                        <div>
                                                            <p className="coding-interview-micro-label">Output</p>
                                                            <pre className="coding-interview-pre">{testCase.output}</pre>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Editor + Results */}
                        <section className="coding-interview-right grid grid-rows-[minmax(480px,1fr)_minmax(220px,0.45fr)] gap-4">
                            <CodeEditor 
                                roomId={roomId} 
                                ref={editorRef}
                                onSubmit={submitCode}
                                isRunning={isRunning}
                            />

                            <div className="coding-interview-results-card rounded-2xl border bg-white shadow-sm">
                                <div className="flex items-center justify-between border-b px-5 py-3">
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">Test Case Result</p>
                                        <p className="text-xs text-slate-500">Run test to validate your solution</p>
                                    </div>
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => runSampleTests(editorRef.current?.getCode() || "", editorRef.current?.getLanguage() || "javascript")}
                                        disabled={isRunning}
                                    >
                                        {isRunning ? "Running..." : "Run Test"}
                                    </Button>
                                </div>
                                <div className="coding-interview-scrollbar h-full overflow-y-auto px-5 py-4">
                                    {testResults.length === 0 ? (
                                        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                                            No result yet. Click "Run Test" to execute the test case.
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {testResults.map((result, index) => (
                                                <div key={index} className="coding-interview-test-result rounded-xl border px-4 py-3">
                                                    <div className="flex items-center justify-between">
                                                        <p className="text-sm font-semibold text-slate-900">{result.label || `Test Case ${result.testCaseIndex + 1}`}</p>
                                                        <span className={`coding-interview-status-pill ${result.passed ? "pass" : "fail"}`}>{result.passed ? "Passed" : "Failed"}</span>
                                                    </div>
                                                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                                                        <div>
                                                            <p className="coding-interview-micro-label">Input</p>
                                                            <pre className="coding-interview-pre">{result.input}</pre>
                                                        </div>
                                                        <div>
                                                            <p className="coding-interview-micro-label">Your Output</p>
                                                            <pre className="coding-interview-pre">{result.actualOutput}</pre>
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
                    <div className="coding-interview-navigation rounded-2xl border bg-white px-5 py-4 shadow-sm">
                        <div className="flex flex-wrap gap-2">
                            {interviewData.challenges.map((_, index) => (
                                <Button
                                    key={index}
                                    size="sm"
                                    variant={index === currentQuestionIndex ? "default" : "outline"}
                                    onClick={() => goToQuestion(index)}
                                    className="h-9 w-9 p-0"
                                >
                                    {index + 1}
                                </Button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CodingInterview;