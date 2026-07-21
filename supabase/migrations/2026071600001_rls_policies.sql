-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_receivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Utility function to check if current user is a supervisor
CREATE OR REPLACE FUNCTION public.is_supervisor()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid() AND role = 'supervisor'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Utility function to check if current user is a receiver for a specific event
CREATE OR REPLACE FUNCTION public.is_assigned_receiver(check_event_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM event_receivers
    WHERE event_id = check_event_id AND user_id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Profiles Policies
CREATE POLICY "Users can view all profiles"
ON profiles FOR SELECT TO authenticated
USING (true);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE TO authenticated
USING (auth.uid() = id);

-- Events Policies
CREATE POLICY "Supervisors can do everything with events"
ON events FOR ALL TO authenticated
USING (is_supervisor());

CREATE POLICY "Receivers can view assigned events"
ON events FOR SELECT TO authenticated
USING (is_assigned_receiver(id));

-- Event Receivers Policies
CREATE POLICY "Supervisors can do everything with event_receivers"
ON event_receivers FOR ALL TO authenticated
USING (is_supervisor());

CREATE POLICY "Receivers can view their own assignments"
ON event_receivers FOR SELECT TO authenticated
USING (user_id = auth.uid());

-- Items Policies
CREATE POLICY "Supervisors can do everything with items"
ON items FOR ALL TO authenticated
USING (is_supervisor());

CREATE POLICY "Receivers can view and update items for assigned events"
ON items FOR SELECT TO authenticated
USING (is_assigned_receiver(event_id));

CREATE POLICY "Receivers can update items for assigned events"
ON items FOR UPDATE TO authenticated
USING (is_assigned_receiver(event_id));

-- Tickets Policies
CREATE POLICY "Supervisors can do everything with tickets"
ON tickets FOR ALL TO authenticated
USING (is_supervisor());

CREATE POLICY "Receivers can do everything with tickets for assigned events"
ON tickets FOR ALL TO authenticated
USING (is_assigned_receiver(event_id));

-- Attachments Policies
CREATE POLICY "Supervisors can do everything with attachments"
ON attachments FOR ALL TO authenticated
USING (is_supervisor());

CREATE POLICY "Receivers can read attachments for assigned events"
ON attachments FOR SELECT TO authenticated
USING (
  item_id IN (SELECT id FROM items WHERE is_assigned_receiver(event_id)) OR
  ticket_id IN (SELECT id FROM tickets WHERE is_assigned_receiver(event_id))
);

CREATE POLICY "Receivers can insert attachments for assigned events"
ON attachments FOR INSERT TO authenticated
WITH CHECK (
  item_id IN (SELECT id FROM items WHERE is_assigned_receiver(event_id)) OR
  ticket_id IN (SELECT id FROM tickets WHERE is_assigned_receiver(event_id))
);

-- Audit Logs Policies (Read-only for supervisors, insert is via trigger bypass)
CREATE POLICY "Supervisors can view audit logs"
ON audit_logs FOR SELECT TO authenticated
USING (is_supervisor());
