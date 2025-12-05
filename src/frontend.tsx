import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { Landing } from "./pages/Landing";
import { Game } from "./pages/Game";
import { Profile } from "./pages/Profile";

export interface User {
  id: number;
  username: string;
  balance: number;
  gloves: string;
  cap: string;
  shirt: string;
}

type Route = "/" | "/game" | "/profile";

function Router() {
  const [route, setRoute] = useState<Route>("/");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check authentication on mount
  useEffect(() => {
    checkAuth();
  }, []);

  // Handle hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1) || "/";
      setRoute(hash as Route);
    };

    window.addEventListener("hashchange", handleHashChange);
    handleHashChange(); // Initial check

    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const checkAuth = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      }
    } catch (error) {
      console.error("Auth check failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const navigate = (path: Route) => {
    window.location.hash = path;
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
    navigate("/game");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setUser(null);
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      setUser({ ...user, ...updates });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#2D5A27] to-[#1a3318]">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    );
  }

  // Route protection
  if (!user && (route === "/game" || route === "/profile")) {
    navigate("/");
    return null;
  }

  if (user && route === "/") {
    navigate("/game");
    return null;
  }

  return (
    <>
      {route === "/" && <Landing onLogin={handleLogin} />}
      {route === "/game" && user && (
        <Game user={user} onLogout={handleLogout} onNavigate={navigate} updateUser={updateUser} />
      )}
      {route === "/profile" && user && (
        <Profile user={user} onNavigate={navigate} updateUser={updateUser} />
      )}
    </>
  );
}

const root = createRoot(document.getElementById("root")!);
root.render(<Router />);
