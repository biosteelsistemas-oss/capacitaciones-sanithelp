import { firmas } from './firmasCompletadas.js';

// Personas a las que el administrador da todas las capacitaciones por completadas.
// Sus registros reales (si los hay) se conservan; en lo que les falte aparecen como completadas, con la firma que enviaron
// (o, si no hay, la firma que ya registraron en el aplicativo).
// Si no se conoce el correo, la clave es "sin-correo:<nombre>".
export const completadas = [
  { clave: 'ghumanasanithelp@gmail.com', nombre: 'Heisa', apellido: 'Buelvas Luna', firma: firmas.heisa },
  { clave: 'yabrudy1979@gmail.com', nombre: 'Gina', apellido: 'Hernández Yabrudy' },
  { clave: 'secheverria9730@icloud.com', nombre: 'Sandra', apellido: 'Echeverria Gómez', firma: firmas.sandra },
  { clave: 'kate-delahoz-1911@hotmail.com', nombre: 'Katheryn', apellido: 'Pianeta de la Hoz', firma: firmas.katheryn },
  { clave: 'ing.m.luisacastro@gmail.com', nombre: 'María Luisa', apellido: 'Castro', firma: firmas.luisa },
  { clave: 'andercantor07@gmail.com', nombre: 'ANDERSON', apellido: 'CANTOR R' },
];

export const completada = (clave) => completadas.find((p) => p.clave === clave);
export const sinCorreo = (clave) => clave.startsWith('sin-correo:');
