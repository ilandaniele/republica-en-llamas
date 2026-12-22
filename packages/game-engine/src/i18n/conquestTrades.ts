/** Conquest's trades, the life story, the cards of each trade and era, and the two ways to start. */
export const CONQUEST_TRADES_ES: Record<string, string> = {
  'conquest.mode.title': '¿Cómo querés empezar?',
  'conquest.mode.civilian': 'Modo historia',
  'conquest.mode.civilianHint':
    'Sos un civil sin cargo ni fama. Elegís un oficio, te hacés un nombre y subís desde el barrio hasta la Rosada.',
  'conquest.mode.president': 'Modo leyenda',
  'conquest.mode.presidentHint':
    'Sos un presidente histórico, con su país y sus problemas. Ya tenés el poder: ahora hay que conservarlo.',
  'conquest.mode.presidentLocked': 'Se abre con los escenarios históricos, igual que en el modo clásico.',
  'conquest.mode.governAs': 'Gobernás como {{name}}, desde la Capital y con su partido.',
  'conquest.mode.startPresident': 'Asumir la presidencia',

  'conquest.path.doctor': 'Médico',
  'conquest.path.teacher': 'Docente',
  'conquest.path.union': 'Sindicalista',
  'conquest.path.journalist': 'Periodista',
  'conquest.path.athlete': 'Deportista',
  'conquest.path.influencer': 'Influencer',

  'conquest.path.group.service': 'Barrio',
  'conquest.path.group.force': 'Fuerzas',
  'conquest.path.group.fame': 'Fama',
  'conquest.path.group.money': 'Plata',
  'conquest.path.groups': 'Tipos de oficio',

  'conquest.path.good.worker': 'Sueldo fijo desde el primer día, y el barrio detrás.',
  'conquest.path.good.doctor': 'Calma tu provincia para siempre, de a poco.',
  'conquest.path.good.teacher': 'Siembra votos que siguen creciendo solos.',
  'conquest.path.good.military': 'Con rango, manda tropas del Ejército.',
  'conquest.path.good.police': 'Con rango, controla la calle y las protestas.',
  'conquest.path.good.spy': 'Le saca votos al gobernador desde las sombras.',
  'conquest.path.good.journalist': 'Hunde gobiernos con una nota, y se hace enemigos.',
  'conquest.path.good.athlete': 'Fama enorme al principio. Después se apaga.',
  'conquest.path.good.influencer': 'Llega a todo el país: explota o lo cancelan.',
  'conquest.path.good.business': 'Gana cada turno y mueve la economía.',
  'conquest.path.good.union': 'Lanza paros y cobra al levantarlos a tiempo.',
  'conquest.path.good.criminal': 'Plata rápida, con la policía atrás.',

  'conquest.path.changeCost': 'Cambiar cuesta {{funds}} fondos y {{renown}} de renombre.',
  'conquest.path.startsAt': 'Empezás con rango {{rank}} por tu experiencia.',
  'conquest.path.changeWait': 'Podés cambiar de oficio desde el turno {{turn}}.',
  'conquest.path.fading': 'La fama se te va: {{renown}} de renombre por turno.',

  'conquest.action.work.doctor': 'Hacer guardia en el hospital',
  'conquest.action.work.teacher': 'Dar clases',
  'conquest.action.work.union': 'Recorrer las seccionales',
  'conquest.action.work.journalist': 'Salir a buscar la nota',
  'conquest.action.work.athlete': 'Jugar la fecha',
  'conquest.action.work.influencer': 'Grabar una colaboración',

  'conquest.signature.worker': 'Recuperar una fábrica cerrada',
  'conquest.signature.worker.hint':
    'La reabren como cooperativa y baja un poco el desempleo del país. Una vez cada {{cooldown}} turnos.',
  'conquest.signature.criminal': 'Cobrar protección a los comercios',
  'conquest.signature.criminal.hint':
    'Rinde más con más rango, y más riesgo con más calor. Una vez cada {{cooldown}} turnos.',
  'conquest.signature.doctor': 'Abrir una salita',
  'conquest.signature.doctor.hint': 'El malestar de fondo de la provincia baja para siempre.',
  'conquest.signature.teacher': 'Abrir un centro de estudiantes',
  'conquest.signature.teacher.hint':
    'Suma apoyo a tu partido cada turno, aunque cambies de oficio. Podés abrir uno por rango.',
  'conquest.signature.union': 'Llamar al paro',
  'conquest.signature.union.hint':
    'Cada turno de paro sube el malestar, desgasta al gobernador y mejora lo que cobrás al levantarlo.',
  'conquest.signature.union.lift': 'Levantar el paro',
  'conquest.signature.union.liftHint': 'Firmás lo conseguido hasta hoy.',
  'conquest.signature.journalist': 'Publicar una investigación',
  'conquest.signature.journalist.hint':
    'El gobernador pierde apoyo. Si es del partido que gobierna el país, también se desgasta el gobierno.',
  'conquest.signature.athlete': 'Jugar un partido a beneficio',
  'conquest.signature.athlete.hint': 'Rinde más con más rango. Una vez cada {{cooldown}} turnos.',
  'conquest.signature.influencer': 'Salir en vivo',
  'conquest.signature.influencer.hint':
    'Si te cancelan, perdés renombre y apoyo en todo el país. Con más rango hay menos riesgo.',
  'conquest.signature.risk.criminal': 'Riesgo de que te denuncien: {{chance}}%',
  'conquest.signature.risk.union': 'Riesgo de que se quiebre este turno: {{chance}}%',
  'conquest.signature.risk.influencer': 'Riesgo de que te cancelen: {{chance}}%',
  'conquest.signature.where': 'Tu acción especial, “{{action}}”, se hace desde una provincia del mapa.',
  'conquest.signature.locked': 'Con rango 1 se abre tu acción especial: “{{action}}”.',
  'conquest.strike.running': 'Turnos de paro en {{province}}: {{turns}}',
  'conquest.classrooms': 'Centros de estudiantes abiertos: {{count}}',

  'conquest.error.path_cooldown': 'Recién empezaste en este oficio. Dale unos turnos.',
  'conquest.error.has_record': 'Con antecedentes penales no te toman.',
  'conquest.error.strike_running': 'Primero levantá el paro que tenés en marcha.',
  'conquest.error.signature_cooldown': 'Todavía te estás recuperando del último.',
  'conquest.error.max_classrooms': 'Necesitás más rango, u otra provincia, para abrir otro centro.',
  'conquest.error.bad_target': 'No vas a escrachar a tu propio partido ni a tus aliados.',
  'conquest.effect.nation': 'En el país: {{effects}}',

  'conquest.log.trade': 'Turno {{turn}}: nuevo oficio, {{trade}}.',
  'conquest.log.strike.called': 'Turno {{turn}}: llamaste a un paro en {{province}}.',
  'conquest.log.strike.lifted': 'Turno {{turn}}: levantaste el paro en {{province}} con un acuerdo.',
  'conquest.log.strike.broken': 'Turno {{turn}}: se quebró el paro en {{province}}.',
  'conquest.log.expose': 'Turno {{turn}}: tu investigación sacudió al gobierno de {{province}}.',
  'conquest.log.stream.viral': 'Turno {{turn}}: tu vivo explotó en todo el país.',
  'conquest.log.stream.cancelled': 'Turno {{turn}}: te cancelaron por lo que dijiste en vivo.',

  'conquest.life.title': 'Tu vida',
  'conquest.life.biography': 'Biografía de {{name}}',
  'conquest.life.born': 'Empezó de cero en {{province}}.',
  'conquest.life.bornPresident': 'Llegó a la historia ya como presidente.',
  'conquest.life.noTrade': 'Nunca tuvo un oficio: vivió de la política.',
  'conquest.life.turns': 'Turnos {{from}} a {{to}}',
  'conquest.life.rank': 'rango máximo {{rank}}',
  'conquest.life.now': 'hoy',
  'conquest.life.record':
    'Tiene antecedentes penales: no puede entrar a la policía, al Ejército ni a la SIDE.',
  'conquest.life.office': 'Turno {{turn}}: {{office}}.',

  'conquest.card.doctor_outbreak.title': 'Brote de dengue en {{province}}',
  'conquest.card.doctor_outbreak.body':
    'La guardia explota de gente con fiebre. Los vecinos preguntan quién va a fumigar y nadie contesta.',
  'conquest.card.doctor_outbreak.a': 'Salir a descacharrar casa por casa',
  'conquest.card.doctor_outbreak.b': 'Denunciar en la puerta que faltan insumos',
  'conquest.card.doctor_walkout.title': 'Paran los residentes',
  'conquest.card.doctor_walkout.body':
    'Los residentes del hospital de {{province}} cobran menos que un alquiler y dejan la guardia. Te miran a vos.',
  'conquest.card.doctor_walkout.a': 'Colgar el guardapolvo y parar con ellos',
  'conquest.card.doctor_walkout.b': 'Cubrir la guardia por doble turno',
  'conquest.card.doctor_director.title': 'Te ofrecen dirigir el hospital',
  'conquest.card.doctor_director.body':
    'El cargo viene con oficina, enemigos y un tomógrafo roto desde hace tres años. En {{province}} todos te conocen.',
  'conquest.card.doctor_director.a': 'Agarrar la dirección',
  'conquest.card.doctor_director.b': 'Seguir atendiendo en el barrio',

  'conquest.card.teacher_wages.title': 'No arrancan las clases',
  'conquest.card.teacher_wages.body':
    'La paritaria docente de {{province}} fracasó otra vez. En la sala de profesores se vota si hay paro.',
  'conquest.card.teacher_wages.a': 'Adherir al paro y bancar el fondo de lucha',
  'conquest.card.teacher_wages.b': 'Dar clase igual, en la plaza',
  'conquest.card.teacher_roof.title': 'Se cayó el techo del aula',
  'conquest.card.teacher_roof.body':
    'De casualidad no había chicos. La escuela de {{province}} venía pidiendo el arreglo desde el invierno pasado.',
  'conquest.card.teacher_roof.a': 'Juntar a los padres y arreglarlo',
  'conquest.card.teacher_roof.b': 'Cortar la ruta con los pupitres',
  'conquest.card.teacher_alumni.title': 'Un ex alumno quiere militar',
  'conquest.card.teacher_alumni.body':
    'Le enseñaste a leer en {{province}} y ahora mueve a medio barrio. Dice que con vos iría a cualquier lado.',
  'conquest.card.teacher_alumni.a': 'Sumarlo a tu armado',
  'conquest.card.teacher_alumni.b': 'Decirle que haga su propio camino',

  'conquest.card.union_envelope.title': 'Un sobre sobre la mesa',
  'conquest.card.union_envelope.body':
    'La patronal de {{province}} te invita a un asado. Con el café aparece un sobre y un convenio a la baja.',
  'conquest.card.union_envelope.a': 'Guardar el sobre y firmar',
  'conquest.card.union_envelope.b': 'Mostrar el sobre en la asamblea',
  'conquest.card.union_rival_list.title': 'Te armaron una lista opositora',
  'conquest.card.union_rival_list.body':
    'Los delegados jóvenes dicen que hace años no pisás una fábrica. En {{province}} ya pegaron los afiches.',
  'conquest.card.union_rival_list.a': 'Ganarles en las urnas, planta por planta',
  'conquest.card.union_rival_list.b': 'Repartir cargos y cerrar una lista de unidad',
  'conquest.card.union_general_strike.title': 'La central llama al paro general',
  'conquest.card.union_general_strike.body':
    'Trenes, bancos y puertos esperan la señal. Desde la Rosada te llaman para que {{province}} no se sume.',
  'conquest.card.union_general_strike.a': 'Parar todo',
  'conquest.card.union_general_strike.b': 'Bajarte a cambio de fondos para la obra social',

  'conquest.card.press_folder.title': 'Una carpeta sin remitente',
  'conquest.card.press_folder.body':
    'Alguien dejó en tu redacción contratos truchos de la obra pública de {{province}}. Afuera hay un auto que no se va.',
  'conquest.card.press_folder.a': 'Publicar todo esta noche',
  'conquest.card.press_folder.b': 'Chequear cada papel antes de publicar',
  'conquest.card.press_advertising.title': 'Te ofrecen pauta oficial',
  'conquest.card.press_advertising.body':
    'El gobierno de {{province}} quiere “acompañar” tu programa. Solo pide que no hables del basural.',
  'conquest.card.press_advertising.a': 'Agarrar la pauta y hablar del clima',
  'conquest.card.press_advertising.b': 'Leer la oferta al aire',
  'conquest.card.press_lawsuit.title': 'Te hacen juicio por una nota',
  'conquest.card.press_lawsuit.body':
    'Un contratista de {{province}} te pide una fortuna por daños. Tu fuente está dispuesta a declarar.',
  'conquest.card.press_lawsuit.a': 'Pagar abogados e ir hasta el final',
  'conquest.card.press_lawsuit.b': 'Retractarte y bajar la nota',

  'conquest.card.sport_injury.title': 'La rodilla, justo antes de la final',
  'conquest.card.sport_injury.body':
    'El médico del club dice que pares. {{province}} entera ya sacó entradas para verte.',
  'conquest.card.sport_injury.a': 'Infiltrarte y jugar',
  'conquest.card.sport_injury.b': 'Parar y alentar desde el banco',
  'conquest.card.sport_sponsor.title': 'Te quiere una casa de apuestas',
  'conquest.card.sport_sponsor.body':
    'Ofrecen una pila de plata por tu cara en cada parada de colectivo de {{province}}. En los colegios ya apuestan con el celular.',
  'conquest.card.sport_sponsor.a': 'Firmar y sonreír para la foto',
  'conquest.card.sport_sponsor.b': 'Decir que no y contar por qué',
  'conquest.card.sport_school.title': 'La canchita del barrio',
  'conquest.card.sport_school.body':
    'El potrero de {{province}} donde empezaste se está por lotear. Los pibes te piden una mano.',
  'conquest.card.sport_school.a': 'Comprar el terreno y armar la escuelita',
  'conquest.card.sport_school.b': 'Prestar tu nombre para una rifa',

  'conquest.card.stream_challenge.title': 'El reto del momento',
  'conquest.card.stream_challenge.body':
    'Medio país se filma colgándose del tren. Tus seguidores de {{province}} exigen que lo hagas en vivo.',
  'conquest.card.stream_challenge.a': 'Hacerlo, con cámara en el casco',
  'conquest.card.stream_challenge.b': 'Hacer una parodia desde el sillón',
  'conquest.card.stream_old_posts.title': 'Aparecieron tus posteos viejos',
  'conquest.card.stream_old_posts.body':
    'Alguien se tomó el trabajo de leer todo lo que escribiste a los diecisiete. En {{province}} no cayó nada bien.',
  'conquest.card.stream_old_posts.a': 'Pedir perdón sin poner excusas',
  'conquest.card.stream_old_posts.b': 'Redoblar la apuesta',
  'conquest.card.stream_fundraiser.title': 'Una colecta en vivo',
  'conquest.card.stream_fundraiser.body':
    'Tus seguidores juntan plata para los evacuados de {{province}}. La cuenta está a tu nombre.',
  'conquest.card.stream_fundraiser.a': 'Poner de la tuya y llevar los camiones',
  'conquest.card.stream_fundraiser.b': 'Quedarte con una “comisión de producción”',

  'conquest.card.era_concert_raid.title': 'Razia en el recital',
  'conquest.card.era_concert_raid.body':
    'Paran la música, prenden las luces y piden documentos. En la puerta del club de {{province}} esperan tres celulares.',
  'conquest.card.era_concert_raid.a': 'Sacar a los pibes por la puerta de atrás',
  'conquest.card.era_concert_raid.b': 'Mostrar el documento e irte callado',
  'conquest.card.era_banned_committee.title': 'El comité sigue clausurado',
  'conquest.card.era_banned_committee.body':
    'La Junta prohíbe la actividad política, pero en {{province}} hay quien se junta igual en una panadería.',
  'conquest.card.era_banned_committee.a': 'Prestar tu casa para la reunión',
  'conquest.card.era_banned_committee.b': 'Esperar a que levanten la veda',
  'conquest.card.era_ballot_boxes.title': 'Las urnas están guardadas',
  'conquest.card.era_ballot_boxes.body':
    'Después de tantos años sin votar, en la plaza de {{province}} piden una fecha. Los uniformados miran desde la esquina.',
  'conquest.card.era_ballot_boxes.a': 'Subirte al banco y pedir elecciones ya',
  'conquest.card.era_ballot_boxes.b': 'Juntar firmas en silencio',

  'conquest.card.era_price_tags.title': 'Remarcan dos veces por día',
  'conquest.card.era_price_tags.body':
    'En el súper de {{province}} avisan los aumentos por altoparlante. La gente corre entre las góndolas.',
  'conquest.card.era_price_tags.a': 'Organizar una compra comunitaria',
  'conquest.card.era_price_tags.b': 'Llenar el galpón y revender mañana',
  'conquest.card.era_payday_run.title': 'Cobrar y salir corriendo',
  'conquest.card.era_payday_run.body':
    'El sueldo de la mañana vale la mitad a la noche. En {{province}} hay cola en la cueva y en la cooperativa.',
  'conquest.card.era_payday_run.a': 'Pasar todo a dólares',
  'conquest.card.era_payday_run.b': 'Poner la plata en la cooperativa del barrio',
  'conquest.card.era_looting.title': 'Persianas bajas en {{province}}',
  'conquest.card.era_looting.body':
    'Corre la voz de que van a saquear los mercados. Los comerciantes suben a los techos y las familias tienen hambre.',
  'conquest.card.era_looting.a': 'Armar una olla popular antes de que pase algo',
  'conquest.card.era_looting.b': 'Pedir patrulleros en cada esquina',

  'conquest.card.era_pots_and_pans.title': 'Suenan las cacerolas',
  'conquest.card.era_pots_and_pans.body':
    'Primero un balcón, después la cuadra, después todo {{province}}. Nadie convocó y nadie se quiere ir.',
  'conquest.card.era_pots_and_pans.a': 'Agarrar una cacerola y bajar',
  'conquest.card.era_pots_and_pans.b': 'Pedir calma en la asamblea del barrio',
  'conquest.card.era_barter_club.title': 'El club del trueque',
  'conquest.card.era_barter_club.body':
    'Con los ahorros en el corralito, en {{province}} cambian pan por cortes de pelo. Falta un lugar donde juntarse.',
  'conquest.card.era_barter_club.a': 'Alquilar un galpón y abrir un nodo',
  'conquest.card.era_barter_club.b': 'Ir a cambiar lo que te sobra',
  'conquest.card.era_provincial_scrip.title': 'Pagan con bonos',
  'conquest.card.era_provincial_scrip.body':
    '{{province}} se quedó sin pesos y paga los sueldos con papeles de colores. El almacén duda en aceptarlos.',
  'conquest.card.era_provincial_scrip.a': 'Aceptarlos y hacerlos circular',
  'conquest.card.era_provincial_scrip.b': 'Reclamar que paguen en pesos',

  'conquest.card.era_token.title': 'Te ofrecen lanzar una moneda',
  'conquest.card.era_token.body':
    'Dos pibes con laptop quieren tu cara en una cripto “para {{province}}”. Prometen que sube toda la noche.',
  'conquest.card.era_token.a': 'Promocionarla y cobrar tu parte',
  'conquest.card.era_token.b': 'Avisar que huele a estafa',
  'conquest.card.era_fake_video.title': 'Ese no sos vos',
  'conquest.card.era_fake_video.body':
    'Circula un video hecho con inteligencia artificial donde insultás a todo {{province}}. Es falso y es buenísimo.',
  'conquest.card.era_fake_video.a': 'Pagar un peritaje y mostrarlo',
  'conquest.card.era_fake_video.b': 'Contestar con un meme',
  'conquest.card.era_riders.title': 'Se apagaron las apps',
  'conquest.card.era_riders.body':
    'Los repartidores de {{province}} dejaron las motos cruzadas en la avenida. Piden seguro y una tarifa mínima.',
  'conquest.card.era_riders.a': 'Sentarte en el cordón con ellos',
  'conquest.card.era_riders.b': 'Pagar el café y sentar a la empresa',
};

