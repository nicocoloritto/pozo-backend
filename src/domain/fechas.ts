// Husos horarios. El servidor puede correr en UTC (GMT) y los teléfonos en hora de Argentina
// (UTC-3), así que nada de lo que depende del calendario usa la zona del servidor:
//
// - Los instantes (creación, historial, votos, notas) se guardan y se mandan en UTC, en ISO
//   con la "Z" al final. Cada teléfono los muestra en su propia zona.
// - Qué día es "hoy", a qué mes pertenece un reclamo (estadísticas) y en qué año se numera un
//   expediente se calculan en ZONA_HORARIA, la de los municipios.
// - La fecha estimada es un día del calendario, sin hora: viaja como "AAAA-MM-DD" y se guarda
//   como la medianoche UTC de ese día, que se vuelve a leer igual en cualquier zona.

export const ZONA_HORARIA = 'America/Argentina/Buenos_Aires';

const formatoEnZona = new Intl.DateTimeFormat('en-US', {
  timeZone: ZONA_HORARIA,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
});

export type PartesDeFecha = { anio: number; mes: number; dia: number };

// Año, mes (1 a 12) y día que marca un reloj de ZONA_HORARIA en ese instante.
export function partesEnZona(instante: Date): PartesDeFecha {
  const partes = Object.fromEntries(formatoEnZona.formatToParts(instante).map((p) => [p.type, p.value]));
  return { anio: Number(partes.year), mes: Number(partes.month), dia: Number(partes.day) };
}

const dosDigitos = (n: number) => String(n).padStart(2, '0');

// "AAAA-MM-DD" del día que es en ZONA_HORARIA en ese instante. Las fechas en este formato se
// pueden comparar como texto.
export function diaEnZona(instante: Date): string {
  const { anio, mes, dia } = partesEnZona(instante);
  return `${anio}-${dosDigitos(mes)}-${dosDigitos(dia)}`;
}

// De "AAAA-MM-DD" a lo que se guarda en la base (la medianoche UTC de ese día), y de vuelta.
export function fechaDeDia(dia: string): Date {
  return new Date(`${dia}T00:00:00.000Z`);
}

export function diaDeFecha(fecha: Date): string {
  return fecha.toISOString().slice(0, 10);
}
