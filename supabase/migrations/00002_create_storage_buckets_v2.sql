-- 创建头像存储桶
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app_8r310b5d1b7l_avatars',
  'app_8r310b5d1b7l_avatars',
  true,
  1048576, -- 1MB
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 创建图标存储桶
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app_8r310b5d1b7l_icons',
  'app_8r310b5d1b7l_icons',
  true,
  1048576, -- 1MB
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- 删除旧策略（如果存在）
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Icon images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload icons" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own icons" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own icons" ON storage.objects;

-- 头像存储桶策略：所有人可读
CREATE POLICY "Avatar images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'app_8r310b5d1b7l_avatars');

-- 头像存储桶策略：所有人可上传（简化策略）
CREATE POLICY "Users can upload their own avatar"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'app_8r310b5d1b7l_avatars');

-- 头像存储桶策略：所有人可更新
CREATE POLICY "Users can update their own avatar"
ON storage.objects FOR UPDATE
USING (bucket_id = 'app_8r310b5d1b7l_avatars');

-- 头像存储桶策略：所有人可删除
CREATE POLICY "Users can delete their own avatar"
ON storage.objects FOR DELETE
USING (bucket_id = 'app_8r310b5d1b7l_avatars');

-- 图标存储桶策略：所有人可读
CREATE POLICY "Icon images are publicly accessible"
ON storage.objects FOR SELECT
USING (bucket_id = 'app_8r310b5d1b7l_icons');

-- 图标存储桶策略：所有人可上传
CREATE POLICY "Users can upload icons"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'app_8r310b5d1b7l_icons');

-- 图标存储桶策略：所有人可更新
CREATE POLICY "Users can update their own icons"
ON storage.objects FOR UPDATE
USING (bucket_id = 'app_8r310b5d1b7l_icons');

-- 图标存储桶策略：所有人可删除
CREATE POLICY "Users can delete their own icons"
ON storage.objects FOR DELETE
USING (bucket_id = 'app_8r310b5d1b7l_icons');