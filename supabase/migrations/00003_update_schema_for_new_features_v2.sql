-- 添加头像字段到 profiles 表
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT;

-- 重命名 custom_icons 表的 image_url 为 icon_url
ALTER TABLE custom_icons RENAME COLUMN image_url TO icon_url;

-- 删除不需要的字段
ALTER TABLE custom_icons DROP COLUMN IF EXISTS level;
ALTER TABLE custom_icons DROP COLUMN IF EXISTS name;

-- 添加 friend_phone 字段到 friends 表（用于显示）
ALTER TABLE friends ADD COLUMN IF NOT EXISTS friend_phone TEXT;