"use client";

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getMe as getMeApi } from "@/lib/api"; // Ensure this path is correct

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadUser = useCallback(async () => {
    // 1. Check for token in storage
    const token = localStorage.getItem("rag_token");
    
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      // 2. Verify token with backend
      const res = await getMeApi();
      setUser(res.data);
    } catch (err) {
      console.error("Session expired or invalid:", err);
      localStorage.removeItem("rag_token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  // ✅ FIX: Arguments swapped to match (userData, token)
  function loginUser(userData, token) {
    // 🛡️ Safety Check: Ensure token is actually a string
    if (!token || typeof token !== "string") {
      console.error("❌ AuthContext Error: Attempted to save invalid token!", token);
      return;
    }

    console.log("✅ AuthContext: Logging in user:", userData.email);

    localStorage.setItem("rag_token", token);
    setUser(userData);
  }

  function logoutUser() {
    localStorage.removeItem("rag_token");
    setUser(null);
    // Optional: Redirect to login
    window.location.href = "/login";
  }

  return (
    <AuthContext.Provider value={{ user, loading, loginUser, logoutUser, loadUser, setUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}