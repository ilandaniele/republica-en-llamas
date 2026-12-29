import type { Language } from '@republica/game-engine';

interface TermsSection {
  title: string;
  paragraphs: string[];
  link?: { label: string; href: string };
}

interface Terms {
  updated: string;
  intro: string;
  sections: TermsSection[];
}

/** Served by the API worker, outside the app's routes. */
const WITHDRAWAL_PAGE = '/api/store/withdraw';

export const TERMS: Record<Language, Terms> = {
  es: {
    updated: 'Última actualización: 29 de diciembre de 2026.',
    intro:
      'Estos términos explican en palabras simples cómo funciona República en Llamas. Si no estás de acuerdo con ellos, no uses el juego.',
    sections: [
      {
        title: 'Qué es el juego',
        paragraphs: [
          'República en Llamas es un juego de estrategia por turnos sobre la política argentina. Se juega en el navegador.',
          'Es sátira política y ficción. Usa nombres de figuras públicas y épocas reales como punto de partida, pero las situaciones, las decisiones, las frases y los resultados son inventados o simplificados. No los tomes como hechos ni como información sobre personas reales.',
        ],
      },
      {
        title: 'Tu cuenta',
        paragraphs: [
          'Podés jugar sin cuenta. Necesitás una para guardar partidas en el ranking, ver tu historial y canjear códigos.',
          'Tu nombre de usuario aparece en el ranking público junto a tus puntajes: elegí uno que quieras que otros vean.',
          'Cuidá tu contraseña y tu código de recuperación. Quien los tenga puede entrar a tu cuenta.',
          'Podés borrar tu cuenta cuando quieras, desde tu perfil. Se borran también tus partidas y tus puntajes, y no se puede deshacer.',
          'El servidor vuelve a calcular el puntaje de cada partida y puede rechazar las que no respeten las reglas.',
        ],
      },
      {
        title: 'Tu progreso',
        paragraphs: [
          'Tus partidas en curso de Tu historia, de las partidas cortas y de la carrera se guardan en tu navegador. Si jugás con la sesión iniciada, también se guardan en tu cuenta para que las sigas en otro dispositivo; sin cuenta, quedan solo en el navegador. Lo que está solo en el navegador se pierde si borrás los datos del sitio o cambiás de dispositivo.',
        ],
      },
      {
        title: 'Acceso Total y códigos',
        paragraphs: [
          'Acceso Total es contenido virtual: desbloquea presidentes, escenarios, modos y la ayuda con IA dentro del juego. No recibís ningún objeto físico.',
          'La ayuda con IA tiene un límite de consultas por día para cada cuenta y otro para todo el juego: si se agota, vuelve al día siguiente. Puede equivocarse; lo que dice es parte del juego, no un consejo real.',
          'Se entrega con un código que se canjea desde el perfil. Cada código sirve para una sola cuenta a la vez y el contenido queda en la cuenta que lo canjeó. Si borrás esa cuenta, el código se puede volver a canjear en otra.',
        ],
      },
      {
        title: 'Compras',
        paragraphs: [
          'La venta se hace en una tienda externa, Impultienda. Ahí ves el precio final y la moneda antes de pagar. El pago y el comprobante se gestionan en la tienda.',
          'Quien vende es el responsable de este juego, no Impultienda. Podés arrepentirte dentro de los 10 días corridos desde la compra y se te devuelve lo que pagaste. Para pedirlo, usá el botón de arrepentimiento de abajo con tu email y tu número de pedido.',
          'El juego no te pide ni guarda los datos de tu tarjeta.',
          'Si una compra se reembolsa o se desconoce el pago, el código se anula y el contenido comprado deja de estar disponible.',
        ],
        link: { label: 'Botón de arrepentimiento', href: WITHDRAWAL_PAGE },
      },
      {
        title: 'Sin apuestas',
        paragraphs: [
          'No hay apuestas ni premios en dinero. Los puntajes, los logros y la plata del juego no tienen valor real y no se pueden cambiar por dinero.',
        ],
      },
      {
        title: 'Cambios',
        paragraphs: [
          'El juego sigue en desarrollo: las reglas, las cartas y los modos pueden cambiar, y puede haber momentos en que no esté disponible.',
          'Si cambian estos términos, vas a ver la versión nueva y su fecha en esta página.',
        ],
      },
    ],
  },
  en: {
    updated: 'Last updated: 29 December 2026.',
    intro:
      'These terms explain in plain words how República en Llamas works. If you do not agree with them, do not use the game.',
    sections: [
      {
        title: 'What the game is',
        paragraphs: [
          'República en Llamas is a turn-based strategy game about Argentine politics. You play it in the browser.',
          'It is political satire and fiction. It uses the names of public figures and real periods as a starting point, but the situations, decisions, quotes and outcomes are invented or simplified. Do not take them as facts or as information about real people.',
        ],
      },
      {
        title: 'Your account',
        paragraphs: [
          'You can play without an account. You need one to save runs to the leaderboard, see your history and redeem codes.',
          'Your username appears on the public leaderboard next to your scores: choose one you are happy for others to see.',
          'Keep your password and your recovery code safe. Anyone who has them can get into your account.',
          'You can delete your account at any time from your profile. Your games and scores are deleted too, and it cannot be undone.',
          'The server recalculates the score of every run and can reject runs that break the rules.',
        ],
      },
      {
        title: 'Your progress',
        paragraphs: [
          'Your games in progress in Your story, the short games and the career are saved in your browser. If you play signed in, they are also saved to your account so you can continue them on another device; without an account, they stay only in the browser. Anything kept only in the browser is lost if you clear the site data or change device.',
        ],
      },
      {
        title: 'Full Access and codes',
        paragraphs: [
          'Full Access is virtual content: it unlocks presidents, scenarios, modes and the AI help inside the game. You do not receive any physical item.',
          'The AI help has a daily limit of questions for each account and another for the whole game: if it runs out, it is back the next day. It can be wrong; what it says is part of the game, not real advice.',
          'It is delivered as a code that you redeem in your profile. Each code works on one account at a time, and the content stays with the account that redeemed it. If you delete that account, the code can be redeemed again on another one.',
        ],
      },
      {
        title: 'Purchases',
        paragraphs: [
          'Sales take place in an external store, Impultienda. You see the final price and the currency there before you pay. Payment and receipts are handled in the store.',
          'The seller is the person responsible for this game, not Impultienda. You can change your mind within 10 calendar days of the purchase and get back what you paid. To ask for it, use the withdrawal button below with your email and your order number.',
          'The game does not ask for or store your card details.',
          'If a purchase is refunded or the payment is disputed, the code is cancelled and the purchased content is no longer available.',
        ],
        link: { label: 'Withdrawal button (in Spanish)', href: WITHDRAWAL_PAGE },
      },
      {
        title: 'No gambling',
        paragraphs: [
          'There is no betting and there are no cash prizes. Scores, achievements and in-game money have no real value and cannot be exchanged for money.',
        ],
      },
      {
        title: 'Changes',
        paragraphs: [
          'The game is still being developed: rules, cards and modes can change, and there may be times when it is not available.',
          'If these terms change, you will find the new version and its date on this page.',
        ],
      },
    ],
  },
};
