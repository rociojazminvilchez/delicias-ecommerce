--
-- PostgreSQL database dump
--

\restrict jgP22FcGTuMZ2F52yN0iGQCzmOjNxilwTAZQGMmA3ZFM1JilFgBBR153pMhEPLi

-- Dumped from database version 18.7
-- Dumped by pg_dump version 18.7

-- Started on 2026-12-15 19:58:36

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
-- TOC entry 230 (class 1259 OID 16478)
-- Name: carrito; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.carrito (
    id_carrito integer NOT NULL,
    id_cliente integer NOT NULL,
    fecha_retiro date NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT now() NOT NULL,
    estado character varying(15) DEFAULT 'abierto'::character varying NOT NULL,
    CONSTRAINT carrito_estado_check CHECK (((estado)::text = ANY ((ARRAY['abierto'::character varying, 'convertido'::character varying, 'abandonado'::character varying])::text[])))
);


ALTER TABLE public.carrito OWNER TO postgres;

--
-- TOC entry 229 (class 1259 OID 16477)
-- Name: carrito_id_carrito_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.carrito_id_carrito_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.carrito_id_carrito_seq OWNER TO postgres;

--
-- TOC entry 5153 (class 0 OID 0)
-- Dependencies: 229
-- Name: carrito_id_carrito_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.carrito_id_carrito_seq OWNED BY public.carrito.id_carrito;


--
-- TOC entry 231 (class 1259 OID 16497)
-- Name: carrito_item; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.carrito_item (
    id_carrito integer NOT NULL,
    id_producto integer NOT NULL,
    cantidad integer NOT NULL,
    CONSTRAINT carrito_item_cantidad_check CHECK ((cantidad > 0))
);


ALTER TABLE public.carrito_item OWNER TO postgres;

--
-- TOC entry 222 (class 1259 OID 16405)
-- Name: categoria; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.categoria (
    id_categoria integer NOT NULL,
    nombre character varying(60) NOT NULL
);


ALTER TABLE public.categoria OWNER TO postgres;

--
-- TOC entry 221 (class 1259 OID 16404)
-- Name: categoria_id_categoria_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.categoria_id_categoria_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.categoria_id_categoria_seq OWNER TO postgres;

--
-- TOC entry 5154 (class 0 OID 0)
-- Dependencies: 221
-- Name: categoria_id_categoria_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.categoria_id_categoria_seq OWNED BY public.categoria.id_categoria;


--
-- TOC entry 220 (class 1259 OID 16390)
-- Name: cliente; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.cliente (
    id_cliente integer NOT NULL,
    nombre character varying(80) NOT NULL,
    apellido character varying(80) NOT NULL,
    telefono character varying(20) NOT NULL,
    email character varying(120),
    fecha_alta timestamp without time zone DEFAULT now() NOT NULL
);


ALTER TABLE public.cliente OWNER TO postgres;

--
-- TOC entry 219 (class 1259 OID 16389)
-- Name: cliente_id_cliente_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.cliente_id_cliente_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cliente_id_cliente_seq OWNER TO postgres;

--
-- TOC entry 5155 (class 0 OID 0)
-- Dependencies: 219
-- Name: cliente_id_cliente_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.cliente_id_cliente_seq OWNED BY public.cliente.id_cliente;


--
-- TOC entry 228 (class 1259 OID 16459)
-- Name: franja_retiro; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.franja_retiro (
    id_franja integer NOT NULL,
    fecha date NOT NULL,
    hora_desde time without time zone NOT NULL,
    hora_hasta time without time zone NOT NULL,
    cupo_maximo integer NOT NULL,
    cupo_ocupado integer DEFAULT 0 NOT NULL,
    CONSTRAINT franja_retiro_check CHECK ((hora_hasta > hora_desde)),
    CONSTRAINT franja_retiro_check1 CHECK (((cupo_ocupado >= 0) AND (cupo_ocupado <= cupo_maximo))),
    CONSTRAINT franja_retiro_cupo_maximo_check CHECK ((cupo_maximo > 0))
);


