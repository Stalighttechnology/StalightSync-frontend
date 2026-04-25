"use client";

import { Fragment, useEffect, useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import React from 'react';
import { apiFetch } from '@/lib/api';

// Define the type for leaderboard data
type LeaderboardUser = {
  id: string;
  name: string | null;
  image: string | null;
  totalScore: number;
};

export default function LeaderBoard({ leaderboard }: { leaderboard?: any[] }) {
  const [visibleIndex, setVisibleIndex] = useState(-1);
  const [leaderboardData, setLeaderboardData] = useState<LeaderboardUser[]>([]);

  useEffect(() => {
  const delays = [300, 600, 900];
  delays.forEach((delay, i) => {
    setTimeout(() => {
      setVisibleIndex(i);
    }, delay);
  });

  fetchLeaderboardData();

}, []);  // ✅ REMOVE dependency

  const fetchLeaderboardData = async () => {
    try {
      const response = await apiFetch('/leaderboard/');
      const data = await response.json();
      // Filter to students only, then take top 3
      const students = (data || [])
  .filter((u: any) => (u.role || '').toLowerCase() === 'student')
  .sort((a: any, b: any) =>
  ((b.total_score || 0) / (b.interview_count || 1)) -
  ((a.total_score || 0) / (a.interview_count || 1))
);

// ✅ get max score among all users
const maxScore = Math.max(...students.map((u: any) => u.total_score || 0), 1);

setLeaderboardData(
  students.slice(0, 3).map((u: any) => {
    const avgScore =
      (u.total_score || 0) / (u.interview_count || 1);

    return {
      id: String(u.id ?? ''),
      name: u.name ?? u.first_name ?? u.username ?? null,
      image: u.image ?? null,
      totalScore: Math.round(avgScore)   // ✅ average
    };
  })
);
    } catch (error) {
      console.error('Error fetching leaderboard data:', error);
      setLeaderboardData([]);
    }
  };

  // Convert leaderboard data to the format expected by the UI
  const getItemsFromLeaderboardData = () => {
    return leaderboardData.map((user, index) => {
      // Medal images based on ranking
      let imagepath = '';
      switch (index) {
        case 0: imagepath = 'gold-medal.png'; break;
        case 1: imagepath = 'silver-medal.png'; break;
        case 2: imagepath = 'bronze-medal.png'; break;
      }

      // Background colors based on ranking
      let bg = '#e7e9fb';
      switch (index) {
        case 0: bg = '#1d243c'; break;
        case 1: bg = '#5a5f7a'; break;
        case 2: bg = '#898da5'; break;
      }

      // Z-index and offsets for visual stacking
      let z = 'z-0';
      let offset = '';
      switch (index) {
        case 0: z = 'z-30'; break;
        case 1: z = 'z-20'; offset = '-mt-4'; break;
        case 2: z = 'z-10'; offset = '-mt-5'; break;
      }

      return {
        id: user.id,
        label: user.name || 'Anonymous',
        score: user.totalScore,
        image: user.image,
        bg,
        z,
        offset,
        imagepath
      };
    });
  };

  const items = getItemsFromLeaderboardData();

  return (
    <Card className="flex z-10 flex-col min-w-2xs min-h-[380px] h-full rounded-4xl select-none border border-white/30 dark:border-gray-700 bg-white/40 dark:bg-gray-800/40 backdrop-blur-md shadow-xl">
      <React.Fragment>
        <CardHeader className="items-center pb-0">
          <CardTitle className="student-heading text-gray-900 dark:text-white">Leader Boards</CardTitle>
        </CardHeader>
        <CardContent className="items-center flex justify-center flex-col px-8">
          {items.length > 0 ? (
            items.map((item, index) => (
              <div
                key={`${item.id}-${index}`}
                className={`relative ${item.z} p-6 flex items-end flex-row rounded-4xl text-white text-xl transition-all duration-500 ease-out transform
                  ${item.offset}
                  ${visibleIndex >= index ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
                `}
                style={{ backgroundColor: item.bg }}
              >
                <div className="w-10 h-10 mr-3 rounded-full overflow-hidden">
                  {item.image ? (
                    <img 
                      src={item.image} 
                      alt={`${item.label} avatar`} 
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/logo.png';
                      }}
                    />
                  ) : (
                    <div className="bg-gray-200 dark:bg-gray-600 border-2 border-dashed rounded-full w-full h-full flex items-center justify-center">
                      <span className="text-xs text-gray-500 dark:text-gray-400">?</span>
                    </div>
                  )}
                </div>
                <span className="p-2">{item.label}</span>
                <span className="p-2 font-bold">{item.score}%</span>
                <img src={`/${item.imagepath}`} className='self-end w-[50px] h-[50px]' alt={`${index + 1} place medal`} />
              </div>
            ))
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400">
              No leaderboard data available yet. Complete coding or SQL problems to see rankings!
            </div>
          )}
        </CardContent>
      </React.Fragment>
    </Card>
  );
}

