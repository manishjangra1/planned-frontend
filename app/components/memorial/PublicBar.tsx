"use client"
import Link from "next/link"
import Image from "next/image"
import { LogIn, UserPlus } from "lucide-react"
import { useAppSelector } from "@/app/store/hooks"
import { getUserInfoData } from "@/app/store/reducers/life.selector"
import { useEffect, useState } from "react"

const PublicBar = () => {
  const userInfo = useAppSelector(getUserInfoData)
  const [hasMounted, setHasMounted] = useState(false)

  useEffect(() => {
    setHasMounted(true)
  }, [])

  return (
    <div className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-between">
        {/* Left: Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/img/logo1.png"
            width={36}
            height={36}
            alt="My Life My Story"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full"
          />
          <span className="hidden sm:inline text-[#425586] font-semibold text-xs">
            My Life My Story
          </span>
        </Link>

        {/* Right: Auth buttons or user info */}
        {hasMounted && userInfo ? (
          <Link
            href="/dashboard"
            className="flex items-center gap-2 px-3 py-1.5 bg-[#425586] text-white rounded-lg hover:bg-[#2f3f5a] transition-colors text-xs font-medium"
          >
            <span className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-[10px] font-bold">
              {userInfo?.name?.charAt(0)?.toUpperCase() || 'U'}
            </span>
            <span className="hidden sm:inline">Dashboard</span>
            <span className="sm:hidden">Dashboard</span>
          </Link>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="flex items-center gap-1.5 px-3 py-1.5 text-[#425586] hover:text-[#2f3f5a] transition-colors text-xs font-semibold"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Log in</span>
            </Link>
            <Link
              href="/signup"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#425586] text-white rounded-lg hover:bg-[#2f3f5a] transition-colors text-xs font-medium"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Up</span>
              <span className="sm:hidden">Join</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default PublicBar
