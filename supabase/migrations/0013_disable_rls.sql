-- Disable RLS on all tables
-- This migration removes Row Level Security from all tables

BEGIN;

-- Disable RLS on profiles table
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- Disable RLS on shifts table
ALTER TABLE public.shifts DISABLE ROW LEVEL SECURITY;

-- Disable RLS on chat_channels table
ALTER TABLE public.chat_channels DISABLE ROW LEVEL SECURITY;

-- Disable RLS on chat_messages table
ALTER TABLE public.chat_messages DISABLE ROW LEVEL SECURITY;

-- Disable RLS on shift_requests table
ALTER TABLE public.shift_requests DISABLE ROW LEVEL SECURITY;

-- Disable RLS on training_materials table
ALTER TABLE public.training_materials DISABLE ROW LEVEL SECURITY;

-- Disable RLS on push_subscriptions table
ALTER TABLE public.push_subscriptions DISABLE ROW LEVEL SECURITY;

-- Disable RLS on stores table
ALTER TABLE public.stores DISABLE ROW LEVEL SECURITY;

-- Disable RLS on invitations table
ALTER TABLE public.invitations DISABLE ROW LEVEL SECURITY;

-- Drop all RLS policies
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
DROP POLICY IF EXISTS profiles_insert_own ON public.profiles;
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
DROP POLICY IF EXISTS profiles_delete_own ON public.profiles;

DROP POLICY IF EXISTS shifts_select_store ON public.shifts;
DROP POLICY IF EXISTS shifts_insert_mgr ON public.shifts;
DROP POLICY IF EXISTS shifts_update_mgr ON public.shifts;
DROP POLICY IF EXISTS shifts_delete_mgr ON public.shifts;

DROP POLICY IF EXISTS chat_channels_select_store ON public.chat_channels;
DROP POLICY IF EXISTS chat_channels_insert_mgr ON public.chat_channels;
DROP POLICY IF EXISTS chat_channels_update_mgr ON public.chat_channels;
DROP POLICY IF EXISTS chat_channels_delete_mgr ON public.chat_channels;

DROP POLICY IF EXISTS chat_messages_select_channel ON public.chat_messages;
DROP POLICY IF EXISTS chat_messages_insert_own ON public.chat_messages;
DROP POLICY IF EXISTS chat_messages_update_own ON public.chat_messages;
DROP POLICY IF EXISTS chat_messages_delete_own ON public.chat_messages;

DROP POLICY IF EXISTS shift_requests_select_own_or_mgr_hq ON public.shift_requests;
DROP POLICY IF EXISTS shift_requests_insert_self ON public.shift_requests;
DROP POLICY IF EXISTS shift_requests_update_mgr_hq ON public.shift_requests;

DROP POLICY IF EXISTS training_materials_select_store ON public.training_materials;
DROP POLICY IF EXISTS training_materials_insert_mgr ON public.training_materials;
DROP POLICY IF EXISTS training_materials_update_mgr ON public.training_materials;
DROP POLICY IF EXISTS training_materials_delete_mgr ON public.training_materials;

DROP POLICY IF EXISTS push_subscriptions_insert_own ON public.push_subscriptions;
DROP POLICY IF EXISTS push_subscriptions_delete_own ON public.push_subscriptions;

DROP POLICY IF EXISTS stores_select_own ON public.stores;
DROP POLICY IF EXISTS stores_insert_own ON public.stores;
DROP POLICY IF EXISTS stores_update_own ON public.stores;
DROP POLICY IF EXISTS stores_delete_own ON public.stores;

DROP POLICY IF EXISTS invitations_select_store ON public.invitations;
DROP POLICY IF EXISTS invitations_insert_mgr ON public.invitations;
DROP POLICY IF EXISTS invitations_update_mgr ON public.invitations;
DROP POLICY IF EXISTS invitations_delete_mgr ON public.invitations;

COMMIT;
