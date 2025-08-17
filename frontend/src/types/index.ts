// Faddl MVP - TypeScript Type Definitions

export interface User {
  id: string;
  email: string;
  verificationStatus: 'pending' | 'verified' | 'rejected';
  subscriptionTier: 'niyyah' | 'sabr' | 'tawakkul';
  createdAt: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  userId: string;
  displayName: string;
  age: number;
  location: string;
  bio?: string;
  maritalStatus: 'divorced' | 'widowed';
  maritalHistory?: string;
  childrenCount: number;
  education?: string;
  profession?: string;
  religiousPractice?: string;
  prayerFrequency?: string;
  hijabPreference?: string;
  familyBackground?: string;
  waliName?: string;
  waliContact?: string;
  profilePhotoUrl?: string;
  photoBlurEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PsychoanalysisResponse {
  id: string;
  userId: string;
  question1Pastimes: string;  // What Are Your Favourite Pastimes?
  question2Trait: string;     // What Is Your Best Personality Trait?
  question3Habits: string;    // How Do You Overcome Negative Habits?
  question4Annoyances: string; // What Really Annoys You?
  question5Marriage: string;  // What Is The Key To A Happy Marriage?
  createdAt: string;
  updatedAt: string;
}

export interface Interest {
  id: string;
  senderId: string;
  receiverId: string;
  status: 'pending' | 'accepted' | 'declined';
  message?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Conversation {
  id: string;
  user1Id: string;
  user2Id: string;
  waliInvolved: boolean;
  waliUserId?: string;
  lastMessageAt: string;
  createdAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  messageType: 'text' | 'photo' | 'system';
  readAt?: string;
  createdAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  tier: 'niyyah' | 'sabr' | 'tawakkul';
  status: 'active' | 'canceled' | 'past_due';
  currentPeriodStart?: string;
  currentPeriodEnd?: string;
  createdAt: string;
}

// UI State Types
export interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

export interface ProfileState {
  profile: Profile | null;
  psychoanalysis: PsychoanalysisResponse | null;
  isLoading: boolean;
  error: string | null;
}

export interface MatchingState {
  matches: Profile[];
  currentMatch: Profile | null;
  compatibility: CompatibilityScore | null;
  interests: Interest[];
  isLoading: boolean;
  error: string | null;
}

export interface MessagingState {
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  isLoading: boolean;
  error: string | null;
}

export interface PrivacyState {
  photoBlurEnabled: boolean;
  locationPrecision: 'city' | 'district' | 'exact';
  onlineStatusVisible: boolean;
  profileDiscoverable: boolean;
  waliNotifications: boolean;
  lastSeenVisible: boolean;
}

export interface UIState {
  sidebarOpen: boolean;
  currentModal: string | null;
  loading: Record<string, boolean>;
  notifications: Notification[];
}

// Utility Types
export interface CompatibilityScore {
  overall: number;
  pastimes: number;
  personality: number;
  values: number;
  communication: number;
  marriage: number;
}

export interface Notification {
  id: string;
  type: 'interest' | 'message' | 'match' | 'system' | 'prayer';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface IslamicFeatures {
  prayerTimes: {
    fajr: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
  islamicDate: {
    hijriDate: string;
    islamicEvents: string[];
  };
  quranicQuotes: {
    daily: string;
    matrimonial: string[];
  };
}

// Form Types
export interface RegistrationForm {
  email: string;
  password: string;
  confirmPassword: string;
  maritalStatus: 'divorced' | 'widowed';
  agreeToTerms: boolean;
}

export interface ProfileForm {
  displayName: string;
  age: number;
  location: string;
  bio: string;
  maritalHistory: string;
  childrenCount: number;
  education: string;
  profession: string;
  religiousPractice: string;
  prayerFrequency: string;
  hijabPreference: string;
  familyBackground: string;
  waliName: string;
  waliContact: string;
}

export interface PsychoanalysisForm {
  question1Pastimes: string;
  question2Trait: string;
  question3Habits: string;
  question4Annoyances: string;
  question5Marriage: string;
}

export interface InterestForm {
  message: string;
}

export interface MessageForm {
  content: string;
  includeWali: boolean;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
  profile?: Profile;
}

// Search and Filter Types
export interface SearchFilters {
  ageMin: number;
  ageMax: number;
  location: string;
  maritalStatus: ('divorced' | 'widowed')[];
  education: string[];
  profession: string[];
  childrenCount: number[];
  religiousPractice: string[];
}

export interface MatchPreferences {
  ageRange: [number, number];
  maxDistance: number;
  maritalStatusPreference: ('divorced' | 'widowed')[];
  childrenAcceptable: boolean;
  educationImportance: 'not-important' | 'somewhat' | 'very-important';
  religiousCompatibility: 'essential' | 'important' | 'flexible';
}

// Subscription Types
export interface SubscriptionPlan {
  id: 'niyyah' | 'sabr' | 'tawakkul';
  name: string;
  price: number;
  features: string[];
  popular?: boolean;
}

export interface FeatureAccess {
  canExpressInterest: boolean;
  canSendMessages: boolean;
  canViewFullProfiles: boolean;
  canUseAdvancedFilters: boolean;
  canSeeWhoViewedProfile: boolean;
  maxInterestsPerDay: number;
  maxMessagesPerDay: number;
}

// Islamic Calendar Types
export interface IslamicCalendarEvent {
  name: string;
  date: string;
  type: 'major' | 'minor' | 'local';
  description?: string;
}

export interface PrayerTime {
  name: string;
  time: string;
  arabic: string;
}

// Error Types
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

// WebSocket Types
export interface WebSocketMessage {
  type: 'message' | 'interest' | 'notification' | 'typing' | 'online_status';
  payload: any;
  timestamp: string;
}

export interface TypingIndicator {
  conversationId: string;
  userId: string;
  isTyping: boolean;
}

export interface OnlineStatus {
  userId: string;
  status: 'online' | 'offline' | 'away';
  lastSeen?: string;
}

// Component Props Types
export interface BaseComponentProps {
  className?: string;
  children?: React.ReactNode;
}

export interface ButtonProps extends BaseComponentProps {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
}

export interface InputProps extends BaseComponentProps {
  label?: string;
  placeholder?: string;
  error?: string;
  required?: boolean;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel';
  value?: string;
  onChange?: (value: string) => void;
}

export interface ModalProps extends BaseComponentProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

// Route Types
export interface RouteConfig {
  path: string;
  component: React.ComponentType;
  protected?: boolean;
  roles?: string[];
  title?: string;
}

export type NavigationItem = {
  name: string;
  href: string;
  icon?: React.ComponentType<{ className?: string }>;
  protected?: boolean;
  roles?: string[];
};