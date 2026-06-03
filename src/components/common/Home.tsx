"use client";

import React, { useState } from 'react';
import { Link } from "react-router-dom";
import UserProfileIcon from "@/components/common/UserProfileIcon";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { getDefaultRedirectPath, useAuth } from "@/context/AuthContext";

// --- Sub-components (Inlined for consolidation) ---

const NavBar = () => {
    const { user } = useAuth();
    const getDashboardPath = (role?: string) => getDefaultRedirectPath(role);

    return (
        <header className='px-4 sm:px-6 md:px-8 max-w-full sm:max-w-[540px] md:max-w-[720px] lg:max-w-[960px] xl:max-w-[1280px] mx-auto h-24 w-full sticky top-0 z-[100] bg-white dark:bg-gray-900 items-center flex justify-between'>
            <div className="mr-auto">
                <Link to={"/"}>
                    <h3 className='text-xl md:text-3xl hover:bg-[#bec8ff] dark:hover:bg-gray-700 border-[1px] border-black dark:border-gray-600 rounded-3xl px-3 py-2.5 font-semibold flex items-center'>Stalight Sync</h3>
                </Link>
            </div>
            <div className="flex items-center gap-4 md:gap-10 flex-row">
                <ThemeToggle />
                {!user ? (
                    <>
                        <Link to={"/login"}>
                            <div className="nav-btn">Sign in</div>
                        </Link>
                        <Link to={"/signup"}>
                            <div className="nav-btn">Sign up</div>
                        </Link>
                    </>
                ) : (
                    <>
                        <Link to={getDashboardPath(user?.role)} className="nav-btn">Dashboard</Link>
                        {user?.image ? (
                            <UserProfileIcon isOptionEnabled={true} />
                        ) : (
                            <div className="h-[14px] w-[14px] bg-fuchsia-200"></div>
                        )}
                    </>
                )}
            </div>
        </header>
    );
};

const MainBanner = () => (
    <section className="pt-16 md:pt-20 pb-16 md:pb-20 xl:rounded-4xl items-center md:w-full justify-between flex flex-col-reverse xl:flex-row gap-8 md:gap-12">
        <div className='flex items-center xl:items-start gap-6 md:gap-8 flex-col max-w-2xl'>
            <div className='flex gap-6 flex-col items-center xl:items-start'>
                <h1 className='text-center xl:text-left text-4xl sm:text-5xl md:text-6xl leading-tight font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-gray-100 dark:to-gray-300 bg-clip-text text-transparent'>
                    Stalight Sync – Your Ultimate Online Interview Practice Tool
                </h1>
                <div className="relative">
                    <img 
                        className='visible xl:hidden items-center w-full max-w-[300px] sm:max-w-[400px] mx-auto' 
                        src={"/chatbot.png"} 
                        alt='AI Interview Assistant'
                    />
                </div>
                <p className='text-center xl:text-left text-lg md:text-xl leading-relaxed text-gray-700 dark:text-gray-300'>
                    Face the toughest interviews in the world—rigorous standards, intense questions, and zero room for error. Practice with industry giants and gain the confidence and skills you need to ace any real interview with ease.
                </p>
            </div>
            <Link to={"/dashboard"}>
                <Button className='bg-gradient-to-r from-[#6C3EF4] to-[#5A32D6] text-xl md:text-2xl text-white cursor-pointer px-8 md:px-10 py-6 md:py-8 hover:from-[#5A32D6] hover:to-[#4A1FA0] border-0 rounded-full shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 font-semibold'>
                    Start an Interview
                </Button>
            </Link>
        </div>
        <div className="relative">
            <div className="absolute -top-6 -right-6 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
            <div className="absolute -bottom-6 -left-6 w-64 h-64 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
            <img 
                className='hidden xl:block items-end w-[600px] md:w-[700px] self-end' 
                src={"/chatbot.png"} 
                alt='AI Interview Assistant'
            />
        </div>
    </section>
);

const SubBanner = () => {
    const aiInterviewBenefits = [
        "Realistic Practice", "Actionable Feedback", "Maximum Impact", 
        "Tailored to Your Industry", "Voice & Tone Analysis", 
        "Confidence Building", "Performance Tracking"
    ];
    const vibrantColors = [
        'from-emerald-400 to-emerald-600', 'from-rose-400 to-rose-600',    
        'from-amber-400 to-amber-600', 'from-blue-500 to-blue-700',   
        'from-fuchsia-400 to-fuchsia-600', 'from-purple-500 to-purple-700',  
        'from-cyan-400 to-cyan-600',    
    ];

    return (
        <section className='flex-wrap hidden md:flex justify-center gap-4 md:gap-6 px-4 mt-10 md:mt-16'>
            {aiInterviewBenefits.map((item, index) => (
                <div
                    key={index}
                    className={`relative group overflow-hidden rounded-full px-5 py-3 bg-gradient-to-r ${vibrantColors[index]} shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 cursor-pointer`}
                >
                    <span className="text-white font-bold text-lg relative z-10">{item}</span>
                    <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></div>
                </div>
            ))}
        </section>
    );
};

