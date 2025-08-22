import Link from "next/link";
import { Icons } from "@/shared/components/icons";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
  rightSideTitle: string;
  rightSideDescription: string;
  rightSideIcon: keyof typeof Icons;
}

export function AuthLayout({
  children,
  title,
  subtitle,
  rightSideTitle,
  rightSideDescription,
  rightSideIcon,
}: AuthLayoutProps) {
  const IconComponent = Icons[rightSideIcon];

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      {/* Subtle AI particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-20 w-1 h-1 bg-ai/20 rounded-full animate-pulse"></div>
        <div className="absolute bottom-32 right-1/4 w-1 h-1 bg-ai/15 rounded-full animate-pulse delay-1000"></div>
        <div className="absolute top-1/3 right-1/4 w-0.5 h-0.5 bg-ai/10 rounded-full animate-pulse delay-500"></div>
      </div>

      {/* Clean header */}
      <header className="absolute top-0 left-0 right-0 z-10 p-6">
        <Link href="/" className="inline-block group">
          <div className="w-10 h-10 bg-black dark:bg-white rounded-lg flex items-center justify-center group-hover:bg-ai dark:group-hover:bg-ai transition-colors duration-300">
            <Icons.triangle className="h-5 w-5 text-white dark:text-black group-hover:text-black" />
          </div>
        </Link>
      </header>

      {/* Main content */}
      <div className="flex min-h-screen">
        {/* Left side - Form */}
        <div className="flex-1 flex items-center justify-center px-8 lg:px-12 relative">
          <div className="w-full max-w-sm relative z-10">
            {/* Clean title section */}
            <div className="mb-12 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-gray-50 dark:bg-gray-950 rounded-full text-xs font-medium text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-800 mb-6">
                <div className="w-1.5 h-1.5 bg-ai rounded-full animate-pulse"></div>
                OpenKola AI
              </div>
              
              <h1 className="text-3xl font-bold text-black dark:text-white mb-3 tracking-tight">
                {title}
              </h1>
              
              <p className="text-gray-600 dark:text-gray-300 font-medium leading-relaxed">
                {subtitle}
              </p>
            </div>

            {/* Clean form container */}
            <div className="relative">
              <div className="bg-white dark:bg-black rounded-2xl p-8 border border-gray-200 dark:border-gray-800 shadow-subtle">
                {children}
              </div>
            </div>
          </div>
        </div>

        {/* Right side - AI Conversation */}
        <div className="hidden lg:flex flex-1 relative overflow-hidden">
          {/* Subtle background */}
          <div className="absolute inset-0 bg-gray-50 dark:bg-gray-950"></div>

          {/* AI Background patterns */}
          <div className="absolute inset-0 pointer-events-none opacity-30">
            {/* Neural network lines */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 600">
              <defs>
                <linearGradient id="aiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4ae598" />
                  <stop offset="100%" stopColor="#000000" />
                </linearGradient>
              </defs>
              {/* Neural connections */}
              <path d="M50 100 Q200 150 350 100" stroke="#4ae598" strokeWidth="2" fill="none" opacity="0.6" />
              <path d="M80 200 Q200 250 320 200" stroke="#4ae598" strokeWidth="1.5" fill="none" opacity="0.4" />
              <path d="M60 300 Q200 350 340 300" stroke="#4ae598" strokeWidth="2" fill="none" opacity="0.6" />
              <path d="M70 400 Q200 450 330 400" stroke="#4ae598" strokeWidth="1.5" fill="none" opacity="0.4" />
              <path d="M90 500 Q200 550 310 500" stroke="#4ae598" strokeWidth="2" fill="none" opacity="0.6" />
              
              {/* Nodes */}
              <circle cx="50" cy="100" r="4" fill="#4ae598" opacity="0.8" />
              <circle cx="200" cy="150" r="6" fill="#4ae598" opacity="1" />
              <circle cx="350" cy="100" r="4" fill="#4ae598" opacity="0.8" />
              <circle cx="80" cy="200" r="3" fill="#4ae598" opacity="0.6" />
              <circle cx="320" cy="200" r="4" fill="#4ae598" opacity="0.8" />
              <circle cx="200" cy="300" r="7" fill="#4ae598" opacity="1" />
              <circle cx="150" cy="450" r="4" fill="#4ae598" opacity="0.8" />
            </svg>

            {/* Binary code pattern */}
            <div className="absolute top-16 left-12 font-ai-title text-sm text-ai/40 transform rotate-12">
              01001001 01000001
            </div>
            <div className="absolute top-40 right-20 font-ai-title text-xs text-ai/30 transform -rotate-6">
              11000101 10101010
            </div>
            <div className="absolute bottom-24 left-20 font-ai-title text-sm text-ai/40 transform rotate-3">
              01101100 01100101
            </div>
            <div className="absolute bottom-48 right-16 font-ai-title text-base text-ai/50 transform -rotate-12">
              AI.learn()
            </div>
            <div className="absolute top-60 left-32 font-ai-title text-xs text-ai/25 transform rotate-45">
              neural.process()
            </div>
            <div className="absolute bottom-36 left-8 font-ai-title text-sm text-ai/35 transform -rotate-15">
              &lt;learn/&gt;
            </div>
          </div>

          {/* Floating AI conversation cards */}
          <div className="absolute inset-0 pointer-events-none">
            {/* User message */}
            <div className="absolute top-20 right-8 animate-pulse delay-0">
              <div className="bg-gradient-to-r from-black to-gray-800 rounded-2xl p-3 max-w-48 shadow-lg">
                <p className="text-white text-sm">How do I say "hello" in Yoruba?</p>
              </div>
            </div>

            {/* AI response */}
            <div className="absolute top-36 right-12 animate-pulse delay-1000">
              <div className="bg-gradient-to-r from-ai to-ai/80 rounded-2xl p-3 max-w-52 shadow-lg">
                <p className="text-black text-sm font-medium">Say "Bawo" or "E ku aaro" for good morning!</p>
              </div>
            </div>

            {/* User follow-up */}
            <div className="absolute top-56 right-6 animate-pulse delay-2000">
              <div className="bg-gradient-to-r from-black to-gray-800 rounded-2xl p-3 max-w-44 shadow-lg">
                <p className="text-white text-sm">Perfect! What about "thank you"?</p>
              </div>
            </div>

            {/* AI response 2 */}
            <div className="absolute top-72 right-10 animate-pulse delay-3000">
              <div className="bg-gradient-to-r from-ai to-ai/80 rounded-2xl p-3 max-w-40 shadow-lg">
                <p className="text-black text-sm font-medium">"E se" or "O se"</p>
              </div>
            </div>

            {/* Bottom conversation */}
            <div className="absolute bottom-32 left-8 animate-pulse delay-500">
              <div className="bg-gradient-to-r from-black to-gray-800 rounded-2xl p-3 max-w-44 shadow-lg">
                <p className="text-white text-sm">Teach me Swahili</p>
              </div>
            </div>

            <div className="absolute bottom-16 left-12 animate-pulse delay-1500">
              <div className="bg-gradient-to-r from-ai to-ai/80 rounded-2xl p-3 max-w-48 shadow-lg">
                <p className="text-black text-sm font-medium">Let's start with "Jambo" - hello!</p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="max-w-md text-center z-10">
              <h2 className="text-3xl font-ai-title font-bold text-black dark:text-white mb-6 tracking-tight">
                {rightSideTitle}
              </h2>
              
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed text-lg font-ai-body">
                {rightSideDescription}
              </p>

              {/* AI badge */}
              <div className="mt-8">
                <span className="px-4 py-2 bg-gradient-to-r from-ai/10 to-ai/20 text-ai rounded-full text-sm font-ai-title font-medium border border-ai/20">
                  AI-Powered Learning
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}