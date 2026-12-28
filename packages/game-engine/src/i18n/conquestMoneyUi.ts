import { flattenTexts } from './conquestWorldNames.js';

/** How the player's money is doing, and how long they have left in prison. */
export const CONQUEST_MONEY_UI_ES: Record<string, string> = flattenTexts('conquest.world', {
  money: {
    title: 'Plata',
    debt: 'Lo que debés',
    cost: 'Vivir, por turno',
    level: {
      debt: 'y debés {{debt}}',
      broke: 'no te alcanza',
      tight: 'justo',
      steady: 'tranquilo',
      rich: 'te sobra',
    },
    warning: {
      broke: 'No te alcanza para vivir: este turno gastás {{cost}}. Lo que falte lo vas a deber.',
      debt: 'Debés {{debt}} y la deuda crece todos los turnos. Vivir te cuesta {{cost}} por turno: trabajá o juntá plata.',
    },
  },
  jail: {
    sentence_one: 'En la cárcel: te queda un turno',
    sentence_other: 'En la cárcel: te quedan {{count}} turnos',
    left: 'Condena, en turnos',
    respect: 'Respeto adentro',
    turnsChange: '{{change}} de condena',
    respectChange: '{{change}} respeto adentro',
    hint: 'Desde acá no podés moverte. Trabajá, estudiá, hacete respetar o buscá la forma de salir.',
  },
});

export const CONQUEST_MONEY_UI_EN: Record<string, string> = flattenTexts('conquest.world', {
  money: {
    title: 'Money',
    debt: 'What you owe',
    cost: 'Living, per turn',
    level: {
      debt: 'and you owe {{debt}}',
      broke: 'not enough',
      tight: 'just enough',
      steady: 'comfortable',
      rich: 'plenty',
    },
    warning: {
      broke: 'You cannot cover your bills: this turn costs {{cost}}. You will owe whatever is missing.',
      debt: 'You owe {{debt}} and the debt grows every turn. Living costs {{cost}} a turn: work or raise money.',
    },
  },
  jail: {
    sentence_one: 'In prison: one turn left',
    sentence_other: 'In prison: {{count}} turns left',
    left: 'Sentence, in turns',
    respect: 'Respect inside',
    turnsChange: '{{change}} sentence',
    respectChange: '{{change}} respect inside',
    hint: 'You cannot leave from here. Work, study, earn respect or look for a way out.',
  },
});
