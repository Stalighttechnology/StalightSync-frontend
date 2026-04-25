"use client"

import { TrendingUp } from "lucide-react"
import { RadialBar, RadialBarChart } from "recharts"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"




const chartConfig = {
    completed: {
        label: "Completed"
    },
    inprogress: {
        label: "In Progress"
    }
} satisfies ChartConfig



export function InterviewProgressChart({ completedInterviews, inProgressInterviews }: { 
    completedInterviews: number, 
    inProgressInterviews: number 
}) {

    const chartData = [
        { type: "completed", visitors: completedInterviews, fill: "hsl(var(--chart-1))" },
        { type: "inprogress", visitors: inProgressInterviews, fill: "hsl(var(--chart-2))" },
    ]

    return (
        <Card className="flex z-10 min-w-2xs flex-col gap-0 flex-1 h-[380px] rounded-4xl border border-white/30 dark:border-gray-700 bg-white/40 dark:bg-gray-800/40 backdrop-blur-md shadow-xl">
            <CardHeader className="items-center pb-0">
                <CardTitle className="student-heading text-gray-900 dark:text-white">Interview Progress Summary</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-center p-5">
                <ChartContainer
                    config={chartConfig}
                    className="mx-auto w-full h-[220px]"
                >
                    <RadialBarChart data={chartData} innerRadius={40} outerRadius={110}>
                        <ChartTooltip
                            cursor={false}
                            content={<ChartTooltipContent hideLabel nameKey="type" />}
                        />
                        <RadialBar dataKey="visitors" background={false} />
                    </RadialBarChart>
                </ChartContainer>
            </CardContent>

        </Card>
    )
}

