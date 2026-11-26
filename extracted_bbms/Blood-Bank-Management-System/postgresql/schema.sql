--
-- PostgreSQL database dump
--

\restrict P7bjcKQovDCPOegCY1pOE0htS32YFvsngqgCpaUyq5U00x3oQhBlhhW9RUaJdf5

-- Dumped from database version 18.6
-- Dumped by pg_dump version 18.6

-- Started on 2026-11-22 17:02:08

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

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- TOC entry 238 (class 1259 OID 17027)
-- Name: allocations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.allocations (
    allocation_id integer NOT NULL,
    request_item_id integer NOT NULL,
    unit_id integer NOT NULL,
    allocated_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    allocated_by integer
);


ALTER TABLE public.allocations OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 17025)
-- Name: allocations_allocation_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.allocations ALTER COLUMN allocation_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.allocations_allocation_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 240 (class 1259 OID 17054)
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.audit_logs (
    audit_id integer NOT NULL,
    user_id integer,
    action character varying(100) NOT NULL,
    entity_type character varying(50) NOT NULL,
    entity_id integer,
    "timestamp" timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    details text
);


ALTER TABLE public.audit_logs OWNER TO postgres;

--
-- TOC entry 239 (class 1259 OID 17053)
-- Name: audit_logs_audit_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.audit_logs ALTER COLUMN audit_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.audit_logs_audit_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 222 (class 1259 OID 16859)
-- Name: blood_groups; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.blood_groups (
    blood_group_id integer NOT NULL,
    group_name character varying(3) NOT NULL,
    CONSTRAINT blood_groups_group_name_check CHECK (((group_name)::text = ANY ((ARRAY['A+'::character varying, 'A-'::character varying, 'B+'::character varying, 'B-'::character varying, 'AB+'::character varying, 'AB-'::character varying, 'O+'::character varying, 'O-'::character varying])::text[])))
);


ALTER TABLE public.blood_groups OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 16858)
-- Name: blood_groups_blood_group_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.blood_groups ALTER COLUMN blood_group_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.blood_groups_blood_group_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 236 (class 1259 OID 17003)
-- Name: blood_request_items; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.blood_request_items (
    request_item_id integer NOT NULL,
    request_id integer NOT NULL,
    blood_group_id integer NOT NULL,
    component character varying(30) NOT NULL,
    quantity_required integer NOT NULL,
    CONSTRAINT blood_request_items_component_check CHECK (((component)::text = ANY ((ARRAY['WHOLE_BLOOD'::character varying, 'RED_CELLS'::character varying, 'PLASMA'::character varying, 'PLATELETS'::character varying])::text[]))),
    CONSTRAINT blood_request_items_quantity_required_check CHECK ((quantity_required > 0))
);


ALTER TABLE public.blood_request_items OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 17002)
-- Name: blood_request_items_request_item_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.blood_request_items ALTER COLUMN request_item_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.blood_request_items_request_item_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 234 (class 1259 OID 16978)
-- Name: blood_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.blood_requests (
    request_id integer NOT NULL,
    hospital_id integer NOT NULL,
    request_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    priority character varying(20) DEFAULT 'NORMAL'::character varying NOT NULL,
    availability_status character varying(30) DEFAULT 'NOT_AVAILABLE'::character varying NOT NULL,
    request_status character varying(30) DEFAULT 'PENDING'::character varying NOT NULL,
    remarks text,
    CONSTRAINT blood_requests_availability_status_check CHECK (((availability_status)::text = ANY ((ARRAY['AVAILABLE'::character varying, 'PARTIALLY_AVAILABLE'::character varying, 'NOT_AVAILABLE'::character varying])::text[]))),
    CONSTRAINT blood_requests_priority_check CHECK (((priority)::text = ANY ((ARRAY['EMERGENCY'::character varying, 'URGENT'::character varying, 'NORMAL'::character varying])::text[]))),
    CONSTRAINT blood_requests_request_status_check CHECK (((request_status)::text = ANY ((ARRAY['PENDING'::character varying, 'PARTIALLY_FULFILLED'::character varying, 'FULFILLED'::character varying, 'CANCELLED'::character varying])::text[])))
);


ALTER TABLE public.blood_requests OWNER TO postgres;

