-- ----------------------------------------------------------------------------
-- SUPABASE ROW LEVEL SECURITY (RLS) POLICIES FOR MATHQUEST PLATFORM
-- ----------------------------------------------------------------------------
-- This script contains directives to secure your Supabase tables.
-- You can copy and execute these queries inside the Supabase SQL Editor.
-- ----------------------------------------------------------------------------

-- Enable Row Level Security (RLS) on all core tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;


-- ============================================================================
-- 1. POLICIES FOR TABLE: public.profiles
-- ============================================================================

-- Policy: Select (Anyone can read their own profile, teachers and admins can view everyone's profiles)
CREATE POLICY "Profiles: Read access"
ON public.profiles
FOR SELECT
USING (
  auth.uid() = id
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('teacher', 'admin')
  )
);

-- Policy: Insert (Authenticated users can create their own profile during registration)
CREATE POLICY "Profiles: Insert own profile"
ON public.profiles
FOR INSERT
WITH CHECK (auth.uid() = id);

-- Policy: Update (Users can modify their own settings, Admins have global edit privileges)
CREATE POLICY "Profiles: Update own profile or as admin"
ON public.profiles
FOR UPDATE
USING (
  auth.uid() = id
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
)
WITH CHECK (
  auth.uid() = id
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Policy: Delete (Only system administrators can delete accounts)
CREATE POLICY "Profiles: Delete as admin"
ON public.profiles
FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);


-- ============================================================================
-- 2. POLICIES FOR TABLE: public.modules
-- ============================================================================

-- Policy: Select (All authenticated students, teachers, and admins can view course modules)
CREATE POLICY "Modules: Read access for authenticated users"
ON public.modules
FOR SELECT
USING (auth.role() = 'authenticated');

-- Policy: Write (Only teachers and admins can create, modify, or delete modules)
CREATE POLICY "Modules: Write access for teachers and admins"
ON public.modules
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('teacher', 'admin')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('teacher', 'admin')
  )
);


-- ============================================================================
-- 3. POLICIES FOR TABLE: public.steps
-- ============================================================================

-- Policy: Select (All authenticated users can read step details)
CREATE POLICY "Steps: Read access for authenticated users"
ON public.steps
FOR SELECT
USING (auth.role() = 'authenticated');

-- Policy: Write (Only teachers and admins can manage steps inside modules)
CREATE POLICY "Steps: Write access for teachers and admins"
ON public.steps
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('teacher', 'admin')
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('teacher', 'admin')
  )
);


-- ============================================================================
-- 4. POLICIES FOR TABLE: public.user_progress
-- ============================================================================

-- Policy: Select (Students can view their own quest progression; teachers/admins can track class success)
CREATE POLICY "User Progress: Read own or as teacher/admin"
ON public.user_progress
FOR SELECT
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('teacher', 'admin')
  )
);

-- Policy: Write (Students write to their own records only; admins/teachers can also override if needed)
CREATE POLICY "User Progress: Write access"
ON public.user_progress
FOR ALL
USING (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('teacher', 'admin')
  )
)
WITH CHECK (
  auth.uid() = user_id
  OR EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role IN ('teacher', 'admin')
  )
);
