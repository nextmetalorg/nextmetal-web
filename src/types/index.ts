
// Core application types
export interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
  app_metadata: Record<string, any>;
  user_metadata: {
    full_name?: string;
    [key: string]: any;
  };
  aud: string;
  confirmation_sent_at: string | null;
  confirmed_at: string | null;
  email_confirmed_at: string | null;
  identities: any[];
  last_sign_in_at: string | null;
  phone: string | null;
  recovery_sent_at: string | null;
  role: string;
}

export interface Session {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  user: User;
}

export interface TokenomicsData {
  label: string;
  value: string;
  percent: number;
  color: string;
  status: string;
}

export interface NetworkMetrics {
  latency_ms: number;
  signal_strength: number;
  node_count: number;
  activity: number;
  bandwidth_k_tps: number;
  created_at?: string;
}

export interface NetworkRegion {
  name: string;
  nodes: number;
  status: string;
  activity: number;
  health: number;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

export interface ApiResponse<T = any> {
  data?: T;
  error?: ApiError;
  success: boolean;
}

// Utility types
export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;
export type RequiredBy<T, K extends keyof T> = T & Required<Pick<T, K>>;
export type Nullable<T> = T | null;
export type StringOrNumber = string | number;

// Component prop types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface CardProps extends BaseComponentProps {
  variant?: 'default' | 'cyber' | 'outlined';
  size?: 'sm' | 'md' | 'lg';
}

export interface ButtonProps extends BaseComponentProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  disabled?: boolean;
  onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void;
  type?: 'button' | 'submit' | 'reset';
}

export interface PresaleRound {
  id: number
  name: string
  allocation: number
  pricePerToken: number
  sold: number
  minPurchase: number
  maxPurchase: number
  isActive: boolean
  whitelistRequired: boolean
}

export interface PresaleSaleStage {
  round: string
  price: number
  tokens: number
  raised: number
  targetRaised: number
  soldRatio: number
  start: number
  len: number
}

export interface PresaleSoldSegment {
  start: number
  price: number
  soldRatio: number
}

export interface PresaleRoundsData {
  rounds: PresaleRound[]
  totalRaise: number
  totalRaised: number
  currentRound: PresaleRound
  nextRound?: PresaleRound
  progressRound: PresaleRound
  progressTargetUsd: number
  fundraisingStages: number[]
  saleStages: PresaleSaleStage[]
  soldSegments: PresaleSoldSegment[]
  progressTarget: number
  totalStages: number
}
