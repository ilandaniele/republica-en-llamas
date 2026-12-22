/** Answers to the classic cards when they reach Conquest as national news, in order A and B. */
const ANSWERS_ES: Record<string, readonly [string, string]> = {
  eco_001: ['Organizar compras comunitarias', 'Culpar al gobierno en la radio'],
  eco_002: ['Exigir que contraten gente de acá', 'Ofrecerte de intermediario'],
  eco_003: ['Acompañar a los ahorristas en la puerta', 'Pedir calma a los vecinos'],
  eco_007: ['Armar un curso gratis de programación', 'Cobrar por presentarles inversores'],
  arg_005: ['Explicar en la tele a quién le pega', 'Comprar dólares antes que todos'],
  arg_008: ['Sumarte al corte', 'Negociar que liberen un carril'],
  pol_001: ['Presentar la denuncia', 'Guardarte lo que sabés, por un precio'],
  pol_002: ['Parar vos también', 'Abrir igual'],
  pol_005: ['Marchar con la familia', 'Juntar firmas para pedir justicia'],
  pol_006: ['Bancar el reclamo y poner para el fondo de huelga', 'Proponer un aumento en cuotas'],
  pol_007: ['Pedir que se vayan todos', 'Llamar a un acuerdo'],
  soc_001: ['Marchar en primera fila', 'Repartir agua y acompañar a los heridos'],
  soc_002: ['Dar apoyo escolar en el club', 'Bancar la huelga en el portón'],
  soc_003: ['Traer mercadería en camioneta', 'Denunciar a los acaparadores'],
  soc_004: ['Juntar insumos para la guardia', 'Filmar los pasillos y publicarlo'],
  soc_006: ['Armar una red de vecinos', 'Pedir mano dura'],
  int_006: ['Defender al país en la tele', 'Buscar un comprador por otro lado'],
  int_007: ['Pedir que algo quede en los pueblos', 'Meterte en el negocio'],
  new_001: ['Llevar fardos y agua al campo', 'Pedir la emergencia agropecuaria'],
  new_002: ['Prestar tu grupo electrógeno', 'Cortar la calle con los vecinos'],
  new_004: ['Contar que a vos también te seguían', 'Cambiar de teléfono y callarte'],
  new_005: ['Acompañar a las comunidades', 'Reclamar regalías para la provincia'],
  new_007: ['Llevarles comida a la ruta', 'Pedir que dejen pasar los remedios'],
  new_008: ['Ayudar a frenar un desalojo', 'Armar un registro de alquileres justos'],
  new_010: ['Salir en lancha a evacuar', 'Juntar colchones y frazadas'],
  scn_004: ['Conseguirles los remedios', 'Marchar con los jubilados el miércoles'],
  law_007: ['Ir a la plaza con los gremios', 'Reunirte con los industriales'],
};

const ANSWERS_EN: Record<string, readonly [string, string]> = {
  eco_001: ['Organise neighbourhood bulk buying', 'Blame the government on the radio'],
  eco_002: ['Demand they hire local people', 'Offer yourself as the go-between'],
  eco_003: ['Stand with the savers at the door', 'Ask the neighbours to stay calm'],
  eco_007: ['Set up a free coding course', 'Charge for introducing investors'],
  arg_005: ['Explain on TV who gets hurt', 'Buy dollars before everyone else'],
  arg_008: ['Join the roadblock', 'Negotiate to open one lane'],
  pol_001: ['File the complaint', 'Keep what you know quiet, for a price'],
  pol_002: ['Go on strike too', 'Open anyway'],
  pol_005: ['March with the family', 'Collect signatures demanding justice'],
  pol_006: ['Back the claim and chip in to the strike fund', 'Propose a raise in instalments'],
  pol_007: ['Demand that they all go', 'Call for an agreement'],
  soc_001: ['March in the front row', 'Hand out water and help the injured'],
  soc_002: ['Run tutoring at the club', 'Back the strike at the school gate'],
  soc_003: ['Bring in food by van', 'Expose the hoarders'],
  soc_004: ['Collect supplies for the emergency room', 'Film the corridors and post it'],
  soc_006: ['Set up a neighbours’ network', 'Call for a crackdown'],
  int_006: ['Defend the country on TV', 'Find a buyer somewhere else'],
  int_007: ['Ask for the towns to get a share', 'Get into the business'],
  new_001: ['Take hay and water to the farms', 'Demand a farming emergency'],
  new_002: ['Lend your generator', 'Block the street with the neighbours'],
  new_004: ['Say that they were following you too', 'Change phones and keep quiet'],
  new_005: ['Stand with the communities', 'Claim royalties for the province'],
  new_007: ['Take them food on the road', 'Ask them to let medicine through'],
  new_008: ['Help stop an eviction', 'Set up a register of fair rents'],
  new_010: ['Go out by boat to evacuate people', 'Collect mattresses and blankets'],
  scn_004: ['Get them their medicine', 'March with the pensioners on Wednesday'],
  law_007: ['Go to the square with the unions', 'Meet the industrialists'],
};

/** Adds the news cards: headline and body come from the classic card, the answers from the table. */
const withNews =
  (answers: typeof ANSWERS_ES) =>
  (texts: Record<string, string>): Record<string, string> => {
    const news = Object.entries(answers).flatMap(([classicId, [a, b]]) => {
      const key = `conquest.card.news_${classicId}`;
      return [
        [`${key}.title`, texts[`event.${classicId}.title`]!],
        [`${key}.body`, texts[`event.${classicId}.body`]!],
        [`${key}.a`, a],
        [`${key}.b`, b],
      ];
    });
    return { ...texts, ...Object.fromEntries(news) };
  };

export const withNewsEs = withNews(ANSWERS_ES);
export const withNewsEn = withNews(ANSWERS_EN);
