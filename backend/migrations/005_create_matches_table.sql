-- Create matches table
CREATE TABLE IF NOT EXISTS matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user1_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    user2_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    matched_via VARCHAR(50) DEFAULT 'connection_request',
    compatibility_score INTEGER,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT no_self_matches CHECK (user1_id != user2_id),
    CONSTRAINT valid_compatibility_score CHECK (compatibility_score IS NULL OR (compatibility_score >= 0 AND compatibility_score <= 100))
);

-- Create indexes
CREATE INDEX idx_matches_user1 ON matches(user1_id);
CREATE INDEX idx_matches_user2 ON matches(user2_id);
CREATE INDEX idx_matches_is_active ON matches(is_active);
CREATE INDEX idx_matches_created_at ON matches(created_at);

-- Ensure unique matches between users (bidirectional)
CREATE UNIQUE INDEX idx_matches_unique 
    ON matches(LEAST(user1_id, user2_id), GREATEST(user1_id, user2_id));