-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Profiles (linked to Supabase auth.users)
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    total_points INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for profiles
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read profiles" ON public.profiles 
    FOR SELECT USING (true);

CREATE POLICY "Allow users to update own profile" ON public.profiles 
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Allow system/users to insert profile" ON public.profiles
    FOR INSERT WITH CHECK (auth.uid() = user_id);


-- 2. Modules
CREATE TABLE public.modules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_number INTEGER NOT NULL UNIQUE,
    title_ru TEXT NOT NULL,
    title_en TEXT NOT NULL,
    title_kg TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.modules ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read modules" ON public.modules FOR SELECT USING (true);


-- 3. Steps
CREATE TABLE public.steps (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_id UUID REFERENCES public.modules(id) ON DELETE CASCADE NOT NULL,
    order_number INTEGER NOT NULL,
    type VARCHAR(50) CHECK (type IN ('lecture', 'video', 'quest')) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(module_id, order_number)
);

ALTER TABLE public.steps ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read steps" ON public.steps FOR SELECT USING (true);


-- 4. Content Lectures
CREATE TABLE public.content_lectures (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    step_id UUID UNIQUE REFERENCES public.steps(id) ON DELETE CASCADE NOT NULL,
    content_ru TEXT NOT NULL,
    content_en TEXT NOT NULL,
    content_kg TEXT NOT NULL
);

ALTER TABLE public.content_lectures ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read content_lectures" ON public.content_lectures FOR SELECT USING (true);


-- 5. Content Videos
CREATE TABLE public.content_videos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    step_id UUID UNIQUE REFERENCES public.steps(id) ON DELETE CASCADE NOT NULL,
    video_url TEXT NOT NULL
);

ALTER TABLE public.content_videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read content_videos" ON public.content_videos FOR SELECT USING (true);


-- 6. Content Quests
CREATE TABLE public.content_quests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    step_id UUID UNIQUE REFERENCES public.steps(id) ON DELETE CASCADE NOT NULL,
    question_ru TEXT NOT NULL,
    question_en TEXT NOT NULL,
    question_kg TEXT NOT NULL,
    correct_answer TEXT NOT NULL,
    points INTEGER DEFAULT 10 NOT NULL
);

ALTER TABLE public.content_quests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read content_quests" ON public.content_quests FOR SELECT USING (true);


-- 7. User Progress
CREATE TABLE public.user_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    step_id UUID REFERENCES public.steps(id) ON DELETE CASCADE NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE(user_id, step_id)
);

ALTER TABLE public.user_progress ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow users to read own progress" ON public.user_progress 
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Allow users to insert own progress" ON public.user_progress 
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Allow users to update own progress" ON public.user_progress 
    FOR UPDATE USING (auth.uid() = user_id);


-- Trigger to automatically create a profile after signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, total_points)
  VALUES (new.id, 0);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
