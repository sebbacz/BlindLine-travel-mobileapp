-- Row Level Security (RLS) Policies for BlindLine Database

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_request ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- VIP Profile policies
CREATE POLICY "Users can view own vip profile" ON public.vip_profile
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own vip profile" ON public.vip_profile
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own vip profile" ON public.vip_profile
  FOR UPDATE USING (auth.uid() = user_id);

-- Volunteer Profile policies
CREATE POLICY "Users can view own volunteer profile" ON public.volunteer_profile
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own volunteer profile" ON public.volunteer_profile
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own volunteer profile" ON public.volunteer_profile
  FOR UPDATE USING (auth.uid() = user_id);

-- Trip Request policies
CREATE POLICY "VIPs can view own trip requests" ON public.trip_request
  FOR SELECT USING (auth.uid() = vip_user_id);

CREATE POLICY "Volunteers can view pending trip requests" ON public.trip_request
  FOR SELECT USING (
    status = 'PENDING' AND
    EXISTS (SELECT 1 FROM public.volunteer_profile WHERE user_id = auth.uid())
  );

CREATE POLICY "VIPs can insert own trip requests" ON public.trip_request
  FOR INSERT WITH CHECK (
    auth.uid() = vip_user_id AND
    EXISTS (SELECT 1 FROM public.vip_profile WHERE user_id = auth.uid())
  );

CREATE POLICY "VIPs can update own trip requests" ON public.trip_request
  FOR UPDATE USING (auth.uid() = vip_user_id);

-- Matches policies
CREATE POLICY "Users can view their matches" ON public.matches
  FOR SELECT USING (
    auth.uid() = volunteer_id OR
    EXISTS (
      SELECT 1 FROM public.trip_request
      WHERE id = trip_request_id AND vip_user_id = auth.uid()
    )
  );

CREATE POLICY "Volunteers can create matches" ON public.matches
  FOR INSERT WITH CHECK (
    auth.uid() = volunteer_id AND
    EXISTS (SELECT 1 FROM public.volunteer_profile WHERE user_id = auth.uid()) AND
    EXISTS (
      SELECT 1 FROM public.trip_request
      WHERE id = trip_request_id AND status = 'PENDING'
    )
  );

CREATE POLICY "Users can update their matches" ON public.matches
  FOR UPDATE USING (
    auth.uid() = volunteer_id OR
    EXISTS (
      SELECT 1 FROM public.trip_request
      WHERE id = trip_request_id AND vip_user_id = auth.uid()
    )
  );

-- Messages policies
CREATE POLICY "Users can view messages in their matches" ON public.messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE m.id = match_id AND (
        m.volunteer_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM public.trip_request tr
          WHERE tr.id = m.trip_request_id AND tr.vip_user_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Users can send messages in their matches" ON public.messages
  FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE m.id = match_id AND (
        m.volunteer_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM public.trip_request tr
          WHERE tr.id = m.trip_request_id AND tr.vip_user_id = auth.uid()
        )
      )
    )
  );

-- Reviews policies
CREATE POLICY "Users can view reviews about them" ON public.reviews
  FOR SELECT USING (
    auth.uid() = reviewed_user_id OR auth.uid() = reviewer_user_id
  );

CREATE POLICY "Users can create reviews for their completed trips" ON public.reviews
  FOR INSERT WITH CHECK (
    auth.uid() = reviewer_user_id AND
    EXISTS (
      SELECT 1 FROM public.trip_request tr
      JOIN public.matches m ON m.trip_request_id = tr.id
      WHERE tr.id = trip_request_id AND tr.status = 'COMPLETED' AND
      (tr.vip_user_id = auth.uid() OR m.volunteer_id = auth.uid())
    )
  );

-- Locations policies
CREATE POLICY "Users can view locations in their matches" ON public.locations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE m.id = match_id AND (
        m.volunteer_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM public.trip_request tr
          WHERE tr.id = m.trip_request_id AND tr.vip_user_id = auth.uid()
        )
      )
    )
  );

CREATE POLICY "Users can insert locations for their matches" ON public.locations
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE m.id = match_id AND (
        m.volunteer_id = auth.uid() OR
        EXISTS (
          SELECT 1 FROM public.trip_request tr
          WHERE tr.id = m.trip_request_id AND tr.vip_user_id = auth.uid()
        )
      )
    )
  );

-- Function to automatically create user record when auth user is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (new.id, new.email);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to automatically create user record
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- Function to update trip request status when match is created
CREATE OR REPLACE FUNCTION public.handle_new_match()
RETURNS trigger AS $$
BEGIN
  UPDATE public.trip_request
  SET status = 'MATCHED'
  WHERE id = NEW.trip_request_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update trip status on match
CREATE OR REPLACE TRIGGER on_match_created
  AFTER INSERT ON public.matches
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_match();
