-- Create connection_requests table
CREATE TABLE IF NOT EXISTS connection_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    requester_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
    response_message TEXT,
    responded_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    
    CONSTRAINT no_self_requests CHECK (requester_id != target_id)
);

-- Create indexes
CREATE INDEX idx_connection_requests_requester ON connection_requests(requester_id);
CREATE INDEX idx_connection_requests_target ON connection_requests(target_id);
CREATE INDEX idx_connection_requests_status ON connection_requests(status);
CREATE INDEX idx_connection_requests_created_at ON connection_requests(created_at);

-- Ensure unique requests between users (one direction)
CREATE UNIQUE INDEX idx_connection_requests_unique 
    ON connection_requests(requester_id, target_id);

-- Add trigger to update updated_at
CREATE TRIGGER update_connection_requests_updated_at 
    BEFORE UPDATE ON connection_requests 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();