import { createClient } from '@supabase/supabase-js'

// Publishable key is meant to be public. Never put a secret or service_role key here.
export const supabase = createClient(
  'https://jgrjgujwyaekcnfmfyzx.supabase.co',
  'sb_publishable_W_vQN6-RV3pbroWlNKXeDg_-DUaOgTD',
  // PKCE returns ?code= instead of a #token, so it does not clash with HashRouter
  { auth: { flowType: 'pkce' } },
)

export const signInWithGoogle = () => supabase.auth.signInWithOAuth({
  provider: 'google',
  options: { redirectTo: window.location.origin + window.location.pathname },
})
