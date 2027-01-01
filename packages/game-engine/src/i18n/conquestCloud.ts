/** Conquest's cloud save, the choice between two saves, and the ranking. */
export const CONQUEST_CLOUD_ES: Record<string, string> = {
  'conquest.cloud.guest': 'Se guarda en este navegador. Iniciá sesión para seguir en otro dispositivo.',
  'conquest.cloud.account':
    'Se guarda en tu cuenta al terminar cada turno, para que sigas en otro dispositivo.',
  'conquest.cloud.local': 'Guardada en este navegador',
  'conquest.cloud.nowhere':
    'No se pudo guardar: este navegador no tiene lugar. Si cerrás la página, perdés lo último que hiciste',
  'conquest.cloud.syncing': 'Guardando en tu cuenta…',
  'conquest.cloud.synced': 'Guardada en tu cuenta',
  'conquest.cloud.failed':
    'Sin guardar en tu cuenta: sigue en este navegador y reintentamos el próximo turno',

  'conquest.cloud.full':
    'Sin guardar en tu cuenta: ya tenés el máximo de partidas. Borrá una desde Tus partidas.',

  'conquest.games.title': 'Tus partidas',
  'conquest.games.hint': 'Cambiá de partida sin perder esta.',
  'conquest.games.close': 'Cerrar',
  'conquest.games.open': 'Abierta ahora',
  'conquest.games.over': 'Terminada',
  'conquest.games.summary': '{{office}}, turno {{turn}}',
  'conquest.games.new': 'Empezar una nueva',
  'conquest.games.newHint': 'Elegís otro personaje. Las demás quedan guardadas.',
  'conquest.games.full': 'Ya tenés el máximo. Borrá una para empezar otra.',
  'conquest.games.delete': 'Borrar',
  'conquest.games.deleteLabel': 'Borrar la partida de {{name}}',
  'conquest.games.deleteQuestion': '¿Borrar la partida de {{name}}? No se puede recuperar.',
  'conquest.games.failed':
    'No pudimos hacerlo. Revisá tu conexión y volvé a intentar: la partida abierta sigue acá.',
  'conquest.games.listFailed': 'No pudimos traer las partidas de tu cuenta. Revisá tu conexión.',

  'conquest.version.title': '¿Con cuál seguís?',
  'conquest.version.body':
    'Jugaste esta partida en dos dispositivos y siguió distinto en cada uno. La que no elijas se borra.',
  'conquest.version.local': 'Como quedó acá',
  'conquest.version.cloud': 'Como quedó en el otro dispositivo',

  'conquest.conflict.title': '¿Con qué partida seguís?',
  'conquest.conflict.body':
    'La partida de este dispositivo y la de tu cuenta son distintas. La que no elijas se borra.',
  'conquest.conflict.local': 'La de este dispositivo',
  'conquest.conflict.cloud': 'La de tu cuenta',
  'conquest.conflict.summary': '{{name}} · turno {{turn}} · {{office}} · {{score}} puntos',
  'conquest.conflict.savedAt': 'Guardada el {{date}}',

  'conquest.rank.out': 'Fuera del ranking',
  'conquest.rank.outdated':
    'Esta partida empezó con reglas anteriores del juego. Podés seguir jugándola, pero no entra al ranking.',
  'conquest.rank.submit': 'Mandar al ranking',
  'conquest.rank.submitting': 'Validando la partida…',
  'conquest.rank.submitted': 'Tu partida ya está en el ranking.',
  'conquest.rank.view': 'Ver ranking',
  'conquest.rank.full':
    'La partida fue tan larga que se llenó su registro: al ranking va con los puntos que tenía en ese momento.',
  'conquest.setup.starting': 'Preparando la partida…',
  'conquest.rank.signIn': 'Iniciá sesión con la cuenta con la que empezaste para mandarla al ranking.',
  'conquest.rank.unranked':
    'Esta partida queda fuera del ranking: solo entran las que empezás con la sesión iniciada y con conexión, hasta 20 por día. Una actualización de las reglas también las saca.',
  'conquest.rank.rejected':
    'El servidor no pudo validar esta partida. Puede pasar si empezó hace más de 90 días o antes de una actualización del juego.',
  'conquest.rank.locked': 'Este escenario necesita una compra activa en tu cuenta para entrar al ranking.',
  'conquest.rank.rateLimited': 'Demasiados intentos. Esperá un minuto y volvé a intentar.',
  'conquest.rank.failed': 'No pudimos conectar con el servidor. Volvé a intentar.',

  'leaderboard.mode': 'Tipo de partida',
  'leaderboard.mode.classic': 'Partidas cortas',
  'leaderboard.mode.conquest': 'Tu historia',
  'leaderboard.mode.forty': 'Tu historia, 40 turnos',
  'leaderboard.mode.online': 'Online',
  'leaderboard.online.rules':
    'Cuentan las partidas online terminadas por al menos dos jugadores con cuenta. El mismo grupo suma hasta 3 por día.',
  'leaderboard.online.empty':
    'Todavía no hay partidas online en el ranking. Terminá una contra otra cuenta y estrenalo.',
  'leaderboard.online.wins_one': 'Ganó {{wins}} de {{count}} partida',
  'leaderboard.online.wins_other': 'Ganó {{wins}} de {{count}} partidas',
  'leaderboard.online.best': 'Mejor puntaje: {{score}}',
  'leaderboard.conquest.start': 'Punto de partida',
  'leaderboard.story.began': 'Empezó como {{name}}',
  'leaderboard.story.empty':
    'Todavía no hay historias acá. Empezá una con tu cuenta, llegá al final y mandala al ranking.',
  'leaderboard.conquest.civilian': 'Desde civil',
  'leaderboard.conquest.president': 'Desde la presidencia',
  'leaderboard.conquest.detail': '{{office}} · {{turns}} turnos',
  'leaderboard.conquest.war': 'empezó en guerra',
};

