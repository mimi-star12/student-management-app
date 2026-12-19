DO $role_migration$
BEGIN
    IF to_regtype('user_role') IS NULL THEN
        CREATE TYPE user_role AS ENUM ('USER', 'ADMIN');
    END IF;

    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = current_schema()
          AND table_name = 'users'
          AND column_name = 'role'
          AND udt_name <> 'user_role'
    ) THEN
        ALTER TABLE users
            ALTER COLUMN role TYPE user_role USING (role::text::user_role),
            ALTER COLUMN role SET NOT NULL;
    END IF;
END
$role_migration$;
@@
