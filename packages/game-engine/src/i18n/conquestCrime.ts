import { flattenTexts } from './conquestWorldNames.js';
import type { TextTree } from './conquestWorldNames.js';
import { card } from './worldCardText.js';

/** The cards of a dangerous street. */
export const CRIME_CARDS_ES: TextTree = {
  robbery: card(
    'Te están asaltando',
    'En {{place}}, dos encapuchados te cierran el paso. Uno tiembla más que vos, y es el que tiene el arma. Te pide todo, ya.',
    {
      hand_it_over: 'Darle todo, despacio',
      run: 'Salir corriendo',
      fight_back: 'Manotearle el arma',
    },
  ),
  crime_alarm: card(
    'La cuadra pone una alarma',
    'Los vecinos de {{place}} juntan firmas y plata para una sirena. En la misma mesa hay una lista: tres robos en una semana, y uno terminó mal.',
    {
      join_watch: 'Sumarte a la guardia vecinal',
      hire_guard: 'Pagar custodia propia',
      march_for_safety: 'Encabezar la marcha a la comisaría',
    },
  ),
  crime_wave: card(
    'Una ola de robos',
    'La tapa del diario es la foto de un kiosquero de {{place}}. En la puerta de tu despacho hay velas, un micrófono y una familia que quiere respuestas.',
    {
      more_patrols: 'Más patrulleros en la calle',
      jobs_and_schools: 'Trabajo, clubes y escuelas abiertas',
      iron_fist: 'Mano dura y Gendarmería',
    },
  ),
};

export const CRIME_CARDS_EN: TextTree = {
  robbery: card(
    'You are being robbed',
    'In {{place}}, two hooded figures block your way. One is shaking more than you are, and that is the one with the gun. They want everything, now.',
    {
      hand_it_over: 'Hand it all over, slowly',
      run: 'Run for it',
      fight_back: 'Grab for the gun',
    },
  ),
  crime_alarm: card(
    'The block gets an alarm',
    'The neighbours of {{place}} collect signatures and money for a siren. On the same table there is a list: three robberies in a week, and one ended badly.',
    {
      join_watch: 'Join the neighbourhood watch',
      hire_guard: 'Pay for your own guard',
      march_for_safety: 'Lead the march to the police station',
    },
  ),
  crime_wave: card(
    'A wave of robberies',
    'The front page is a photo of a newsagent from {{place}}. Outside your office there are candles, a microphone and a family that wants answers.',
    {
      more_patrols: 'More patrol cars on the streets',
      jobs_and_schools: 'Jobs, clubs and open schools',
      iron_fist: 'A heavy hand and the Gendarmerie',
    },
  ),
};

/** How crime reads on the screen, and how a game without a last turn comes to an end. */
export const CONQUEST_CRIME_ES: Record<string, string> = flattenTexts('conquest.crime', {
  title: 'Inseguridad',
  level: { low: 'baja', medium: 'media', high: 'alta', extreme: 'extrema' },
  reading: '{{value}}, {{level}}',
  here: 'En {{province}}',
  national: 'En el país',
  hint: 'Sube con el malestar, la crisis, el desempleo y la guerra. Baja con policía, patrullas y toque de queda.',
  robbery: 'Riesgo de asalto por turno: {{chance}} %. Un asalto te puede matar.',
  safe: 'Con tu custodia no te asaltan. Un atentado sigue siendo posible.',
  warning: 'Zona peligrosa: te pueden asaltar, y un asalto puede ser el final.',
  murdered: 'Te mataron en un asalto',
  murderedHint: 'Fue en {{province}}, con la inseguridad en {{value}}. Acá termina tu historia.',
  retire: 'Retirarme',
  retireQuestion: '¿Cerrar tu historia acá? Vas a ver tu puntaje y tu biografía, y ya no se puede seguir.',
  retired: 'Te retiraste',
  lasted_one: 'Duraste un turno',
  lasted_other: 'Duraste {{count}} turnos',
});

export const CONQUEST_CRIME_EN: Record<string, string> = flattenTexts('conquest.crime', {
  title: 'Crime',
  level: { low: 'low', medium: 'medium', high: 'high', extreme: 'extreme' },
  reading: '{{value}}, {{level}}',
  here: 'In {{province}}',
  national: 'In the country',
  hint: 'It rises with unrest, the crisis, unemployment and war. It falls with police, patrols and a curfew.',
  robbery: 'Risk of robbery each turn: {{chance}} %. A robbery can kill you.',
  safe: 'With your bodyguards nobody robs you. An attempt on your life is still possible.',
  warning: 'Dangerous area: you can be robbed, and a robbery can be the end.',
  murdered: 'You were killed in a robbery',
  murderedHint: 'It was in {{province}}, with crime at {{value}}. Your story ends here.',
  retire: 'Retire',
  retireQuestion:
    'End your story here? You will see your score and your life story, and there is no going back.',
  retired: 'You retired',
  lasted_one: 'You lasted one turn',
  lasted_other: 'You lasted {{count}} turns',
});
