-- Original Fox Fell Pony Drizzle/PostgreSQL schema (18 tables).
-- Safe to run after importing a Replit production pg_dump: existing objects are left unchanged.

--
-- PostgreSQL database dump
--





--
-- Name: activities; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.activities (
    id integer NOT NULL,
    rider_id integer NOT NULL,
    pony_id integer NOT NULL,
    date date NOT NULL,
    activity_type text NOT NULL,
    duration_minutes integer,
    notes text,
    video_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: activities_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.activities_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: activities_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.activities_id_seq OWNED BY public.activities.id;


--
-- Name: bookings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.bookings (
    id integer NOT NULL,
    rider_id integer NOT NULL,
    pony_id integer NOT NULL,
    date date NOT NULL,
    time_slot text NOT NULL,
    duration_minutes integer NOT NULL,
    status text DEFAULT 'upcoming'::text NOT NULL,
    price_gbp numeric NOT NULL,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: bookings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.bookings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bookings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bookings_id_seq OWNED BY public.bookings.id;


--
-- Name: bridleway_rides; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.bridleway_rides (
    id integer NOT NULL,
    bridleway_id integer NOT NULL,
    pony_id integer NOT NULL,
    rider_id integer,
    date date NOT NULL,
    conditions text,
    duration_minutes integer,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: bridleway_rides_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.bridleway_rides_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bridleway_rides_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bridleway_rides_id_seq OWNED BY public.bridleway_rides.id;


--
-- Name: bridleways; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.bridleways (
    id integer NOT NULL,
    name text NOT NULL,
    distance_km numeric NOT NULL,
    terrain text NOT NULL,
    difficulty text NOT NULL,
    description text,
    start_location text,
    notes text
);


--
-- Name: bridleways_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.bridleways_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: bridleways_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.bridleways_id_seq OWNED BY public.bridleways.id;


--
-- Name: dressage_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.dressage_sessions (
    id integer NOT NULL,
    rider_id integer NOT NULL,
    pony_id integer NOT NULL,
    test_id integer NOT NULL,
    date date NOT NULL,
    score numeric NOT NULL,
    max_score integer NOT NULL,
    percentage numeric NOT NULL,
    judge_comments text,
    notes text,
    video_url text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: dressage_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.dressage_sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dressage_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.dressage_sessions_id_seq OWNED BY public.dressage_sessions.id;


--
-- Name: dressage_targets; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.dressage_targets (
    id integer NOT NULL,
    rider_id integer NOT NULL,
    pony_id integer NOT NULL,
    test_id integer NOT NULL,
    target_date date,
    target_percentage numeric,
    notes text,
    status text DEFAULT 'working'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: dressage_targets_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.dressage_targets_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dressage_targets_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.dressage_targets_id_seq OWNED BY public.dressage_targets.id;


--
-- Name: dressage_test_movements; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.dressage_test_movements (
    id integer NOT NULL,
    test_id integer NOT NULL,
    order_index integer NOT NULL,
    marker text NOT NULL,
    instruction text NOT NULL,
    max_marks integer DEFAULT 10 NOT NULL,
    coefficient integer DEFAULT 1 NOT NULL,
    directive text
);


--
-- Name: dressage_test_movements_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.dressage_test_movements_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dressage_test_movements_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.dressage_test_movements_id_seq OWNED BY public.dressage_test_movements.id;


--
-- Name: dressage_tests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.dressage_tests (
    id integer NOT NULL,
    name text NOT NULL,
    level text NOT NULL,
    description text,
    total_movements integer DEFAULT 20 NOT NULL,
    max_score integer DEFAULT 200 NOT NULL
);


--
-- Name: dressage_tests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.dressage_tests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: dressage_tests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.dressage_tests_id_seq OWNED BY public.dressage_tests.id;


--
-- Name: health_records; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.health_records (
    id integer NOT NULL,
    pony_id integer NOT NULL,
    date date NOT NULL,
    type text NOT NULL,
    title text NOT NULL,
    description text,
    performed_by text,
    next_due_date date,
    weight_kg numeric,
    condition_score integer,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: health_records_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.health_records_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: health_records_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.health_records_id_seq OWNED BY public.health_records.id;


--
-- Name: ponies; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.ponies (
    id integer NOT NULL,
    name text NOT NULL,
    breed text NOT NULL,
    age integer NOT NULL,
    color text NOT NULL,
    difficulty text NOT NULL,
    is_available boolean DEFAULT true NOT NULL,
    image_url text,
    description text,
    height_hands numeric,
    feed_morning text,
    feed_evening text,
    feed_hay text,
    feed_supplements text
);


--
-- Name: ponies_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.ponies_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: ponies_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.ponies_id_seq OWNED BY public.ponies.id;


--
-- Name: riders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.riders (
    id integer NOT NULL,
    name text NOT NULL,
    phone text,
    experience_level text DEFAULT 'beginner'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: riders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.riders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: riders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.riders_id_seq OWNED BY public.riders.id;


--
-- Name: schooling_plan_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.schooling_plan_items (
    id integer NOT NULL,
    plan_id integer NOT NULL,
    description text NOT NULL,
    is_complete boolean DEFAULT false NOT NULL,
    completed_at timestamp with time zone
);


--
-- Name: schooling_plan_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.schooling_plan_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: schooling_plan_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.schooling_plan_items_id_seq OWNED BY public.schooling_plan_items.id;


--
-- Name: schooling_plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.schooling_plans (
    id integer NOT NULL,
    rider_id integer NOT NULL,
    pony_id integer NOT NULL,
    title text NOT NULL,
    goals text,
    video_url text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: schooling_plans_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.schooling_plans_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: schooling_plans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.schooling_plans_id_seq OWNED BY public.schooling_plans.id;


--
-- Name: showing_plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.showing_plans (
    id integer NOT NULL,
    rider_id integer NOT NULL,
    pony_id integer NOT NULL,
    target_show text NOT NULL,
    class_name text NOT NULL,
    category text NOT NULL,
    target_date date,
    goals text,
    status text DEFAULT 'planned'::text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: showing_plans_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.showing_plans_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: showing_plans_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.showing_plans_id_seq OWNED BY public.showing_plans.id;


--
-- Name: showing_sessions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.showing_sessions (
    id integer NOT NULL,
    pony_id integer NOT NULL,
    rider_id integer,
    show_id integer,
    class_name text NOT NULL,
    category text NOT NULL,
    date date NOT NULL,
    placement integer,
    notes text,
    judge_feedback text,
    video_url text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: showing_sessions_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.showing_sessions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: showing_sessions_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.showing_sessions_id_seq OWNED BY public.showing_sessions.id;


--
-- Name: shows; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.shows (
    id integer NOT NULL,
    name text NOT NULL,
    venue text NOT NULL,
    date date NOT NULL,
    type text DEFAULT 'local'::text NOT NULL,
    is_ncpa_qualifier boolean DEFAULT false NOT NULL,
    distance_miles numeric,
    notes text,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: shows_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.shows_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shows_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shows_id_seq OWNED BY public.shows.id;


--
-- Name: video_feedback; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.video_feedback (
    id integer NOT NULL,
    entity_type text NOT NULL,
    entity_id integer NOT NULL,
    comment text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: video_feedback_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.video_feedback_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: video_feedback_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.video_feedback_id_seq OWNED BY public.video_feedback.id;


--
-- Name: yard_events; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE IF NOT EXISTS public.yard_events (
    id integer NOT NULL,
    date date NOT NULL,
    covered_by text NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: yard_events_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE IF NOT EXISTS public.yard_events_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: yard_events_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.yard_events_id_seq OWNED BY public.yard_events.id;


--
-- Name: activities id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.activities ALTER COLUMN id SET DEFAULT nextval('public.activities_id_seq'::regclass);


--
-- Name: bookings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bookings ALTER COLUMN id SET DEFAULT nextval('public.bookings_id_seq'::regclass);


--
-- Name: bridleway_rides id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bridleway_rides ALTER COLUMN id SET DEFAULT nextval('public.bridleway_rides_id_seq'::regclass);


--
-- Name: bridleways id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bridleways ALTER COLUMN id SET DEFAULT nextval('public.bridleways_id_seq'::regclass);


--
-- Name: dressage_sessions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dressage_sessions ALTER COLUMN id SET DEFAULT nextval('public.dressage_sessions_id_seq'::regclass);


--
-- Name: dressage_targets id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dressage_targets ALTER COLUMN id SET DEFAULT nextval('public.dressage_targets_id_seq'::regclass);


--
-- Name: dressage_test_movements id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dressage_test_movements ALTER COLUMN id SET DEFAULT nextval('public.dressage_test_movements_id_seq'::regclass);


--
-- Name: dressage_tests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.dressage_tests ALTER COLUMN id SET DEFAULT nextval('public.dressage_tests_id_seq'::regclass);


--
-- Name: health_records id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.health_records ALTER COLUMN id SET DEFAULT nextval('public.health_records_id_seq'::regclass);


--
-- Name: ponies id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ponies ALTER COLUMN id SET DEFAULT nextval('public.ponies_id_seq'::regclass);


--
-- Name: riders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.riders ALTER COLUMN id SET DEFAULT nextval('public.riders_id_seq'::regclass);


--
-- Name: schooling_plan_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schooling_plan_items ALTER COLUMN id SET DEFAULT nextval('public.schooling_plan_items_id_seq'::regclass);


--
-- Name: schooling_plans id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.schooling_plans ALTER COLUMN id SET DEFAULT nextval('public.schooling_plans_id_seq'::regclass);


--
-- Name: showing_plans id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.showing_plans ALTER COLUMN id SET DEFAULT nextval('public.showing_plans_id_seq'::regclass);


--
-- Name: showing_sessions id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.showing_sessions ALTER COLUMN id SET DEFAULT nextval('public.showing_sessions_id_seq'::regclass);


--
-- Name: shows id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shows ALTER COLUMN id SET DEFAULT nextval('public.shows_id_seq'::regclass);


--
-- Name: video_feedback id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.video_feedback ALTER COLUMN id SET DEFAULT nextval('public.video_feedback_id_seq'::regclass);


--
-- Name: yard_events id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.yard_events ALTER COLUMN id SET DEFAULT nextval('public.yard_events_id_seq'::regclass);


--
-- Name: activities activities_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'activities_pkey') THEN
        ALTER TABLE ONLY public.activities
        ADD CONSTRAINT activities_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: bookings bookings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_pkey') THEN
        ALTER TABLE ONLY public.bookings
        ADD CONSTRAINT bookings_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: bridleway_rides bridleway_rides_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bridleway_rides_pkey') THEN
        ALTER TABLE ONLY public.bridleway_rides
        ADD CONSTRAINT bridleway_rides_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: bridleways bridleways_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bridleways_pkey') THEN
        ALTER TABLE ONLY public.bridleways
        ADD CONSTRAINT bridleways_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: dressage_sessions dressage_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_sessions_pkey') THEN
        ALTER TABLE ONLY public.dressage_sessions
        ADD CONSTRAINT dressage_sessions_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: dressage_targets dressage_targets_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_targets_pkey') THEN
        ALTER TABLE ONLY public.dressage_targets
        ADD CONSTRAINT dressage_targets_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: dressage_test_movements dressage_test_movements_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_test_movements_pkey') THEN
        ALTER TABLE ONLY public.dressage_test_movements
        ADD CONSTRAINT dressage_test_movements_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: dressage_tests dressage_tests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_tests_pkey') THEN
        ALTER TABLE ONLY public.dressage_tests
        ADD CONSTRAINT dressage_tests_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: health_records health_records_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'health_records_pkey') THEN
        ALTER TABLE ONLY public.health_records
        ADD CONSTRAINT health_records_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: ponies ponies_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'ponies_pkey') THEN
        ALTER TABLE ONLY public.ponies
        ADD CONSTRAINT ponies_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: riders riders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'riders_pkey') THEN
        ALTER TABLE ONLY public.riders
        ADD CONSTRAINT riders_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: schooling_plan_items schooling_plan_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'schooling_plan_items_pkey') THEN
        ALTER TABLE ONLY public.schooling_plan_items
        ADD CONSTRAINT schooling_plan_items_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: schooling_plans schooling_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'schooling_plans_pkey') THEN
        ALTER TABLE ONLY public.schooling_plans
        ADD CONSTRAINT schooling_plans_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: showing_plans showing_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'showing_plans_pkey') THEN
        ALTER TABLE ONLY public.showing_plans
        ADD CONSTRAINT showing_plans_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: showing_sessions showing_sessions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'showing_sessions_pkey') THEN
        ALTER TABLE ONLY public.showing_sessions
        ADD CONSTRAINT showing_sessions_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: shows shows_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'shows_pkey') THEN
        ALTER TABLE ONLY public.shows
        ADD CONSTRAINT shows_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: video_feedback video_feedback_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'video_feedback_pkey') THEN
        ALTER TABLE ONLY public.video_feedback
        ADD CONSTRAINT video_feedback_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: yard_events yard_events_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'yard_events_pkey') THEN
        ALTER TABLE ONLY public.yard_events
        ADD CONSTRAINT yard_events_pkey PRIMARY KEY (id);
    END IF;
END $$;


--
-- Name: dressage_test_movements_test_order_idx; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX IF NOT EXISTS dressage_test_movements_test_order_idx ON public.dressage_test_movements USING btree (test_id, order_index);


--
-- Name: activities activities_pony_id_ponies_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'activities_pony_id_ponies_id_fk') THEN
        ALTER TABLE ONLY public.activities
        ADD CONSTRAINT activities_pony_id_ponies_id_fk FOREIGN KEY (pony_id) REFERENCES public.ponies(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: activities activities_rider_id_riders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'activities_rider_id_riders_id_fk') THEN
        ALTER TABLE ONLY public.activities
        ADD CONSTRAINT activities_rider_id_riders_id_fk FOREIGN KEY (rider_id) REFERENCES public.riders(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: bookings bookings_pony_id_ponies_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_pony_id_ponies_id_fk') THEN
        ALTER TABLE ONLY public.bookings
        ADD CONSTRAINT bookings_pony_id_ponies_id_fk FOREIGN KEY (pony_id) REFERENCES public.ponies(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: bookings bookings_rider_id_riders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bookings_rider_id_riders_id_fk') THEN
        ALTER TABLE ONLY public.bookings
        ADD CONSTRAINT bookings_rider_id_riders_id_fk FOREIGN KEY (rider_id) REFERENCES public.riders(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: bridleway_rides bridleway_rides_bridleway_id_bridleways_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bridleway_rides_bridleway_id_bridleways_id_fk') THEN
        ALTER TABLE ONLY public.bridleway_rides
        ADD CONSTRAINT bridleway_rides_bridleway_id_bridleways_id_fk FOREIGN KEY (bridleway_id) REFERENCES public.bridleways(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: bridleway_rides bridleway_rides_pony_id_ponies_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bridleway_rides_pony_id_ponies_id_fk') THEN
        ALTER TABLE ONLY public.bridleway_rides
        ADD CONSTRAINT bridleway_rides_pony_id_ponies_id_fk FOREIGN KEY (pony_id) REFERENCES public.ponies(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: bridleway_rides bridleway_rides_rider_id_riders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'bridleway_rides_rider_id_riders_id_fk') THEN
        ALTER TABLE ONLY public.bridleway_rides
        ADD CONSTRAINT bridleway_rides_rider_id_riders_id_fk FOREIGN KEY (rider_id) REFERENCES public.riders(id) ON DELETE SET NULL;
    END IF;
END $$;


--
-- Name: dressage_sessions dressage_sessions_pony_id_ponies_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_sessions_pony_id_ponies_id_fk') THEN
        ALTER TABLE ONLY public.dressage_sessions
        ADD CONSTRAINT dressage_sessions_pony_id_ponies_id_fk FOREIGN KEY (pony_id) REFERENCES public.ponies(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: dressage_sessions dressage_sessions_rider_id_riders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_sessions_rider_id_riders_id_fk') THEN
        ALTER TABLE ONLY public.dressage_sessions
        ADD CONSTRAINT dressage_sessions_rider_id_riders_id_fk FOREIGN KEY (rider_id) REFERENCES public.riders(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: dressage_sessions dressage_sessions_test_id_dressage_tests_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_sessions_test_id_dressage_tests_id_fk') THEN
        ALTER TABLE ONLY public.dressage_sessions
        ADD CONSTRAINT dressage_sessions_test_id_dressage_tests_id_fk FOREIGN KEY (test_id) REFERENCES public.dressage_tests(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: dressage_targets dressage_targets_pony_id_ponies_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_targets_pony_id_ponies_id_fk') THEN
        ALTER TABLE ONLY public.dressage_targets
        ADD CONSTRAINT dressage_targets_pony_id_ponies_id_fk FOREIGN KEY (pony_id) REFERENCES public.ponies(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: dressage_targets dressage_targets_rider_id_riders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_targets_rider_id_riders_id_fk') THEN
        ALTER TABLE ONLY public.dressage_targets
        ADD CONSTRAINT dressage_targets_rider_id_riders_id_fk FOREIGN KEY (rider_id) REFERENCES public.riders(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: dressage_targets dressage_targets_test_id_dressage_tests_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_targets_test_id_dressage_tests_id_fk') THEN
        ALTER TABLE ONLY public.dressage_targets
        ADD CONSTRAINT dressage_targets_test_id_dressage_tests_id_fk FOREIGN KEY (test_id) REFERENCES public.dressage_tests(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: dressage_test_movements dressage_test_movements_test_id_dressage_tests_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'dressage_test_movements_test_id_dressage_tests_id_fk') THEN
        ALTER TABLE ONLY public.dressage_test_movements
        ADD CONSTRAINT dressage_test_movements_test_id_dressage_tests_id_fk FOREIGN KEY (test_id) REFERENCES public.dressage_tests(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: health_records health_records_pony_id_ponies_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'health_records_pony_id_ponies_id_fk') THEN
        ALTER TABLE ONLY public.health_records
        ADD CONSTRAINT health_records_pony_id_ponies_id_fk FOREIGN KEY (pony_id) REFERENCES public.ponies(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: schooling_plan_items schooling_plan_items_plan_id_schooling_plans_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'schooling_plan_items_plan_id_schooling_plans_id_fk') THEN
        ALTER TABLE ONLY public.schooling_plan_items
        ADD CONSTRAINT schooling_plan_items_plan_id_schooling_plans_id_fk FOREIGN KEY (plan_id) REFERENCES public.schooling_plans(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: schooling_plans schooling_plans_pony_id_ponies_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'schooling_plans_pony_id_ponies_id_fk') THEN
        ALTER TABLE ONLY public.schooling_plans
        ADD CONSTRAINT schooling_plans_pony_id_ponies_id_fk FOREIGN KEY (pony_id) REFERENCES public.ponies(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: schooling_plans schooling_plans_rider_id_riders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'schooling_plans_rider_id_riders_id_fk') THEN
        ALTER TABLE ONLY public.schooling_plans
        ADD CONSTRAINT schooling_plans_rider_id_riders_id_fk FOREIGN KEY (rider_id) REFERENCES public.riders(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: showing_plans showing_plans_pony_id_ponies_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'showing_plans_pony_id_ponies_id_fk') THEN
        ALTER TABLE ONLY public.showing_plans
        ADD CONSTRAINT showing_plans_pony_id_ponies_id_fk FOREIGN KEY (pony_id) REFERENCES public.ponies(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: showing_plans showing_plans_rider_id_riders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'showing_plans_rider_id_riders_id_fk') THEN
        ALTER TABLE ONLY public.showing_plans
        ADD CONSTRAINT showing_plans_rider_id_riders_id_fk FOREIGN KEY (rider_id) REFERENCES public.riders(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: showing_sessions showing_sessions_pony_id_ponies_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'showing_sessions_pony_id_ponies_id_fk') THEN
        ALTER TABLE ONLY public.showing_sessions
        ADD CONSTRAINT showing_sessions_pony_id_ponies_id_fk FOREIGN KEY (pony_id) REFERENCES public.ponies(id) ON DELETE CASCADE;
    END IF;
END $$;


--
-- Name: showing_sessions showing_sessions_rider_id_riders_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'showing_sessions_rider_id_riders_id_fk') THEN
        ALTER TABLE ONLY public.showing_sessions
        ADD CONSTRAINT showing_sessions_rider_id_riders_id_fk FOREIGN KEY (rider_id) REFERENCES public.riders(id) ON DELETE SET NULL;
    END IF;
END $$;


--
-- Name: showing_sessions showing_sessions_show_id_shows_id_fk; Type: FK CONSTRAINT; Schema: public; Owner: -
--

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'showing_sessions_show_id_shows_id_fk') THEN
        ALTER TABLE ONLY public.showing_sessions
        ADD CONSTRAINT showing_sessions_show_id_shows_id_fk FOREIGN KEY (show_id) REFERENCES public.shows(id) ON DELETE SET NULL;
    END IF;
END $$;


--
-- PostgreSQL database dump complete
--
