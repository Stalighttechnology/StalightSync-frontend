import os

def read_file(path):
    with open(path, 'r', encoding='utf-8') as f:
        return f.read()

header_code = read_file('c:/Users/raghu/Desktop/NeuroSync-frontend-/src/components/student/dashboard/DashboardTabHeader.tsx')
progress_code = read_file('c:/Users/raghu/Desktop/NeuroSync-frontend-/src/components/student/dashboard/InterviewProgressChart.tsx')
skill_code = read_file('c:/Users/raghu/Desktop/NeuroSync-frontend-/src/components/student/dashboard/SkillPerformanceChart.tsx')
leaderboard_code = read_file('c:/Users/raghu/Desktop/NeuroSync-frontend-/src/components/student/dashboard/LeaderBoard.tsx')
main_code = read_file('c:/Users/raghu/Desktop/NeuroSync-frontend-/src/components/student/dashboard/DashboardTab.tsx')

# Extract DashboardTabHeader
header_start = header_code.find('type DashboardHeaderProps = {')
header_end = header_code.find('export default DashboardTabHeader;')
header_body = header_code[header_start:header_end]

# Extract InterviewProgressChart
progress_start = progress_code.find('export function InterviewProgressChart')
progress_body = progress_code[progress_start:].replace('export function InterviewProgressChart', 'function InterviewProgressChart')
progress_body = progress_body.replace('<Tooltip', '<RechartsTooltip')

# Extract SkillPerformanceChart
skill_start = skill_code.find('const MOCK_DATA = [')
skill_body = skill_code[skill_start:].replace('export function SkillsPerformanceChart', 'function SkillsPerformanceChart')
skill_body = skill_body.replace('<Tooltip', '<RechartsTooltip')

# Extract LeaderBoard
leaderboard_start = leaderboard_code.find('type LeaderboardUser = {')
leaderboard_body = leaderboard_code[leaderboard_start:].replace('export default function LeaderBoard', 'function LeaderBoard')

# Modify Main Code
# Remove imports
imports_to_remove = [
    "import { InterviewProgressChart } from '@/components/student/dashboard/InterviewProgressChart'",
    "import DashboardTabHeader from '@/components/student/dashboard/DashboardTabHeader'",
    "import { SkillsPerformanceChart } from '@/components/student/dashboard/SkillPerformanceChart'",
    "import LeaderBoard from '@/components/student/dashboard/LeaderBoard'",
    "import PlacementStatus from '@/components/student/dashboard/PlacementStatus'"
]
for imp in imports_to_remove:
    main_code = main_code.replace(imp, '')

# Add new imports
new_imports = "import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend, PolarAngleAxis, PolarGrid, Radar, RadarChart } from 'recharts';\nimport { Fragment } from 'react';\n"
main_code = main_code.replace("import React, { Suspense, useState, useEffect } from 'react'", "import React, { Suspense, useState, useEffect } from 'react'\n" + new_imports)

# Combine
split_marker = '// AI-generated content functions'
parts = main_code.split(split_marker)

combined = parts[0] + '\n\n' + \
           header_body + '\n\n' + \
           progress_body + '\n\n' + \
           skill_body + '\n\n' + \
           leaderboard_body + '\n\n' + \
           split_marker + \
           parts[1]

with open('c:/Users/raghu/Desktop/NeuroSync-frontend-/src/components/student/dashboard/DashboardTab.tsx', 'w', encoding='utf-8') as f:
    f.write(combined)

print('Success')
