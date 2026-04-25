// context/AuthContext.tsx
import React, { createContext, useContext } from 'react';

export interface User {
  id: string;
  phone: string;
  fullName: string;
  profilePic: string;
  email?: string;
}

export const AuthContext = createContext<{ user: User | null; setUser: (u: User | null) => void }>({
  user: null,
  setUser: () => {},
});

export const useAuth = () => useContext(AuthContext);