--
-- TOC entry 233 (class 1259 OID 16977)
-- Name: blood_requests_request_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.blood_requests ALTER COLUMN request_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.blood_requests_request_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 232 (class 1259 OID 16951)
-- Name: blood_units; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.blood_units (
    unit_id integer NOT NULL,
    donation_id integer NOT NULL,
    blood_group_id integer NOT NULL,
    component character varying(30) NOT NULL,
    collection_date date NOT NULL,
    expiry_date date NOT NULL,
    status character varying(20) DEFAULT 'AVAILABLE'::character varying NOT NULL,
    storage_location character varying(100),
    CONSTRAINT blood_units_check CHECK ((expiry_date > collection_date)),
    CONSTRAINT blood_units_component_check CHECK (((component)::text = ANY ((ARRAY['WHOLE_BLOOD'::character varying, 'RED_CELLS'::character varying, 'PLASMA'::character varying, 'PLATELETS'::character varying])::text[]))),
    CONSTRAINT blood_units_status_check CHECK (((status)::text = ANY ((ARRAY['AVAILABLE'::character varying, 'ALLOCATED'::character varying, 'EXPIRED'::character varying, 'DISCARDED'::character varying])::text[])))
);


ALTER TABLE public.blood_units OWNER TO postgres;

--
-- TOC entry 231 (class 1259 OID 16950)
-- Name: blood_units_unit_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.blood_units ALTER COLUMN unit_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.blood_units_unit_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 230 (class 1259 OID 16927)
-- Name: donations; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.donations (
    donation_id integer NOT NULL,
    donor_id integer NOT NULL,
    screening_id integer,
    donation_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    quantity_ml integer NOT NULL,
    status character varying(20) DEFAULT 'COLLECTED'::character varying NOT NULL,
    CONSTRAINT donations_quantity_ml_check CHECK ((quantity_ml > 0)),
    CONSTRAINT donations_status_check CHECK (((status)::text = ANY ((ARRAY['COLLECTED'::character varying, 'TESTING'::character varying, 'APPROVED'::character varying, 'REJECTED'::character varying])::text[])))
);


ALTER TABLE public.donations OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 16926)
-- Name: donations_donation_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.donations ALTER COLUMN donation_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.donations_donation_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 242 (class 1259 OID 17078)
-- Name: donor_contact_requests; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.donor_contact_requests (
    contact_request_id integer NOT NULL,
    request_id integer NOT NULL,
    donor_id integer NOT NULL,
    contact_status character varying(20) DEFAULT 'PENDING'::character varying NOT NULL,
    requested_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    responded_at timestamp without time zone,
    notes text,
    CONSTRAINT donor_contact_requests_contact_status_check CHECK (((contact_status)::text = ANY ((ARRAY['PENDING'::character varying, 'SENT'::character varying, 'ACCEPTED'::character varying, 'DECLINED'::character varying, 'CANCELLED'::character varying])::text[])))
);


ALTER TABLE public.donor_contact_requests OWNER TO postgres;

--
-- TOC entry 241 (class 1259 OID 17077)
-- Name: donor_contact_requests_contact_request_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.donor_contact_requests ALTER COLUMN contact_request_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.donor_contact_requests_contact_request_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 228 (class 1259 OID 16909)
-- Name: donor_screenings; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.donor_screenings (
    screening_id integer NOT NULL,
    donor_id integer NOT NULL,
    screening_date timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    hemoglobin_level numeric(4,1),
    blood_pressure character varying(20),
    eligibility_status character varying(20) NOT NULL,
    remarks text,
    CONSTRAINT donor_screenings_eligibility_status_check CHECK (((eligibility_status)::text = ANY ((ARRAY['ELIGIBLE'::character varying, 'INELIGIBLE'::character varying, 'PENDING'::character varying])::text[])))
);


ALTER TABLE public.donor_screenings OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 16908)
-- Name: donor_screenings_screening_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.donor_screenings ALTER COLUMN screening_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.donor_screenings_screening_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 226 (class 1259 OID 16883)
-- Name: donors; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.donors (
    donor_id integer NOT NULL,
    user_id integer NOT NULL,
    blood_group_id integer NOT NULL,
    date_of_birth date,
    address text,
    last_donation_date date,
    eligibility_status character varying(20) DEFAULT 'PENDING'::character varying NOT NULL,
    CONSTRAINT donors_eligibility_status_check CHECK (((eligibility_status)::text = ANY ((ARRAY['PENDING'::character varying, 'ELIGIBLE'::character varying, 'INELIGIBLE'::character varying])::text[])))
);


ALTER TABLE public.donors OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16882)
-- Name: donors_donor_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.donors ALTER COLUMN donor_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.donors_donor_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 224 (class 1259 OID 16870)
-- Name: hospitals; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.hospitals (
    hospital_id integer NOT NULL,
    name character varying(150) NOT NULL,
    contact_person character varying(100),
    phone character varying(15),
    email character varying(150),
    address text NOT NULL,
    latitude double precision,
    longitude double precision
);


