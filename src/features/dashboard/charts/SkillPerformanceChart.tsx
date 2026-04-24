"use client"

import { TrendingUp } from "lucide-react"
import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"


// const chartData = [
//     { type: "Problem Solving", value: 186 },
//     { type: "System Design", value: 305 },
//     { type: "Communication Skills", value: 237 },
//     { type: "Technical Accuracy", value: 273 },
//     { type: "Behavioral Responses", value: 209 },
//     { type: "Time Management", value: 214 },
// ]

const chartConfig = {
    value: {
        label: "value",
        color: "hsl(var(--chart-1))",
    },
} satisfies ChartConfig


export function SkillsPerformanceChart({ ChartData }: any) {
    return (
        <Card className="flex flex-col flex-1 h-[360px] bg-white/60 dark:bg-gray-800/60 rounded-4xl border-gray-200 dark:border-gray-700">
            
            <CardHeader>
                <CardTitle className="text-gray-900 dark:text-white">
                    Skills Performance
                </CardTitle>
            </CardHeader>

            <CardContent className="flex items-center justify-center flex-1 p-5">
                <ChartContainer
                    config={chartConfig}
                    className="w-full h-[220px]"
                >
                    <RadarChart data={ChartData}>
                        <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                        <PolarAngleAxis dataKey="type" />
                        <PolarGrid />
                        <Radar
                            dataKey="value"
                            fill="var(--color-value)"
                            fillOpacity={0.6}
                        />
                    </RadarChart>
                </ChartContainer>
            </CardContent>

        </Card>
    )
}

