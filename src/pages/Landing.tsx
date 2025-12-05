import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import type { User } from "../frontend";

interface LandingProps {
  onLogin: (user: User) => void;
}

export function Landing({ onLogin }: LandingProps) {
  const [tab, setTab] = useState<"login" | "register">("login");

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-[#2D5A27] to-[#1a3318]">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating leaves */}
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute opacity-20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `-${Math.random() * 20}%`,
              animation: `float ${5 + Math.random() * 10}s linear infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          >
            <div
              className="w-4 h-4 bg-[#FF6B35] rounded-full"
              style={{
                transform: `rotate(${Math.random() * 360}deg)`,
              }}
            />
          </div>
        ))}

        {/* Forest silhouettes */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 320"
            className="w-full h-auto opacity-30"
            preserveAspectRatio="none"
          >
            <path
              fill="#1a3318"
              d="M0,160L48,144C96,128,192,96,288,106.7C384,117,480,171,576,165.3C672,160,768,96,864,90.7C960,85,1056,139,1152,149.3C1248,160,1344,128,1392,112L1440,96L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
            />
          </svg>
        </div>
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4">
        {/* Title */}
        <div className="text-center mb-8 animate-fade-in">
          <h1 className="text-7xl font-bold text-[#FF6B35] mb-4 drop-shadow-[0_0_20px_rgba(255,107,53,0.5)]">
            FOX DEN
          </h1>
          <p className="text-xl text-white/80 font-medium">
            Run through the forest, avoid the hunters, reach your den!
          </p>
        </div>

        {/* Auth Card */}
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader>
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setTab("login")}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  tab === "login"
                    ? "bg-[#FF6B35] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Login
              </button>
              <button
                onClick={() => setTab("register")}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                  tab === "register"
                    ? "bg-[#FF6B35] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Register
              </button>
            </div>
            <CardTitle>{tab === "login" ? "Welcome Back!" : "Join the Game"}</CardTitle>
            <CardDescription>
              {tab === "login"
                ? "Enter your credentials to continue"
                : "Create an account and get 100 free tokens!"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {tab === "login" ? (
              <LoginForm onSuccess={onLogin} />
            ) : (
              <RegisterForm onSuccess={onLogin} />
            )}
          </CardContent>
        </Card>

        {/* Game description */}
        <div className="mt-8 max-w-2xl text-center text-white/70 text-sm">
          <p>
            Navigate your fox through a dangerous forest. The longer you stay out, the more tokens
            you earn - but beware of hunters, eagles, and fur collectors! Cash out at a den before
            you're caught, or lose everything.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0% {
            transform: translateY(0) rotate(0deg);
          }
          100% {
            transform: translateY(100vh) rotate(360deg);
          }
        }

        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
      `}</style>
    </div>
  );
}
