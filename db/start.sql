table_schema,table_name
public,meetings

table_name,column_name,data_type,character_maximum_length,column_default,is_nullable
meetings,id,integer,NULL,nextval('meetings_id_seq'::regclass),NO
meetings,date,date,NULL,NULL,NO
meetings,meeting_type,character varying,20,NULL,NO
meetings,presiding,character varying,255,NULL,NO
meetings,conducting,character varying,255,NULL,NO
meetings,announcement,ARRAY,NULL,'{}'::text[],YES
meetings,opening_hymn,jsonb,NULL,NULL,NO
meetings,opening_prayer,character varying,255,NULL,NO
meetings,ward_business,text,NULL,'[]'::text,YES
meetings,stake_business,boolean,NULL,false,YES
meetings,sacrament_hymn,jsonb,NULL,NULL,NO
meetings,speakers,jsonb,NULL,'[]'::jsonb,YES
meetings,closing_hymn,jsonb,NULL,NULL,NO
meetings,closing_prayer,character varying,255,NULL,NO

table_name,constraint_name,constraint_type,column_name,foreign_table,foreign_column
meetings,meetings_meeting_type_check,CHECK,NULL,meetings,meeting_type
meetings,meetings_id_not_null,CHECK,NULL,meetings,id
meetings,meetings_date_not_null,CHECK,NULL,meetings,date
meetings,meetings_meeting_type_not_null,CHECK,NULL,meetings,meeting_type
meetings,meetings_presiding_not_null,CHECK,NULL,meetings,presiding
meetings,meetings_conducting_not_null,CHECK,NULL,meetings,conducting
meetings,meetings_opening_hymn_not_null,CHECK,NULL,meetings,opening_hymn
meetings,meetings_opening_prayer_not_null,CHECK,NULL,meetings,opening_prayer
meetings,meetings_sacrament_hymn_not_null,CHECK,NULL,meetings,sacrament_hymn
meetings,meetings_closing_hymn_not_null,CHECK,NULL,meetings,closing_hymn
meetings,meetings_closing_prayer_not_null,CHECK,NULL,meetings,closing_prayer
meetings,meetings_pkey,PRIMARY KEY,id,meetings,id
meetings,meetings_date_key,UNIQUE,date,meetings,date

table_name,column_name,column_default
meetings,opening_prayer,NULL
meetings,announcement,'{}'::text[]
meetings,presiding,NULL
meetings,id,nextval('meetings_id_seq'::regclass)
meetings,meeting_type,NULL
meetings,closing_prayer,NULL
meetings,ward_business,'[]'::text
meetings,opening_hymn,NULL
meetings,sacrament_hymn,NULL
meetings,stake_business,false
meetings,speakers,'[]'::jsonb
meetings,date,NULL
meetings,closing_hymn,NULL
meetings,conducting,NULL



retrieving existing tables
SELECT
    table_schema,
    table_name
FROM information_schema.tables
WHERE table_schema NOT IN ('information_schema', 'pg_catalog')
  AND table_type = 'BASE TABLE'
ORDER BY table_schema, table_name;

retrieving original table structure
SELECT
    table_name,
    column_name,
    data_type,
    character_maximum_length,
    column_default,
    is_nullable
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;

retrieving primary keys, foreign keys and constraints
SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name AS foreign_table,
    ccu.column_name AS foreign_column
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.key_column_usage kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.constraint_schema = kcu.constraint_schema
LEFT JOIN information_schema.constraint_column_usage ccu
    ON tc.constraint_name = ccu.constraint_name
    AND tc.constraint_schema = ccu.constraint_schema
WHERE tc.table_schema = 'public'
ORDER BY tc.table_name;

retrieving actual SQL definitions 
SELECT
    table_name,
    column_name,
    column_default
FROM information_schema.columns
WHERE table_schema = 'public';


INSERT INTO meetings (
    date,
    meeting_type,
    presiding,
    conducting,
    announcement,
    opening_hymn,
    opening_prayer,
    ward_business,
    stake_business,
    sacrament_hymn,
    speakers,
    closing_hymn,
    closing_prayer
)
VALUES (
    '2026-11-29',
    'regular',
    'Bishop Okpala',
    'Pres Lewis',
    ARRAY['Welcome announcements', 'Upcoming activities'],
    '{"title": "The Morning Breaks", "number": 1}'::jsonb,
    'Sis Ruth',
    '[
        {
            "name": "Michael Johnson",
            "topic": "Faith in Jesus Christ"
        },
        {
            "name": "Sarah Williams",
            "topic": "The Importance of Prayer"
        }
    ]'::jsonb,
    false,
    '{"title": "Reverently and Meekly Now", "number": 185}'::jsonb,
    '[]'::jsonb,
    '{"title": "God Be with You Till We Meet Again", "number": 152}'::jsonb,
    'Bro Micheal'
);

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);