ALTER TABLE public.franja_retiro OWNER TO postgres;

--
-- TOC entry 227 (class 1259 OID 16458)
-- Name: franja_retiro_id_franja_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.franja_retiro_id_franja_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.franja_retiro_id_franja_seq OWNER TO postgres;

--
-- TOC entry 5156 (class 0 OID 0)
-- Dependencies: 227
-- Name: franja_retiro_id_franja_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.franja_retiro_id_franja_seq OWNED BY public.franja_retiro.id_franja;


--
-- TOC entry 238 (class 1259 OID 16587)
-- Name: notificacion; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.notificacion (
    id_notificacion integer NOT NULL,
    id_venta integer NOT NULL,
    telefono_destino character varying(20) NOT NULL,
    canal character varying(10) NOT NULL,
    mensaje text NOT NULL,
    estado_envio character varying(10) DEFAULT 'pendiente'::character varying NOT NULL,
    fecha_envio timestamp without time zone,
    CONSTRAINT notificacion_canal_check CHECK (((canal)::text = ANY ((ARRAY['whatsapp'::character varying, 'sms'::character varying])::text[]))),
    CONSTRAINT notificacion_estado_envio_check CHECK (((estado_envio)::text = ANY ((ARRAY['pendiente'::character varying, 'enviado'::character varying, 'fallido'::character varying])::text[])))
);


ALTER TABLE public.notificacion OWNER TO postgres;

--
-- TOC entry 237 (class 1259 OID 16586)
-- Name: notificacion_id_notificacion_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.notificacion_id_notificacion_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.notificacion_id_notificacion_seq OWNER TO postgres;

--
-- TOC entry 5157 (class 0 OID 0)
-- Dependencies: 237
-- Name: notificacion_id_notificacion_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.notificacion_id_notificacion_seq OWNED BY public.notificacion.id_notificacion;


--
-- TOC entry 236 (class 1259 OID 16568)
-- Name: pago; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.pago (
    id_pago integer NOT NULL,
    id_venta integer NOT NULL,
    monto numeric(10,2) NOT NULL,
    metodo character varying(20) NOT NULL,
    fecha_pago timestamp without time zone DEFAULT now() NOT NULL,
    referencia_externa character varying(100),
    CONSTRAINT pago_monto_check CHECK ((monto > (0)::numeric))
);


ALTER TABLE public.pago OWNER TO postgres;

--
-- TOC entry 235 (class 1259 OID 16567)
-- Name: pago_id_pago_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.pago_id_pago_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.pago_id_pago_seq OWNER TO postgres;

--
-- TOC entry 5158 (class 0 OID 0)
-- Dependencies: 235
-- Name: pago_id_pago_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.pago_id_pago_seq OWNED BY public.pago.id_pago;


--
-- TOC entry 224 (class 1259 OID 16416)
-- Name: producto; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.producto (
    id_producto integer NOT NULL,
    id_categoria integer NOT NULL,
    nombre character varying(100) NOT NULL,
    descripcion text,
    precio numeric(10,2) NOT NULL,
    imagen_url character varying(255),
    activo boolean DEFAULT true NOT NULL,
    CONSTRAINT producto_precio_check CHECK ((precio >= (0)::numeric))
);


ALTER TABLE public.producto OWNER TO postgres;

--
-- TOC entry 223 (class 1259 OID 16415)
-- Name: producto_id_producto_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.producto_id_producto_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.producto_id_producto_seq OWNER TO postgres;

--
-- TOC entry 5159 (class 0 OID 0)
-- Dependencies: 223
-- Name: producto_id_producto_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.producto_id_producto_seq OWNED BY public.producto.id_producto;


