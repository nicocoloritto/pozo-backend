import { describe, expect, it } from 'vitest';
import { diaDeFecha, diaEnZona, fechaDeDia, partesEnZona } from '../src/domain/fechas';
import { AppError } from '../src/domain/errores';
import { exigirFechaNoPasada } from '../src/domain/maquinaEstados';
import { estaAtrasado } from '../src/domain/prioridad';

// 10/12/2026 a las 22 h en Argentina: en UTC (la hora del servidor) ya es el 11/12.
const NOCHE_DEL_10 = new Date('2026-12-11T01:00:00Z');

function codigoDe(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (err) {
    return err instanceof AppError ? err.code : 'otro error';
  }
  return undefined;
}

describe('fechas en la zona de los municipios', () => {
  it('el día y el año salen de Argentina, no de UTC', () => {
    expect(diaEnZona(NOCHE_DEL_10)).toBe('2026-12-10');
    expect(partesEnZona(new Date('2027-01-01T02:00:00Z'))).toEqual({ anio: 2026, mes: 12, dia: 31 });
  });

  it('una fecha estimada se guarda y se lee como el mismo día', () => {
    expect(diaDeFecha(fechaDeDia('2026-12-10'))).toBe('2026-12-10');
    // Las que guardaba la versión anterior (medianoche de Argentina) se leen igual.
    expect(diaDeFecha(new Date('2026-12-10T00:00:00-03:00'))).toBe('2026-12-10');
  });

  it('a la noche, "hoy" sigue siendo el día de Argentina', () => {
    expect(codigoDe(() => exigirFechaNoPasada(fechaDeDia('2026-12-10'), NOCHE_DEL_10))).toBeUndefined();
    expect(codigoDe(() => exigirFechaNoPasada(fechaDeDia('2026-12-09'), NOCHE_DEL_10))).toBe('INVALID_INPUT');
  });

  it('un reclamo se atrasa cuando termina el día estimado en Argentina', () => {
    const reclamo = { status: 'EnReparacion', fechaEstimada: fechaDeDia('2026-12-10') };
    expect(estaAtrasado(reclamo, NOCHE_DEL_10)).toBe(false);
    expect(estaAtrasado(reclamo, new Date('2026-12-11T03:30:00Z'))).toBe(true);
  });
});
