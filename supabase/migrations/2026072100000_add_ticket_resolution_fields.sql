-- Add resolution auditor and notes fields to tickets table
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS resolved_by UUID REFERENCES profiles(id);
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS resolution_notes TEXT;
