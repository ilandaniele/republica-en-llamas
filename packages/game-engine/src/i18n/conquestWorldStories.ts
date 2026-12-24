import type { TextTree } from './conquestWorldNames.js';
import { story } from './worldCardText.js';

/** How things the player started went on, some turns later. */
export const STORIES_ES: TextTree = {
  friend_workshop: story(
    'El préstamo a tu amistad de la infancia',
    'El taller abrió la persiana',
    'Llega una foto desde {{place}}: tres empleados, un cartel nuevo y tu apodo pintado en la pared. Abajo dice que la plata está lista, o lo que prefieras.',
    {
      take_money_back: 'Cobrar lo prestado, con intereses',
      become_partner: 'Quedarte como parte del taller',
      ask_friends_vote: 'Pedir que hablen bien de vos',
    },
  ),
  promise_due: story(
    'Lo que prometiste en la reunión vecinal',
    '¿Y las luces?',
    'En {{place}} la calle sigue a oscuras. Alguien imprimió tu promesa, la plastificó y la pegó en la puerta de la sociedad de fomento.',
    {
      keep_word: 'Pagar las luces de tu bolsillo',
      explain: 'Ir a dar la cara y explicar',
      blame_others: 'Decir que la culpa es de otros',
    },
  ),
  land_ruling: story(
    'El pleito por las tierras',
    'Salió el fallo por las tierras',
    'La justicia resolvió el conflicto de {{place}} en once renglones que nadie entiende. Los dos lados festejan, y los dos te llaman para que les expliques.',
    {
      respect_ruling: 'Leerlo en voz alta y acatarlo',
      appeal: 'Acompañar una apelación',
      share_land: 'Proponer que se reparta el campo',
    },
  ),
  recruit_family: story(
    'La carta que llevás para una familia',
    'Leyeron la carta en voz alta',
    'La familia te sienta a la mesa y lee la carta dos veces. En la segunda página el soldado cuenta que en {{place}} hace un mes que come una vez por día.',
    {
      stay_for_dinner: 'Quedarte a cenar',
      ask_for_transfer: 'Reclamar en público por la comida',
      leave_quietly: 'Irte sin prometer nada',
    },
  ),
  smuggler_favour: story(
    'El trato con el contrabandista',
    'Ahora el favor te lo piden a vos',
    'Quien te pagó en {{place}} vuelve a llamar, y no pregunta cómo estás. Esta noche pasa un camión, y hace falta alguien con tu cara para hablar en el control.',
    {
      do_it: 'Hablar con el control',
      buy_way_out: 'Pagar para cortar el vínculo',
      turn_in: 'Contarle todo a la justicia',
    },
  ),
  family_settled: story(
    'La familia que alojaste',
    'Te guardaron una mesa',
    'La familia que alojaste cerca de {{place}} abrió una rotisería. En la vidriera hay un plato con tu nombre y del otro lado, vecinos que todavía no se animan a entrar.',
    {
      go_to_opening: 'Ir a la inauguración',
      introduce_neighbours: 'Llevar a los vecinos',
      ask_nothing: 'Pasar a saludar y nada más',
    },
  ),
  famous_phrase: story(
    'Lo que dijiste en el móvil en vivo',
    'Tu frase está en una remera',
    'Lo que dijiste en la peatonal de {{place}} ya tiene música, traducción y tres versiones de remera. La mitad del país te cita; la otra mitad también, pero enojada.',
    {
      own_it: 'Repetirla más fuerte',
      sell_shirts: 'Vender las remeras',
      take_it_back: 'Aclarar qué quisiste decir',
    },
  ),
  warehouse_news: story(
    'El galpón que compraste',
    'Hacen cola por tu galpón',
    'Al lado de tu depósito en {{place}} van a abrir un acceso nuevo. El teléfono suena desde temprano: uno compra, otra alquila y una cooperativa pregunta con vergüenza.',
    {
      sell_it: 'Vender al mejor precio',
      keep_renting: 'Alquilarlo por mes',
      lend_to_coop: 'Cobrarle poco a la cooperativa',
    },
  ),
  case_reopened: story(
    'El caso que reabriste',
    'Apareció quien declaró aquella vez',
    'En un bar de {{place}}, alguien confirma que la declaración se cambió después de tu firma, y dice quién lo ordenó. Es alguien que todavía firma cosas.',
    {
      go_to_judge: 'Llevar la prueba al juzgado',
      trade_silence: 'Ponerle precio a tu silencio',
      tell_family: 'Contárselo primero a la familia',
    },
  ),
  school_grows: story(
    'La colecta para la escuela',
    'El aula nueva tiene ventanas',
    'Con lo que juntaste, la escuela de {{place}} ya tiene dos aulas y un pizarrón sin grietas. Los chicos discuten si le ponen tu nombre o el de la perra de la escuela.',
    {
      cut_ribbon: 'Ir a la inauguración',
      teach_a_week: 'Quedarte una semana a enseñar',
      ask_for_more: 'Poner plata para una biblioteca',
    },
  ),
  story_confirmed: story(
    'Los recibos que estás chequeando',
    'Los recibos son verdaderos',
    'Tres fuentes, dos planillas y un portero dicen lo mismo. Tenés la nota escrita, el título elegido y un llamado perdido de la persona que aparece en ella.',
    {
      front_page: 'Publicar con nombre y apellido',
      ask_their_side: 'Atender el llamado y publicar todo',
      trade_story: 'Negociar para no publicar',
    },
  ),
  inquiry_result: story(
    'La verdad que reclamaste',
    'La investigación dio un nombre',
    'La causa por lo que pasó en {{place}} llegó a una pista firme y a alguien que miró para otro lado. Las familias piden que estés cuando se lea.',
    {
      demand_trial: 'Exigir un juicio ya',
      comfort_families: 'Acompañar sin hablar con la prensa',
      let_it_rest: 'Pedir que se cierre el tema',
    },
  ),
  lobby_photo: story(
    'El sobre que guardaste',
    'Hay una foto del sobre',
    'Un portal publica una imagen borrosa de tu oficina. Lo único nítido es el sobre, y el número de tu despacho.',
    {
      admit_it: 'Reconocerlo antes de que lo prueben',
      deny_it: 'Decir que es un montaje',
      give_money_away: 'Donar todo y mostrar el recibo',
    },
  ),
  stream_overflows: story(
    'El arroyo que quedó sin limpiar',
    'El arroyo no esperó',
    'Llovió cuatro horas seguidas en {{place}} y el agua entró por donde te habían avisado. Hay gente en los techos con el teléfono en la mano y tu número marcado.',
    {
      open_shelters: 'Abrir clubes y escuelas',
      carry_sandbags: 'Ir a cargar bolsas de arena',
      ask_province: 'Pedir ayuda a la provincia',
    },
  ),
  ransom_weapons: story(
    'El rescate que pagó el gobierno',
    'El rescate volvió convertido en armas',
    'La inteligencia siguió los billetes. Con la plata del rescate, el Frente Ceniza compró fusiles y tiene gente reunida cerca de {{place}}.',
    {
      chase_them: 'Ir a buscarlos ahora',
      follow_money: 'Seguir la plata hasta quien vendió',
      deny_payment: 'Negar que se haya pagado',
    },
  ),
  nation_thanks: story(
    'La ayuda que mandaste al exterior',
    'No se olvidaron de la ayuda',
    '{{nation}} reconstruyó un hospital y le puso República Argentina. La embajada pregunta de qué forma pueden devolver el gesto.',
    {
      sign_agreement: 'Un acuerdo para el Banco Central',
      share_science: 'Becas y laboratorios compartidos',
      receive_visit: 'Una visita oficial, con acto y todo',
    },
  ),
  governor_returns: story(
    'Los fondos que mandaste a una provincia',
    'Quien gobierna {{place}} vuelve a llamar',
    'Los fondos llegaron, las obras se ven y el teléfono de la Casa Rosada suena. Del otro lado hay agradecimiento, y una lista de lo que se puede ofrecer.',
    {
      accept_votes: 'Aceptar su apoyo para la elección',
      ask_for_calm: 'Pedir que calme la calle',
      audit_province: 'Mandar a revisar los gastos',
    },
  ),
  jobs_promised: story(
    'Los puestos que prometiste',
    'Vinieron a buscar los puestos',
    'En {{place}} hay cuatrocientas personas con el currículum en la mano y una foto tuya, señalando el lugar exacto donde iba a estar la planta.',
    {
      sign_contracts: 'Firmar los contratos con fondos públicos',
      push_companies: 'Apretar a las empresas para que tomen',
      ask_patience: 'Pedir un poco más de paciencia',
    },
  ),
  works_opening: story(
    'Las obras que anunciaste',
    'La obra está terminada',
    'Nadie apostaba a que se terminara, pero en {{place}} falta cortar la cinta. Los obreros guardaron una tijera, y tres funcionarios quieren salir en la foto.',
    {
      open_it: 'Ir a cortar la cinta',
      let_workers_open: 'Que la corten los obreros',
      skip_ceremony: 'Abrirla sin acto y ahorrar',
    },
  ),
  salt_blockade: story(
    'El reclamo por el agua del salar',
    'El camino al salar está cortado',
    'Las comunidades cerca de {{place}} cruzaron piedras y whipalas sobre la ruta. Los camiones de litio llevan tres días parados y los pozos bajaron otro metro.',
    {
      stop_pumps: 'Apagar las bombas',
      clear_road: 'Despejar la ruta',
      send_ministers: 'Mandar ministros a negociar',
    },
  ),
  truce_talks: story(
    'La tregua que aceptaste',
    'Una mesa, dos sillas y un cura',
    'La tregua aguantó. En una parroquia, alguien del gobierno pone sobre la mesa una amnistía escrita a mano y una lapicera que funciona a medias.',
    {
      lay_down_arms: 'Firmar y dejar las armas',
      ask_guarantees: 'Pedir garantías por escrito',
      walk_away: 'Levantarte de la mesa',
    },
  ),
  comrade_free: story(
    'La defensa de tu gente presa',
    'Quedó en libertad',
    'La jueza no encontró pruebas y firmó la salida. Alguien de los tuyos camina hasta la esquina, mira a los dos lados y sube al auto que mandaste.',
    {
      give_them_a_band: 'Darle gente a cargo',
      send_abroad: 'Ayudarle a salir del país',
      tell_their_story: 'Contar lo que vivió adentro',
    },
  ),
};

