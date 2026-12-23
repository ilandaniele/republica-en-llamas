export const CAREER_TOPICS = {
  mayor: [
    [
      'streets',
      'Calles y desagües',
      'Streets and drains',
      'Los barrios reclaman reparar las calles y prevenir anegamientos. El municipio tiene fondos limitados.',
      'Residents demand street repairs and drainage. Municipal funds are limited.',
    ],
    [
      'waste',
      'Recolección en conflicto',
      'Waste collection dispute',
      'El servicio de residuos está interrumpido. Vecinos y trabajadores esperan una solución del municipio.',
      'Waste collection is interrupted. Residents and workers expect a municipal solution.',
    ],
    [
      'clinic',
      'El centro de salud',
      'The local clinic',
      'El centro de salud barrial necesita personal y equipamiento. Tenés que organizar su ampliación.',
      'The neighborhood clinic needs staff and equipment. You must organize its expansion.',
    ],
    [
      'contract',
      'La licitación municipal',
      'The municipal tender',
      'Vence un contrato de obras. El concejo deliberante pide explicaciones sobre costos y controles.',
      'A works contract expires. The local council asks about costs and oversight.',
    ],
  ],
  governor: [
    [
      'funds',
      'Fondos para los municipios',
      'Municipal funding',
      'Los intendentes reclaman recursos provinciales. Debés coordinar obras sin vaciar la caja provincial.',
      'Mayors demand provincial resources. Coordinate public works without exhausting the provincial budget.',
    ],
    [
      'schools',
      'El ciclo lectivo',
      'The school year',
      'Docentes y familias exigen mejoras en las escuelas. El conflicto requiere gestión y acuerdos provinciales.',
      'Teachers and families demand better schools. The dispute needs provincial management and agreements.',
    ],
    [
      'hospitals',
      'La red de hospitales',
      'The hospital network',
      'Los hospitales provinciales necesitan coordinación, insumos y personal. Las demandas superan los recursos disponibles.',
      'Provincial hospitals need coordination, supplies and staff. Demand exceeds available resources.',
    ],
    [
      'roads',
      'Rutas provinciales',
      'Provincial roads',
      'Las localidades del interior reclaman conectividad. La legislatura provincial discute cómo financiar el plan.',
      'Inland towns demand better connections. The provincial legislature debates funding.',
    ],
  ],
  minister: [
    [
      'program',
      'Un programa nacional',
      'A national program',
      'El gabinete te encarga coordinar un programa con alcance federal. Tenés que demostrar capacidad de ejecución.',
      'The cabinet tasks you with coordinating a nationwide program. You must demonstrate execution.',
    ],
    [
      'cabinet',
      'El acuerdo de gabinete',
      'The cabinet agreement',
      'Otras áreas del gobierno disputan recursos y responsabilidades. Tu programa necesita respaldo político.',
      'Other departments dispute resources and responsibilities. Your program needs political support.',
    ],
    [
      'provinces',
      'La mesa federal',
      'The federal talks',
      'Los gobernadores piden adaptar el programa a cada provincia. El acuerdo puede ampliar tu proyección nacional.',
      'Governors want the program adapted to each province. An agreement could raise your national profile.',
    ],
    [
      'oversight',
      'Rendir cuentas',
      'Public accountability',
      'La comisión de seguimiento exige resultados y control del gasto. Tu candidatura dependerá de tu credibilidad.',
      'The oversight committee demands results and spending controls. Your candidacy depends on credibility.',
    ],
  ],
} as const;

export const CAREER_ACTIONS = [
  ['Ejecutar con fondos propios', 'Deliver using available funds'],
  ['Acordar la implementación con otros sectores', 'Negotiate implementation with other groups'],
  ['Auditar gastos y recuperar recursos', 'Audit spending and recover funds'],
  ['Repartir cargos para imponer el proyecto', 'Trade appointments to impose the project'],
] as const;
