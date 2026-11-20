import { useEffect, useState } from 'react';
import { api, sesion } from '../api.js';

const hace = (fecha) => {
  const min = Math.round((Date.now() - new Date(fecha).getTime()) / 60_000);
  if (min < 1) return 'hace un momento';
  if (min < 60) return `hace ${min} min`;
  if (min < 48 * 60) return `hace ${Math.round(min / 60)} h`;
  return `hace ${Math.round(min / 1440)} días`;
};

// Contorno del ojo (también es el recorrido del brillo al procesar)
const OJO = 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z';

// Ojo cerrado (párpado con pestañas) para cuando está dormido
const OJO_CERRADO = 'M2 12s3.5 5 10 5 10-5 10-5';

const REPOSO_MS = 2 * 60_000; // sin publicar nada en 2 minutos, el ojo se duerme: se cierra y le salen zzz

/** Indicador del vigilante que importa las capacitaciones copiadas en la carpeta CAPACITACIONES/. */
export default function Vigilante() {
  const [v, setV] = useState(null);
  const [, setAhora] = useState(0);

  useEffect(() => {
    // Solo con sesión de administrador: se revisa cada 5 s si la hay y se consulta el estado cada 30 s
    let ultima = 0;
    const revisar = () => {
      setAhora(Date.now()); // para pasar a reposo sin esperar la siguiente consulta
      if (!sesion.obtener()) { ultima = 0; return setV(null); }
      if (Date.now() - ultima < 30_000) return;
      ultima = Date.now();
      api.admin.vigilante().then(setV).catch(() => setV(null));
    };
    revisar();
    const t = setInterval(revisar, 5_000);
    return () => clearInterval(t);
  }, []);

  if (!v) return null;
  const reposo = !v.publicado || Date.now() - new Date(v.publicado).getTime() >= REPOSO_MS;
  // Duerme siempre (también al recargar la página o con el vigilante apagado) hasta que llegue una capacitación
  const clase = v.activo && v.estado !== 'esperando' ? 'trabajando' : !v.activo || reposo ? 'activo reposo' : 'activo';
  const ayuda = !v.activo
    ? `No se están importando capacitaciones nuevas.${v.latido ? ` Último reporte ${hace(v.latido)}.` : ''}`
    : v.estado === 'convirtiendo' ? `Convirtiendo "${v.detalle}" en capacitación.`
    : v.estado === 'publicando' ? 'Publicando los cambios en el aplicativo.'
    : v.estado === 'borrando' ? `Eliminando permanentemente "${v.detalle}".`
    : `Copie un PowerPoint, PDF o Word en la carpeta CAPACITACIONES y aparecerá aquí solo.${v.publicado ? ` Última publicación ${hace(v.publicado)}.` : ''}`;

  return (
    <span className={`vigilante ${clase}`} title={ayuda} role="status" aria-label={ayuda}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {clase === 'activo reposo' ? (
          <g className="vigilante-dormido">
            <path d={OJO_CERRADO} />
            <path d="M6.5 15.6 5.4 17.6M12 17v2.3M17.5 15.6l1.1 2" />
          </g>
        ) : (
          <g className="vigilante-ojo">
            <path d={OJO} />
            <g className="vigilante-pupila">
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
            </g>
            {clase === 'trabajando' && <path className="vigilante-brillo" d={OJO} pathLength="100" />}
          </g>
        )}
      </svg>
      {clase === 'activo reposo' && (
        <span className="vigilante-zzz" aria-hidden="true"><span>z</span><span>z</span><span>z</span></span>
      )}    </span>
  );
}
