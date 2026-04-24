"use client";

import { Link } from "react-router-dom";
import UserProfileIcon from "@/common/auth/UserProfileIcon";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getDefaultRedirectPath, useAuth } from "@/context/AuthContext";

const getDashboardPath = (role?: string) => getDefaultRedirectPath(role);

const NavBar = () => {
    const { user } = useAuth();

    return (
        <header className='px-4 sm:px-6 md:px-8 max-w-full sm:max-w-[540px] md:max-w-[720px] lg:max-w-[960px] xl:max-w-[1280px] mx-auto h-24 w-full sticky top-0 z-[100] bg-white dark:bg-gray-900 items-center flex justify-between'>
            <div className="mr-auto">
                <Link to={"/"}>
                    <h3 className='text-xl md:text-3xl hover:bg-[#bec8ff] dark:hover:bg-gray-700 border-[1px] border-black dark:border-gray-600 rounded-3xl px-3 py-2.5 font-semibold flex items-center'>NeuroSync</h3>
                </Link>
            </div>
            <div className="flex items-center gap-4 md:gap-10 flex-row">
                <ThemeToggle />
                {
                    !user &&
                    <>
                        <Link to={"/login"} >
                            <div className="nav-btn">
                                Sign in
                            </div>
                        </Link>
                        <Link to={"/signup"} >
                            <div className="nav-btn">
                                Sign up
                            </div>
                        </Link>
                    </>
                }
                {
                    user &&
                    <>
                        <Link to={getDashboardPath(user?.role)} className="nav-btn">Dashboard</Link>
                        <>
                            {
                                user?.image
                                    ? <UserProfileIcon isOptionEnabled={true} />
                                    : <div className="h-[14px] w-[14px] bg-fuchsia-200"></div>
                            }

                        </>


                    </>
                }
            </div>

        </header>
    )
}

export default NavBar