const ShowCaseBanner1 = () => {
    const containerItems = [
        { head: "Master Your", subhead: "Responses.", content: "Get precise, AI-driven feedback to sharpen your answers and make a lasting impression.", bgColor: "bg-gradient-to-br from-blue-50 to-indigo-50", textColor: "text-blue-600" },
        { head: "Communicate with", subhead: "Confidence.", content: "AI-guided coaching helps you eliminate filler words and awkward pauses for smooth, professional delivery.", bgColor: "bg-gradient-to-br from-indigo-100 to-blue-100", textColor: "text-indigo-700" },
        { head: "Practice Real", subhead: "Scenarios.", content: "Simulate real interview settings so you feel calm, confident, and prepared when it matters most.", bgColor: "bg-gradient-to-br from-gray-900 to-black", textColor: "text-white" },
        { head: "Refine Your", subhead: "Delivery.", content: "Improve tone, pace, and clarity with detailed feedback tailored to your unique speaking style.", bgColor: "bg-gradient-to-br from-blue-50 to-indigo-50", textColor: "text-blue-600" },
        { head: "Get Instant", subhead: "Insights.", content: "Receive real-time suggestions and scoring to track your progress and stay interview-ready.", bgColor: "bg-gradient-to-br from-indigo-100 to-blue-100", textColor: "text-indigo-700" },
        { head: "Ace Any", subhead: "Interview.", content: "From behavioral to technical interviews, practice across formats and industries with intelligent support.", bgColor: "bg-gradient-to-br from-gray-900 to-black", textColor: "text-white" }
    ];

    return (
        <article className='pt-8 md:pt-16 pb-16'>
            <section className='flex flex-col md:flex-row justify-between gap-8 md:gap-12 pt-8 md:pt-12 pb-12 items-center'>
                <h2 className='text-3xl md:text-4xl font-bold text-center md:text-left bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent'>Unlock Your Interview Success</h2>
                <p className='max-w-2xl text-center md:text-left text-lg text-gray-700 leading-relaxed'>
                    Transform your interview skills with AI-driven interviews that mimic real-world scenarios, helping you refine answers, eliminate mistakes, and boost confidence like never before.
                </p>
            </section>
            <section className='grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8'>
                {containerItems.map((item, index) => (
                    <div key={index} className={`${item.bgColor} min-h-[280px] w-full flex flex-col gap-6 justify-between border border-gray-200 rounded-3xl p-8 transition-all duration-300 hover:shadow-xl hover:-translate-y-2`}>
                        <h3 className="flex flex-col">
                            <span className={`text-2xl font-bold ${item.textColor}`}>{item.head}</span>
                            <span className={`text-2xl font-bold ${item.textColor}`}>{item.subhead}</span>
                        </h3>
                        <p className={`text-base ${item.bgColor.includes('black') ? 'text-gray-300' : 'text-gray-700'} leading-relaxed`}>{item.content}</p>
                    </div>
                ))}
            </section>
        </article>
    );
};

