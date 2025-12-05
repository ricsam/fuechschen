import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Fox } from "@/components/game/Fox";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { User } from "../frontend";

interface ProfileProps {
  user: User;
  onNavigate: (path: "/game" | "/profile") => void;
  updateUser: (updates: Partial<User>) => void;
}

export function Profile({ user, onNavigate, updateUser }: ProfileProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gloves, setGloves] = useState(user.gloves);
  const [cap, setCap] = useState(user.cap);
  const [shirt, setShirt] = useState(user.shirt);
  const [saving, setSaving] = useState(false);
  const foxRef = useRef<Fox | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2d5a27);

    // Camera
    const camera = new THREE.PerspectiveCamera(
      50,
      400 / 400,
      0.1,
      1000
    );
    camera.position.set(0, 2, 5);
    camera.lookAt(0, 1, 0);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
    });
    renderer.setSize(400, 400);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    scene.add(directionalLight);

    // Create fox
    const fox = new Fox({
      gloves: user.gloves,
      cap: user.cap,
      shirt: user.shirt,
    });
    fox.group.position.y = 0;
    scene.add(fox.group);
    foxRef.current = fox;

    // Platform
    const platformGeometry = new THREE.CylinderGeometry(1.5, 1.5, 0.2, 32);
    const platformMaterial = new THREE.MeshStandardMaterial({ color: 0x3a5f2f });
    const platform = new THREE.Mesh(platformGeometry, platformMaterial);
    platform.position.y = -0.1;
    scene.add(platform);

    // Animation loop
    const clock = new THREE.Clock();
    let rotationSpeed = 0;

    const animate = () => {
      const delta = clock.getDelta();
      
      // Rotate fox slowly
      fox.group.rotation.y += delta * 0.5;
      
      // Idle animation
      fox.updateAnimation(delta * 0.3);

      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    animate();

    // Cleanup
    return () => {
      renderer.dispose();
    };
  }, [user]);

  // Update fox when customization changes
  useEffect(() => {
    if (foxRef.current) {
      foxRef.current.updateCustomization({
        gloves,
        cap,
        shirt,
      });
    }
  }, [gloves, cap, shirt]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch("/api/profile/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gloves, cap, shirt }),
      });

      if (response.ok) {
        updateUser({ gloves, cap, shirt });
        alert("Customization saved!");
      } else {
        alert("Failed to save customization");
      }
    } catch (error) {
      console.error("Save error:", error);
      alert("Failed to save customization");
    } finally {
      setSaving(false);
    }
  };

  const hasChanges = gloves !== user.gloves || cap !== user.cap || shirt !== user.shirt;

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
          <Button
            onClick={() => onNavigate("/game")}
            className="bg-[#FF6B35] hover:bg-[#ff8555] text-white"
          >
            Back to Game
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Fox Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Fox Preview</CardTitle>
            </CardHeader>
            <CardContent className="flex justify-center">
              <canvas ref={canvasRef} className="rounded-lg" />
            </CardContent>
          </Card>

          {/* Customization Options */}
          <Card>
            <CardHeader>
              <CardTitle>Customize Your Fox</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="cap">Cap</Label>
                <Select value={cap} onValueChange={setCap}>
                  <SelectTrigger id="cap">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Red Cap</SelectItem>
                    <SelectItem value="blue">Blue Cap</SelectItem>
                    <SelectItem value="green">Green Cap</SelectItem>
                    <SelectItem value="yellow">Yellow Cap</SelectItem>
                    <SelectItem value="black">Black Cap</SelectItem>
                    <SelectItem value="white">White Cap</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="shirt">Shirt</Label>
                <Select value={shirt} onValueChange={setShirt}>
                  <SelectTrigger id="shirt">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Royal Blue</SelectItem>
                    <SelectItem value="red">Red Shirt</SelectItem>
                    <SelectItem value="green">Green Shirt</SelectItem>
                    <SelectItem value="blue">Blue Shirt</SelectItem>
                    <SelectItem value="yellow">Yellow Shirt</SelectItem>
                    <SelectItem value="purple">Purple Shirt</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="gloves">Gloves</Label>
                <Select value={gloves} onValueChange={setGloves}>
                  <SelectTrigger id="gloves">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">White Gloves</SelectItem>
                    <SelectItem value="red">Red Gloves</SelectItem>
                    <SelectItem value="blue">Blue Gloves</SelectItem>
                    <SelectItem value="black">Black Gloves</SelectItem>
                    <SelectItem value="yellow">Yellow Gloves</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4">
                <Button
                  onClick={handleSave}
                  disabled={!hasChanges || saving}
                  className="w-full bg-[#FF6B35] hover:bg-[#ff8555] text-white"
                >
                  {saving ? "Saving..." : hasChanges ? "Save Changes" : "No Changes"}
                </Button>
              </div>

              <div className="text-sm text-gray-600 bg-gray-100 p-4 rounded-lg">
                <p className="font-medium mb-2">About Your Fox</p>
                <p>Customize your fox's appearance with different caps, shirts, and gloves. Your choices will be visible in the game!</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Stats */}
        <Card className="max-w-4xl mx-auto mt-8">
          <CardHeader>
            <CardTitle>Player Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gray-100 rounded-lg">
                <div className="text-sm text-gray-600">Username</div>
                <div className="text-xl font-bold">{user.username}</div>
              </div>
              <div className="text-center p-4 bg-gray-100 rounded-lg">
                <div className="text-sm text-gray-600">Balance</div>
                <div className="text-xl font-bold text-[#FF6B35]">{user.balance} 🦊</div>
              </div>
              <div className="text-center p-4 bg-gray-100 rounded-lg">
                <div className="text-sm text-gray-600">Status</div>
                <div className="text-xl font-bold text-green-600">Active</div>
              </div>
              <div className="text-center p-4 bg-gray-100 rounded-lg">
                <div className="text-sm text-gray-600">Style</div>
                <div className="text-xl font-bold">Custom</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
