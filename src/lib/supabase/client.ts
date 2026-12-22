"use client";
import { createBrowserClient } from "@supabase/ssr";

let client: ReturnType<typeof createBrowserClient> | null = null;

/** One browser Supabase client per tab (used for direct file uploads and live updates). */
export function getBrowserClient() {
  if (!client) client = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  return client;
}

/** Subscribe to live changes as the signed-in user, so the database's security rules let the updates through. */
export function subscribeAuthed(name: string, setup: (ch: ReturnType<ReturnType<typeof createBrowserClient>["channel"]>) => void) {
  const supabase = getBrowserClient();
  let channel: ReturnType<typeof supabase.channel> | null = null;
  let stopped = false;
  (async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) await supabase.realtime.setAuth(data.session.access_token);
    if (stopped) return;
    channel = supabase.channel(name);
    setup(channel);
    channel.subscribe();
  })();
  return () => {
    stopped = true;
    if (channel) supabase.removeChannel(channel);
  };
}
