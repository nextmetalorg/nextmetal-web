--
-- PostgreSQL database dump
--

-- Dumped from database version 17.5
-- Dumped by pg_dump version 17.5 (Homebrew)

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: nextmetal; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA nextmetal;


--
-- Name: citext; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS citext WITH SCHEMA nextmetal;


--
-- Name: EXTENSION citext; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION citext IS 'data type for case-insensitive character strings';


--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA nextmetal;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA nextmetal;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: os_family; Type: TYPE; Schema: nextmetal; Owner: -
--

CREATE TYPE nextmetal.os_family AS ENUM (
    'macos',
    'windows',
    'unix',
    'ios',
    'android'
);


--
-- Name: point_type; Type: TYPE; Schema: nextmetal; Owner: -
--

CREATE TYPE nextmetal.point_type AS ENUM (
    'referral',
    'quest',
    'easter_egg',
    'bonus',
    'mining'
);


--
-- Name: release_channel; Type: TYPE; Schema: nextmetal; Owner: -
--

CREATE TYPE nextmetal.release_channel AS ENUM (
    'stable',
    'beta'
);


--
-- Name: add_points_to_user(); Type: FUNCTION; Schema: nextmetal; Owner: -
--

CREATE FUNCTION nextmetal.add_points_to_user() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE nextmetal.users
  SET total_points = total_points + NEW.delta
  WHERE id = NEW.user_id;
  RETURN NEW;
END $$;


--
-- Name: dec_referral_uses(); Type: FUNCTION; Schema: nextmetal; Owner: -
--

CREATE FUNCTION nextmetal.dec_referral_uses() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  UPDATE nextmetal.referral_codes
  SET    uses_left = uses_left - 1
  WHERE  id = NEW.referral_code_id;
  RETURN NEW;
END $$;


--
-- Name: gen_ref_code(); Type: FUNCTION; Schema: nextmetal; Owner: -
--

CREATE FUNCTION nextmetal.gen_ref_code() RETURNS text
    LANGUAGE sql
    AS $$
  SELECT 'METAL-' || encode(nextmetal.gen_random_bytes(4), 'hex')
$$;


--
-- Name: handle_user_registration(); Type: FUNCTION; Schema: nextmetal; Owner: -
--

CREATE FUNCTION nextmetal.handle_user_registration() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  rc_id UUID;
BEGIN
  IF NEW.referred_by IS NOT NULL AND length(trim(NEW.referred_by)) > 0 THEN
    SELECT id INTO rc_id FROM nextmetal.referral_codes WHERE code = NEW.referred_by;
    IF rc_id IS NOT NULL THEN
      INSERT INTO nextmetal.referral_usages (referred_id, referral_code_id)
      VALUES (NEW.id, rc_id);
    END IF;
  END IF;

  INSERT INTO nextmetal.user_quests(user_id) VALUES (NEW.id);
  RETURN NEW;
END $$;


--
-- Name: init_user_referrals(); Type: FUNCTION; Schema: nextmetal; Owner: -
--

CREATE FUNCTION nextmetal.init_user_referrals() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO nextmetal.referral_codes(owner_id, code)
  SELECT NEW.id, nextmetal.new_ref_code() FROM generate_series(1,5);
  RETURN NEW;
END $$;


--
-- Name: new_ref_code(); Type: FUNCTION; Schema: nextmetal; Owner: -
--

CREATE FUNCTION nextmetal.new_ref_code() RETURNS text
    LANGUAGE plpgsql
    AS $$
DECLARE
  candidate TEXT;
BEGIN
  LOOP
    candidate := 'METAL-' || encode(nextmetal.gen_random_bytes(4), 'hex');
    EXIT WHEN NOT EXISTS (
      SELECT 1
      FROM nextmetal.referral_codes
      WHERE code = candidate
    );
  END LOOP;
  RETURN candidate;
END $$;


--
-- Name: touch_client_versions_updated_at(); Type: FUNCTION; Schema: nextmetal; Owner: -
--

CREATE FUNCTION nextmetal.touch_client_versions_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at := NOW();  RETURN NEW;
END $$;


--
-- Name: touch_quests_updated_at(); Type: FUNCTION; Schema: nextmetal; Owner: -
--

