
-- 添加 level 字段到 custom_icons 表
ALTER TABLE custom_icons ADD COLUMN level INTEGER;

-- 添加约束：level 必须在 1-8 之间
ALTER TABLE custom_icons ADD CONSTRAINT custom_icons_level_check CHECK (level >= 1 AND level <= 8);

-- 添加唯一约束：每个用户的每个等级只能有一个图标
ALTER TABLE custom_icons ADD CONSTRAINT custom_icons_user_level_unique UNIQUE (user_id, level);

-- 为 level 字段创建索引
CREATE INDEX idx_custom_icons_user_level ON custom_icons(user_id, level);
