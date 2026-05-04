"use client"

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

export function InterviewProgressChart({ completedInterviews, inProgressInterviews }: { 
    completedInterviews: number, 
    inProgressInterviews: number 
}) {
    const hasData = completedInterviews > 0 || inProgressInterviews > 0;
    
    // Fallback data if everything is 0 to still show a beautiful empty chart
    const data = hasData ? [
        { name: "Completed", value: completedInterviews, color: "#10b981" }, // Emerald 500
        { name: "In Progress", value: inProgressInterviews, color: "#818cf8" }, // Indigo 400
    ] : [
        { name: "No Interviews", value: 1, color: "#e2e8f0" } // Slate 200
    ];

    return (
        <Card className="flex flex-col flex-1 h-[360px] rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
            <CardHeader className="pb-2 border-b border-gray-100 dark:border-gray-800/50">
                <CardTitle className="text-base font-bold text-gray-800 dark:text-gray-100">
                    Interview Progress Summary
                </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col items-center justify-center p-6 relative">
                <div className="w-full h-[240px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={75}
                                outerRadius={95}
                                paddingAngle={hasData ? 5 : 0}
                                dataKey="value"
                                stroke="none"
                                cornerRadius={6}
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            {hasData && <Tooltip 
                                cursor={{fill: 'transparent'}}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />}
                            <Legend 
                                verticalAlign="bottom" 
                                height={36}
                                iconType="circle"
                                formatter={(value) => <span className="text-sm font-medium text-gray-600 dark:text-gray-300 ml-1">{value}</span>}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>
    )
}
