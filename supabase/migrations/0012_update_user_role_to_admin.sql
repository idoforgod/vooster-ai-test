-- Update user role to admin for ysfuture@gmail.com
-- This migration updates the profile role for the specified user

BEGIN;

-- Update the profile role to 'hq' (admin) for ysfuture@gmail.com
UPDATE public.profiles 
SET role = 'hq' 
WHERE id = (
  SELECT id 
  FROM auth.users 
  WHERE email = 'ysfuture@gmail.com'
);

-- Verify the update
DO $$
DECLARE
  updated_count INTEGER;
BEGIN
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  
  IF updated_count = 0 THEN
    RAISE NOTICE 'No user found with email ysfuture@gmail.com';
  ELSE
    RAISE NOTICE 'Successfully updated role to hq for ysfuture@gmail.com';
  END IF;
END $$;

COMMIT;
