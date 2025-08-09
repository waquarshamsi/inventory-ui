"use client";

import { useState, useEffect, useCallback } from 'react';

export function useAuth() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Ensure this runs only on the client
    try {
      const storedIsLoggedIn = localStorage.getItem('isLoggedIn');
      setIsLoggedIn(!!storedIsLoggedIn);
    } catch (error) {
      console.error("Could not access local storage", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(() => {
    try {
      localStorage.setItem('isLoggedIn', 'true');
      setIsLoggedIn(true);
    } catch (error) {
      console.error("Could not access local storage", error);
    }
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem('isLoggedIn');
      setIsLoggedIn(false);
    } catch (error) {
      console.error("Could not access local storage", error);
    }
  }, []);

  return { isLoggedIn, isLoading, login, logout };
}
