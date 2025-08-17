-- Create user_profiles table
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bio TEXT,
    occupation VARCHAR(255),
    education VARCHAR(255),
    height INTEGER, -- height in centimeters
    marital_status VARCHAR(50) CHECK (marital_status IN ('never_married', 'divorced', 'widowed')),
    children VARCHAR(50) CHECK (children IN ('none', 'have_children', 'want_children', 'no_preference')),
    religiosity VARCHAR(50) CHECK (religiosity IN ('very_religious', 'religious', 'moderate', 'cultural')),
    prayer_frequency VARCHAR(50) CHECK (prayer_frequency IN ('five_times', 'sometimes', 'fridays', 'special_occasions')),
    hijabi_preference BOOLEAN,
    seeking_age_min INTEGER DEFAULT 18,
    seeking_age_max INTEGER DEFAULT 65,
    seeking_location VARCHAR(255),
    is_completed BOOLEAN DEFAULT false,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT valid_age_range CHECK (seeking_age_min <= seeking_age_max),
    CONSTRAINT valid_height CHECK (height IS NULL OR (height >= 100 AND height <= 250))
);

-- Create indexes
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_user_profiles_marital_status ON user_profiles(marital_status);
CREATE INDEX idx_user_profiles_religiosity ON user_profiles(religiosity);
CREATE INDEX idx_user_profiles_is_completed ON user_profiles(is_completed);
CREATE INDEX idx_user_profiles_seeking_age ON user_profiles(seeking_age_min, seeking_age_max);

-- Add trigger to update updated_at
CREATE TRIGGER update_user_profiles_updated_at 
    BEFORE UPDATE ON user_profiles 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();