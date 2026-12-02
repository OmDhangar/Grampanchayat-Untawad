import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { apiClient } from "@/lib/api";

interface User {
  _id: string;
  fullName: string;
  email: string;
  role: "client" | "admin";
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch user data from API - user data comes from login/register response
  const fetchUser = async (authToken: string, userData?: User) => {
    try {
      // If user data is provided (from login/register), use it directly
      if (userData) {
        setUser(userData);
        setToken(authToken);
        localStorage.setItem("accessToken", authToken);
        localStorage.setItem("user", JSON.stringify(userData));
        return true;
      }

      // Otherwise, try to get user from a protected endpoint
      // Since we don't have /users/me, we'll rely on the token being valid
      // and user data being stored from login/register
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        setToken(authToken);
        return true;
      }

      return false;
    } catch (error) {
      console.error("Failed to fetch user:", error);
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      return false;
    }
  };

  // Login function
  const login = async (authToken: string, userData?: User) => {
    const success = await fetchUser(authToken, userData);
    if (!success) {
      throw new Error("Failed to authenticate user");
    }
  };

  // Logout function
  const logout = async () => {
    try {
      // Call logout endpoint if token exists
      const token = localStorage.getItem("accessToken");
      if (token) {
        await apiClient.post("/users/auth/logout");
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
      setToken(null);
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  };

  // Check for existing token on mount
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem("accessToken");
      const storedUser = localStorage.getItem("user");
      
      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          setUser(parsedUser);
          setToken(storedToken);
        } catch (error) {
          console.error("Failed to parse stored user:", error);
          localStorage.removeItem("accessToken");
          localStorage.removeItem("user");
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, []);

  const value: AuthContextType = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