--
-- TOC entry 226 (class 1259 OID 16437)
-- Name: stock_diario; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.stock_diario (
    id_stock integer NOT NULL,
    id_producto integer NOT NULL,
    fecha date NOT NULL,
    cantidad_inicial integer NOT NULL,
    cantidad_disponible integer NOT NULL,
    CONSTRAINT stock_diario_cantidad_disponible_check CHECK ((cantidad_disponible >= 0)),
    CONSTRAINT stock_diario_cantidad_inicial_check CHECK ((cantidad_inicial >= 0)),
    CONSTRAINT stock_diario_check CHECK ((cantidad_disponible <= cantidad_inicial))
);


ALTER TABLE public.stock_diario OWNER TO postgres;

--
-- TOC entry 225 (class 1259 OID 16436)
-- Name: stock_diario_id_stock_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.stock_diario_id_stock_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.stock_diario_id_stock_seq OWNER TO postgres;

--
-- TOC entry 5160 (class 0 OID 0)
-- Dependencies: 225
-- Name: stock_diario_id_stock_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.stock_diario_id_stock_seq OWNED BY public.stock_diario.id_stock;


--
-- TOC entry 233 (class 1259 OID 16517)
-- Name: venta; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.venta (
    id_venta integer NOT NULL,
    id_cliente integer NOT NULL,
    id_franja integer NOT NULL,
    fecha_venta timestamp without time zone DEFAULT now() NOT NULL,
    total numeric(10,2) NOT NULL,
    codigo_retiro character varying(8) NOT NULL,
    estado character varying(15) DEFAULT 'pagada'::character varying NOT NULL,
    CONSTRAINT venta_estado_check CHECK (((estado)::text = ANY ((ARRAY['pagada'::character varying, 'retirada'::character varying, 'cancelada'::character varying])::text[]))),
    CONSTRAINT venta_total_check CHECK ((total >= (0)::numeric))
);


ALTER TABLE public.venta OWNER TO postgres;

--
-- TOC entry 232 (class 1259 OID 16516)
-- Name: venta_id_venta_seq; Type: SEQUENCE; Schema: public; Owner: postgres
--

CREATE SEQUENCE public.venta_id_venta_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.venta_id_venta_seq OWNER TO postgres;

--
-- TOC entry 5161 (class 0 OID 0)
-- Dependencies: 232
-- Name: venta_id_venta_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: postgres
--

ALTER SEQUENCE public.venta_id_venta_seq OWNED BY public.venta.id_venta;


--
-- TOC entry 234 (class 1259 OID 16546)
-- Name: venta_item; Type: TABLE; Schema: public; Owner: postgres
--

CREATE TABLE public.venta_item (
    id_venta integer NOT NULL,
    id_producto integer NOT NULL,
    cantidad integer NOT NULL,
    precio_unitario numeric(10,2) NOT NULL,
    CONSTRAINT venta_item_cantidad_check CHECK ((cantidad > 0)),
    CONSTRAINT venta_item_precio_unitario_check CHECK ((precio_unitario >= (0)::numeric))
);


ALTER TABLE public.venta_item OWNER TO postgres;

--
-- TOC entry 4912 (class 2604 OID 16481)
-- Name: carrito id_carrito; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carrito ALTER COLUMN id_carrito SET DEFAULT nextval('public.carrito_id_carrito_seq'::regclass);


--
-- TOC entry 4906 (class 2604 OID 16408)
-- Name: categoria id_categoria; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria ALTER COLUMN id_categoria SET DEFAULT nextval('public.categoria_id_categoria_seq'::regclass);


--
-- TOC entry 4904 (class 2604 OID 16393)
-- Name: cliente id_cliente; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cliente ALTER COLUMN id_cliente SET DEFAULT nextval('public.cliente_id_cliente_seq'::regclass);


--
-- TOC entry 4910 (class 2604 OID 16462)
-- Name: franja_retiro id_franja; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.franja_retiro ALTER COLUMN id_franja SET DEFAULT nextval('public.franja_retiro_id_franja_seq'::regclass);


--
-- TOC entry 4920 (class 2604 OID 16590)
-- Name: notificacion id_notificacion; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notificacion ALTER COLUMN id_notificacion SET DEFAULT nextval('public.notificacion_id_notificacion_seq'::regclass);


