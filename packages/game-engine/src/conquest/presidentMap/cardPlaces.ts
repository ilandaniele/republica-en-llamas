import { ELECTION_DISTRICTS } from '../../electionNight.js';
import { CARD_REGISTRY } from '../../events/index.js';
import type { ProvinceId } from '../../world/types.js';
import { CAPITAL } from '../constants.js';
import { NEWS_PLACES } from '../newsCards.js';
import { WORLD_PROVINCE_CODES } from '../setup.js';

const BUENOS_AIRES = '06';
const CATAMARCA = '10';
const CORDOBA = '14';
const CORRIENTES = '18';
const CHACO = '22';
const CHUBUT = '26';
const ENTRE_RIOS = '30';
const FORMOSA = '34';
const JUJUY = '38';
const LA_PAMPA = '42';
const LA_RIOJA = '46';
const MENDOZA = '50';
const MISIONES = '54';
const NEUQUEN = '58';
const RIO_NEGRO = '62';
const SALTA = '66';
const SAN_JUAN = '70';
const SAN_LUIS = '74';
const SANTA_CRUZ = '78';
const SANTA_FE = '82';
const SANTIAGO_DEL_ESTERO = '86';
const TUCUMAN = '90';
const TIERRA_DEL_FUEGO = '94';

/** Each president gets the same topics, as `exp_<president>_<topic>`; the national ones stay in the capital. */
const TOPIC_PLACES: Record<string, string> = {
  subsidios_agua: BUENOS_AIRES,
  cajas_previsionales: CORDOBA,
  impuesto_inmuebles: ENTRE_RIOS,
  gasto_tributario: TIERRA_DEL_FUEGO,
  red_agua: CHACO,
  trenes_carga: SANTIAGO_DEL_ESTERO,
  puertos_fluviales: SANTA_FE,
  vivienda_suelo: BUENOS_AIRES,
  fibra_rural: FORMOSA,
  litio_licencias: JUJUY,
  energia_distribuida: SAN_JUAN,
  pesca_cuotas: CHUBUT,
  guardias_hospital: BUENOS_AIRES,
  comedores_escolares: CORRIENTES,
  discapacidad_acceso: SAN_LUIS,
  salud_mental: CORDOBA,
  cuidados_mayores: LA_PAMPA,
  cosecha_temporal: RIO_NEGRO,
  reconversion_autopartes: CORDOBA,
  enfermeria_turnos: SANTA_FE,
  seguridad_estaciones: BUENOS_AIRES,
  incendios_brigadas: CHUBUT,
  violencia_estadios: BUENOS_AIRES,
  alerta_inundacion: ENTRE_RIOS,
  hospitales_federales: TUCUMAN,
  calendario_escolar: CATAMARCA,
  transporte_metropolitano: BUENOS_AIRES,
  justicia_provincias: LA_RIOJA,
  bosques_federal: CHACO,
  mercosur_fronteras: MISIONES,
  antartida_cooperacion: TIERRA_DEL_FUEGO,
  exportacion_alimentos: SANTA_FE,
  compras_medicamentos: TUCUMAN,
  licitacion_escuelas: SALTA,
  alquiler_temporal: CAPITAL,
  plataformas_reparto: CAPITAL,
  teletrabajo: CAPITAL,
};

const CARD_PLACES: Record<string, string> = {
  arg_003: CORDOBA,
  char_gob_001: BUENOS_AIRES,
  char_gob_002: BUENOS_AIRES,
  char_gob_003: BUENOS_AIRES,
  comercio_brasil_industria: CORDOBA,
  comercio_gas_bolivia: SALTA,
  comercio_gas_chile: NEUQUEN,
  comercio_itaipu_paraguay: MISIONES,
  comercio_puerto_uruguay: ENTRE_RIOS,
  con_008: BUENOS_AIRES,
  con_013: RIO_NEGRO,
  cri_hyper_006: BUENOS_AIRES,
  eco_chain_002: BUENOS_AIRES,
  hist_campo_001: SANTA_FE,
  hist_campo_002: SANTA_FE,
  hist_cepo_002: NEUQUEN,
  hist_mal_001: TIERRA_DEL_FUEGO,
  hist_mal_002: TIERRA_DEL_FUEGO,
  hist_mal_003: TIERRA_DEL_FUEGO,
  hist_prim_003: BUENOS_AIRES,
  int_003: JUJUY,
  int_014: CHUBUT,
  malvinas_001: TIERRA_DEL_FUEGO,
  malvinas_002: TIERRA_DEL_FUEGO,
  malvinas_003: TIERRA_DEL_FUEGO,
  malvinas_004: TIERRA_DEL_FUEGO,
  provincia_mendoza_frontera: MENDOZA,
  scn_001: CORRIENTES,
  scn_002: BUENOS_AIRES,
  scn_005: BUENOS_AIRES,
  sec_atentado_caravana: BUENOS_AIRES,
  soc_002: BUENOS_AIRES,
  soc_007: JUJUY,
  soc_009: MENDOZA,
  soc_012: SANTIAGO_DEL_ESTERO,
  soc_014: CORDOBA,
  soc_chain_003: BUENOS_AIRES,
  vecinos_brasil_devaluacion: CORDOBA,
  vecinos_crisis_bolivia: JUJUY,
  vecinos_hielos_continentales: SANTA_CRUZ,
  vecinos_papeleras_puente: ENTRE_RIOS,
  vecinos_refugiados_venezolanos: BUENOS_AIRES,
  vecinos_triple_frontera: MISIONES,
  vecinos_yacyreta: CORRIENTES,
};

const WORLD_CODES = Object.fromEntries(
  Object.entries(WORLD_PROVINCE_CODES).map(([code, province]) => [province, code]),
) as Record<ProvinceId, string>;

const EXPANSION_CARD = /^exp_(.+?)(?:_followup)?$/;

function topicPlace(cardId: string): string | undefined {
  const name = EXPANSION_CARD.exec(cardId)?.[1];
  const topic = name && Object.keys(TOPIC_PLACES).find((id) => name.endsWith(`_${id}`));
  return topic ? TOPIC_PLACES[topic] : undefined;
}

/** The province whose streets a card's own choices move the most. */
function simulatedPlace(cardId: string): string | undefined {
  const deltas = (CARD_REGISTRY.get(cardId)?.choices ?? []).flatMap(
    ({ effects }) => Object.entries(effects.world?.provinceUnrestDelta ?? {}) as [ProvinceId, number][],
  );
  const strongest = deltas.sort(([, a], [, b]) => Math.abs(b) - Math.abs(a))[0];
  return strongest && WORLD_CODES[strongest[0]];
}

const textHash = (text: string) =>
  [...text].reduce((hash, letter) => (Math.imul(hash, 31) + letter.charCodeAt(0)) >>> 0, 7);

/** Always the same province for the same text; the more people live there, the likelier. */
function populatedPlace(text: string): string {
  const total = ELECTION_DISTRICTS.reduce((sum, [, , weight]) => sum + weight, 0);
  let left = textHash(text) % total;
  return ELECTION_DISTRICTS.find(([, , weight]) => (left -= weight) < 0)?.[0] ?? CAPITAL;
}

/** Where a classic card happens: what it names, else the streets for social trouble and the capital for the rest. */
export function cardProvince(cardId: string): string {
  const known = CARD_PLACES[cardId] ?? NEWS_PLACES[cardId] ?? topicPlace(cardId) ?? simulatedPlace(cardId);
  if (known) return known;
  return CARD_REGISTRY.get(cardId)?.category === 'social' ? populatedPlace(cardId) : CAPITAL;
}
