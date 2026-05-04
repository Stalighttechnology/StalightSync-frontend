"use client"

import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip } from "recharts"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

const MOCK_DATA = [
    { type: "Problem Solving", value: 65 },
    { type: "System Design", value: 45 },
    { type: "Communication", value: 80 },
    { type: "Technical", value: 60 },
    { type: "Behavioral", value: 75 },
    { type: "Time Mgt", value: 50 },
]

export function SkillsPerformanceChart({ ChartData }: any) {
    // Determine if we have valid real data to show
    const hasData = ChartData && Array.isArray(ChartData) && ChartData.length > 2;
    const dataToUse = hasData ? ChartData : MOCK_DATA;

    return (
        <Card className="flex flex-col flex-1 h-[360px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden relative">
            <CardHeader className="pb-2 border-b border-gray-100 dark:border-gray-800/50">
                <CardTitle className="text-base font-bold text-gray-800 dark:text-gray-100 flex justify-between items-center">
                    Skills Performance
                    {!hasData && <span className="text-[10px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 px-2 py-1 rounded uppercase tracking-wider">Demo Data</span>}
                </CardTitle>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col items-center justify-center p-6 relative">
                <div className="w-full h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <RadarChart cx="50%" cy="50%" outerRadius="70%" data={dataToUse}>
                            <PolarGrid stroke="#e2e8f0" strokeDasharray="3 3" />
                            <PolarAngleAxis 
                                dataKey="type" 
                                tick={{ fill: '#64748b', fontSize: 11 }}
                            />
                            <Radar
                                name="Score"
                                dataKey="value"
                                stroke="#8b5cf6"
                                strokeWidth={2}
                                fill="#8b5cf6"
                                fillOpacity={0.4}
                            />
                            <Tooltip 
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                        </RadarChart>
                    </ResponsiveContainer>
                </div>
                
                {/* Optional overlay indicating data is a placeholder */}
                {!hasData && (
                    <div className="absolute inset-x-0 bottom-0 top-[60px] bg-white/20 dark:bg-gray-900/20 backdrop-blur-[1px] flex items-center justify-center rounded-b-2xl pointer-events-none">
                        <div className="bg-white/90 dark:bg-gray-800/90 px-4 py-2 rounded-full shadow-sm border border-gray-200 dark:border-gray-700">
                            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Take interviews to see stats
                            </p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