--
-- TOC entry 4918 (class 2604 OID 16571)
-- Name: pago id_pago; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pago ALTER COLUMN id_pago SET DEFAULT nextval('public.pago_id_pago_seq'::regclass);


--
-- TOC entry 4907 (class 2604 OID 16419)
-- Name: producto id_producto; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto ALTER COLUMN id_producto SET DEFAULT nextval('public.producto_id_producto_seq'::regclass);


--
-- TOC entry 4909 (class 2604 OID 16440)
-- Name: stock_diario id_stock; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_diario ALTER COLUMN id_stock SET DEFAULT nextval('public.stock_diario_id_stock_seq'::regclass);


--
-- TOC entry 4915 (class 2604 OID 16520)
-- Name: venta id_venta; Type: DEFAULT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta ALTER COLUMN id_venta SET DEFAULT nextval('public.venta_id_venta_seq'::regclass);


--
-- TOC entry 5139 (class 0 OID 16478)
-- Dependencies: 230
-- Data for Name: carrito; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.carrito (id_carrito, id_cliente, fecha_retiro, fecha_creacion, estado) FROM stdin;
\.


--
-- TOC entry 5140 (class 0 OID 16497)
-- Dependencies: 231
-- Data for Name: carrito_item; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.carrito_item (id_carrito, id_producto, cantidad) FROM stdin;
\.


--
-- TOC entry 5131 (class 0 OID 16405)
-- Dependencies: 222
-- Data for Name: categoria; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.categoria (id_categoria, nombre) FROM stdin;
\.


--
-- TOC entry 5129 (class 0 OID 16390)
-- Dependencies: 220
-- Data for Name: cliente; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.cliente (id_cliente, nombre, apellido, telefono, email, fecha_alta) FROM stdin;
\.


--
-- TOC entry 5137 (class 0 OID 16459)
-- Dependencies: 228
-- Data for Name: franja_retiro; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.franja_retiro (id_franja, fecha, hora_desde, hora_hasta, cupo_maximo, cupo_ocupado) FROM stdin;
\.


--
-- TOC entry 5147 (class 0 OID 16587)
-- Dependencies: 238
-- Data for Name: notificacion; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.notificacion (id_notificacion, id_venta, telefono_destino, canal, mensaje, estado_envio, fecha_envio) FROM stdin;
\.


--
-- TOC entry 5145 (class 0 OID 16568)
-- Dependencies: 236
-- Data for Name: pago; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.pago (id_pago, id_venta, monto, metodo, fecha_pago, referencia_externa) FROM stdin;
\.


--
-- TOC entry 5133 (class 0 OID 16416)
-- Dependencies: 224
-- Data for Name: producto; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.producto (id_producto, id_categoria, nombre, descripcion, precio, imagen_url, activo) FROM stdin;
\.


--
-- TOC entry 5135 (class 0 OID 16437)
-- Dependencies: 226
-- Data for Name: stock_diario; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.stock_diario (id_stock, id_producto, fecha, cantidad_inicial, cantidad_disponible) FROM stdin;
\.


--
-- TOC entry 5142 (class 0 OID 16517)
-- Dependencies: 233
-- Data for Name: venta; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.venta (id_venta, id_cliente, id_franja, fecha_venta, total, codigo_retiro, estado) FROM stdin;
\.


--
-- TOC entry 5143 (class 0 OID 16546)
-- Dependencies: 234
-- Data for Name: venta_item; Type: TABLE DATA; Schema: public; Owner: postgres
--

COPY public.venta_item (id_venta, id_producto, cantidad, precio_unitario) FROM stdin;
\.


--
-- TOC entry 5162 (class 0 OID 0)
-- Dependencies: 229
-- Name: carrito_id_carrito_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.carrito_id_carrito_seq', 1, false);


--
-- TOC entry 5163 (class 0 OID 0)
-- Dependencies: 221
-- Name: categoria_id_categoria_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.categoria_id_categoria_seq', 1, false);


