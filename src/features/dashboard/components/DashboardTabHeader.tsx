"use client";

import React from 'react'


type DashboardHeaderProps = {
    completedInterViews: number,
    totalInterViews: number,
    userName?: string,
    completionPercentage?: number
}


const DashboardTabHeader = (props: DashboardHeaderProps) => {
    // Use the passed completionPercentage or default to 0
    const completionPercentage = props.completionPercentage ?? 0;
    
    return (
      <div className='flex gap-6 flex-col items-center md:items-start pt-12 md:pt-16 lg:pt-20 px-4 lg:px-0'>
        <h2 className='text-4xl z-10 text-gray-900 dark:text-white mb-4'>Welcome in, <span className='font-semibold text-gray-900 dark:text-white'>{props.userName || 'User'}</span></h2>
        <div className='flex w-full items-center md:flex-row flex-col gap-10 md:items-start justify-between mt-6'>

                <div className="flex justify-between items-center flex-col md:flex-row gap-2">
  {/* Interview */}
  <div className="flex z-10 gap-2 w-full flex-row md:flex-col justify-between items-center md:items-start">
    
    <h1 className='text-gray-900 dark:text-white'>Interview</h1>

    <div className="relative z-10 self-end w-[160px] md:w-[200px] bg-[#5a5f7a] dark:bg-[#4a4f5a] rounded-full overflow-hidden">

      {/* ✅ Animated Fill */}
      <div
        className="absolute top-0 left-0 h-full overflow-hidden transition-all duration-700 ease-out"
        style={{ width: `${completionPercentage}%` }}
      >
        <div className="w-full h-full bg-gradient-to-r from-blue-500 to-indigo-600 relative">

          {/* ✅ Moving slanted stripes */}
          <div className="absolute inset-0 bg-[repeating-linear-gradient(
            45deg,
            rgba(255,255,255,0.15) 0px,
            rgba(255,255,255,0.15) 6px,
            transparent 6px,
            transparent 12px
          )] animate-stripes"></div>

        </div>
      </div>

      {/* ✅ Percentage Text */}
      <div className="relative text-xl p-3 pl-5 text-white font-semibold drop-shadow-md">
        {completionPercentage}%
      </div>

    </div>
  </div>
</div>


                <div className='flex flex-wrap sm:flex-row justify-around items-center z-10 gap-12'>
                    {/* <div className='flex relative items-center md:items-end justify-end flex-col'>
                        <span className='text-5xl md:text-6xl'>04</span>
                        <h2 className='text-sm'>Live Interviews</h2>
                    </div> */}
                    <div className='flex  gap-0  items-center sm:items-end justify-end flex-col'>
                        <span className='text-5xl md:text-6xl text-gray-900 dark:text-white'>{props.totalInterViews == 0 ? "00" : props.totalInterViews}</span>
                        <h2 className='text-sm text-gray-600 dark:text-gray-300'>Interviews </h2>
                    </div>
                    <div className='flex  items-center sm:items-end justify-end flex-col'>
                        <span className='text-5xl md:text-6xl text-gray-900 dark:text-white'>{props.completedInterViews == 0 ? "00" : props.completedInterViews}</span>
                        <h2 className='text-sm text-gray-600 dark:text-gray-300'>Completed Interviews </h2>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DashboardTabHeader