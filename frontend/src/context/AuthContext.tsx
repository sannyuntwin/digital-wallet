import { createContext, useState, useContext, useEffect } from "react";

export type User = {
  id: number;
  email: string;
};

export type AuthContextType = {
  token: string | null;
  user: User | null;
  login: (token: string) => void;
  logout: () => void;
};

const parseJwtUser = (token: string): User | null => {
  const parts = token.split(".");
  if (parts.length < 2) {
    return null;
  }

  try {
    const payload = JSON.parse(atob(parts[1])) as Partial<User>;
    if (typeof payload.id === "number" && typeof payload.email === "string") {
      return { id: payload.id, email: payload.email };
    }
  } catch {
    return null;
  }

  return null;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (token) {
      const parsedUser = parseJwtUser(token);
      if (parsedUser) {
        setUser(parsedUser);
      } else {
        console.error("Invalid token payload");
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      } 
    } else {
      setUser(null);
    }
  }, [token]);

  const login = (newToken: string) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => useContext(AuthContext)!;

