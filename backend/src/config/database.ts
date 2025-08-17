import knex from 'knex';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = knex({
  client: 'postgresql',
  connection: {
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  },
  pool: {
    min: 2,
    max: 10,
    acquireTimeoutMillis: 30000,
    idleTimeoutMillis: 600000,
  },
  migrations: {
    directory: './src/database/migrations',
    extension: 'ts',
  },
  seeds: {
    directory: './src/database/seeds',
    extension: 'ts',
  },
});

export { dbConfig };

// User table interface
export interface UserRecord {
  id: string;
  email: string;
  password_hash: string;
  marital_status: 'divorced' | 'widowed';
  verification_status: 'pending' | 'verified' | 'rejected';
  subscription_tier: 'niyyah' | 'sabr' | 'tawakkul';
  created_at: Date;
  updated_at: Date;
}

// Profile table interface
export interface ProfileRecord {
  id: string;
  user_id: string;
  display_name: string;
  age: number;
  location: string;
  bio?: string;
  marital_history?: string;
  children_count: number;
  education?: string;
  profession?: string;
  religious_practice?: string;
  prayer_frequency?: string;
  hijab_preference?: string;
  family_background?: string;
  wali_name?: string;
  wali_contact?: string;
  profile_photo_url?: string;
  photo_blur_enabled: boolean;
  created_at: Date;
  updated_at: Date;
}

// Psychoanalysis table interface
export interface PsychoanalysisRecord {
  id: string;
  user_id: string;
  question_1_pastimes: string;
  question_2_trait: string;
  question_3_habits: string;
  question_4_annoyances: string;
  question_5_marriage: string;
  created_at: Date;
  updated_at: Date;
}

// Interest table interface
export interface InterestRecord {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: 'pending' | 'accepted' | 'declined';
  message?: string;
  created_at: Date;
  updated_at: Date;
}

// Conversation table interface
export interface ConversationRecord {
  id: string;
  user_1_id: string;
  user_2_id: string;
  wali_involved: boolean;
  wali_user_id?: string;
  last_message_at: Date;
  created_at: Date;
}

// Message table interface
export interface MessageRecord {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  content_encrypted?: Buffer;
  message_type: 'text' | 'photo' | 'system';
  read_at?: Date;
  created_at: Date;
}

// Subscription table interface
export interface SubscriptionRecord {
  id: string;
  user_id: string;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  tier: 'niyyah' | 'sabr' | 'tawakkul';
  status: 'active' | 'canceled' | 'past_due';
  current_period_start?: Date;
  current_period_end?: Date;
  created_at: Date;
}