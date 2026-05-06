DO $$
DECLARE
    fk_name text;
BEGIN
    SELECT con.conname
    INTO fk_name
    FROM pg_constraint con
    JOIN pg_class rel ON rel.oid = con.conrelid
    JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
    JOIN pg_attribute att ON att.attrelid = rel.oid
    WHERE nsp.nspname = 'public'
      AND rel.relname = 'refresh_tokens'
      AND con.contype = 'f'
      AND att.attnum = ANY (con.conkey)
      AND att.attname = 'user_id'
    LIMIT 1;

    IF fk_name IS NOT NULL THEN
        EXECUTE format('ALTER TABLE public.refresh_tokens DROP CONSTRAINT %I', fk_name);
    END IF;
END $$;

ALTER TABLE public.refresh_tokens
    ADD CONSTRAINT fk_refresh_token_user
    FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;