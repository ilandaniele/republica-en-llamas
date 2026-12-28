/** Conquest's peacetime training and the uprising a civilian organises in secret. */
export const CONQUEST_UPRISING_ES: Record<string, string> = {
  'conquest.orders.peaceTraining':
    'En paz, entrenar cuesta {{peace}} de plata en lugar de {{war}}: la provincia se asusta y la oposición lo usa en tu contra.',

  'conquest.uprising.title': 'Preparar un levantamiento',
  'conquest.uprising.hint':
    'Con {{needed}} células secretas podés levantar {{province}} y empezar la guerra civil. Solo un civil sin cargo, con partido y {{rebelRenown}} de renombre, puede armarlas.',
  'conquest.uprising.edge':
    'Ventaja al salir: malestar {{unrest}}, militancia {{militancy}}, renombre {{renown}}.',
  'conquest.uprising.neighbours': 'Si ganás, también se levantan: {{provinces}}.',
  'conquest.uprising.alone': 'Por ahora ninguna vecina se levantaría con vos.',
  'conquest.uprising.edgeHint':
    'El malestar resta por debajo de {{calmUnrest}} y suma por encima. Tu partido suma con {{militants}}% y con {{majority}}% de apoyo en la provincia. Tu nombre suma desde {{famous}} de renombre. Las vecinas se suman con {{calmUnrest}} de malestar y {{neighbour}}% de apoyo a tu partido.',
  'conquest.uprising.cells': 'Células listas: {{cells}} de {{needed}}',
  'conquest.uprising.risk': 'Riesgo de que te descubran al terminar el turno: {{risk}}%',
  'conquest.uprising.riskHint':
    'El riesgo sube con cada célula y con la atención policial. Baja con el malestar en la provincia y con tu custodia.',
  'conquest.uprising.exposed': 'Si te descubren, perdés las células y además: {{effects}}.',
  'conquest.uprising.organize': 'Armar una célula secreta',
  'conquest.uprising.disband': 'Disolver las células',
  'conquest.uprising.disbandHint': 'Se termina el riesgo, pero no recuperás nada.',
  'conquest.uprising.declare': 'Levantar {{province}} y empezar la guerra civil',

  'conquest.uprising.confirmTitle': '¿Empezar la guerra civil?',
  'conquest.uprising.chance': '{{chance}}% de ganar la primera batalla.',
  'conquest.uprising.sides': 'Salen {{fighters}} rebeldes contra {{troops}} tropas.',
  'conquest.uprising.joins': 'Tu partido ya gobierna la provincia: las células se suman sin pelear.',
  'conquest.uprising.loseGame': 'Si perdés, se termina la partida con {{score}} puntos.',
  'conquest.uprising.loseBattle_one':
    'Si perdés, seguís la guerra desde la otra provincia que gobierna tu partido.',
  'conquest.uprising.loseBattle_other':
    'Si perdés, seguís la guerra desde las otras {{count}} provincias que gobierna tu partido.',
  'conquest.uprising.loseWar':
    'Se levantan las provincias de tu partido. Si las perdés todas, se termina la partida.',
  'conquest.uprising.warPrice':
    'No hay vuelta atrás: dejás la política y no sumás puntos hasta tomar la Capital. Tomarla vale {{points}} puntos y un mandato sin elecciones, pero golpea la economía.',
  'conquest.uprising.confirm': 'Sí, empezar la guerra civil',
  'conquest.uprising.cancel': 'Todavía no',

  'conquest.log.cells_exposed':
    'Turno {{turn}}: la policía descubrió tus células en {{province}}. Perdiste plata y renombre.',
  'conquest.log.risingWon': 'Turno {{turn}}: {{province}} se levantó y ahora es de la resistencia.',
  'conquest.log.risingLost':
    'Turno {{turn}}: las tropas del Estado aplastaron el levantamiento en {{province}}.',
  'conquest.log.joined': 'Turno {{turn}}: {{province}} se sumó al levantamiento.',

  'conquest.error.cells_ready': 'Las células ya están listas para salir.',
  'conquest.error.cells_needed': 'En paz necesitás células secretas listas para levantar una provincia.',
  'conquest.error.no_cells': 'No tenés células para disolver.',
};

export const CONQUEST_UPRISING_EN: Record<string, string> = {
  'conquest.orders.peaceTraining':
    'At peace, training costs {{peace}} funds instead of {{war}}: the province takes fright and the opposition uses it against you.',

  'conquest.uprising.title': 'Prepare an uprising',
  'conquest.uprising.hint':
    'With {{needed}} secret cells you can raise {{province}} and start the civil war. Only a civilian out of office, with a party and {{rebelRenown}} renown, can set them up.',
  'conquest.uprising.edge':
    'Edge when you come out: unrest {{unrest}}, militants {{militancy}}, renown {{renown}}.',
  'conquest.uprising.neighbours': 'If you win, these rise too: {{provinces}}.',
  'conquest.uprising.alone': 'For now no neighbour would rise with you.',
  'conquest.uprising.edgeHint':
    'Unrest hurts you below {{calmUnrest}} and helps above it. Your party helps at {{militants}}% and at {{majority}}% support in the province. Your name helps from {{famous}} renown. Neighbours join at {{calmUnrest}} unrest and {{neighbour}}% support for your party.',
  'conquest.uprising.cells': 'Cells ready: {{cells}} of {{needed}}',
  'conquest.uprising.risk': 'Risk of being found when the turn ends: {{risk}}%',
  'conquest.uprising.riskHint':
    'Each cell and police attention raise the risk. Unrest in the province and your protection lower it.',
  'conquest.uprising.exposed': 'If they find you, you lose the cells and also: {{effects}}.',
  'conquest.uprising.organize': 'Set up a secret cell',
  'conquest.uprising.disband': 'Disband the cells',
  'conquest.uprising.disbandHint': 'The risk ends, but you get nothing back.',
  'conquest.uprising.declare': 'Raise {{province}} and start the civil war',

  'conquest.uprising.confirmTitle': 'Start the civil war?',
  'conquest.uprising.chance': '{{chance}}% to win the first battle.',
  'conquest.uprising.sides': '{{fighters}} rebels come out against {{troops}} troops.',
  'conquest.uprising.joins': 'Your party already governs the province: the cells join without a fight.',
  'conquest.uprising.loseGame': 'If you lose, the game ends with {{score}} points.',
  'conquest.uprising.loseBattle_one':
    'If you lose, the war goes on from the other province your party governs.',
  'conquest.uprising.loseBattle_other':
    'If you lose, the war goes on from the other {{count}} provinces your party governs.',
  'conquest.uprising.loseWar': "Your party's provinces rise. If you lose them all, the game ends.",
  'conquest.uprising.warPrice':
    'There is no way back: you leave politics and score nothing until you take the capital. Taking it is worth {{points}} points and a term without elections, but it hits the economy.',
  'conquest.uprising.confirm': 'Yes, start the civil war',
  'conquest.uprising.cancel': 'Not yet',

  'conquest.log.cells_exposed':
    'Turn {{turn}}: the police found your cells in {{province}}. You lost funds and renown.',
  'conquest.log.risingWon': 'Turn {{turn}}: {{province}} rose up and now belongs to the resistance.',
  'conquest.log.risingLost': 'Turn {{turn}}: state troops crushed the uprising in {{province}}.',
  'conquest.log.joined': 'Turn {{turn}}: {{province}} joined the uprising.',

  'conquest.error.cells_ready': 'The cells are ready to come out.',
  'conquest.error.cells_needed': 'At peace you need secret cells ready before a province can rise.',
  'conquest.error.no_cells': 'You have no cells to disband.',
};