ALTER TABLE public.hospitals OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 16869)
-- Name: hospitals_hospital_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.hospitals ALTER COLUMN hospital_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.hospitals_hospital_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 220 (class 1259 OID 16842)
-- Name: users; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.users (
    user_id integer NOT NULL,
    name character varying(100) NOT NULL,
    email character varying(150) NOT NULL,
    password_hash text NOT NULL,
    role character varying(20) NOT NULL,
    phone character varying(15),
    created_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT users_role_check CHECK (((role)::text = ANY ((ARRAY['ADMIN'::character varying, 'DONOR'::character varying, 'HOSPITAL'::character varying])::text[])))
);


ALTER TABLE public.users OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 16841)
-- Name: users_user_id_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

ALTER TABLE public.users ALTER COLUMN user_id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME public.users_user_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- TOC entry 4972 (class 2606 OID 17035)
-- Name: allocations allocations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.allocations
    ADD CONSTRAINT allocations_pkey PRIMARY KEY (allocation_id);


--
-- TOC entry 4974 (class 2606 OID 17037)
-- Name: allocations allocations_unit_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.allocations
    ADD CONSTRAINT allocations_unit_id_key UNIQUE (unit_id);


--
-- TOC entry 4977 (class 2606 OID 17064)
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (audit_id);


--
-- TOC entry 4945 (class 2606 OID 16868)
-- Name: blood_groups blood_groups_group_name_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_groups
    ADD CONSTRAINT blood_groups_group_name_key UNIQUE (group_name);


--
-- TOC entry 4947 (class 2606 OID 16866)
-- Name: blood_groups blood_groups_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_groups
    ADD CONSTRAINT blood_groups_pkey PRIMARY KEY (blood_group_id);


--
-- TOC entry 4969 (class 2606 OID 17014)
-- Name: blood_request_items blood_request_items_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_request_items
    ADD CONSTRAINT blood_request_items_pkey PRIMARY KEY (request_item_id);


--
-- TOC entry 4966 (class 2606 OID 16996)
-- Name: blood_requests blood_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_requests
    ADD CONSTRAINT blood_requests_pkey PRIMARY KEY (request_id);


--
-- TOC entry 4963 (class 2606 OID 16966)
-- Name: blood_units blood_units_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_units
    ADD CONSTRAINT blood_units_pkey PRIMARY KEY (unit_id);


--
-- TOC entry 4960 (class 2606 OID 16939)
-- Name: donations donations_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donations
    ADD CONSTRAINT donations_pkey PRIMARY KEY (donation_id);


--
-- TOC entry 4979 (class 2606 OID 17092)
-- Name: donor_contact_requests donor_contact_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donor_contact_requests
    ADD CONSTRAINT donor_contact_requests_pkey PRIMARY KEY (contact_request_id);


--
-- TOC entry 4957 (class 2606 OID 16920)
-- Name: donor_screenings donor_screenings_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donor_screenings
    ADD CONSTRAINT donor_screenings_pkey PRIMARY KEY (screening_id);


--
-- TOC entry 4953 (class 2606 OID 16895)
-- Name: donors donors_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donors
    ADD CONSTRAINT donors_pkey PRIMARY KEY (donor_id);


--
-- TOC entry 4955 (class 2606 OID 16897)
-- Name: donors donors_user_id_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donors
    ADD CONSTRAINT donors_user_id_key UNIQUE (user_id);


--
-- TOC entry 4949 (class 2606 OID 16881)
-- Name: hospitals hospitals_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospitals
    ADD CONSTRAINT hospitals_email_key UNIQUE (email);


--
-- TOC entry 4951 (class 2606 OID 16879)
-- Name: hospitals hospitals_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.hospitals
    ADD CONSTRAINT hospitals_pkey PRIMARY KEY (hospital_id);


--
-- TOC entry 4981 (class 2606 OID 17094)
-- Name: donor_contact_requests unique_donor_contact_per_request; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donor_contact_requests
    ADD CONSTRAINT unique_donor_contact_per_request UNIQUE (request_id, donor_id);


--
-- TOC entry 4941 (class 2606 OID 16857)
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- TOC entry 4943 (class 2606 OID 16855)
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (user_id);


--
-- TOC entry 4975 (class 1259 OID 17076)
-- Name: idx_allocations_request_item; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_allocations_request_item ON public.allocations USING btree (request_item_id);


--
-- TOC entry 4967 (class 1259 OID 17072)
-- Name: idx_blood_requests_priority; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_blood_requests_priority ON public.blood_requests USING btree (priority, request_status, request_date);


--
-- TOC entry 4964 (class 1259 OID 17071)
-- Name: idx_blood_units_stock; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_blood_units_stock ON public.blood_units USING btree (blood_group_id, component, status, expiry_date);


--
-- TOC entry 4961 (class 1259 OID 17074)
-- Name: idx_donations_donor_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_donations_donor_date ON public.donations USING btree (donor_id, donation_date DESC);


--
-- TOC entry 4970 (class 1259 OID 17075)
-- Name: idx_request_items_request; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_request_items_request ON public.blood_request_items USING btree (request_id);


