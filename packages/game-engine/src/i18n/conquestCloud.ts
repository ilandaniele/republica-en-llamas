/** Conquest's cloud save, the choice between two saves, and the ranking. */
export const CONQUEST_CLOUD_ES: Record<string, string> = {
  'conquest.cloud.guest':
    'Se guarda en este navegador. Iniciá sesión antes de empezar para seguir en otro dispositivo y entrar al ranking.',
  'conquest.cloud.account':
    'Se guarda en tu cuenta al terminar cada turno, para que sigas en otro dispositivo. Si la terminás, podés mandarla al ranking.',
  'conquest.cloud.local': 'Guardada en este navegador',
  'conquest.cloud.syncing': 'Guardando en tu cuenta…',
  'conquest.cloud.synced': 'Guardada en tu cuenta',
  'conquest.cloud.failed':
    'Sin guardar en tu cuenta: sigue en este navegador y reintentamos el próximo turno',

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
  'conquest.rank.startRanked': 'Empezar una para el ranking',
  'conquest.rank.startNew': 'Empezar una nueva',
  'conquest.rank.startConfirm':
    'Hay una sola partida guardada: si empezás otra, esta (turno {{turn}}, {{score}} puntos) se borra, también de tu cuenta.',
  'conquest.rank.startConfirmed': 'Borrarla y empezar otra',
  'conquest.rank.submit': 'Mandar al ranking',
  'conquest.rank.submitting': 'Validando la partida…',
  'conquest.rank.submitted': 'Tu partida ya está en el ranking.',
  'conquest.rank.view': 'Ver ranking',
  'conquest.rank.signIn': 'Iniciá sesión con la cuenta con la que empezaste para mandarla al ranking.',
  'conquest.rank.unranked':
    'Esta partida queda fuera del ranking: solo entran las que empezás con la sesión iniciada y con conexión, hasta 20 por día.',
  'conquest.rank.rejected':
    'El servidor no pudo validar esta partida. Puede pasar si empezó hace más de 30 días o antes de una actualización del juego.',
  'conquest.rank.locked': 'Este escenario necesita una compra activa en tu cuenta para entrar al ranking.',
  'conquest.rank.rateLimited': 'Demasiados intentos. Esperá un minuto y volvé a intentar.',
  'conquest.rank.failed': 'No pudimos conectar con el servidor. Volvé a intentar.',

  'leaderboard.mode': 'Modo de juego',
  'leaderboard.mode.classic': 'Clásico',
  'leaderboard.mode.conquest': 'Conquista',
  'leaderboard.mode.online': 'Online',
  'leaderboard.online.rules':
    'Cuentan las partidas de Conquista online terminadas por al menos dos jugadores con cuenta. El mismo grupo suma hasta 3 por día.',
  'leaderboard.online.empty':
    'Todavía no hay partidas online en el ranking. Terminá una contra otra cuenta y estrenalo.',
  'leaderboard.online.detail_one': '{{count}} partida · mejor puntaje: {{best}}',
  'leaderboard.online.detail_other': '{{count}} partidas · mejor puntaje: {{best}}',
  'leaderboard.online.wins_one': 'victoria',
  'leaderboard.online.wins_other': 'victorias',
  'leaderboard.retry': 'Reintentar',
  'leaderboard.conquest.start': 'Punto de partida',
  'leaderboard.conquest.civilian': 'Desde civil',
  'leaderboard.conquest.president': 'Desde la presidencia',
  'leaderboard.conquest.detail': '{{office}} · {{turns}} turnos',
  'leaderboard.conquest.war': 'empezó en guerra',
};

export const CONQUEST_CLOUD_EN: Record<string, string> = {
  'conquest.cloud.guest':
    'Saved in this browser. Sign in before you start to continue on another device and enter the ranking.',
  'conquest.cloud.account':
    'Saved to your account at the end of each turn, so you can continue on another device. Once finished, you can send it to the ranking.',
  'conquest.cloud.local': 'Saved in this browser',
  'conquest.cloud.syncing': 'Saving to your account…',
  'conquest.cloud.synced': 'Saved to your account',
  'conquest.cloud.failed': 'Not saved to your account: it stays in this browser and we retry next turn',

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
  'conquest.rank.startRanked': 'Start one for the ranking',
  'conquest.rank.startNew': 'Start a new one',
  'conquest.rank.startConfirm':
    'There is only one saved game: if you start another, this one (turn {{turn}}, {{score}} points) is deleted, also from your account.',
  'conquest.rank.startConfirmed': 'Delete it and start another',
  'conquest.rank.submit': 'Send to the ranking',
  'conquest.rank.submitting': 'Checking the game…',
  'conquest.rank.submitted': 'Your game is in the ranking.',
  'conquest.rank.view': 'See ranking',
  'conquest.rank.signIn': 'Sign in with the account you started with to send it to the ranking.',
  'conquest.rank.unranked':
    'This game stays out of the ranking: only games started signed in and online count, up to 20 a day.',
  'conquest.rank.rejected':
    'The server could not verify this game. This can happen if it started over 30 days ago or before a game update.',
  'conquest.rank.locked': 'This scenario needs an active purchase on your account to enter the ranking.',
  'conquest.rank.rateLimited': 'Too many attempts. Wait a minute and try again.',
  'conquest.rank.failed': 'We could not reach the server. Try again.',

  'leaderboard.mode': 'Game mode',
  'leaderboard.mode.classic': 'Classic',
  'leaderboard.mode.conquest': 'Conquest',
  'leaderboard.mode.online': 'Online',
  'leaderboard.online.rules':
    'Online Conquest matches finished by at least two signed-in players count. The same group can add up to 3 a day.',
  'leaderboard.online.empty':
    'No online matches in the ranking yet. Finish one against another account to open it.',
  'leaderboard.online.detail_one': '{{count}} match · best score: {{best}}',
  'leaderboard.online.detail_other': '{{count}} matches · best score: {{best}}',
  'leaderboard.online.wins_one': 'win',
  'leaderboard.online.wins_other': 'wins',
  'leaderboard.retry': 'Try again',
  'leaderboard.conquest.start': 'Starting point',
  'leaderboard.conquest.civilian': 'From civilian',
  'leaderboard.conquest.president': 'From the presidency',
  'leaderboard.conquest.detail': '{{office}} · {{turns}} turns',
  'leaderboard.conquest.war': 'started at war',
};
