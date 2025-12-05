import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FoxGame } from "@/components/game/FoxGame";
import type { User } from "../frontend";

interface GameProps {
  user: User;
  onLogout: () => void;
  onNavigate: (path: "/game" | "/profile") => void;
  updateUser: (updates: Partial<User>) => void;
}

export function Game({ user, onLogout, onNavigate, updateUser }: GameProps) {
  const [gameState, setGameState] = useState<"idle" | "playing" | "ended">("idle");
  const [betAmount, setBetAmount] = useState("10");
  const [gameId, setGameId] = useState<number | null>(null);

  const handleStartGame = async () => {
    const bet = parseInt(betAmount);
    if (isNaN(bet) || bet <= 0) {
      alert("Please enter a valid bet amount");
      return;
    }

    if (bet > user.balance) {
      alert("Insufficient balance");
      return;
    }

    try {
      const response = await fetch("/api/game/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ betAmount: bet }),
      });

      if (!response.ok) {
        const data = await response.json();
        alert(data.error || "Failed to start game");
        return;
      }

      const data = await response.json();
      setGameId(data.gameId);
      updateUser({ balance: data.newBalance });
      setGameState("playing");
    } catch (error) {
      console.error("Start game error:", error);
      alert("Failed to start game");
    }
  };

  const handleGameEnd = (result: { won: boolean; payout: number; newBalance: number }) => {
    updateUser({ balance: result.newBalance });
    setGameState("ended");
    
    setTimeout(() => {
      setGameState("idle");
      setGameId(null);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#2D5A27] to-[#1a3318]">
      {/* Header */}
      <header className="bg-black/30 backdrop-blur-sm border-b border-white/10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-2xl font-bold text-[#FF6B35]">FOX DEN</h1>
            <div className="text-white">
              <span className="text-sm opacity-70">Balance:</span>
              <span className="ml-2 text-lg font-bold">{user.balance} 🦊</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              onClick={() => onNavigate("/profile")}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              Customize Fox
            </Button>
            <Button
              variant="outline"
              onClick={onLogout}
              className="bg-white/10 border-white/20 text-white hover:bg-white/20"
            >
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Game area */}
      <div className="container mx-auto px-4 py-8">
        {gameState === "idle" && (
          <Card className="max-w-md mx-auto p-6">
            <h2 className="text-2xl font-bold mb-4">Start Your Run</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Bet Amount (tokens)</label>
                <Input
                  type="number"
                  value={betAmount}
                  onChange={(e) => setBetAmount(e.target.value)}
                  min="1"
                  max={user.balance}
                  placeholder="Enter bet amount"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Available: {user.balance} tokens
                </p>
              </div>
              <Button
                onClick={handleStartGame}
                className="w-full bg-[#FF6B35] hover:bg-[#ff8555] text-white font-bold"
                disabled={user.balance === 0}
              >
                {user.balance === 0 ? "No Tokens Available" : "Start Game"}
              </Button>
              <div className="text-sm text-gray-600 mt-4">
                <p className="font-medium mb-2">How to Play:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Your fox runs through the forest automatically</li>
                  <li>Every step increases your multiplier (2% per step)</li>
                  <li>Find a fox den (glowing hole) to cash out safely</li>
                  <li>Avoid hunters, eagles, and fur collectors!</li>
                  <li>Press SPACE or click den to cash out</li>
                </ul>
              </div>
            </div>
          </Card>
        )}

        {gameState === "playing" && gameId && (
          <FoxGame
            gameId={gameId}
            betAmount={parseInt(betAmount)}
            user={user}
            onGameEnd={handleGameEnd}
          />
        )}

        {gameState === "ended" && (
          <div className="text-center text-white">
            <p className="text-2xl mb-4">Game Over! Returning to lobby...</p>
          </div>
        )}
      </div>
    </div>
  );
}