CREATE FUNCTION nextmetal.touch_quests_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END $$;


--
-- Name: touch_users_updated_at(); Type: FUNCTION; Schema: nextmetal; Owner: -
--

CREATE FUNCTION nextmetal.touch_users_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END $$;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: api_sessions; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.api_sessions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    jwt_id uuid NOT NULL,
    ip_address inet,
    user_agent text,
    issued_at timestamp with time zone DEFAULT now() NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    is_revoked boolean DEFAULT false NOT NULL
);


--
-- Name: client_versions; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.client_versions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    os nextmetal.os_family NOT NULL,
    channel nextmetal.release_channel DEFAULT 'stable'::nextmetal.release_channel NOT NULL,
    current_version text NOT NULL,
    min_supported text NOT NULL,
    build_number integer,
    download_url text NOT NULL,
    checksum_sha256 text,
    release_notes text,
    is_mandatory boolean DEFAULT false NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: docker_images; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.docker_images (
    id uuid DEFAULT nextmetal.uuid_generate_v4() NOT NULL,
    user_id uuid,
    name text NOT NULL,
    description text,
    hub_url text NOT NULL,
    version text,
    tags text[] DEFAULT '{}'::text[],
    status smallint DEFAULT 0 NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT docker_images_status_check CHECK ((status = ANY (ARRAY[0, 1, 2])))
);


