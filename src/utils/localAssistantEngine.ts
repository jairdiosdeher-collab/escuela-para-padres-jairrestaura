export interface AssistantRecommendation {
  moduleId: string;
  moduleTitle: string;
}

export interface LocalAssistantReply {
  text: string;
  recommendedModules: AssistantRecommendation[];
  reflectionExercise: string;
}

interface TopicRule {
  keywords: string[];
  moduleId: string;
  moduleTitle: string;
  guidance: string;
  exercise: string;
}

const TOPIC_RULES: TopicRule[] = [
  {
    keywords: ['adolescent', 'rebeld', '13', '14', '15', '16', '17', 'cuarto', 'contesta', 'puber'],
    moduleId: 'mod-5',
    moduleTitle: 'Módulo 5: Crianza y educación de adolescentes',
    guidance:
      'La adolescencia es una etapa de transición donde tu hijo o hija busca definir su identidad mientras sigue necesitando tu respaldo y límites claros. Cuando hay silencio o actitud defensiva, suele ayudar bajar el tono interrogatorio, validar su necesidad de espacio y proponer acuerdos concretos donde mayor libertad vaya acompañada de mayor responsabilidad.',
    exercise:
      'Invítale esta semana a compartir 20 minutos de una actividad que él o ella elija (caminar, tomar algo, escuchar música) sin sermones ni correcciones durante ese rato.',
  },
  {
    keywords: ['limite', 'límit', 'regla', 'disciplina', 'obedece', 'berrinche', 'rabieta', 'castig', 'pega'],
    moduleId: 'mod-3',
    moduleTitle: 'Módulo 3: Disciplina con amor y establecimiento de límites',
    guidance:
      'Disciplinar no significa castigar desde el enojo, sino enseñar con firmeza serena y afecto. Las normas funcionan mejor cuando son pocas, se formulan en positivo, se explican con calma antes de la crisis y tienen consecuencias lógicas relacionadas directamente con la conducta.',
    exercise:
      'Elige una sola norma prioritaria esta semana, exprésala con claridad y acuerda con tu hijo la consecuencia lógica respetuosa en caso de incumplimiento.',
  },
  {
    keywords: ['pantall', 'celular', 'teléfono', 'internet', 'videojuego', 'redes', 'tiktok', 'tablet', 'digital'],
    moduleId: 'mod-7',
    moduleTitle: 'Módulo 7: Crianza en la era digital',
    guidance:
      'El acompañamiento digital efectivo combina acuerdos de horarios claros con presencia real. Dos medidas de alto impacto inmediato son proteger la mesa familiar sin pantallas y establecer una estación de carga nocturna fuera de los dormitorios para cuidar el descanso y la seguridad.',
    exercise:
      'Acuerda en familia una hora fija de desconexión nocturna para todos los dispositivos, incluyendo los de los adultos como ejemplo vivo.',
  },
  {
    keywords: ['pareja', 'espos', 'matrimonio', 'esposo', 'esposa', 'pelea', 'discusi', 'divorci', 'desacuerdo'],
    moduleId: 'mod-6',
    moduleTitle: 'Módulo 6: Matrimonio, convivencia y resolución de conflictos',
    guidance:
      'El clima emocional entre los adultos es el techo afectivo bajo el cual crecen los hijos. Cuando surja un desacuerdo sobre crianza o convivencia, protege a los niños evitando discusiones frente a ellos y acuerden pedir una pausa de 20 minutos si la conversación sube de tono.',
    exercise:
      'Conversen hoy en privado durante 15 minutos sin teléfonos: agradezcan un esfuerzo concreto del otro y acuerden una señal respetuosa para pausar discusiones.',
  },
  {
    keywords: ['emocion', 'emoción', 'llora', 'enojo', 'ira', 'miedo', 'ansiedad', 'triste', 'frustr'],
    moduleId: 'mod-4',
    moduleTitle: 'Módulo 4: Inteligencia emocional en la familia',
    guidance:
      'Toda emoción es válida y cumple una función informativa, aunque no toda conducta sea aceptable. Antes de pedir razonamiento a un niño desbordado, necesita co-regulación: un adulto tranquilo que le ayude a respirar, sentirse seguro y poner palabras a lo que siente.',
    exercise:
      'Practica hoy nombrar la emoción antes de corregir: "Veo que estás muy frustrado porque... Vamos a respirar juntos y luego buscamos solución".',
  },
  {
    keywords: ['escuch', 'comunic', 'habla', 'grit', 'mentira', 'confianza'],
    moduleId: 'mod-2',
    moduleTitle: 'Módulo 2: Comunicación y escucha familiar',
    guidance:
      'Para que los hijos cuenten lo difícil, necesitan comprobar que en casa serán escuchados antes de ser juzgados. Cambiar acusaciones ("siempre haces...") por mensajes en primera persona ("cuando pasa esto me preocupa...") reduce las defensas y abre el diálogo.',
    exercise:
      'Haz una pregunta abierta hoy al cenar ("¿Qué fue lo más curioso o difícil de tu día?") y escucha durante dos minutos sin interrumpir ni aconsejar de inmediato.',
  },
  {
    keywords: ['peligro', 'abuso', 'seguridad', 'secreto', 'proteg', 'bullying', 'acoso'],
    moduleId: 'mod-8',
    moduleTitle: 'Módulo 8: Prevención, protección y seguridad familiar',
    guidance:
      'La protección infantil requiere educación preventiva serena y permanente: enseñar el respeto corporal, distinguir entre sorpresas alegres y secretos dañinos que nunca deben guardarse, y garantizar que siempre creeremos y acompañaremos a nuestros hijos cuando pidan ayuda.',
    exercise:
      'Repasen juntos la lista de 5 adultos de confianza a quienes tu hijo puede acudir en casa, en la escuela o en la familia extendida.',
  },
  {
    keywords: ['duelo', 'muerte', 'enferm', 'dinero', 'crisis', 'trabajo', 'separac', 'difícil'],
    moduleId: 'mod-9',
    moduleTitle: 'Módulo 9: Familias que atraviesan situaciones difíciles',
    guidance:
      'En tiempos de prueba, los hijos perciben la tensión aunque nadie la nombre. Explicar la situación con verdad sencilla acorde a su edad, reafirmar que los adultos se están ocupando de resolverla y sostener pequeñas rutinas cotidianas brinda enorme contención.',
    exercise:
      'Mantengan una rutina diaria breve e inamovible (como cenar juntos o despedirse con una bendición) como ancla de seguridad en medio del cambio.',
  },
  {
    keywords: ['fe', 'dios', 'espiritual', 'valor', 'orar', 'perdón', 'legado', 'iglesia'],
    moduleId: 'mod-10',
    moduleTitle: 'Módulo 10: Familia, valores, espiritualidad y fe',
    guidance:
      'Desde la orientación pastoral de JAIRRESTAURA, los valores y la fe cristiana se transmiten con mayor fuerza mediante la coherencia cotidiana: el perdón sincero, la hospitalidad, la gratitud y el trato digno en el hogar, lejos del miedo o la imposición.',
    exercise:
      'Elijan hoy tres valores centrales de su familia y escríbanlos como compromiso compartido en el módulo de Mi Legado o en su Escudo Familiar.',
  },
];