--
-- TOC entry 5164 (class 0 OID 0)
-- Dependencies: 219
-- Name: cliente_id_cliente_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.cliente_id_cliente_seq', 1, false);


--
-- TOC entry 5165 (class 0 OID 0)
-- Dependencies: 227
-- Name: franja_retiro_id_franja_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.franja_retiro_id_franja_seq', 1, false);


--
-- TOC entry 5166 (class 0 OID 0)
-- Dependencies: 237
-- Name: notificacion_id_notificacion_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.notificacion_id_notificacion_seq', 1, false);


--
-- TOC entry 5167 (class 0 OID 0)
-- Dependencies: 235
-- Name: pago_id_pago_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.pago_id_pago_seq', 1, false);


--
-- TOC entry 5168 (class 0 OID 0)
-- Dependencies: 223
-- Name: producto_id_producto_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.producto_id_producto_seq', 1, false);


--
-- TOC entry 5169 (class 0 OID 0)
-- Dependencies: 225
-- Name: stock_diario_id_stock_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.stock_diario_id_stock_seq', 1, false);


--
-- TOC entry 5170 (class 0 OID 0)
-- Dependencies: 232
-- Name: venta_id_venta_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public.venta_id_venta_seq', 1, false);


--
-- TOC entry 4959 (class 2606 OID 16505)
-- Name: carrito_item carrito_item_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carrito_item
    ADD CONSTRAINT carrito_item_pkey PRIMARY KEY (id_carrito, id_producto);


--
-- TOC entry 4957 (class 2606 OID 16491)
-- Name: carrito carrito_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carrito
    ADD CONSTRAINT carrito_pkey PRIMARY KEY (id_carrito);


--
-- TOC entry 4943 (class 2606 OID 16414)
-- Name: categoria categoria_nombre_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT categoria_nombre_key UNIQUE (nombre);


--
-- TOC entry 4945 (class 2606 OID 16412)
-- Name: categoria categoria_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.categoria
    ADD CONSTRAINT categoria_pkey PRIMARY KEY (id_categoria);


--
-- TOC entry 4939 (class 2606 OID 16401)
-- Name: cliente cliente_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT cliente_pkey PRIMARY KEY (id_cliente);


--
-- TOC entry 4941 (class 2606 OID 16403)
-- Name: cliente cliente_telefono_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.cliente
    ADD CONSTRAINT cliente_telefono_key UNIQUE (telefono);


--
-- TOC entry 4953 (class 2606 OID 16476)
-- Name: franja_retiro franja_retiro_fecha_hora_desde_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.franja_retiro
    ADD CONSTRAINT franja_retiro_fecha_hora_desde_key UNIQUE (fecha, hora_desde);


--
-- TOC entry 4955 (class 2606 OID 16474)
-- Name: franja_retiro franja_retiro_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.franja_retiro
    ADD CONSTRAINT franja_retiro_pkey PRIMARY KEY (id_franja);


--
-- TOC entry 4969 (class 2606 OID 16603)
-- Name: notificacion notificacion_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notificacion
    ADD CONSTRAINT notificacion_pkey PRIMARY KEY (id_notificacion);


--
-- TOC entry 4967 (class 2606 OID 16580)
-- Name: pago pago_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pago
    ADD CONSTRAINT pago_pkey PRIMARY KEY (id_pago);


--
-- TOC entry 4947 (class 2606 OID 16430)
-- Name: producto producto_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto
    ADD CONSTRAINT producto_pkey PRIMARY KEY (id_producto);


--
-- TOC entry 4949 (class 2606 OID 16452)
-- Name: stock_diario stock_diario_id_producto_fecha_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_diario
    ADD CONSTRAINT stock_diario_id_producto_fecha_key UNIQUE (id_producto, fecha);


--
-- TOC entry 4951 (class 2606 OID 16450)
-- Name: stock_diario stock_diario_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_diario
    ADD CONSTRAINT stock_diario_pkey PRIMARY KEY (id_stock);


