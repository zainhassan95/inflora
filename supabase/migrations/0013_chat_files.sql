-- Files and photos in the "Talk to us" chat. Stored in a private bucket; the site's server hands out
-- short-lived links only to the two sides of the conversation.
alter table public.support_messages add column if not exists files jsonb not null default '[]'::jsonb;
alter table public.support_messages drop constraint if exists support_messages_body_check;
alter table public.support_messages add constraint support_messages_body_check
  check (char_length(body) <= 2000 and (char_length(body) >= 1 or jsonb_array_length(files) >= 1));
alter table public.support_messages add constraint support_messages_files_max check (jsonb_array_length(files) <= 5);
-- Private storage bucket 'chat' (not public, 10 MB per file) was created through the Storage API.
