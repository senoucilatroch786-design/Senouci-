-- Add user_id column to chat_history table
ALTER TABLE public.chat_history 
ADD COLUMN user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Drop existing permissive RLS policies
DROP POLICY IF EXISTS "Anyone can create chats" ON public.chat_history;
DROP POLICY IF EXISTS "Anyone can delete chats" ON public.chat_history;
DROP POLICY IF EXISTS "Anyone can update chats" ON public.chat_history;
DROP POLICY IF EXISTS "Anyone can view chats" ON public.chat_history;

-- Create new user-scoped RLS policies
CREATE POLICY "Users can view own chats"
ON public.chat_history
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create own chats"
ON public.chat_history
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own chats"
ON public.chat_history
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own chats"
ON public.chat_history
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);