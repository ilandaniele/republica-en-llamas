import type { TextTree } from './conquestWorldNames.js';
import { card } from './worldCardText.js';

/** The cards of the nuclear age: the laboratory, the sirens and what comes after. */
export const ATOM_CARDS_ES: TextTree = {
  bomb_incoming: card(
    'Un misil viene hacia {{place}}',
    'El ministro entra sin golpear. El radar sigue un punto que salió de {{nation}} y apunta a {{place}}. Cae al terminar el turno. El teléfono rojo tiene tono.',
    {
      empty_the_city: 'Vaciar la ciudad ya mismo',
      red_phone: 'Llamar y pedir que lo destruyan en vuelo',
      shoot_it_down: 'Derribarlo con el escudo',
      answer_in_kind: 'Responder con una bomba propia',
    },
  ),
  bomb_siren: card(
    'La sirena no es un simulacro',
    'Todos los teléfonos de {{place}} suenan a la vez: un misil salió de {{nation}} y viene para acá. Queda un turno. La avenida ya es un estacionamiento.',
    {
      drive_out: 'Salir de la ciudad por donde se pueda',
      go_below: 'Bajar al refugio más cercano',
      carry_the_neighbour: 'Salir cargando a la vecina de abajo',
    },
  ),
  bomb_radio: card(
    'La radio dice {{place}}',
    'Se corta la música y una voz lee despacio: un misil salió de {{nation}} hacia {{place}}. Estás lejos. En la ruta ya se ven los primeros autos con colchones en el techo.',
    {
      open_the_house: 'Abrir tu casa a los que llegan',
      stock_up: 'Llenar bidones y despensa',
      stay_by_the_radio: 'Quedarte al lado de la radio',
    },
  ),
  atom_aftermath: card(
    'Donde estaba {{place}}',
    'Desde el helicóptero no se reconoce una sola calle. Alrededor hay hospitales de campaña, filas de ambulancias y un país entero esperando que digas algo.',
    {
      go_to_the_ruins: 'Bajar y caminar entre la gente',
      soup_and_blankets: 'Mandar comida, mantas y médicos',
      soldiers_first: 'Cerrar la zona con el Ejército',
    },
  ),
  atom_ash_rain: card(
    'Llueve ceniza',
    'Sobre {{place}} cae un polvo gris que no moja. Los perros no salen. En la farmacia ya no quedan pastillas de yodo y el agua de la canilla sale tibia.',
    {
      seal_the_windows: 'Sellar las ventanas y esperar',
      look_for_the_missing: 'Salir a buscar a los que faltan',
      walk_away: 'Irte a pie con lo puesto',
    },
  ),
  bomb_world: card(
    'Una capital menos',
    'Todos los canales muestran la misma imagen fija: la capital de {{nation}} ya no transmite. Nadie se anima a decir la cifra. En la calle la gente camina despacio.',
    {
      ask_for_a_truce: 'Pedir una tregua en la plaza',
      send_a_plane: 'Mandar ayuda en el primer avión',
      fill_the_pantry: 'Llenar la despensa antes que nadie',
    },
  ),
  atom_sick: card(
    'El contador no para de sonar',
    'La enfermera pasa el aparato por tu ropa y el ruido sube. Hace días que no comés y se te cae el pelo. Todavía se puede tratar, si es ahora.',
    {
      hospital_bed: 'Internarte',
      home_remedies: 'Agua limpia, yodo y reposo',
      tell_nobody: 'No contarle a nadie',
    },
  ),
  atom_inspectors: card(
    'Los inspectores están en la puerta',
    'Seis personas con valijas grises piden entrar al laboratorio de {{place}}. Traen fotos de satélite y una lista de preguntas demasiado precisa.',
    {
      show_everything: 'Mostrarles todo y frenar un tiempo',
      paint_the_walls: 'Pintar las paredes y sonreír',
      close_the_gate: 'Cerrarles el portón',
    },
  ),
  atom_leak: card(
    'Una luz roja en el laboratorio',
    'Una válvula falló de madrugada en {{place}}. Los técnicos dicen que está controlado, pero ninguno quiere volver a entrar. En el pueblo preguntan por el vapor.',
    {
      stop_and_clean: 'Parar todo y limpiar',
      say_it_is_steam: 'Decir que es vapor y seguir',
      evacuate_the_town: 'Evacuar el pueblo por las dudas',
    },
  ),
  atom_mole: card(
    'Alguien copia los planos',
    'Contrainteligencia encontró una cámara en el tacho de basura del laboratorio de {{place}}. Ya saben de quién es. Todavía no sabe que lo saben.',
    {
      expel_quietly: 'Sacarlo del país sin ruido',
      feed_false_papers: 'Dejarle planos falsos',
      show_him_on_tv: 'Mostrarlo en cadena nacional',
    },
  ),
  atom_ready: card(
    'El aparato está terminado',
    'En {{place}} hay una esfera del tamaño de una heladera y nadie habla fuerte cerca de ella. Falta probarla. Después de la prueba no hay secreto posible.',
    {
      light_the_desert: 'Hacer la prueba en el desierto',
      keep_the_secret: 'Guardarla sin probar',
      give_it_up: 'Desarmarla y contarlo',
    },
  ),
  bomb_brink: card(
    'Dos potencias, un botón',
    'Los submarinos de {{nation}} y de {{rival}} dejaron de contestar. Los embajadores de los dos países te llaman con diez minutos de diferencia y dicen lo mismo.',
    {
      offer_buenos_aires: 'Ofrecer Buenos Aires para negociar',
      stand_with_them: 'Apoyar a {{nation}}',
      stay_out: 'No meterse',
    },
  ),
  atom_summit: card(
    'Una silla en la mesa de los nueve',
    'Te invitan a la cumbre donde se sientan los que tienen la bomba. Sobre la mesa hay un tratado con tu nombre escrito a lápiz.',
    {
      disarm_first: 'Desarmar primero que nadie',
      freeze_the_arsenal: 'Aceptar no fabricar más',
      leave_the_chair: 'Dejar la silla vacía',
    },
  ),
  atom_physicists: card(
    'Tres físicos piden audiencia',
    'Traen una carpeta sin título. Dicen que con la central nuclear el país ya aprendió lo más difícil, y que el resto es una decisión. Uno de los tres no te mira.',
    {
      hear_them_out: 'Escucharlos hasta el final',
      medicine_instead: 'Pedirles medicina nuclear',
      publish_the_letter: 'Publicar la carta',
    },
  ),
  atom_march: card(
    'Una sentada contra la bomba',
    'En {{place}} hay cientos de personas acostadas en la calle con siluetas dibujadas en tiza. Una maestra explica a los chicos qué significa.',
    {
      carry_the_banner: 'Agarrar una punta de la bandera',
      teach_the_drill: 'Enseñar qué hacer si suena la sirena',
      keep_walking: 'Seguir de largo',
    },
  ),
  atom_bunker_seller: card(
    'Se venden lugares bajo tierra',
    'Un hombre de traje reparte folletos en {{place}}: cama, filtro de aire y latas para seis meses. Dice que quedan tres lugares. Lo dice desde hace una semana.',
    {
      buy_a_place: 'Comprar un lugar',
      dig_your_own: 'Cavar uno propio en el fondo',
      laugh_it_off: 'Reírte y seguir',
    },
  ),
  atom_empty_shelves: card(
    'No quedan ni fideos',
    'En {{place}} la gente sale del supermercado con lo que encontró: velas, sal, comida para gatos. El noticiero pide calma con un mapa de misiles atrás.',
    {
      share_what_you_have: 'Compartir lo que tenés',
      queue_all_night: 'Hacer la cola toda la noche',
      resell_the_cans: 'Revender latas al triple',
    },
  ),
  atom_false_alarm: card(
    'Alerta a las tres de la mañana',
    'El celular grita: misil en camino, busque refugio. Pasa un minuto. Pasan dos. No hay nada en el cielo de {{place}}, salvo estrellas.',
    {
      wait_five_minutes: 'Esperar cinco minutos y confirmar',
      wake_everyone: 'Despertar a toda la cuadra',
      hug_the_family: 'Abrazar a los tuyos',
    },
  ),
  atom_scrap_capsule: card(
    'Un metal que brilla en la chatarra',
    'Un cartonero de {{place}} encontró un cilindro pesado dentro de un equipo de hospital viejo. Está tibio y de noche se ve azul. Te lo ofrece.',
    {
      call_the_experts: 'Llamar a los que saben',
      sell_it_as_lead: 'Venderlo como plomo',
      bury_it: 'Enterrarlo en un baldío',
    },
  ),
  atom_lab_job: card(
    'Un trabajo del que no se habla',
    'En {{place}} una empresa sin cartel busca soldadores, choferes y cocineras para el sur. Pagan el triple y hacen firmar que nunca estuviste ahí.',
    {
      take_the_job: 'Firmar y viajar',
      call_a_journalist: 'Contárselo a un periodista',
      stay_where_you_are: 'Decir que no',
    },
  ),
  atom_uranium_town: card(
    'El pueblo de la piedra amarilla',
    'La mina de uranio dio trabajo a medio {{place}}. La otra mitad trae botellas con agua turbia y las deja en fila sobre tu escritorio.',
    {
      clean_water_first: 'Primero una planta de agua limpia',
      dig_day_and_night: 'Tres turnos, día y noche',
      let_them_vote: 'Que lo decida el pueblo',
    },
  ),
  atom_drill: card(
    'El primer simulacro',
    'Defensa Civil quiere probar las sirenas en todo el país. Hay que elegir cuánto se muestra: la gente se prepara, pero también se asusta.',
    {
      sirens_on_friday: 'Que suenen todas el viernes',
      only_the_schools: 'Solo en las escuelas',
      subway_as_shelter: 'Preparar el subte como refugio',
    },
  ),
  atom_refugee_ship: card(
    'Un barco sin país',
    'Frente a la costa hay un carguero con ochocientas personas. Su capital ya no existe y ningún puerto les contesta. Piden agua en un castellano aprendido en el viaje.',
    {
      open_the_port: 'Abrirles el puerto',
      count_them_first: 'Revisarlos y anotarlos primero',
      turn_it_away: 'Mandarlos a otra costa',
    },
  ),
  atom_january_frost: card(
    'Helada en enero',
    'El sol de {{place}} es una moneda blanca detrás del humo. Los tomates amanecieron negros y el pan subió dos veces en la misma semana.',
    {
      cover_the_fields: 'Tapar los cultivos con lo que haya',
      ration_bread: 'Repartir el pan por persona',
      buy_before_it_rises: 'Comprar harina antes de que suba',
    },
  ),
  atom_soup_line: card(
    'La cola de la sopa',
    'En {{place}} hay tres cuadras de cola para un plato caliente. Nadie habla. El depósito de la esquina tiene las luces prendidas y dos guardias.',
    {
      serve_the_soup: 'Pasar del otro lado y servir',
      stand_in_line: 'Hacer la cola',
      break_the_warehouse: 'Entrar al depósito',
    },
  ),
  atom_last_harvest: card(
    'Los últimos silos llenos',
    'En {{place}} queda el trigo que otros países ya no tienen. En el puerto hay cuatro barcos esperando y cada uno ofrece más que el anterior.',
    {
      keep_it_here: 'Que se quede en el país',
      sell_it_dear: 'Venderlo al mejor precio',
      feed_the_neighbours: 'Repartirlo con los vecinos',
    },
  ),
  atom_blue_sky: card(
    'Volvió a verse el sol',
    'A la mañana, en {{place}}, la gente salió a la vereda a mirar las sombras. Hacía años que las cosas no tenían sombra. Una nena pregunta qué son.',
    {
      plant_a_tree: 'Plantar un árbol',
      ring_the_bells: 'Hacer sonar las campanas',
      write_the_names: 'Escribir los nombres en una pared',
    },
  ),
  atom_fence: card(
    'Un alambrado en el desierto',
    'Cerca de {{place}} el camino termina en un portón sin cartel. Hay camiones que entran llenos y salen vacíos, y un viento que huele a metal.',
    {
      take_a_picture: 'Sacar una foto y publicarla',
      ask_the_guard: 'Preguntarle al guardia si hay trabajo',
      turn_around: 'Pegar la vuelta',
    },
  ),
};

