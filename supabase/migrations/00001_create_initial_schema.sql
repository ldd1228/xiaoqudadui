-- 创建用户角色枚举
CREATE TYPE public.user_role AS ENUM ('user', 'admin');

-- 创建游戏模式枚举
CREATE TYPE public.game_mode AS ENUM ('preset', 'custom');

-- 创建用户资料表
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone TEXT UNIQUE,
  nickname TEXT,
  role public.user_role DEFAULT 'user'::public.user_role NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 创建游戏进度表
CREATE TABLE public.game_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  mode public.game_mode NOT NULL,
  current_level INTEGER DEFAULT 1 NOT NULL,
  total_score INTEGER DEFAULT 0 NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, mode)
);

-- 创建自定义图标表
CREATE TABLE public.custom_icons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  level INTEGER CHECK (level >= 1 AND level <= 8) NOT NULL,
  name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 创建图标套装表
CREATE TABLE public.icon_sets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  icon_ids JSONB NOT NULL, -- {lv1: uuid, lv2: uuid, ...}
  is_default BOOLEAN DEFAULT FALSE,
  usage_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 创建好友关系表
CREATE TABLE public.friends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  friend_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  friend_nickname TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, friend_id),
  CHECK (user_id != friend_id)
);

-- 创建成就表
CREATE TABLE public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  achievement_id TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  UNIQUE(user_id, achievement_id)
);

-- 创建分享记录表
CREATE TABLE public.share_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  set_id UUID REFERENCES public.icon_sets(id) ON DELETE CASCADE NOT NULL,
  share_code TEXT UNIQUE NOT NULL,
  receive_count INTEGER DEFAULT 0,
  max_receives INTEGER DEFAULT 50,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- 创建用户同步触发器
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_count int;
BEGIN
  SELECT COUNT(*) INTO user_count FROM profiles;
  INSERT INTO public.profiles (id, phone, role)
  VALUES (
    NEW.id,
    NEW.phone,
    CASE WHEN user_count = 0 THEN 'admin'::public.user_role ELSE 'user'::public.user_role END
  );
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_confirmed ON auth.users;
CREATE TRIGGER on_auth_user_confirmed
  AFTER UPDATE ON auth.users
  FOR EACH ROW
  WHEN (OLD.confirmed_at IS NULL AND NEW.confirmed_at IS NOT NULL)
  EXECUTE FUNCTION handle_new_user();

-- 创建管理员检查函数
CREATE OR REPLACE FUNCTION is_admin(uid uuid)
RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$
  SELECT EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = uid AND p.role = 'admin'::user_role
  );
$$;

-- 创建 Storage Bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('supabase266947862317805568_game_icons', 'supabase266947862317805568_game_icons', true)
ON CONFLICT (id) DO NOTHING;

-- 设置 Bucket 策略
CREATE POLICY "Anyone can view game icons"
ON storage.objects FOR SELECT
USING (bucket_id = 'supabase266947862317805568_game_icons');

CREATE POLICY "Authenticated users can upload game icons"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'supabase266947862317805568_game_icons');

CREATE POLICY "Users can update their own icons"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'supabase266947862317805568_game_icons' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own icons"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'supabase266947862317805568_game_icons' AND auth.uid()::text = (storage.foldername(name))[1]);

-- 设置 RLS 策略
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.custom_icons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.icon_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friends ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.share_records ENABLE ROW LEVEL SECURITY;

-- Profiles 策略
CREATE POLICY "Admins have full access to profiles" ON profiles
  FOR ALL TO authenticated USING (is_admin(auth.uid()));

CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id)
  WITH CHECK (role IS NOT DISTINCT FROM (SELECT role FROM profiles WHERE id = auth.uid()));

-- Game Progress 策略
CREATE POLICY "Users can manage their own progress" ON game_progress
  FOR ALL TO authenticated USING (auth.uid() = user_id);

-- Custom Icons 策略
CREATE POLICY "Users can manage their own icons" ON custom_icons
  FOR ALL TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view shared icons" ON custom_icons
  FOR SELECT USING (true);

-- Icon Sets 策略
CREATE POLICY "Users can manage their own sets" ON icon_sets
  FOR ALL TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view shared sets" ON icon_sets
  FOR SELECT USING (true);

-- Friends 策略
CREATE POLICY "Users can manage their own friends" ON friends
  FOR ALL TO authenticated USING (auth.uid() = user_id);

-- Achievements 策略
CREATE POLICY "Users can manage their own achievements" ON achievements
  FOR ALL TO authenticated USING (auth.uid() = user_id);

-- Share Records 策略
CREATE POLICY "Users can manage their own shares" ON share_records
  FOR ALL TO authenticated USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view active shares" ON share_records
  FOR SELECT USING (expires_at > NOW() AND receive_count < max_receives);

-- 创建公开视图
CREATE VIEW public_profiles AS
  SELECT id, nickname, role FROM profiles;