--
-- TOC entry 4961 (class 2606 OID 16535)
-- Name: venta venta_codigo_retiro_key; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta
    ADD CONSTRAINT venta_codigo_retiro_key UNIQUE (codigo_retiro);


--
-- TOC entry 4965 (class 2606 OID 16556)
-- Name: venta_item venta_item_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta_item
    ADD CONSTRAINT venta_item_pkey PRIMARY KEY (id_venta, id_producto);


--
-- TOC entry 4963 (class 2606 OID 16533)
-- Name: venta venta_pkey; Type: CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta
    ADD CONSTRAINT venta_pkey PRIMARY KEY (id_venta);


--
-- TOC entry 4972 (class 2606 OID 16492)
-- Name: carrito carrito_id_cliente_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carrito
    ADD CONSTRAINT carrito_id_cliente_fkey FOREIGN KEY (id_cliente) REFERENCES public.cliente(id_cliente);


--
-- TOC entry 4973 (class 2606 OID 16506)
-- Name: carrito_item carrito_item_id_carrito_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carrito_item
    ADD CONSTRAINT carrito_item_id_carrito_fkey FOREIGN KEY (id_carrito) REFERENCES public.carrito(id_carrito) ON DELETE CASCADE;


--
-- TOC entry 4974 (class 2606 OID 16511)
-- Name: carrito_item carrito_item_id_producto_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.carrito_item
    ADD CONSTRAINT carrito_item_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES public.producto(id_producto);


--
-- TOC entry 4980 (class 2606 OID 16604)
-- Name: notificacion notificacion_id_venta_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.notificacion
    ADD CONSTRAINT notificacion_id_venta_fkey FOREIGN KEY (id_venta) REFERENCES public.venta(id_venta);


--
-- TOC entry 4979 (class 2606 OID 16581)
-- Name: pago pago_id_venta_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.pago
    ADD CONSTRAINT pago_id_venta_fkey FOREIGN KEY (id_venta) REFERENCES public.venta(id_venta);


--
-- TOC entry 4970 (class 2606 OID 16431)
-- Name: producto producto_id_categoria_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.producto
    ADD CONSTRAINT producto_id_categoria_fkey FOREIGN KEY (id_categoria) REFERENCES public.categoria(id_categoria);


--
-- TOC entry 4971 (class 2606 OID 16453)
-- Name: stock_diario stock_diario_id_producto_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.stock_diario
    ADD CONSTRAINT stock_diario_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES public.producto(id_producto);


--
-- TOC entry 4975 (class 2606 OID 16536)
-- Name: venta venta_id_cliente_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta
    ADD CONSTRAINT venta_id_cliente_fkey FOREIGN KEY (id_cliente) REFERENCES public.cliente(id_cliente);


--
-- TOC entry 4976 (class 2606 OID 16541)
-- Name: venta venta_id_franja_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta
    ADD CONSTRAINT venta_id_franja_fkey FOREIGN KEY (id_franja) REFERENCES public.franja_retiro(id_franja);


--
-- TOC entry 4977 (class 2606 OID 16562)
-- Name: venta_item venta_item_id_producto_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta_item
    ADD CONSTRAINT venta_item_id_producto_fkey FOREIGN KEY (id_producto) REFERENCES public.producto(id_producto);


--
-- TOC entry 4978 (class 2606 OID 16557)
-- Name: venta_item venta_item_id_venta_fkey; Type: FK CONSTRAINT; Schema: public; Owner: postgres
--

ALTER TABLE ONLY public.venta_item
    ADD CONSTRAINT venta_item_id_venta_fkey FOREIGN KEY (id_venta) REFERENCES public.venta(id_venta) ON DELETE CASCADE;


-- Completed on 2026-12-15 19:58:37

--
-- PostgreSQL database dump complete
--

\unrestrict jgP22FcGTuMZ2F52yN0iGQCzmOjNxilwTAZQGMmA3ZFM1JilFgBBR153pMhEPLi

