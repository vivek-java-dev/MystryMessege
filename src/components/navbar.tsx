'use client'

import React from "react"
import Link from "next/link"
import { useSession,signOut } from "next-auth/react"
import { User } from "next-auth"
import { Button } from "./ui/button"

const Navbar = () => {
    const {data:session} = useSession()
    const user:User = session?.user 
    return(
        <nav className="sticky top-0 z-50 w-full border-b bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60">
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8">
                <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight hover:opacity-90">
                    <span className="hidden sm:inline">Mystry Message</span>
                </Link>

                <div className="flex items-center gap-3">
                    {
                        session ? (
                            <>
                                <span className="hidden text-sm text-gray-600 sm:inline">Welcome, {user.username || user.email}</span>
                                <Button variant="secondary" onClick={() => signOut()}>Logout</Button>
                            </>
                        ) : (
                            <Link href="/sign-in">
                                <Button>Login</Button>
                            </Link>
                        )
                    }
                </div>
            </div>
        </nav>
    )
}
export default Navbar