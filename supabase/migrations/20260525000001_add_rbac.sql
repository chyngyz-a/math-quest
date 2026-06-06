-- Add role column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN role VARCHAR(50) DEFAULT 'student' CHECK (role IN ('student', 'teacher', 'admin')) NOT NULL;
