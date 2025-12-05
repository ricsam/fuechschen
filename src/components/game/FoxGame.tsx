import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Fox } from "./Fox";
import { Forest } from "./Forest";
import { EnemyManager } from "./Enemies";
import { FoxDen } from "./FoxDen";
import { getMultiplier } from "@/lib/game-math";
import type { User } from "../../frontend";
import { Button } from "@/components/ui/button";

interface FoxGameProps {
  gameId: number;
  betAmount: number;
  user: User;
  onGameEnd: (result: { won: boolean; payout: number; newBalance: number }) => void;
}

export function FoxGame({ gameId, betAmount, user, onGameEnd }: FoxGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [step, setStep] = useState(0);
  const [multiplier, setMultiplier] = useState(1.0);
  const [showCashoutPrompt, setShowCashoutPrompt] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!canvasRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87ceeb); // Sky blue
    scene.fog = new THREE.Fog(0x87ceeb, 10, 50);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 8);
    camera.lookAt(0, 0, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);

    // Create game objects
    const fox = new Fox({
      gloves: user.gloves,
      cap: user.cap,
      shirt: user.shirt,
    });
    scene.add(fox.group);

    const forest = new Forest();
    scene.add(forest.group);

    const enemyManager = new EnemyManager(scene);
    
    const foxDen = new FoxDen();
    scene.add(foxDen.group);

    // Game state
    let currentStep = 0;
    let foxPosition = new THREE.Vector3(0, 0, 0);
    let isRunning = true;
    let stepTimer = 0;
    const stepInterval = 0.5; // Step every 0.5 seconds
    let denSpawned = false;
    let lastEnemySpawn = 0;
    const enemySpawnInterval = 3; // Spawn enemy every 3 seconds

    // Cashout handler
    const handleCashout = async () => {
      if (!isRunning) return;
      isRunning = false;

      try {
        const response = await fetch("/api/game/cashout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ gameId, step: currentStep }),
        });

        const data = await response.json();

        if (data.won) {
          setMessage(`Safe! You won ${data.payout} tokens! (${data.multiplier.toFixed(2)}x)`);
        } else {
          setMessage(`Caught! The hunter was at step ${data.hunterStep}!`);
        }

        setGameOver(true);
        
        setTimeout(() => {
          onGameEnd({
            won: data.won,
            payout: data.payout,
            newBalance: data.newBalance,
          });
        }, 2000);
      } catch (error) {
        console.error("Cashout error:", error);
        setMessage("Error cashing out!");
      }
    };

    // Input handling
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        console.log("Space pressed! Den spawned:", denSpawned, "Can cashout:", foxDen.canCashout(foxPosition));
        if (denSpawned && foxDen.canCashout(foxPosition)) {
          handleCashout();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    // Handle window resize
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    // Animation loop
    const clock = new THREE.Clock();
    
    const animate = () => {
      if (!isRunning) {
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
        return;
      }

      const delta = clock.getDelta();

      // Update step timer
      stepTimer += delta;
      if (stepTimer >= stepInterval) {
        stepTimer = 0;
        currentStep++;
        setStep(currentStep);
        setMultiplier(getMultiplier(currentStep));

        // Spawn fox den after step 5
        if (currentStep === 5 && !denSpawned) {
          denSpawned = true;
          foxDen.spawn(new THREE.Vector3(
            foxPosition.x + (Math.random() - 0.5) * 10,
            0,
            foxPosition.z + 15 + Math.random() * 5
          ));
        }

        // Move den occasionally
        if (denSpawned && currentStep % 8 === 0) {
          foxDen.spawn(new THREE.Vector3(
            foxPosition.x + (Math.random() - 0.5) * 15,
            0,
            foxPosition.z + 15 + Math.random() * 10
          ));
        }
      }

      // Fox movement (automatic forward, slight random sway)
      const moveSpeed = 5;
      foxPosition.z += moveSpeed * delta;
      foxPosition.x += Math.sin(Date.now() * 0.001) * delta * 2;
      fox.group.position.copy(foxPosition);

      // Update fox animation
      fox.updateAnimation(delta);

      // Update forest (infinite scrolling)
      forest.updateInfiniteScroll(foxPosition);

      // Update den
      if (denSpawned) {
        foxDen.update(delta);
        setShowCashoutPrompt(foxDen.canCashout(foxPosition));
      }

      // Spawn enemies
      lastEnemySpawn += delta;
      if (lastEnemySpawn >= enemySpawnInterval && currentStep > 2) {
        lastEnemySpawn = 0;
        enemyManager.spawnEnemy(foxPosition, currentStep);
      }

      // Update enemies and check collision
      const collision = enemyManager.update(foxPosition, delta);
      if (collision) {
        isRunning = false;
        setGameOver(true);
        setMessage("Caught! You lose everything!");
        
        setTimeout(async () => {
          try {
            const response = await fetch("/api/game/cashout", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ gameId, step: 999 }), // High step = caught
            });
            const data = await response.json();
            onGameEnd({
              won: false,
              payout: 0,
              newBalance: data.newBalance,
            });
          } catch (error) {
            console.error("Collision cashout error:", error);
          }
        }, 2000);
      }

      // Camera follows fox (third-person from behind)
      camera.position.x = foxPosition.x;
      camera.position.y = foxPosition.y + 5;
      camera.position.z = foxPosition.z - 8; // Behind the fox (fox runs in +z direction)
      camera.lookAt(foxPosition);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    animate();

    // Cleanup
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
    };
  }, [gameId, betAmount, user, onGameEnd]);

  return (
    <div className="relative w-full h-screen">
      <canvas ref={canvasRef} className="block w-full h-full" />
      
      {/* HUD */}
      <div className="absolute top-4 left-4 bg-black/50 backdrop-blur-sm text-white p-4 rounded-lg">
        <div className="space-y-2">
          <div>
            <span className="text-sm opacity-70">Step:</span>
            <span className="ml-2 text-2xl font-bold">{step}</span>
          </div>
          <div>
            <span className="text-sm opacity-70">Multiplier:</span>
            <span className="ml-2 text-2xl font-bold text-[#FF6B35]">
              {multiplier.toFixed(2)}x
            </span>
          </div>
          <div>
            <span className="text-sm opacity-70">Potential Win:</span>
            <span className="ml-2 text-xl font-bold text-green-400">
              {Math.floor(betAmount * multiplier)} 🦊
            </span>
          </div>
        </div>
      </div>

      {/* Cashout prompt */}
      {showCashoutPrompt && !gameOver && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/70 backdrop-blur-sm text-white p-6 rounded-lg text-center border-4 border-[#FF6B35] shadow-lg shadow-[#FF6B35]/50">
          <div className="text-3xl font-bold mb-4 animate-pulse text-[#FF6B35]">🦊 FOX DEN NEARBY! 🦊</div>
          <p className="mb-4 text-lg">Press <kbd className="px-3 py-1 bg-white text-black rounded font-bold mx-1">SPACE</kbd> to cash out safely!</p>
          <Button
            onClick={async () => {
              const response = await fetch("/api/game/cashout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ gameId, step }),
              });
              const data = await response.json();
              setGameOver(true);
              setMessage(data.won 
                ? `Safe! You won ${data.payout} tokens! (${data.multiplier.toFixed(2)}x)`
                : `Caught! The hunter was at step ${data.hunterStep}!`
              );
              setTimeout(() => {
                onGameEnd({
                  won: data.won,
                  payout: data.payout,
                  newBalance: data.newBalance,
                });
              }, 2000);
            }}
            className="bg-[#FF6B35] hover:bg-[#ff8555] text-white font-bold text-lg px-8 py-3"
          >
            CASH OUT NOW
          </Button>
          <div className="mt-4 text-sm opacity-80">
            Win: {Math.floor(betAmount * multiplier)} tokens ({multiplier.toFixed(2)}x)
          </div>
        </div>
      )}

      {/* Visual indicator when den is in range but not close enough */}
      {step >= 5 && !showCashoutPrompt && !gameOver && (
        <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 bg-black/50 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-center">
          <div className="text-lg">👀 Looking for den...</div>
        </div>
      )}

      {/* Game over message */}
      {gameOver && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg text-center max-w-md">
            <h2 className="text-3xl font-bold mb-4">
              {message.includes("Safe") ? "🎉 Success!" : "💥 Game Over"}
            </h2>
            <p className="text-xl mb-4">{message}</p>
            <p className="text-sm text-gray-600">Returning to lobby...</p>
          </div>
        </div>
      )}

      {/* Instructions */}
      {!gameOver && step < 3 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/50 backdrop-blur-sm text-white px-6 py-3 rounded-lg text-center">
          <p>Your fox runs automatically! Look for glowing dens to cash out!</p>
        </div>
      )}

      {/* Space key reminder - always visible */}
      {!gameOver && step >= 3 && (
        <div className="absolute bottom-4 right-4 bg-black/30 backdrop-blur-sm text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2">
          <kbd className="px-2 py-1 bg-white/20 rounded font-mono">SPACE</kbd>
          <span>to cash out at den</span>
        </div>
      )}
    </div>
  );
}
