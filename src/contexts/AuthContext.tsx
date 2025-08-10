import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiClient } from '@/utils/api';
import {
  NICKNAME_MIN_LENGTH,
  PASSWORD_MIN_LENGTH,
  PASSWORD_NUMBER_REGEX,
  PASSWORD_SYMBOL_REGEX,
} from '@/schemas/auth';

interface AuthUser {
  id: string;
  email: string;
  nickname: string | null;
  display_name?: string;

  is_verified: boolean;
  points: number;
  role?: string;
  level?: number;
  streak_days?: number;
  badges?: any[];
  login_provider?: string;
  referral_codes: { code: string; uses_left: number }[];
  quests: {
    quest1: boolean;
    quest2: boolean;
    quest3: boolean;
    quest4: boolean;
    quest5: boolean;
  };
  api_keys?: string[];
}

interface AuthContextType {
  user: AuthUser | null;
  authToken: string | null;
  apiKey: string | null;

  login: (email: string, password: string) => Promise<{ error?: string }>;
  register: (
    email: string,
    password: string,
    nickname: string,
    referralCode?: string
  ) => Promise<{ error?: string; apiKey?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  addPoints: (type: string, delta: number, meta?: any) => Promise<void>;
  createReferralCode: () => Promise<{ error?: string; code?: string }>;
  generateApiKey: () => Promise<{ error?: string; apiKey?: string }>;
  deleteApiKey: (key: string) => Promise<{ error?: string }>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const token = localStorage.getItem('auth_token');
    const storedApiKey = localStorage.getItem('api_key');
    if (storedApiKey) {
      setApiKey(storedApiKey);
    }
    if (token) {
      setAuthToken(token);
      apiClient.setAuthToken(token);
      refreshUser().finally(() => setLoading(false));
    } else {
      setLoading(false);
    }

  }, []);

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    try {
      const { success, data, error } = await apiClient.post<{ token: string }>(
        '/auth/login',
        {
          email,
          password,
        },
      );

      if (!success || !data?.token) {
        return { error: error?.message || 'Login failed' };
      }

      setAuthToken(data.token);
      apiClient.setAuthToken(data.token);
      localStorage.setItem('auth_token', data.token);

      await refreshUser();
      return {};
    } catch (error) {
      console.error('Login error:', error);
      return { error: 'Network error' };
    }
  };

  const register = async (
    email: string,
    password: string,
    nickname: string,
    referralCode?: string
  ): Promise<{ error?: string; apiKey?: string }> => {
    const nicknameTrim = nickname.trim();
    if (nicknameTrim.length < NICKNAME_MIN_LENGTH) {
      return {
        error: `Nickname must be at least ${NICKNAME_MIN_LENGTH} characters`,
      };
    }
    if (
      password.length < PASSWORD_MIN_LENGTH ||
      !PASSWORD_NUMBER_REGEX.test(password) ||
      !PASSWORD_SYMBOL_REGEX.test(password)
    ) {
      return { error: 'Password does not meet requirements' };

    }
    const referralTrim = referralCode?.trim();
    try {
      const { success, data, error } = await apiClient.post<{ apiKey: string }>(
        '/auth/register',
        {
          email,
          password,
          nickname: nicknameTrim,
          referralCode: referralTrim && referralTrim.length > 0 ? referralTrim : undefined,
        }
      );

      if (!success || !data) {
        return { error: error?.message || 'Registration failed' };
      }

      setApiKey(data.apiKey);
      localStorage.setItem('api_key', data.apiKey);

      // Auto-login after successful registration
      const loginResult = await login(email, password);
      return { ...loginResult, apiKey: data.apiKey };
    } catch (error) {
      console.error('Registration error:', error);
      return { error: 'Network error' };
    }
  };

  const logout = () => {
    apiClient.get('/auth/logout').catch((error) => {
      console.error('Logout error:', error);
    });
    setUser(null);
    setAuthToken(null);
    setApiKey(null);
    apiClient.setAuthToken(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('api_key');

  };

  const refreshUser = async () => {
    try {
      const { success, data, error } = await apiClient.get<{
        user: any;
        points: number;
        quests: any;
        referral_codes?: { code: string; uses_left: number }[];
        api_keys?: string[];
      }>('/auth/profile');

      if (!success || !data || !data.user) {
        console.error(
          'Failed to refresh user: API response missing user data',
          error?.message
        );
        setUser(null);
        return;
      }
      
        setUser({
          id: data.user.id,
          email: data.user.email,
          nickname: data.user.nickname ?? null,
          display_name: data.user.display_name,
          role: data.user.role,
          level: data.user.level,
          streak_days: data.user.streak_days,
          badges: data.user.badges,
          login_provider: data.user.login_provider,
          is_verified: data.user.is_verified,
          points: data.points,
          referral_codes: data.referral_codes || [],
          quests: data.quests || {
            quest1: false,
            quest2: false,
            quest3: false,
            quest4: false,
            quest5: false,
          },
          api_keys: data.api_keys || [],
        });
    } catch (error) {
      console.error('Failed to refresh user:', error);
      setUser(null);
    }
  };

  const addPoints = async (type: string, _delta: number, meta: any = {}) => {
    if (!user) return;

    try {
      let response;
      if (type === 'quest') {
        response = await apiClient.post('/quests/complete', {
          quest: meta.quest,
          details: meta.details,
        });
      } else if (type === 'mining') {
        response = await apiClient.post('/docker/reports', { meta });
      } else {
        console.warn('Unsupported points type', type);
        return;
      }

      const { success, error } = response;
      if (success) {
        await refreshUser();
      } else {
        console.error('Failed to add points:', error?.message);
      }
    } catch (error) {
      console.error('Failed to add points:', error);
    }
  };

  const createReferralCode = async (): Promise<{ error?: string; code?: string }> => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { success, data, error } = await apiClient.post<{ code: string }>(
        '/user/create-referral',
        {}
      );

      if (!success || !data) {
        return { error: error?.message || 'Failed to create referral code' };
      }

      await refreshUser();
      return { code: data.code };
    } catch (error) {
      console.error('Failed to create referral code:', error);
      return { error: 'Network error' };
    }
  };

  const generateApiKey = async (): Promise<{ error?: string; apiKey?: string }> => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { success, data, error } = await apiClient.post<{ apiKey: string }>(
        '/auth/profile',
        {},
      );

      if (!success || !data) {
        return { error: error?.message || 'Failed to create API key' };
      }

      setApiKey(data.apiKey);
      localStorage.setItem('api_key', data.apiKey);
      await refreshUser();
      return { apiKey: data.apiKey };
    } catch (error) {
      console.error('Failed to create API key:', error);
      return { error: 'Network error' };
    }
  };

  const deleteApiKey = async (key: string): Promise<{ error?: string }> => {
    if (!user) return { error: 'Not authenticated' };

    try {
      const { success, error } = await apiClient.delete('/auth/profile', {
        apiKey: key,
      });

      if (!success) {
        return { error: error?.message || 'Failed to delete API key' };
      }

      if (apiKey === key) {
        setApiKey(null);
        localStorage.removeItem('api_key');
      }

      await refreshUser();
      return {};
    } catch (error) {
      console.error('Failed to delete API key:', error);
      return { error: 'Network error' };
    }
  };

  const value: AuthContextType = {
    user,
    authToken,
    apiKey,

    login,
    register,
    logout,
    refreshUser,
    addPoints,
    createReferralCode,
    generateApiKey,
    deleteApiKey,
    loading,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