--
-- Name: email_verifications; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.email_verifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    verification_code text NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: event_log; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.event_log (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    event_type text NOT NULL,
    payload jsonb,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: network_metrics; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.network_metrics (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    latency_ms integer NOT NULL,
    signal_strength integer NOT NULL,
    node_count integer NOT NULL,
    activity integer NOT NULL,
    bandwidth_k_tps numeric NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: network_regions; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.network_regions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name text NOT NULL,
    nodes integer NOT NULL,
    status text NOT NULL,
    activity integer NOT NULL,
    health integer NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: password_resets; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.password_resets (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    reset_token text NOT NULL,
    expires_at timestamp with time zone NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: peers; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.peers (
    id uuid DEFAULT nextmetal.uuid_generate_v4() NOT NULL,
    user_id uuid NOT NULL,
    address text NOT NULL,
    status smallint DEFAULT 0 NOT NULL,
    added_at timestamp with time zone DEFAULT now(),
    last_seen timestamp with time zone DEFAULT now(),
    CONSTRAINT peers_status_check CHECK ((status = ANY (ARRAY[0, 1])))
);


--
-- Name: points_score; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.points_score (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    type nextmetal.point_type NOT NULL,
    delta integer NOT NULL,
    meta jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: referral_codes; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.referral_codes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    owner_id uuid,
    code text NOT NULL,
    uses_left integer DEFAULT 1 NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT referral_codes_uses_left_check CHECK ((uses_left >= 0))
);


--
-- Name: referral_usages; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.referral_usages (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    referred_id uuid NOT NULL,
    referral_code_id uuid NOT NULL,
    used_at timestamp with time zone DEFAULT now()
);


--
-- Name: session; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.session (
    sid character varying NOT NULL,
    sess json NOT NULL,
    expire timestamp(6) without time zone NOT NULL
);


--
-- Name: tokenomics; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.tokenomics (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    label text NOT NULL,
    value text NOT NULL,
    percent numeric NOT NULL,
    color text NOT NULL,
    status text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT tokenomics_percent_check CHECK (((percent >= (0)::numeric) AND (percent <= (100)::numeric)))
);


--
-- Name: users; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.users (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    email nextmetal.citext NOT NULL,
    password_hash text NOT NULL,
    nickname text,
    display_name text,
    role text DEFAULT 'user'::text,
    level integer DEFAULT 1,
    streak_days integer DEFAULT 0,
    badges jsonb DEFAULT '[]'::jsonb,
    referred_by text,
    is_verified boolean DEFAULT false,
    last_login_at timestamp with time zone,
    login_provider text DEFAULT 'email'::text,
    total_points integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT ck_users_nickname_len CHECK (((nickname IS NULL) OR (length(btrim(nickname)) >= 4)))
);


--
-- Name: top_users; Type: MATERIALIZED VIEW; Schema: nextmetal; Owner: -
--

CREATE MATERIALIZED VIEW nextmetal.top_users AS
 SELECT id,
    nickname,
    display_name,
    total_points
   FROM nextmetal.users
  WHERE (is_verified = true)
  ORDER BY total_points DESC
 LIMIT 100
  WITH NO DATA;


--
-- Name: user_api_keys; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.user_api_keys (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    key_hash text NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    last_used_at timestamp with time zone,
    revoked_at timestamp with time zone,
    key_ct bytea,
    key_iv bytea,
    key_tag bytea,
    label text,
    last4 text,
    CONSTRAINT ck_user_api_keys_crypto_fields CHECK ((((key_ct IS NULL) AND (key_iv IS NULL) AND (key_tag IS NULL)) OR ((key_ct IS NOT NULL) AND (key_iv IS NOT NULL) AND (key_tag IS NOT NULL) AND (octet_length(key_iv) = 12) AND (octet_length(key_tag) = 16))))
);


--
-- Name: user_daily_checkins; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.user_daily_checkins (
    user_id uuid NOT NULL,
    checkin_date date NOT NULL
);


--
-- Name: user_notifications; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.user_notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid,
    title text,
    body text,
    is_read boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: user_quests; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.user_quests (
    user_id uuid NOT NULL,
    quest1 boolean DEFAULT false,
    quest2 boolean DEFAULT false,
    quest3 boolean DEFAULT false,
    quest4 boolean DEFAULT false,
    quest5 boolean DEFAULT false,
    updated_at timestamp with time zone DEFAULT now(),
    quest1_desc text,
    quest2_desc text,
    quest3_desc text,
    quest4_desc text,
    quest5_desc text
);


--
-- Name: user_sessions; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.user_sessions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    user_id uuid NOT NULL,
    user_agent text,
    ip_address text,
    logged_in_at timestamp with time zone DEFAULT now()
);


--
-- Name: user_wallets; Type: TABLE; Schema: nextmetal; Owner: -
--

CREATE TABLE nextmetal.user_wallets (
    user_id uuid NOT NULL,
    pub_eth_addr bytea NOT NULL,
    enc_priv_key bytea NOT NULL,
    ens_name text,
    wallet_type text DEFAULT 'metamask'::text,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT user_wallets_pub_eth_addr_check CHECK ((octet_length(pub_eth_addr) = 20))
);


--
-- Name: api_sessions api_sessions_jwt_id_key; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.api_sessions
    ADD CONSTRAINT api_sessions_jwt_id_key UNIQUE (jwt_id);


--
-- Name: api_sessions api_sessions_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.api_sessions
    ADD CONSTRAINT api_sessions_pkey PRIMARY KEY (id);


--
-- Name: client_versions client_versions_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.client_versions
    ADD CONSTRAINT client_versions_pkey PRIMARY KEY (id);


--
-- Name: docker_images docker_images_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.docker_images
    ADD CONSTRAINT docker_images_pkey PRIMARY KEY (id);


--
-- Name: email_verifications email_verifications_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.email_verifications
    ADD CONSTRAINT email_verifications_pkey PRIMARY KEY (id);


--
-- Name: event_log event_log_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.event_log
    ADD CONSTRAINT event_log_pkey PRIMARY KEY (id);


--
-- Name: network_metrics network_metrics_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.network_metrics
    ADD CONSTRAINT network_metrics_pkey PRIMARY KEY (id);


--
-- Name: network_regions network_regions_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.network_regions
    ADD CONSTRAINT network_regions_pkey PRIMARY KEY (id);


--
-- Name: password_resets password_resets_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.password_resets
    ADD CONSTRAINT password_resets_pkey PRIMARY KEY (id);


--
-- Name: peers peers_address_key; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.peers
    ADD CONSTRAINT peers_address_key UNIQUE (address);


--
-- Name: peers peers_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.peers
    ADD CONSTRAINT peers_pkey PRIMARY KEY (id);


--
-- Name: points_score points_score_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.points_score
    ADD CONSTRAINT points_score_pkey PRIMARY KEY (id);


--
-- Name: referral_codes referral_codes_code_key; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.referral_codes
    ADD CONSTRAINT referral_codes_code_key UNIQUE (code);


--
-- Name: referral_codes referral_codes_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.referral_codes
    ADD CONSTRAINT referral_codes_pkey PRIMARY KEY (id);


--
-- Name: referral_usages referral_usages_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.referral_usages
    ADD CONSTRAINT referral_usages_pkey PRIMARY KEY (id);


--
-- Name: session session_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.session
    ADD CONSTRAINT session_pkey PRIMARY KEY (sid);


--
-- Name: tokenomics tokenomics_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.tokenomics
    ADD CONSTRAINT tokenomics_pkey PRIMARY KEY (id);


--
-- Name: client_versions uq_os_channel; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.client_versions
    ADD CONSTRAINT uq_os_channel UNIQUE (os, channel);


--
-- Name: user_api_keys user_api_keys_key_hash_key; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_api_keys
    ADD CONSTRAINT user_api_keys_key_hash_key UNIQUE (key_hash);


--
-- Name: user_api_keys user_api_keys_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_api_keys
    ADD CONSTRAINT user_api_keys_pkey PRIMARY KEY (id);


--
-- Name: user_daily_checkins user_daily_checkins_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_daily_checkins
    ADD CONSTRAINT user_daily_checkins_pkey PRIMARY KEY (user_id, checkin_date);


--
-- Name: user_notifications user_notifications_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_notifications
    ADD CONSTRAINT user_notifications_pkey PRIMARY KEY (id);


--
-- Name: user_quests user_quests_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_quests
    ADD CONSTRAINT user_quests_pkey PRIMARY KEY (user_id);


--
-- Name: user_sessions user_sessions_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_sessions
    ADD CONSTRAINT user_sessions_pkey PRIMARY KEY (id);


--
-- Name: user_wallets user_wallets_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_wallets
    ADD CONSTRAINT user_wallets_pkey PRIMARY KEY (user_id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: IDX_session_expire; Type: INDEX; Schema: nextmetal; Owner: -
--

CREATE INDEX "IDX_session_expire" ON nextmetal.session USING btree (expire);


--
-- Name: docker_images_shared_lower_name_key; Type: INDEX; Schema: nextmetal; Owner: -
--

CREATE UNIQUE INDEX docker_images_shared_lower_name_key ON nextmetal.docker_images USING btree (lower(name)) WHERE (user_id IS NULL);


--
-- Name: docker_images_user_lower_name_key; Type: INDEX; Schema: nextmetal; Owner: -
--

CREATE UNIQUE INDEX docker_images_user_lower_name_key ON nextmetal.docker_images USING btree (user_id, lower(name)) WHERE (user_id IS NOT NULL);


--
-- Name: ix_points_user_created; Type: INDEX; Schema: nextmetal; Owner: -
--

CREATE INDEX ix_points_user_created ON nextmetal.points_score USING btree (user_id, created_at DESC) INCLUDE (delta, type);


--
-- Name: ix_points_user_delta; Type: INDEX; Schema: nextmetal; Owner: -
--

CREATE INDEX ix_points_user_delta ON nextmetal.points_score USING btree (user_id) INCLUDE (delta);


--
-- Name: ix_sessions_user_valid; Type: INDEX; Schema: nextmetal; Owner: -
--

CREATE INDEX ix_sessions_user_valid ON nextmetal.api_sessions USING btree (user_id, is_revoked) WHERE (is_revoked = false);


--
-- Name: ix_user_api_keys_user_active; Type: INDEX; Schema: nextmetal; Owner: -
--

CREATE INDEX ix_user_api_keys_user_active ON nextmetal.user_api_keys USING btree (user_id, revoked_at) WHERE (revoked_at IS NULL);


--
-- Name: ix_users_nickname_nonblank; Type: INDEX; Schema: nextmetal; Owner: -
--

CREATE UNIQUE INDEX ix_users_nickname_nonblank ON nextmetal.users USING btree (lower(nickname)) WHERE ((nickname IS NOT NULL) AND (nickname <> ''::text));


--
-- Name: points_score trg_add_points; Type: TRIGGER; Schema: nextmetal; Owner: -
--

CREATE TRIGGER trg_add_points AFTER INSERT ON nextmetal.points_score FOR EACH ROW EXECUTE FUNCTION nextmetal.add_points_to_user();


--
-- Name: users trg_init_user_referrals; Type: TRIGGER; Schema: nextmetal; Owner: -
--

CREATE TRIGGER trg_init_user_referrals AFTER INSERT ON nextmetal.users FOR EACH ROW EXECUTE FUNCTION nextmetal.init_user_referrals();


--
-- Name: user_quests trg_quests_touch; Type: TRIGGER; Schema: nextmetal; Owner: -
--

CREATE TRIGGER trg_quests_touch BEFORE UPDATE ON nextmetal.user_quests FOR EACH ROW EXECUTE FUNCTION nextmetal.touch_quests_updated_at();


--
-- Name: referral_usages trg_referral_use; Type: TRIGGER; Schema: nextmetal; Owner: -
--

CREATE TRIGGER trg_referral_use AFTER INSERT ON nextmetal.referral_usages FOR EACH ROW EXECUTE FUNCTION nextmetal.dec_referral_uses();


--
-- Name: client_versions trg_touch_client_versions; Type: TRIGGER; Schema: nextmetal; Owner: -
--

CREATE TRIGGER trg_touch_client_versions BEFORE UPDATE ON nextmetal.client_versions FOR EACH ROW EXECUTE FUNCTION nextmetal.touch_client_versions_updated_at();


--
-- Name: users trg_user_registration; Type: TRIGGER; Schema: nextmetal; Owner: -
--

CREATE TRIGGER trg_user_registration AFTER INSERT ON nextmetal.users FOR EACH ROW EXECUTE FUNCTION nextmetal.handle_user_registration();


--
-- Name: users trg_users_touch; Type: TRIGGER; Schema: nextmetal; Owner: -
--

CREATE TRIGGER trg_users_touch BEFORE UPDATE ON nextmetal.users FOR EACH ROW EXECUTE FUNCTION nextmetal.touch_users_updated_at();


--
-- Name: api_sessions api_sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.api_sessions
    ADD CONSTRAINT api_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: docker_images docker_images_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.docker_images
    ADD CONSTRAINT docker_images_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE SET NULL;


--
-- Name: email_verifications email_verifications_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.email_verifications
    ADD CONSTRAINT email_verifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: event_log event_log_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.event_log
    ADD CONSTRAINT event_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: password_resets password_resets_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.password_resets
    ADD CONSTRAINT password_resets_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: peers peers_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.peers
    ADD CONSTRAINT peers_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: points_score points_score_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.points_score
    ADD CONSTRAINT points_score_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: referral_codes referral_codes_owner_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.referral_codes
    ADD CONSTRAINT referral_codes_owner_id_fkey FOREIGN KEY (owner_id) REFERENCES nextmetal.users(id) ON DELETE SET NULL;


--
-- Name: referral_usages referral_usages_referral_code_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.referral_usages
    ADD CONSTRAINT referral_usages_referral_code_id_fkey FOREIGN KEY (referral_code_id) REFERENCES nextmetal.referral_codes(id) ON DELETE CASCADE;


--
-- Name: referral_usages referral_usages_referred_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.referral_usages
    ADD CONSTRAINT referral_usages_referred_id_fkey FOREIGN KEY (referred_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: user_api_keys user_api_keys_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_api_keys
    ADD CONSTRAINT user_api_keys_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: user_daily_checkins user_daily_checkins_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_daily_checkins
    ADD CONSTRAINT user_daily_checkins_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: user_notifications user_notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_notifications
    ADD CONSTRAINT user_notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: user_quests user_quests_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_quests
    ADD CONSTRAINT user_quests_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: user_sessions user_sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_sessions
    ADD CONSTRAINT user_sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- Name: user_wallets user_wallets_user_id_fkey; Type: FK CONSTRAINT; Schema: nextmetal; Owner: -
--

ALTER TABLE ONLY nextmetal.user_wallets
    ADD CONSTRAINT user_wallets_user_id_fkey FOREIGN KEY (user_id) REFERENCES nextmetal.users(id) ON DELETE CASCADE;


--
-- PostgreSQL database dump complete
--

