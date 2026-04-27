import { useState, useEffect, useCallback } from "react";
import type { User, Session } from "@supabase/supabase-js";
import { supabase, isMockMode } from "@/integrations/supabase/client";

interface AuthState { user: User | null; session: Session | null; loading: boolean; }

export function useAuth() {
  const [state, setState] = useState<AuthState>({ user: null, session: null, loading: !isMockMode });

  useEffect(() => {
    if (isMockMode) return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      setState({ user: session?.user ?? null, session, loading: false });
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setState({ user: session?.user ?? null, session, loading: false });
    });
    return () => subscription.unsubscribe();
  }, []);

  const signOut = useCallback(async () => {
    if (!isMockMode) await supabase.auth.signOut();
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    if (isMockMode) return { data: { user: { id: "mock", email } as User, session: null }, error: null };
    return supabase.auth.signInWithPassword({ email, password });
  }, []);

  const signUpWithEmail = useCallback(async (email: string, password: string, fullName: string) => {
    if (isMockMode) return { data: { user: { id: "mock", email } as User, session: null }, error: null };
    return supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
  }, []);

  return { ...state, signOut, signInWithEmail, signUpWithEmail };
}