export const ATOM_CARDS_EN: TextTree = {
  bomb_incoming: card(
    'A missile is heading for {{place}}',
    'The minister walks in without knocking. The radar follows a dot that left {{nation}} and points at {{place}}. It lands when the turn ends. The red phone has a dial tone.',
    {
      empty_the_city: 'Empty the city right now',
      red_phone: 'Call and ask them to destroy it in flight',
      shoot_it_down: 'Shoot it down with the shield',
      answer_in_kind: 'Answer with a bomb of your own',
    },
  ),
  bomb_siren: card(
    'The siren is not a drill',
    'Every phone in {{place}} rings at once: a missile left {{nation}} and is coming here. There is one turn left. The avenue is already a car park.',
    {
      drive_out: 'Get out of the city any way you can',
      go_below: 'Go down to the nearest shelter',
      carry_the_neighbour: 'Leave carrying the neighbour from downstairs',
    },
  ),
  bomb_radio: card(
    'The radio says {{place}}',
    'The music stops and a voice reads slowly: a missile left {{nation}} for {{place}}. You are far away. The first cars with mattresses on the roof are already on the road.',
    {
      open_the_house: 'Open your house to those who arrive',
      stock_up: 'Fill water cans and the pantry',
      stay_by_the_radio: 'Stay by the radio',
    },
  ),
  atom_aftermath: card(
    'Where {{place}} used to be',
    'From the helicopter you cannot recognise a single street. Around it there are field hospitals, rows of ambulances and a whole country waiting for you to say something.',
    {
      go_to_the_ruins: 'Land and walk among the people',
      soup_and_blankets: 'Send food, blankets and doctors',
      soldiers_first: 'Close the area with the Army',
    },
  ),
  atom_ash_rain: card(
    'It is raining ash',
    'A grey dust that does not wet falls on {{place}}. The dogs will not go out. The pharmacy has run out of iodine and the tap water comes out warm.',
    {
      seal_the_windows: 'Seal the windows and wait',
      look_for_the_missing: 'Go out to look for the missing',
      walk_away: 'Leave on foot with what you are wearing',
    },
  ),
  bomb_world: card(
    'One capital less',
    'Every channel shows the same still picture: the capital of {{nation}} is off the air. Nobody dares to say the figure. In the street people walk slowly.',
    {
      ask_for_a_truce: 'Ask for a truce in the square',
      send_a_plane: 'Send help on the first plane',
      fill_the_pantry: 'Fill the pantry before anyone else',
    },
  ),
  atom_sick: card(
    'The counter will not stop clicking',
    'The nurse passes the device over your clothes and the noise rises. You have not eaten for days and your hair is falling out. It can still be treated, if it is now.',
    {
      hospital_bed: 'Go into hospital',
      home_remedies: 'Clean water, iodine and rest',
      tell_nobody: 'Tell nobody',
    },
  ),
  atom_inspectors: card(
    'The inspectors are at the door',
    'Six people with grey cases ask to enter the laboratory at {{place}}. They bring satellite pictures and a list of questions that is far too precise.',
    {
      show_everything: 'Show them everything and slow down',
      paint_the_walls: 'Paint the walls and smile',
      close_the_gate: 'Close the gate on them',
    },
  ),
  atom_leak: card(
    'A red light in the laboratory',
    'A valve failed in the small hours at {{place}}. The technicians say it is under control, but none of them wants to go back in. The town asks about the steam.',
    {
      stop_and_clean: 'Stop everything and clean up',
      say_it_is_steam: 'Say it is steam and carry on',
      evacuate_the_town: 'Evacuate the town just in case',
    },
  ),
  atom_mole: card(
    'Someone is copying the plans',
    'Counterintelligence found a camera in the bin of the laboratory at {{place}}. They know whose it is. He does not know that they know.',
    {
      expel_quietly: 'Get him out of the country quietly',
      feed_false_papers: 'Leave him false plans',
      show_him_on_tv: 'Show him on national television',
    },
  ),
  atom_ready: card(
    'The device is finished',
    'At {{place}} there is a sphere the size of a fridge and nobody speaks loudly near it. It has to be tested. After the test no secret is possible.',
    {
      light_the_desert: 'Run the test in the desert',
      keep_the_secret: 'Keep it untested',
      give_it_up: 'Take it apart and tell everyone',
    },
  ),
  bomb_brink: card(
    'Two powers, one button',
    'The submarines of {{nation}} and {{rival}} have stopped answering. The ambassadors of both countries call you ten minutes apart and say the same thing.',
    {
      offer_buenos_aires: 'Offer Buenos Aires for the talks',
      stand_with_them: 'Stand with {{nation}}',
      stay_out: 'Stay out of it',
    },
  ),
  atom_summit: card(
    'A chair at the table of the nine',
    'You are invited to the summit of those who have the bomb. On the table there is a treaty with your name written in pencil.',
    {
      disarm_first: 'Disarm before anyone else',
      freeze_the_arsenal: 'Agree not to build any more',
      leave_the_chair: 'Leave the chair empty',
    },
  ),
  atom_physicists: card(
    'Three physicists ask to see you',
    'They bring a folder with no title. They say that with the nuclear plant the country has learnt the hardest part, and the rest is a decision. One of the three does not look at you.',
    {
      hear_them_out: 'Hear them out',
      medicine_instead: 'Ask them for nuclear medicine',
      publish_the_letter: 'Publish the letter',
    },
  ),
  atom_march: card(
    'A sit-in against the bomb',
    'In {{place}} hundreds of people lie in the street with outlines drawn in chalk around them. A teacher explains to the children what it means.',
    {
      carry_the_banner: 'Take one end of the banner',
      teach_the_drill: 'Teach what to do if the siren sounds',
      keep_walking: 'Keep walking',
    },
  ),
  atom_bunker_seller: card(
    'Places underground for sale',
    'A man in a suit hands out leaflets in {{place}}: a bed, an air filter and tins for six months. He says there are three places left. He has been saying it for a week.',
    {
      buy_a_place: 'Buy a place',
      dig_your_own: 'Dig your own in the backyard',
      laugh_it_off: 'Laugh and move on',
    },
  ),
  atom_empty_shelves: card(
    'Not even noodles left',
    'In {{place}} people leave the supermarket with whatever they found: candles, salt, cat food. The news asks for calm with a map of missiles behind it.',
    {
      share_what_you_have: 'Share what you have',
      queue_all_night: 'Queue all night',
      resell_the_cans: 'Resell tins at three times the price',
    },
  ),
  atom_false_alarm: card(
    'An alert at three in the morning',
    'The phone screams: missile on its way, take shelter. A minute goes by. Then two. There is nothing in the sky over {{place}}, except stars.',
    {
      wait_five_minutes: 'Wait five minutes and confirm',
      wake_everyone: 'Wake the whole block',
      hug_the_family: 'Hug your family',
    },
  ),
  atom_scrap_capsule: card(
    'A metal that glows in the scrap',
    'A scrap collector in {{place}} found a heavy cylinder inside an old hospital machine. It is warm and it looks blue at night. They offer it to you.',
    {
      call_the_experts: 'Call people who know',
      sell_it_as_lead: 'Sell it as lead',
      bury_it: 'Bury it in a vacant lot',
    },
  ),
  atom_lab_job: card(
    'A job nobody talks about',
    'In {{place}} a company with no sign wants welders, drivers and cooks for the south. They pay triple and make you sign that you were never there.',
    {
      take_the_job: 'Sign and travel',
      call_a_journalist: 'Tell a journalist',
      stay_where_you_are: 'Say no',
    },
  ),
  atom_uranium_town: card(
    'The town of the yellow stone',
    'The uranium mine gave work to half of {{place}}. The other half brings bottles of cloudy water and lines them up on your desk.',
    {
      clean_water_first: 'A clean water plant first',
      dig_day_and_night: 'Three shifts, day and night',
      let_them_vote: 'Let the town decide',
    },
  ),
  atom_drill: card(
    'The first drill',
    'Civil Defence wants to test the sirens across the country. You have to choose how much to show: people get ready, but they also get scared.',
    {
      sirens_on_friday: 'Sound them all on Friday',
      only_the_schools: 'Only in schools',
      subway_as_shelter: 'Prepare the underground as a shelter',
    },
  ),
  atom_refugee_ship: card(
    'A ship without a country',
    'Off the coast there is a freighter with eight hundred people. Their capital no longer exists and no port answers them. They ask for water in Spanish learnt on the way.',
    {
      open_the_port: 'Open the port to them',
      count_them_first: 'Check and register them first',
      turn_it_away: 'Send them to another coast',
    },
  ),
  atom_january_frost: card(
    'Frost in January',
    'The sun over {{place}} is a white coin behind the smoke. The tomatoes woke up black and bread went up twice in the same week.',
    {
      cover_the_fields: 'Cover the crops with whatever there is',
      ration_bread: 'Share out bread per person',
      buy_before_it_rises: 'Buy flour before it goes up',
    },
  ),
  atom_soup_line: card(
    'The soup line',
    'In {{place}} there are three blocks of queue for a hot plate. Nobody speaks. The warehouse on the corner has its lights on and two guards.',
    {
      serve_the_soup: 'Go to the other side and serve',
      stand_in_line: 'Stand in line',
      break_the_warehouse: 'Break into the warehouse',
    },
  ),
  atom_last_harvest: card(
    'The last full silos',
    'In {{place}} there is still the wheat other countries no longer have. Four ships wait in the port and each one offers more than the last.',
    {
      keep_it_here: 'Keep it in the country',
      sell_it_dear: 'Sell it to the highest bidder',
      feed_the_neighbours: 'Share it with the neighbours',
    },
  ),
  atom_blue_sky: card(
    'The sun can be seen again',
    'This morning, in {{place}}, people came out to look at the shadows. For years things had no shadow. A little girl asks what they are.',
    {
      plant_a_tree: 'Plant a tree',
      ring_the_bells: 'Ring the bells',
      write_the_names: 'Write the names on a wall',
    },
  ),
  atom_fence: card(
    'A fence in the desert',
    'Near {{place}} the road ends at a gate with no sign. Lorries go in full and come out empty, and the wind smells of metal.',
    {
      take_a_picture: 'Take a picture and publish it',
      ask_the_guard: 'Ask the guard if there is work',
      turn_around: 'Turn around',
    },
  ),
};
