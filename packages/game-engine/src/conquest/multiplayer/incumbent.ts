import type { ScenarioId } from '../../types.js';
import type { ConquestMatchOptions, ConquestSeat } from './types.js';

/** What the presidency pays per turn, approval aside, to the seat that started the match in it. */
export const INCUMBENT_POINTS = 3;

/**
 * Points everyone else starts with when a seat opens as the sitting president, by how safe that
 * government is. Tuned with scripts/simulate-online-president.ts so it wins 35-55% of four-seat rooms.
 */
const HEAD_START: Record<ScenarioId, number> = {
  yrigoyen_1930: 8,
  peron_1946: 44,
  frondizi_1958: 13,
  peron_1973: 39,
  duhalde_2002: 5,
  cambiemos_2015: 12,
  rodrigazo_1975: 5,
  malvinas_1982: 30,
  primavera_1983: 41,
  hiperinflacion_1989: 8,
  convertibilidad: 14,
  corralito_2001: 6,
  kirchnerismo_boom: 29,
  crisis_campo_2008: 17,
  cepo_2011: 17,
  corrida_2018: 8,
  pandemia_2020: 20,
  guerra_ucrania_2022: 7,
  libertad_avanza_2023: 8,
  conflicto_iran_2024: 10,
};
/** The president opens a war room with the capital's army. */
const WAR_HEAD_START = 12;
/** Without event cards fewer governments fall. */
const QUIET_HEAD_START = 8;

export function rivalHeadStart(
  scenarioId: ScenarioId,
  { warMode, events }: Pick<ConquestMatchOptions, 'warMode' | 'events'>,
): number {
  return HEAD_START[scenarioId] + (warMode ? WAR_HEAD_START : 0) + (events ? 0 : QUIET_HEAD_START);
}

export const isPaidAsIncumbent = ({ incumbent, career }: ConquestSeat): boolean =>
  !!incumbent && career.status === 'active' && career.office === 'presidente';
