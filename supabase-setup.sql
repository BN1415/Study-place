-- ============================================================
-- 在 Supabase SQL Editor 中粘贴并运行此脚本
-- ============================================================

-- 1. 学习分类表
CREATE TABLE categories (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  color TEXT,
  parent_id BIGINT,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own categories" ON categories
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 2. 学习记录表
CREATE TABLE records (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT,
  sub_category_id BIGINT,
  description TEXT,
  duration INTEGER NOT NULL DEFAULT 0,
  date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own records" ON records
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX idx_records_date ON records(user_id, date);

-- 3. 目标表
CREATE TABLE goals (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'daily',
  target INTEGER NOT NULL DEFAULT 1,
  unit TEXT DEFAULT '次',
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own goals" ON goals
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 4. 打卡记录表
CREATE TABLE check_ins (
  id BIGSERIAL PRIMARY KEY,
  goal_id BIGINT NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE check_ins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own check_ins" ON check_ins
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 5. 待办表
CREATE TABLE todos (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category_id BIGINT,
  priority TEXT DEFAULT 'medium',
  completed BOOLEAN DEFAULT false,
  due_date TIMESTAMPTZ,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own todos" ON todos
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 6. 番茄钟记录表
CREATE TABLE pomodoros (
  id BIGSERIAL PRIMARY KEY,
  category_id BIGINT,
  task TEXT,
  duration INTEGER NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE pomodoros ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own pomodoros" ON pomodoros
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 7. 成就表
CREATE TABLE achievements (
  id BIGSERIAL PRIMARY KEY,
  type TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own achievements" ON achievements
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 8. 用户状态表
CREATE TABLE user_state (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  total_points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  streak_days INTEGER DEFAULT 0,
  last_study_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE user_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own user_state" ON user_state
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 9. 语录表
CREATE TABLE quotes (
  id BIGSERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  author TEXT DEFAULT '未知',
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own quotes" ON quotes
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 10. 倒计时表
CREATE TABLE countdowns (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  target_date TIMESTAMPTZ NOT NULL,
  emoji TEXT DEFAULT '🎯',
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE countdowns ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own countdowns" ON countdowns
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