export const CONQUEST_TRADES_EN: Record<string, string> = {
  'conquest.mode.title': 'How do you want to start?',
  'conquest.mode.civilian': 'Story mode',
  'conquest.mode.civilianHint':
    'You are a civilian with no office and no fame. Pick a trade, make a name and climb from the barrio to the Casa Rosada.',
  'conquest.mode.president': 'Legend mode',
  'conquest.mode.presidentHint':
    'You are a historical president, with their country and their problems. You already have power: now keep it.',
  'conquest.mode.presidentLocked': 'Opens with the historical scenarios, the same way as in classic mode.',
  'conquest.mode.governAs': 'You govern as {{name}}, from the capital and with their party.',
  'conquest.mode.startPresident': 'Take office',

  'conquest.path.doctor': 'Doctor',
  'conquest.path.teacher': 'Teacher',
  'conquest.path.union': 'Union leader',
  'conquest.path.journalist': 'Journalist',
  'conquest.path.athlete': 'Athlete',
  'conquest.path.influencer': 'Influencer',

  'conquest.path.group.service': 'Barrio',
  'conquest.path.group.force': 'Forces',
  'conquest.path.group.fame': 'Fame',
  'conquest.path.group.money': 'Money',
  'conquest.path.groups': 'Kinds of trade',

  'conquest.path.good.worker': 'A steady wage from day one, and the barrio behind you.',
  'conquest.path.good.doctor': 'Calms your province for good, little by little.',
  'conquest.path.good.teacher': 'Plants votes that keep growing on their own.',
  'conquest.path.good.military': 'With rank, commands Army troops.',
  'conquest.path.good.police': 'With rank, controls the streets and protests.',
  'conquest.path.good.spy': 'Drains the governor’s votes from the shadows.',
  'conquest.path.good.journalist': 'Sinks governments with a story, and makes enemies.',
  'conquest.path.good.athlete': 'Huge fame early on. Then it fades.',
  'conquest.path.good.influencer': 'Reaches the whole country: goes viral or gets cancelled.',
  'conquest.path.good.business': 'Earns every turn and moves the economy.',
  'conquest.path.good.union': 'Calls strikes and cashes in by ending them in time.',
  'conquest.path.good.criminal': 'Fast money, with the police close behind.',

  'conquest.path.changeCost': 'Changing costs {{funds}} funds and {{renown}} renown.',
  'conquest.path.startsAt': 'You start at rank {{rank}} thanks to your experience.',
  'conquest.path.changeWait': 'You can change trade from turn {{turn}}.',
  'conquest.path.fading': 'Your fame is slipping: {{renown}} renown every turn.',

  'conquest.action.work.doctor': 'Work a shift at the hospital',
  'conquest.action.work.teacher': 'Teach classes',
  'conquest.action.work.union': 'Tour the local branches',
  'conquest.action.work.journalist': 'Chase a story',
  'conquest.action.work.athlete': 'Play the match',
  'conquest.action.work.influencer': 'Record a collaboration',

  'conquest.signature.worker': 'Reopen a closed factory',
  'conquest.signature.worker.hint':
    'It runs as a cooperative and national unemployment drops a little. Once every {{cooldown}} turns.',
  'conquest.signature.criminal': 'Collect protection money from shops',
  'conquest.signature.criminal.hint':
    'Pays more with more rank, and gets riskier with more heat. Once every {{cooldown}} turns.',
  'conquest.signature.doctor': 'Open a clinic',
  'conquest.signature.doctor.hint': 'The province’s underlying unrest drops for good.',
  'conquest.signature.teacher': 'Open a study centre',
  'conquest.signature.teacher.hint':
    'Adds support for your party every turn, even if you change trade. You can open one per rank.',
  'conquest.signature.union': 'Call a strike',
  'conquest.signature.union.hint':
    'Every turn on strike raises unrest, wears down the governor and improves what you get for ending it.',
  'conquest.signature.union.lift': 'End the strike',
  'conquest.signature.union.liftHint': 'You sign what has been won so far.',
  'conquest.signature.journalist': 'Publish an investigation',
  'conquest.signature.journalist.hint':
    'The governor loses support. If their party runs the country, the government wears down too.',
  'conquest.signature.athlete': 'Play a charity match',
  'conquest.signature.athlete.hint': 'Pays more with more rank. Once every {{cooldown}} turns.',
  'conquest.signature.influencer': 'Go live',
  'conquest.signature.influencer.hint':
    'If you get cancelled, you lose renown and support across the country. More rank means less risk.',
  'conquest.signature.risk.criminal': 'Risk of being reported: {{chance}}%',
  'conquest.signature.risk.union': 'Risk of it breaking this turn: {{chance}}%',
  'conquest.signature.risk.influencer': 'Risk of being cancelled: {{chance}}%',
  'conquest.signature.where': 'Your special action, “{{action}}”, is used from a province on the map.',
  'conquest.signature.locked': 'Rank 1 opens your special action: “{{action}}”.',
  'conquest.strike.running': 'Turns on strike in {{province}}: {{turns}}',
  'conquest.classrooms': 'Study centres open: {{count}}',

  'conquest.error.path_cooldown': 'You have only just started this trade. Give it a few turns.',
  'conquest.error.has_record': 'They do not hire people with a criminal record.',
  'conquest.error.strike_running': 'End the strike you are running first.',
  'conquest.error.signature_cooldown': 'You are still recovering from the last one.',
  'conquest.error.max_classrooms': 'You need more rank, or another province, to open another centre.',
  'conquest.error.bad_target': 'You will not expose your own party or your allies.',
  'conquest.effect.nation': 'Nationwide: {{effects}}',

  'conquest.log.trade': 'Turn {{turn}}: new trade, {{trade}}.',
  'conquest.log.strike.called': 'Turn {{turn}}: you called a strike in {{province}}.',
  'conquest.log.strike.lifted': 'Turn {{turn}}: you ended the strike in {{province}} with a deal.',
  'conquest.log.strike.broken': 'Turn {{turn}}: the strike in {{province}} broke.',
  'conquest.log.expose': 'Turn {{turn}}: your investigation shook the government of {{province}}.',
  'conquest.log.stream.viral': 'Turn {{turn}}: your stream blew up across the country.',
  'conquest.log.stream.cancelled': 'Turn {{turn}}: you got cancelled for what you said live.',

  'conquest.life.title': 'Your life',
  'conquest.life.biography': 'The life of {{name}}',
  'conquest.life.born': 'Started from nothing in {{province}}.',
  'conquest.life.bornPresident': 'Entered the story already as president.',
  'conquest.life.noTrade': 'Never had a trade: politics was their living.',
  'conquest.life.turns': 'Turns {{from}} to {{to}}',
  'conquest.life.rank': 'highest rank {{rank}}',
  'conquest.life.now': 'today',
  'conquest.life.record': 'Has a criminal record: the police, the Army and intelligence are closed.',
  'conquest.life.office': 'Turn {{turn}}: {{office}}.',

  'conquest.card.doctor_outbreak.title': 'Dengue outbreak in {{province}}',
  'conquest.card.doctor_outbreak.body':
    'The emergency room is packed with feverish patients. Neighbours ask who is going to fumigate and nobody answers.',
  'conquest.card.doctor_outbreak.a': 'Go house to house clearing standing water',
  'conquest.card.doctor_outbreak.b': 'Denounce the missing supplies at the door',
  'conquest.card.doctor_walkout.title': 'The residents walk out',
  'conquest.card.doctor_walkout.body':
    'Residents at the hospital in {{province}} earn less than a month’s rent and leave the ward. They look at you.',
  'conquest.card.doctor_walkout.a': 'Hang up your coat and strike with them',
  'conquest.card.doctor_walkout.b': 'Cover the ward on a double shift',
  'conquest.card.doctor_director.title': 'They offer you the hospital',
  'conquest.card.doctor_director.body':
    'The job comes with an office, enemies and a scanner that broke three years ago. Everyone in {{province}} knows you.',
  'conquest.card.doctor_director.a': 'Take over as director',
  'conquest.card.doctor_director.b': 'Keep seeing patients in the barrio',

  'conquest.card.teacher_wages.title': 'The school year will not start',
  'conquest.card.teacher_wages.body':
    'Teachers’ wage talks in {{province}} failed again. The staff room is voting on a strike.',
  'conquest.card.teacher_wages.a': 'Join the strike and pay into the fund',
  'conquest.card.teacher_wages.b': 'Teach anyway, in the square',
  'conquest.card.teacher_roof.title': 'The classroom roof fell in',
  'conquest.card.teacher_roof.body':
    'By sheer luck there were no children inside. The school in {{province}} had asked for repairs since last winter.',
  'conquest.card.teacher_roof.a': 'Gather the parents and fix it',
  'conquest.card.teacher_roof.b': 'Block the road with the desks',
  'conquest.card.teacher_alumni.title': 'A former student wants in',
  'conquest.card.teacher_alumni.body':
    'You taught them to read in {{province}} and now they move half the barrio. They say they would follow you anywhere.',
  'conquest.card.teacher_alumni.a': 'Bring them into your movement',
  'conquest.card.teacher_alumni.b': 'Tell them to find their own way',

  'conquest.card.union_envelope.title': 'An envelope on the table',
  'conquest.card.union_envelope.body':
    'The employers of {{province}} invite you to a barbecue. With the coffee come an envelope and a worse contract.',
  'conquest.card.union_envelope.a': 'Pocket the envelope and sign',
  'conquest.card.union_envelope.b': 'Show the envelope at the assembly',
  'conquest.card.union_rival_list.title': 'A rival slate against you',
  'conquest.card.union_rival_list.body':
    'The young delegates say you have not set foot in a factory for years. The posters are already up in {{province}}.',
  'conquest.card.union_rival_list.a': 'Beat them at the ballot box, plant by plant',
  'conquest.card.union_rival_list.b': 'Hand out posts and close a unity slate',
  'conquest.card.union_general_strike.title': 'A general strike is called',
  'conquest.card.union_general_strike.body':
    'Trains, banks and ports wait for the signal. The Casa Rosada calls you to keep {{province}} out of it.',
  'conquest.card.union_general_strike.a': 'Shut everything down',
  'conquest.card.union_general_strike.b': 'Stay out in exchange for health-fund money',

  'conquest.card.press_folder.title': 'A folder with no sender',
  'conquest.card.press_folder.body':
    'Someone left fake public-works contracts from {{province}} in your newsroom. There is a car outside that will not leave.',
  'conquest.card.press_folder.a': 'Publish everything tonight',
  'conquest.card.press_folder.b': 'Check every page before publishing',
  'conquest.card.press_advertising.title': 'They offer you state advertising',
  'conquest.card.press_advertising.body':
    'The government of {{province}} wants to “support” your show. It only asks you not to mention the dump.',
  'conquest.card.press_advertising.a': 'Take the money and talk about the weather',
  'conquest.card.press_advertising.b': 'Read the offer on air',
  'conquest.card.press_lawsuit.title': 'Sued over a story',
  'conquest.card.press_lawsuit.body':
    'A contractor from {{province}} wants a fortune in damages. Your source is willing to testify.',
  'conquest.card.press_lawsuit.a': 'Pay the lawyers and see it through',
  'conquest.card.press_lawsuit.b': 'Retract and take the story down',

  'conquest.card.sport_injury.title': 'Your knee, right before the final',
  'conquest.card.sport_injury.body':
    'The club doctor tells you to stop. All of {{province}} already has tickets to see you.',
  'conquest.card.sport_injury.a': 'Take the injection and play',
  'conquest.card.sport_injury.b': 'Stop, and cheer from the bench',
  'conquest.card.sport_sponsor.title': 'A betting house wants you',
  'conquest.card.sport_sponsor.body':
    'They offer a pile of money for your face at every bus stop in {{province}}. Schoolchildren already bet on their phones.',
  'conquest.card.sport_sponsor.a': 'Sign and smile for the photo',
  'conquest.card.sport_sponsor.b': 'Say no and explain why',
  'conquest.card.sport_school.title': 'The neighbourhood pitch',
  'conquest.card.sport_school.body':
    'The dirt pitch in {{province}} where you started is about to be sold off. The kids ask for your help.',
  'conquest.card.sport_school.a': 'Buy the land and start a sports school',
  'conquest.card.sport_school.b': 'Lend your name to a raffle',

  'conquest.card.stream_challenge.title': 'The challenge of the moment',
  'conquest.card.stream_challenge.body':
    'Half the country films itself hanging off trains. Your followers in {{province}} demand you do it live.',
  'conquest.card.stream_challenge.a': 'Do it, with a camera on your helmet',
  'conquest.card.stream_challenge.b': 'Make a parody from the couch',
  'conquest.card.stream_old_posts.title': 'Your old posts surfaced',
  'conquest.card.stream_old_posts.body':
    'Someone took the trouble to read everything you wrote at seventeen. {{province}} did not take it well.',
  'conquest.card.stream_old_posts.a': 'Apologise without excuses',
  'conquest.card.stream_old_posts.b': 'Double down',
  'conquest.card.stream_fundraiser.title': 'A live fundraiser',
  'conquest.card.stream_fundraiser.body':
    'Your followers raise money for the evacuees of {{province}}. The account is in your name.',
  'conquest.card.stream_fundraiser.a': 'Add your own money and drive the trucks',
  'conquest.card.stream_fundraiser.b': 'Keep a “production fee”',

  'conquest.card.era_concert_raid.title': 'Raid at the concert',
  'conquest.card.era_concert_raid.body':
    'The music stops, the lights come on and they ask for papers. Three police vans wait outside the club in {{province}}.',
  'conquest.card.era_concert_raid.a': 'Get the kids out through the back door',
  'conquest.card.era_concert_raid.b': 'Show your papers and leave quietly',
  'conquest.card.era_banned_committee.title': 'The party office is still sealed',
  'conquest.card.era_banned_committee.body':
    'The Junta bans political activity, but in {{province}} some people still meet in a bakery.',
  'conquest.card.era_banned_committee.a': 'Offer your home for the meeting',
  'conquest.card.era_banned_committee.b': 'Wait for the ban to be lifted',
  'conquest.card.era_ballot_boxes.title': 'The ballot boxes are in storage',
  'conquest.card.era_ballot_boxes.body':
    'After so many years without a vote, the square in {{province}} wants a date. Men in uniform watch from the corner.',
  'conquest.card.era_ballot_boxes.a': 'Climb on a bench and demand elections now',
  'conquest.card.era_ballot_boxes.b': 'Collect signatures quietly',

  'conquest.card.era_price_tags.title': 'New prices twice a day',
  'conquest.card.era_price_tags.body':
    'The supermarket in {{province}} announces price rises over the loudspeaker. People run between the aisles.',
  'conquest.card.era_price_tags.a': 'Organise a community purchase',
  'conquest.card.era_price_tags.b': 'Fill the warehouse and resell tomorrow',
  'conquest.card.era_payday_run.title': 'Get paid and run',
  'conquest.card.era_payday_run.body':
    'The morning’s wages are worth half by night. In {{province}} there are queues at the money changer and at the co-op.',
  'conquest.card.era_payday_run.a': 'Turn everything into dollars',
  'conquest.card.era_payday_run.b': 'Put the money in the local co-op',
  'conquest.card.era_looting.title': 'Shutters down in {{province}}',
  'conquest.card.era_looting.body':
    'Word spreads that the markets will be looted. Shopkeepers climb onto the roofs and families are hungry.',
  'conquest.card.era_looting.a': 'Set up a soup kitchen before anything happens',
  'conquest.card.era_looting.b': 'Ask for patrol cars on every corner',

  'conquest.card.era_pots_and_pans.title': 'The pots and pans ring out',
  'conquest.card.era_pots_and_pans.body':
    'First a balcony, then the block, then all of {{province}}. Nobody called it and nobody wants to leave.',
  'conquest.card.era_pots_and_pans.a': 'Grab a pan and go down',
  'conquest.card.era_pots_and_pans.b': 'Ask for calm at the neighbourhood assembly',
  'conquest.card.era_barter_club.title': 'The barter club',
  'conquest.card.era_barter_club.body':
    'With savings frozen in the banks, people in {{province}} trade bread for haircuts. They need somewhere to meet.',
  'conquest.card.era_barter_club.a': 'Rent a warehouse and open a branch',
  'conquest.card.era_barter_club.b': 'Go and trade what you do not need',
  'conquest.card.era_provincial_scrip.title': 'Paid in bonds',
  'conquest.card.era_provincial_scrip.body':
    '{{province}} ran out of pesos and pays wages in coloured paper. The corner shop is not sure about taking it.',
  'conquest.card.era_provincial_scrip.a': 'Accept it and keep it moving',
  'conquest.card.era_provincial_scrip.b': 'Demand payment in pesos',

  'conquest.card.era_token.title': 'They want you to launch a coin',
  'conquest.card.era_token.body':
    'Two kids with a laptop want your face on a crypto coin “for {{province}}”. They promise it will climb all night.',
  'conquest.card.era_token.a': 'Promote it and take your cut',
  'conquest.card.era_token.b': 'Warn that it smells like a scam',
  'conquest.card.era_fake_video.title': 'That is not you',
  'conquest.card.era_fake_video.body':
    'An AI-made video shows you insulting all of {{province}}. It is fake and it is very good.',
  'conquest.card.era_fake_video.a': 'Pay for an expert report and show it',
  'conquest.card.era_fake_video.b': 'Answer with a meme',
  'conquest.card.era_riders.title': 'The apps went dark',
  'conquest.card.era_riders.body':
    'Delivery riders in {{province}} left their motorbikes across the avenue. They want insurance and a minimum rate.',
  'conquest.card.era_riders.a': 'Sit on the kerb with them',
  'conquest.card.era_riders.b': 'Buy the coffee and bring in the company',
};