const CRISIS_KEYWORDS = ['suicid', 'autolesi', 'golpe', 'maltrato', 'violencia física', 'abuso sexual', 'matar'];

export function generateLocalAssistantReply(userMessage: string): LocalAssistantReply {
  const lower = userMessage.toLowerCase();

  const hasCrisisSignal = CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
  if (hasCrisisSignal) {
    return {
      text:
        'Gracias por confiar y expresar una situación tan delicada. Es muy importante distinguir que este asistente educativo y pastoral no reemplaza la atención psicológica, médica o de protección infantil profesional.\n\n' +
        'Si existe riesgo físico, violencia o peligro para la integridad de un menor o un adulto, por favor busca de inmediato atención profesional presencial, acude a un centro de salud o comunícate con los servicios de emergencia y líneas de protección familiar de tu localidad. No tienes que enfrentar esto en soledad.',
      recommendedModules: [
        { moduleId: 'mod-8', moduleTitle: 'Módulo 8: Prevención, protección y seguridad familiar' },
        { moduleId: 'mod-9', moduleTitle: 'Módulo 9: Familias que atraviesan situaciones difíciles' },
      ],
      reflectionExercise:
        'Contacta hoy mismo a un profesional de salud mental, médico de confianza o red de protección familiar local para recibir acompañamiento directo.',
    };
  }

  const matched = TOPIC_RULES.filter((rule) =>
    rule.keywords.some((kw) => lower.includes(kw))
  );

  if (matched.length > 0) {
    const primary = matched[0];
    const secondary = matched[1];

    const paragraphs = [
      `Orientación educativa y pastoral JAIRRESTAURA: ${primary.guidance}`,
    ];

    if (secondary) {
      paragraphs.push(`También se relaciona con este punto: ${secondary.guidance}`);
    }

    paragraphs.push(
      'Recuerda: esta orientación es educativa y pastoral; si notas malestar persistente, angustia intensa o síntomas clínicos, acompáñalo con un psicólogo familiar o especialista presencial.'
    );

    return {
      text: paragraphs.join('\n\n'),
      recommendedModules: matched.slice(0, 2).map((m) => ({
        moduleId: m.moduleId,
        moduleTitle: m.moduleTitle,
      })),
      reflectionExercise: primary.exercise,
    };
  }

  return {
    text:
      'Gracias por tu consulta. En la Escuela para Padres – JAIRRESTAURA partimos de un principio fundamental: los hijos no necesitan padres perfectos, sino padres presentes, dispuestos a escuchar, poner límites con amor y reparar cuando se equivocan.\n\n' +
      'Para orientarte de forma más precisa, cuéntame la edad aproximada de tus hijos y qué situación cotidiana desean mejorar (por ejemplo: límites, comunicación, adolescencia, pantallas, pareja o manejo emocional).\n\n' +
      'Nota ética: este espacio ofrece educación familiar y orientación pastoral; no realiza diagnósticos clínicos ni reemplaza la atención psicológica profesional.',
    recommendedModules: [
      { moduleId: 'mod-1', moduleTitle: 'Módulo 1: El arte de ser padres' },
      { moduleId: 'mod-2', moduleTitle: 'Módulo 2: Comunicación y escucha familiar' },
    ],
    reflectionExercise:
      'Antes de corregir hoy una situación en casa, tómate 10 segundos para respirar, escuchar qué hay detrás de la conducta y definir qué deseas enseñar a largo plazo.',
  };
}
