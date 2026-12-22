import { useEffect, useRef, useState } from "react";
import "./InputFecha.css";

const MESES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

const MESES_CORTOS = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

const DIAS_SEMANA = ["L", "M", "X", "J", "V", "S", "D"];

function formatearIso(anio, mes, dia) {
  return `${anio}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

function parsearIso(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [anio, mes, dia] = iso.split("-").map(Number);
  return { anio, mes: mes - 1, dia };
}

function formatearVisible(iso) {
  const partes = parsearIso(iso);
  if (!partes) return "";
  return `${String(partes.dia).padStart(2, "0")}/${String(partes.mes + 1).padStart(2, "0")}/${partes.anio}`;
}

function obtenerHoyIso() {
  const hoy = new Date();
  return formatearIso(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
}

function construirGrillaMes(anio, mes) {
  const primerDia = new Date(anio, mes, 1).getDay();
  const offsetLunes = (primerDia + 6) % 7;
  const celdas = [];

  for (let i = 0; i < 42; i += 1) {
    const fecha = new Date(anio, mes, 1 - offsetLunes + i);
    const fAnio = fecha.getFullYear();
    const fMes = fecha.getMonth();
    const fDia = fecha.getDate();

    celdas.push({
      iso: formatearIso(fAnio, fMes, fDia),
      anio: fAnio,
      mes: fMes,
      dia: fDia,
      fueraDeMes: fMes !== mes,
    });
  }

  return celdas;
}

export default function InputFecha({
  id,
  value = "",
  onChange,
  placeholder = "dd/mm/aaaa",
  notaPie = "",
  disabled = false,
  ...resto
}) {
  const contenedorRef = useRef(null);
  const hoyIso = obtenerHoyIso();
  const hoy = new Date();

  const [abierto, setAbierto] = useState(false);
  const [borrador, setBorrador] = useState(value);
  const [anioVista, setAnioVista] = useState(hoy.getFullYear());
  const [mesVista, setMesVista] = useState(hoy.getMonth());
  const [eligiendoMes, setEligiendoMes] = useState(false);

  useEffect(() => {
    if (!abierto) return undefined;

    function manejarClickAfuera(evento) {
      if (contenedorRef.current && !contenedorRef.current.contains(evento.target)) {
        setAbierto(false);
      }
    }

    function manejarEscape(evento) {
      if (evento.key === "Escape") {
        setAbierto(false);
      }
    }

    document.addEventListener("mousedown", manejarClickAfuera);
    document.addEventListener("keydown", manejarEscape);

    return () => {
      document.removeEventListener("mousedown", manejarClickAfuera);
      document.removeEventListener("keydown", manejarEscape);
    };
  }, [abierto]);

  function alternarCalendario() {
    if (disabled) return;

    if (!abierto) {
      const referencia = parsearIso(value);
      const base = new Date();
      setBorrador(value);
      setAnioVista(referencia ? referencia.anio : base.getFullYear());
      setMesVista(referencia ? referencia.mes : base.getMonth());
      setEligiendoMes(false);
      setAbierto(true);
    } else {
      setAbierto(false);
    }
  }

  function irMesAnterior() {
    if (mesVista === 0) {
      setMesVista(11);
      setAnioVista((anio) => anio - 1);
    } else {
      setMesVista((mes) => mes - 1);
    }
  }

  function irMesSiguiente() {
    if (mesVista === 11) {
      setMesVista(0);
      setAnioVista((anio) => anio + 1);
    } else {
      setMesVista((mes) => mes + 1);
    }
  }

  function seleccionarDia(celda) {
    setBorrador(celda.iso);
    if (celda.fueraDeMes) {
      setAnioVista(celda.anio);
      setMesVista(celda.mes);
    }
  }

  function seleccionarMes(indiceMes) {
    setMesVista(indiceMes);
    setEligiendoMes(false);
  }

  function cancelar() {
    setAbierto(false);
  }

  function aceptar() {
    if (onChange) {
      onChange(borrador);
    }
    setAbierto(false);
  }

  const textoMostrado = formatearVisible(value);
  const celdas = construirGrillaMes(anioVista, mesVista);

  return (
    <div
      ref={contenedorRef}
      className={`fecha-input${abierto ? " fecha-input--abierto" : ""}`}
    >
      <button
        type="button"
        id={id}
        className="fecha-input__control"
        aria-haspopup="dialog"
        aria-expanded={abierto}
        disabled={disabled}
        onClick={alternarCalendario}
        {...resto}
      >
        <span
          className={`fecha-input__texto${
            textoMostrado ? "" : " fecha-input__texto--placeholder"
          }`}
        >
          {textoMostrado || placeholder}
        </span>

        <span
          className={`fecha-input__icono${
            abierto || textoMostrado ? " fecha-input__icono--activo" : ""
          }`}
          aria-hidden="true"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="4" width="18" height="17" rx="3" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
            <rect x="7" y="14" width="3" height="2" rx="0.5" fill="currentColor" stroke="none" />
          </svg>
        </span>
      </button>

      {abierto && (
        <div
          className="fecha-calendario"
          role="dialog"
          aria-label="Selector de fecha"
        >
          <div className="fecha-calendario__encabezado">
            <button
              type="button"
              className="fecha-calendario__titulo"
              aria-expanded={eligiendoMes}
              onClick={() => setEligiendoMes((previo) => !previo)}
            >
              <span>
                {MESES[mesVista]} {anioVista}
              </span>
              <span
                className={`fecha-calendario__caret${
                  eligiendoMes ? " fecha-calendario__caret--arriba" : ""
                }`}
                aria-hidden="true"
              >
                ▾
              </span>
            </button>

            <div className="fecha-calendario__nav">
              <button
                type="button"
                className="fecha-calendario__nav-btn"
                aria-label={eligiendoMes ? "Año anterior" : "Mes anterior"}
                onClick={
                  eligiendoMes
                    ? () => setAnioVista((anio) => anio - 1)
                    : irMesAnterior
                }
              >
                ‹
              </button>
              <button
                type="button"
                className="fecha-calendario__nav-btn"
                aria-label={eligiendoMes ? "Año siguiente" : "Mes siguiente"}
                onClick={
                  eligiendoMes
                    ? () => setAnioVista((anio) => anio + 1)
                    : irMesSiguiente
                }
              >
                ›
              </button>
            </div>
          </div>

          {eligiendoMes ? (
            <div className="fecha-calendario__meses">
              {MESES_CORTOS.map((nombre, indice) => (
                <button
                  key={nombre}
                  type="button"
                  className={`fecha-calendario__mes${
                    indice === mesVista ? " fecha-calendario__mes--activo" : ""
                  }`}
                  onClick={() => seleccionarMes(indice)}
                >
                  {nombre}
                </button>
              ))}
            </div>
          ) : (
            <>
              <div className="fecha-calendario__semana" aria-hidden="true">
                {DIAS_SEMANA.map((dia) => (
                  <span key={dia}>{dia}</span>
                ))}
              </div>

              <div className="fecha-calendario__dias">
                {celdas.map((celda) => {
                  const esHoy = celda.iso === hoyIso;
                  const seleccionado = celda.iso === borrador;
                  const clases = [
                    "fecha-calendario__dia",
                    celda.fueraDeMes && "fecha-calendario__dia--fuera",
                    esHoy && "fecha-calendario__dia--hoy",
                    seleccionado && "fecha-calendario__dia--seleccionado",
                  ]
                    .filter(Boolean)
                    .join(" ");

                  return (
                    <button
                      key={celda.iso}
                      type="button"
                      className={clases}
                      aria-label={formatearVisible(celda.iso)}
                      aria-pressed={seleccionado}
                      onClick={() => seleccionarDia(celda)}
                    >
                      {celda.dia}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          <hr className="fecha-calendario__divisor" />

          <div className="fecha-calendario__pie">
            {notaPie && <p className="fecha-calendario__nota">{notaPie}</p>}

            <div className="fecha-calendario__acciones">
              <button
                type="button"
                className="ui-btn ui-btn--outlined fecha-calendario__btn"
                onClick={cancelar}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="ui-btn ui-btn--filled fecha-calendario__btn"
                onClick={aceptar}
              >
                Aceptar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