export const STORIES_EN: TextTree = {
  friend_workshop: story(
    'The loan to your childhood friend',
    'The workshop raised its shutters',
    'A photo arrives from {{place}}: three employees, a new sign and your nickname painted on the wall. The message says your money is ready, or whatever you prefer.',
    {
      take_money_back: 'Collect the loan, with interest',
      become_partner: 'Stay on as part of the workshop',
      ask_friends_vote: 'Ask them to put in a good word',
    },
  ),
  promise_due: story(
    'What you promised at the local meeting',
    'What about the lights?',
    'In {{place}} the street is still dark. Someone printed your promise, laminated it and stuck it on the door of the residents’ club.',
    {
      keep_word: 'Pay for the lights yourself',
      explain: 'Go, face them and explain',
      blame_others: 'Say it is someone else’s fault',
    },
  ),
  land_ruling: story(
    'The land dispute',
    'The land ruling is out',
    'The court settled the dispute at {{place}} in eleven lines nobody understands. Both sides are celebrating, and both call you to have it explained.',
    {
      respect_ruling: 'Read it aloud and abide by it',
      appeal: 'Back an appeal',
      share_land: 'Suggest sharing the land',
    },
  ),
  recruit_family: story(
    'The letter you carry for a family',
    'They read the letter aloud',
    'The family sits you at the table and reads the letter twice. On page two the soldier says that at {{place}} they have been eating once a day for a month.',
    {
      stay_for_dinner: 'Stay for dinner',
      ask_for_transfer: 'Complain in public about the food',
      leave_quietly: 'Leave without promising anything',
    },
  ),
  smuggler_favour: story(
    'The deal with the smuggler',
    'Now they want a favour from you',
    'Whoever paid you at {{place}} calls again, and does not ask how you are. A lorry comes through tonight, and someone with your face has to talk to the checkpoint.',
    {
      do_it: 'Talk to the checkpoint',
      buy_way_out: 'Pay to cut the tie',
      turn_in: 'Tell the courts everything',
    },
  ),
  family_settled: story(
    'The family you took in',
    'They saved you a table',
    'The family you took in near {{place}} opened a small diner. There is a dish with your name in the window and, outside, neighbours who do not dare go in yet.',
    {
      go_to_opening: 'Go to the opening',
      introduce_neighbours: 'Bring the neighbours along',
      ask_nothing: 'Say hello and leave it there',
    },
  ),
  famous_phrase: story(
    'What you said on live television',
    'Your line is on a T-shirt',
    'What you said on the high street in {{place}} now has music, subtitles and three T-shirt versions. Half the country quotes you; so does the other half, angrily.',
    {
      own_it: 'Say it again, louder',
      sell_shirts: 'Sell the shirts',
      take_it_back: 'Explain what you meant',
    },
  ),
  warehouse_news: story(
    'The warehouse you bought',
    'They are queuing for your warehouse',
    'A new access road will open next to your depot at {{place}}. The phone has rung since dawn: one wants to buy, one to rent and a cooperative asks shyly.',
    {
      sell_it: 'Sell to the highest bidder',
      keep_renting: 'Rent it by the month',
      lend_to_coop: 'Charge the cooperative very little',
    },
  ),
  case_reopened: story(
    'The case you reopened',
    'The witness has turned up',
    'In a bar in {{place}}, someone confirms the statement was changed after you signed it, and says who gave the order. It is someone who still signs things.',
    {
      go_to_judge: 'Take the proof to court',
      trade_silence: 'Put a price on your silence',
      tell_family: 'Tell the family first',
    },
  ),
  school_grows: story(
    'The collection for the school',
    'The new classroom has windows',
    'With what you raised, the school at {{place}} now has two rooms and a blackboard with no cracks. The children are arguing over naming it after you or the school dog.',
    {
      cut_ribbon: 'Go to the opening',
      teach_a_week: 'Stay and teach for a week',
      ask_for_more: 'Pay for a library too',
    },
  ),
  story_confirmed: story(
    'The receipts you are checking',
    'The receipts are real',
    'Three sources, two spreadsheets and a doorman say the same thing. The piece is written, the headline chosen, and you have a missed call from the person in it.',
    {
      front_page: 'Publish it, names and all',
      ask_their_side: 'Take the call and publish everything',
      trade_story: 'Negotiate not to publish',
    },
  ),
  inquiry_result: story(
    'The truth you demanded',
    'The inquiry has a name',
    'The case over what happened in {{place}} reached a solid lead, and someone who looked the other way. The families ask you to be there when it is read out.',
    {
      demand_trial: 'Demand a trial now',
      comfort_families: 'Stand with them, away from the press',
      let_it_rest: 'Ask for the matter to be closed',
    },
  ),
  lobby_photo: story(
    'The envelope you kept',
    'There is a photo of the envelope',
    'A news site runs a blurry picture of your office. The only sharp things in it are the envelope and the number on your door.',
    {
      admit_it: 'Admit it before they prove it',
      deny_it: 'Say the picture is a fake',
      give_money_away: 'Donate it all and show the receipt',
    },
  ),
  stream_overflows: story(
    'The stream nobody cleaned',
    'The stream did not wait',
    'It rained for four hours straight in {{place}} and the water came in where they told you it would. People are on their roofs, phone in hand, with your number dialled.',
    {
      open_shelters: 'Open clubs and schools',
      carry_sandbags: 'Go and carry sandbags',
      ask_province: 'Ask the province for help',
    },
  ),
  ransom_weapons: story(
    'The ransom the government paid',
    'The ransom came back as weapons',
    'Intelligence followed the notes. With the ransom money, the Frente Ceniza bought rifles and has people gathered near {{place}}.',
    {
      chase_them: 'Go after them now',
      follow_money: 'Follow the money to the seller',
      deny_payment: 'Deny anything was paid',
    },
  ),
  nation_thanks: story(
    'The help you sent abroad',
    'They have not forgotten the help',
    '{{nation}} rebuilt a hospital and named it República Argentina. The embassy asks how they can return the gesture.',
    {
      sign_agreement: 'An agreement for the Central Bank',
      share_science: 'Scholarships and shared laboratories',
      receive_visit: 'An official visit, ceremony and all',
    },
  ),
  governor_returns: story(
    'The funds you sent to a province',
    'The governor in {{place}} calls again',
    'The funds arrived, the works can be seen and the phone rings at the Casa Rosada. On the line there is gratitude, and a list of what can be offered.',
    {
      accept_votes: 'Take their backing for the election',
      ask_for_calm: 'Ask them to calm the streets',
      audit_province: 'Send someone to check the spending',
    },
  ),
  jobs_promised: story(
    'The jobs you promised',
    'They came for the jobs',
    'In {{place}} four hundred people stand with a CV in hand and a photo of you, pointing at the exact spot where the plant was going to be.',
    {
      sign_contracts: 'Sign the contracts with public money',
      push_companies: 'Lean on companies to hire',
      ask_patience: 'Ask for a little more patience',
    },
  ),
  works_opening: story(
    'The works you announced',
    'The works are finished',
    'Nobody bet on it ever being done, but in {{place}} only the ribbon is left. The workers kept a pair of scissors, and three officials want to be in the photo.',
    {
      open_it: 'Go and cut the ribbon',
      let_workers_open: 'Let the workers cut it',
      skip_ceremony: 'Open it with no ceremony and save',
    },
  ),
  salt_blockade: story(
    'The claim over the salt flat’s water',
    'The road to the salt flat is blocked',
    'Communities near {{place}} laid stones and whipala flags across the road. The lithium lorries have been stuck for three days and the wells dropped another metre.',
    {
      stop_pumps: 'Turn off the pumps',
      clear_road: 'Clear the road',
      send_ministers: 'Send ministers to negotiate',
    },
  ),
  truce_talks: story(
    'The truce you accepted',
    'One table, two chairs and a priest',
    'The truce held. In a parish hall, someone from the government puts a handwritten amnesty on the table, with a pen that half works.',
    {
      lay_down_arms: 'Sign and lay down your arms',
      ask_guarantees: 'Ask for written guarantees',
      walk_away: 'Get up from the table',
    },
  ),
  comrade_free: story(
    'The defence of your jailed comrade',
    'Free at last',
    'The judge found no evidence and signed the release. One of yours walks to the corner, looks both ways and gets into the car you sent.',
    {
      give_them_a_band: 'Put them in charge of a band',
      send_abroad: 'Help them leave the country',
      tell_their_story: 'Tell what they went through inside',
    },
  ),
};