export const CONQUEST_CLOUD_EN: Record<string, string> = {
  'conquest.cloud.guest': 'Saved in this browser. Sign in to continue on another device.',
  'conquest.cloud.account':
    'Saved to your account at the end of each turn, so you can continue on another device.',
  'conquest.cloud.local': 'Saved in this browser',
  'conquest.cloud.nowhere':
    'Could not save: this browser has no room. If you close the page you lose your last moves',
  'conquest.cloud.syncing': 'Saving to your account…',
  'conquest.cloud.synced': 'Saved to your account',
  'conquest.cloud.failed': 'Not saved to your account: it stays in this browser and we retry next turn',

  'conquest.cloud.full':
    'Not saved to your account: you already have the most games it can keep. Delete one in Your games.',

  'conquest.games.title': 'Your games',
  'conquest.games.hint': 'Switch games without losing this one.',
  'conquest.games.close': 'Close',
  'conquest.games.open': 'Open now',
  'conquest.games.over': 'Finished',
  'conquest.games.summary': '{{office}}, turn {{turn}}',
  'conquest.games.new': 'Start a new one',
  'conquest.games.newHint': 'You pick another character. The others stay saved.',
  'conquest.games.full': 'You have the most you can keep. Delete one to start another.',
  'conquest.games.delete': 'Delete',
  'conquest.games.deleteLabel': 'Delete the game of {{name}}',
  'conquest.games.deleteQuestion': 'Delete the game of {{name}}? It cannot be recovered.',
  'conquest.games.failed':
    'We could not do it. Check your connection and try again: the open game is still here.',
  'conquest.games.listFailed': 'We could not get the games of your account. Check your connection.',

  'conquest.version.title': 'Which one do you go on with?',
  'conquest.version.body':
    'You played this game on two devices and it went differently on each. The one you leave is erased.',
  'conquest.version.local': 'As it is here',
  'conquest.version.cloud': 'As it is on the other device',

  'conquest.conflict.title': 'Which game do you want to continue?',
  'conquest.conflict.body':
    'The game on this device and the one in your account are different. The one you do not choose is deleted.',
  'conquest.conflict.local': 'The one on this device',
  'conquest.conflict.cloud': 'The one in your account',
  'conquest.conflict.summary': '{{name}} · turn {{turn}} · {{office}} · {{score}} points',
  'conquest.conflict.savedAt': 'Saved on {{date}}',

  'conquest.rank.out': 'Outside the ranking',
  'conquest.rank.outdated':
    'This game began under earlier rules. You can keep playing it, but it cannot enter the ranking.',
  'conquest.rank.submit': 'Send to the ranking',
  'conquest.rank.submitting': 'Checking the game…',
  'conquest.rank.submitted': 'Your game is in the ranking.',
  'conquest.rank.view': 'See ranking',
  'conquest.rank.full':
    'The game was so long that its log filled up: it ranks with the points it had at that moment.',
  'conquest.setup.starting': 'Setting up the game…',
  'conquest.rank.signIn': 'Sign in with the account you started with to send it to the ranking.',
  'conquest.rank.unranked':
    'This game stays out of the ranking: only games started signed in and online count, up to 20 a day. An update of the rules takes them out too.',
  'conquest.rank.rejected':
    'The server could not verify this game. This can happen if it started over 90 days ago or before a game update.',
  'conquest.rank.locked': 'This scenario needs an active purchase on your account to enter the ranking.',
  'conquest.rank.rateLimited': 'Too many attempts. Wait a minute and try again.',
  'conquest.rank.failed': 'We could not reach the server. Try again.',

  'leaderboard.mode': 'Kind of game',
  'leaderboard.mode.classic': 'Short games',
  'leaderboard.mode.conquest': 'Your story',
  'leaderboard.mode.forty': 'Your story, 40 turns',
  'leaderboard.mode.online': 'Online',
  'leaderboard.online.rules':
    'Online matches finished by at least two signed-in players count. The same group can add up to 3 a day.',
  'leaderboard.online.empty':
    'No online matches in the ranking yet. Finish one against another account to open it.',
  'leaderboard.online.wins_one': 'Won {{wins}} of {{count}} match',
  'leaderboard.online.wins_other': 'Won {{wins}} of {{count}} matches',
  'leaderboard.online.best': 'Best score: {{score}}',
  'leaderboard.conquest.start': 'Starting point',
  'leaderboard.story.began': 'Started as {{name}}',
  'leaderboard.story.empty':
    'No stories here yet. Start one with your account, reach the end and send it to the ranking.',
  'leaderboard.conquest.civilian': 'From civilian',
  'leaderboard.conquest.president': 'From the presidency',
  'leaderboard.conquest.detail': '{{office}} · {{turns}} turns',
  'leaderboard.conquest.war': 'started at war',
};
