/** Conquest's peacetime training and the uprising a civilian organises in secret. */
export const CONQUEST_UPRISING_ES: Record<string, string> = {
  'conquest.orders.peaceTraining':
    'En paz, entrenar cuesta {{peace}} fondos en lugar de {{war}}: la provincia se asusta y la oposición lo usa en tu contra.',

  'conquest.uprising.title': 'Preparar un levantamiento',
  'conquest.uprising.hint':
    'Con {{needed}} células secretas podés levantar {{province}} y empezar la guerra civil. Solo un civil sin cargo, con partido y {{rebelRenown}} de renombre, puede armarlas.',
  'conquest.uprising.cells': 'Células listas: {{cells}} de {{needed}}',
  'conquest.uprising.risk': 'Riesgo de que te descubran al terminar el turno: {{risk}}%',
  'conquest.uprising.riskHint':
    'Lo suben cada célula y el calor policial. Lo bajan el malestar en la provincia y tu seguridad. El malestar también ayuda a ganar.',
  'conquest.uprising.exposed': 'Si te descubren, perdés las células y además: {{effects}}',
  'conquest.uprising.organize': 'Armar una célula secreta',
  'conquest.uprising.declare': 'Levantar {{province}} y empezar la guerra civil',
  'conquest.uprising.odds':
    'Salen {{fighters}} rebeldes contra {{troops}} tropas: {{chance}}% de ganar. Si perdés y no te queda ninguna provincia, se termina la partida.',

  'conquest.log.cells_exposed':
    'Turno {{turn}}: la policía descubrió tus células en {{province}}. Perdiste fondos y renombre.',
  'conquest.log.risingWon': 'Turno {{turn}}: {{province}} se levantó y ahora es de la resistencia.',
  'conquest.log.risingLost':
    'Turno {{turn}}: las tropas del Estado aplastaron el levantamiento en {{province}}.',

  'conquest.error.cells_ready': 'Las células ya están listas para salir.',
  'conquest.error.cells_needed': 'En paz necesitás células secretas listas para levantar una provincia.',
};

export const CONQUEST_UPRISING_EN: Record<string, string> = {
  'conquest.orders.peaceTraining':
    'At peace, training costs {{peace}} funds instead of {{war}}: the province takes fright and the opposition uses it against you.',

  'conquest.uprising.title': 'Prepare an uprising',
  'conquest.uprising.hint':
    'With {{needed}} secret cells you can raise {{province}} and start the civil war. Only a civilian out of office, with a party and {{rebelRenown}} renown, can set them up.',
  'conquest.uprising.cells': 'Cells ready: {{cells}} of {{needed}}',
  'conquest.uprising.risk': 'Risk of being found when the turn ends: {{risk}}%',
  'conquest.uprising.riskHint':
    'Each cell and police heat raise it. Unrest in the province and your security lower it. Unrest also helps you win.',
  'conquest.uprising.exposed': 'If they find you, you lose the cells and also: {{effects}}',
  'conquest.uprising.organize': 'Set up a secret cell',
  'conquest.uprising.declare': 'Raise {{province}} and start the civil war',
  'conquest.uprising.odds':
    '{{fighters}} rebels come out against {{troops}} troops: {{chance}}% to win. If you lose and hold no other province, the game ends.',

  'conquest.log.cells_exposed':
    'Turn {{turn}}: the police found your cells in {{province}}. You lost funds and renown.',
  'conquest.log.risingWon': 'Turn {{turn}}: {{province}} rose up and now belongs to the resistance.',
  'conquest.log.risingLost': 'Turn {{turn}}: state troops crushed the uprising in {{province}}.',

  'conquest.error.cells_ready': 'The cells are ready to come out.',
  'conquest.error.cells_needed': 'At peace you need secret cells ready before a province can rise.',
};