const ShowcaseBanner2 = () => (
    <article className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 h-full relative flex flex-col lg:flex-row items-center justify-between p-8 md:p-12 lg:p-16 mt-12 mb-12 md:mt-16 md:mb-16 rounded-[45px] gap-8 md:gap-12 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-purple-200 dark:bg-purple-800 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#6C3EF4]/30 dark:bg-[#6C3EF4]/20 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        <section className="relative z-10 flex flex-col gap-6 items-center lg:items-start max-w-2xl">
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center lg:text-left text-gray-900 dark:text-white">Smarter Practice. Sharper Performance.</h2>
            <p className="text-base md:text-lg text-center lg:text-left text-gray-700 dark:text-gray-300 leading-relaxed">
                Whether you're preparing for behavioral, technical, or niche interviews, <strong className="text-[#6C3EF4] dark:text-purple-400"> AI Interview </strong> adapts to your needs. Get real-time, tailored feedback to improve your delivery, boost your confidence, and master every question.
            </p>
        </section>
        <div className="relative z-10 hidden lg:block">
            <div className="relative w-[300px] h-[300px] md:w-[400px] md:h-[400px]">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-200 to-[#6C3EF4]/40 dark:from-purple-800 dark:to-purple-700 rounded-full blur-2xl opacity-30"></div>
                <img src="/questionsbro.svg" className="object-contain relative z-10" alt="Interview preparation illustration" />
            </div>
        </div>
    </article>
);

const ShowcaseBanner3 = () => {
    const [selected, setSelected] = useState<Record<string, boolean>>({});
    const interviewTips = [
        { head: "Overcome Interview Anxiety", subhead: "Nerves can cloud your thinking, causing hesitation, rambling, or forgetting key points. You want to feel calm and confident, not stressed under pressure. Our AI interviews simulate real job interview scenarios, giving you safe, repeatable practice to build composure and ace the real thing." },
        { head: "Master Unpredictable Questions", subhead: "Curveball questions, behavioral scenarios, or technical challenges can catch even the most prepared candidates off guard. You need to think on your feet and impress. With AI interviews, you'll face tough, realistic questions and get instant feedback to sharpen your responses—ensuring you're ready for anything." },
        { head: "Get the Feedback You Deserve", subhead: "Traditional practice often leaves you guessing where to improve—no constructive insights, just uncertainty. You want clarity on your strengths and weaknesses to stand out. Our AI interviews provide personalized, real-time feedback, helping you refine your delivery and showcase your best self to hiring managers." },
        { head: "Unlock Unlimited Practice Opportunities", subhead: "Scheduling interviews with friends or mentors can be tricky—conflicts, availability, and inconsistent feedback make it hard to prepare. You want reliable, high-quality practice on your terms. With AI interviews, practice anytime, anywhere, at your pace, so you're always interview-ready." },
        { head: "Showcase Your Strengths with Confidence", subhead: "Many candidates struggle to highlight their achievements and skills in a way that resonates with employers. You want to stand out and leave a lasting impression. AI interviews help you craft compelling narratives, eliminate filler words, and project confidence—ensuring you shine in every job interview." }
    ];

    const selectAccordion = (id: string) => {
        setSelected(prev => ({ [id]: !prev[id] }));
    };

    return (
        <article className='pb-16'>
            <section className='flex flex-col md:flex-row justify-between gap-8 md:gap-12 pt-8 md:pt-12 pb-12 items-center'>
                <h2 className='text-3xl md:text-4xl font-bold text-center md:text-left bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent'>How AI Interviews Can Help You Succeed</h2>
                <p className='max-w-2xl text-center md:text-left text-lg text-gray-700 dark:text-gray-300 leading-relaxed'>
                    Stop feeling unprepared and anxious. Discover how AI-powered interviews help you ace your next job interview with confidence.
                </p>
            </section>
            <section>
                <Accordion type="single" className='flex flex-col gap-6' collapsible>
                    {interviewTips.map((item, index) => (
                        <AccordionItem className='border-0 rounded-3xl overflow-hidden shadow-md hover:shadow-lg transition-shadow duration-300' onClick={() => selectAccordion(index.toString())} key={index} value={`item-${index}`}>
                            <AccordionTrigger className={`transition-all duration-300 flex justify-between items-center p-6 md:p-8 w-full text-left ${selected[index.toString()] ? "bg-gradient-to-r from-[#6C3EF4] to-[#5A32D6] text-white" : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700"}`}>
                                <div className='flex items-center gap-4'>
                                    <span className={`text-2xl font-bold w-12 h-12 flex items-center justify-center rounded-full ${selected[index.toString()] ? "bg-white text-[#6C3EF4]" : "bg-purple-100 dark:bg-purple-900/50 text-[#6C3EF4] dark:text-purple-400"}`}>0{index + 1}</span>
                                    <span className='text-xl md:text-2xl font-bold'>{item.head}</span>
                                </div>
                                <div className={`transform transition-transform duration-300 ${selected[index.toString()] ? 'rotate-180' : ''}`}>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </div>
                            </AccordionTrigger>
                            <AccordionContent className={`bg-white dark:bg-gray-800 p-6 md:p-8 transition-all duration-300 ${selected[index.toString()] ? "border-t border-gray-200 dark:border-gray-600" : ""}`}>
                                <p className='text-gray-700 dark:text-gray-300 text-lg leading-relaxed'>{item.subhead}</p>
                            </AccordionContent>
                        </AccordionItem>
                    ))}
                </Accordion>
            </section>
        </article>
    );
};

const Footer = () => (
    <footer className='md:h-[400px] mb-auto min-h-[300px] items-center md:items-start flex flex-col gap-10 mt-20 text-white py-10 rounded-t-[45px] p-6 md:px-20 max-w-full sm:max-w-[540px] md:max-w-[720px] lg:max-w-[960px] xl:max-w-[1180px] mx-auto bg-slate-900 dark:bg-black'>
        <div className='w-fit'>
            <Link to={"/"}>
                <h3 className='text-3xl border-[#bec8ff] border-[1px] rounded-3xl px-3.5 py-2.5 font-semibold flex items-center'>Stalight Sync</h3>
            </Link>
        </div>
        <div className='flex flex-col md:flex-row items-center gap-20'>
            <div className='flex flex-col gap-3'>
                <h1 className='text-xl text-blue-200'>Contact us</h1>
                <span>Email: riturithesh66@gmail.com</span>
                <span>Name: Ritesh N</span>
                <span>Country: India</span>
                <span>Portfolio: <a href="https://riteshn.me" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">https://riteshn.me</a></span>
            </div>
        </div>
        <hr className="w-full opacity-10" />
    </footer>
);

// --- Main Page ---

const Home = () => {
    return (
        <div className="w-full bg-white dark:bg-gray-900">
            <NavBar />
            <main className="px-4 sm:px-6 md:px-8 max-w-[720px] lg:max-w-[960px] xl:max-w-[1280px] mx-auto">
                <MainBanner />
                <SubBanner />
                <ShowCaseBanner1 />
                <ShowcaseBanner2 />
                <ShowcaseBanner3 />
            </main>
            <Footer />
        </div>
    );
};

export default Home;
