-- Automatic answers in the "Talk to us" chat are saved as sender 'bot'.
alter table public.support_messages drop constraint if exists support_messages_sender_check;
alter table public.support_messages add constraint support_messages_sender_check check (sender in ('visitor', 'admin', 'bot'));