--
-- TOC entry 4958 (class 1259 OID 17073)
-- Name: idx_screenings_donor_date; Type: INDEX; Schema: public; Owner: postgres
--

CREATE INDEX idx_screenings_donor_date ON public.donor_screenings USING btree (donor_id, screening_date DESC);


--
-- TOC entry 4992 (class 2606 OID 17048)
-- Name: allocations allocations_allocated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.allocations
    ADD CONSTRAINT allocations_allocated_by_fkey FOREIGN KEY (allocated_by) REFERENCES public.users(user_id);


--
-- TOC entry 4993 (class 2606 OID 17038)
-- Name: allocations allocations_request_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.allocations
    ADD CONSTRAINT allocations_request_item_id_fkey FOREIGN KEY (request_item_id) REFERENCES public.blood_request_items(request_item_id);


--
-- TOC entry 4994 (class 2606 OID 17043)
-- Name: allocations allocations_unit_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.allocations
    ADD CONSTRAINT allocations_unit_id_fkey FOREIGN KEY (unit_id) REFERENCES public.blood_units(unit_id);


--
-- TOC entry 4995 (class 2606 OID 17065)
-- Name: audit_logs audit_logs_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


--
-- TOC entry 4990 (class 2606 OID 17020)
-- Name: blood_request_items blood_request_items_blood_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_request_items
    ADD CONSTRAINT blood_request_items_blood_group_id_fkey FOREIGN KEY (blood_group_id) REFERENCES public.blood_groups(blood_group_id);


--
-- TOC entry 4991 (class 2606 OID 17015)
-- Name: blood_request_items blood_request_items_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_request_items
    ADD CONSTRAINT blood_request_items_request_id_fkey FOREIGN KEY (request_id) REFERENCES public.blood_requests(request_id);


--
-- TOC entry 4989 (class 2606 OID 16997)
-- Name: blood_requests blood_requests_hospital_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_requests
    ADD CONSTRAINT blood_requests_hospital_id_fkey FOREIGN KEY (hospital_id) REFERENCES public.hospitals(hospital_id);


--
-- TOC entry 4987 (class 2606 OID 16972)
-- Name: blood_units blood_units_blood_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_units
    ADD CONSTRAINT blood_units_blood_group_id_fkey FOREIGN KEY (blood_group_id) REFERENCES public.blood_groups(blood_group_id);


--
-- TOC entry 4988 (class 2606 OID 16967)
-- Name: blood_units blood_units_donation_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.blood_units
    ADD CONSTRAINT blood_units_donation_id_fkey FOREIGN KEY (donation_id) REFERENCES public.donations(donation_id);


--
-- TOC entry 4985 (class 2606 OID 16940)
-- Name: donations donations_donor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donations
    ADD CONSTRAINT donations_donor_id_fkey FOREIGN KEY (donor_id) REFERENCES public.donors(donor_id);


--
-- TOC entry 4986 (class 2606 OID 16945)
-- Name: donations donations_screening_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donations
    ADD CONSTRAINT donations_screening_id_fkey FOREIGN KEY (screening_id) REFERENCES public.donor_screenings(screening_id);


--
-- TOC entry 4996 (class 2606 OID 17100)
-- Name: donor_contact_requests donor_contact_requests_donor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donor_contact_requests
    ADD CONSTRAINT donor_contact_requests_donor_id_fkey FOREIGN KEY (donor_id) REFERENCES public.donors(donor_id);


--
-- TOC entry 4997 (class 2606 OID 17095)
-- Name: donor_contact_requests donor_contact_requests_request_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donor_contact_requests
    ADD CONSTRAINT donor_contact_requests_request_id_fkey FOREIGN KEY (request_id) REFERENCES public.blood_requests(request_id);


--
-- TOC entry 4984 (class 2606 OID 16921)
-- Name: donor_screenings donor_screenings_donor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donor_screenings
    ADD CONSTRAINT donor_screenings_donor_id_fkey FOREIGN KEY (donor_id) REFERENCES public.donors(donor_id);


--
-- TOC entry 4982 (class 2606 OID 16903)
-- Name: donors donors_blood_group_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donors
    ADD CONSTRAINT donors_blood_group_id_fkey FOREIGN KEY (blood_group_id) REFERENCES public.blood_groups(blood_group_id);


--
-- TOC entry 4983 (class 2606 OID 16898)
-- Name: donors donors_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.donors
    ADD CONSTRAINT donors_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(user_id);


-- Completed on 2026-11-22 17:02:09

--
-- PostgreSQL database dump complete
--

\unrestrict P7bjcKQovDCPOegCY1pOE0htS32YFvsngqgCpaUyq5U00x3oQhBlhhW9RUaJdf5

