import { exigirAdmin } from '../../lib/auth.js';
import { getSql } from '../../lib/db.js';

const VIGENCIA_MS = 3 * 60_000; // el vigilante late cada minuto: sin latido en 3 minutos se da por apagado

// Estado del vigilante (scripts/vigilar-capacitaciones.js) que corre en el equipo de la empresa.
// GET → { activo, estado: 'esperando' | 'convirtiendo' | 'borrando' | 'publicando' | 'detenido' | null, detalle, latido, publicado }
export default async function handler(req, res) {
  if (!exigirAdmin(req, res)) return;
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Método no permitido' });
  }
  try {
    const sql = await getSql();
    const [fila] = await sql`SELECT estado, detalle, latido, publicado FROM vigilante WHERE id = 1`;
    if (!fila) return res.status(200).json({ activo: false, estado: null, detalle: '', latido: null, publicado: null });
    const activo = fila.estado !== 'detenido' && Date.now() - new Date(fila.latido).getTime() < VIGENCIA_MS;
    return res.status(200).json({ activo, estado: fila.estado, detalle: fila.detalle, latido: fila.latido, publicado: fila.publicado });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'No se pudo consultar el vigilante.' });
  }
}
