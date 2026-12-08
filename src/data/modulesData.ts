import { CourseModule } from '../types';

export const INITIAL_MODULES: CourseModule[] = [
  {
    id: 'mod-1',
    number: 1,
    title: 'El arte de ser padres',
    subtitle: 'Identidad, vocación familiar y presencia consciente en el hogar',
    category: 'Fundamentos de Crianza',
    objectives: [
      'Comprender la paternidad y maternidad como un proceso de crecimiento continuo, no de perfección.',
      'Diferenciar entre presencia física y presencia emocionalmente disponible.',
      'Reconocer la historia personal de crianza para conservar lo sano y sanar lo necesario.'
    ],
    lessons: [
      {
        id: 'm1-l1',
        title: 'Padres suficientemente buenos: soltar la culpa',
        durationMinutes: 12,
        summary: 'La crianza saludable no exige infalibilidad, sino coherencia, reparación afectiva y amor constante.',
        content: [
          'Muchos padres y madres cargan una culpa silenciosa creyendo que cualquier error dañará de por vida a sus hijos. Desde la psicología del desarrollo (inspirada en conceptos como el cuidado suficientemente bueno de Winnicott), sabemos que los hijos no necesitan padres perfectos, sino padres reales, disponibles y capaces de reparar cuando se equivocan.',
          'Reparar significa reconocer ante un hijo: "Me alteré y te hablé fuerte; lo siento, voy a manejarlo mejor". Ese gesto modela humildad, inteligencia emocional y seguridad vincular.',
          'Desde la orientación pastoral cristiana, la crianza es una mayordomía de amor: acompañar, nutrir y guiar con gracia y verdad, recordando que cada familia tiene su propio ritmo de aprendizaje.'
        ],
        keyPrinciple: 'Los hijos aprenden más de cómo reparamos nuestros errores que de una perfección imposible.'
      },
      {
        id: 'm1-l2',
        title: 'Presencia afectiva en medio de la prisa',
        durationMinutes: 10,
        summary: 'Cómo convertir 15 minutos diarios de atención plena en un ancla emocional duradera.',
        content: [
          'El cansancio laboral y las pantallas compiten por nuestra atención. Estar en la misma habitación no equivale a conectar.',
          'La conexión diaria requiere momentos breves pero sin distracciones: mirar a los ojos, guardar el teléfono, escuchar sin corregir de inmediato y disfrutar del mundo interno de nuestros hijos.'
        ],
        keyPrinciple: 'Diez minutos de escucha sin teléfono valen más que horas de presencia distraída.'
      },
      {
        id: 'm1-l3',
        title: 'Sanar mi propia historia para no repetir heridas',
        durationMinutes: 14,
        summary: 'Revisar el legado recibido de nuestros padres con gratitud y discernimiento.',
        content: [
          'Todos llegamos a la crianza con una mochila invisible: frases que oímos, formas en que nos corrigieron y carencias que vivimos.',
          'Hacer consciente nuestra historia nos permite honrar los valores buenos que recibimos y decidir conscientemente cortar cadenas de gritos, indiferencia o dureza.'
        ],
        keyPrinciple: 'Lo que no se reflexiona tiende a repetirse; lo que se comprende puede transformarse.'
      }
    ],
    caseExample: {
      title: 'La cena apresurada de los martes',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Mateo llega agotado del trabajo y revisa mensajes mientras su hijo Lucas, de 7 años, intenta contarle un dibujo que hizo. Tras tres intentos, Lucas tira los colores y dice: "Nunca me escuchas". Mateo siente frustración y está a punto de castigarlo.',
      analysis: 'La conducta de Lucas no es simple rebeldía, sino una búsqueda de conexión. Si Mateo respira, deja el teléfono boca abajo y dice: "Veo que querías mostrarme algo importante y me distraje. Perdón, ahora te presto toda mi atención", transforma un conflicto en vínculo.'
    },
    practicalExercises: [
      'Establecer 15 minutos diarios de "tiempo exclusivo sin pantallas" con cada hijo esta semana.',
      'Identificar una enseñanza valiosa recibida de tus padres y una práctica que decides mejorar en tu hogar.',
      'Practicar una frase de reparación genuina si en algún momento pierdes la calma.'
    ],
    reflectionQuestions: [
      '¿Qué palabra o gesto de mis padres recuerdo con mayor gratitud y quiero conservar?',
      '¿En qué momento del día suelo estar más cansado y qué necesito ajustar para cuidar mi tono en casa?'
    ],
    quiz: [
      {
        id: 'm1-q1',
        question: '¿Qué fortalece más el vínculo cuando un padre o madre pierde la paciencia y grita sin querer?',
        options: [
          'Fingir que no pasó nada para no perder autoridad.',
          'Acercarse cuando esté calmado, pedir disculpas sinceras y explicar cómo quiere manejarlo mejor.',
          'Castigar al hijo por haber provocado el enojo.'
        ],
        correctIndex: 1,
        explanation: 'La reparación afectiva enseña responsabilidad emocional, humildad y restaura la seguridad en la relación.'
      },
      {
        id: 'm1-q2',
        question: '¿Qué significa la "presencia afectiva"?',
        options: [
          'Comprar todo lo que el hijo pide.',
          'Estar físicamente en casa aunque cada uno esté en su pantalla.',
          'Ofrecer atención plena, mirada, escucha e interés genuino sin distracciones.'
        ],
        correctIndex: 2,
        explanation: 'La conexión real nace de la sintonía emocional y la atención libre de interferencias.'
      }
    ],
    readingRecommendations: [
      { title: 'El cerebro del niño', author: 'Daniel J. Siegel y Tina Payne Bryson', note: 'Guía práctica sobre desarrollo cerebral y conexión emocional.' },
      { title: 'Padres con propósito', author: 'Orientación Pastoral JAIRRESTAURA', note: 'Lectura devocional y formativa sobre el cuidado del hogar.' }
    ],
    familyActivity: {
      title: 'El círculo de gratitud semanal',
      description: 'Reúnanse 15 minutos el fin de semana para agradecer algo específico de cada miembro.',
      steps: [
        'Siéntense en círculo sin televisores ni celulares.',
        'Cada persona menciona una cualidad o gesto que admiró de otro integrante durante la semana.',
        'Cierren con un abrazo grupal o una oración de agradecimiento familiar.'
      ]
    }
  },
  {
    id: 'mod-2',
    number: 2,
    title: 'Comunicación y escucha familiar',
    subtitle: 'Del monólogo correctivo al diálogo que construye confianza',
    category: 'Comunicación y Convivencia',
    objectives: [
      'Identificar los bloqueos más comunes de la comunicación (sermones, burlas, interrupciones).',
      'Aplicar la escucha activa y la validación antes de corregir.',
      'Fomentar un clima seguro donde los hijos puedan contar sus errores sin miedo.'
    ],
    lessons: [
      {
        id: 'm2-l1',
        title: 'Escuchar para comprender, no solo para responder',
        durationMinutes: 11,
        summary: 'Cómo pasar del interrogatorio rápido a preguntas abiertas que invitan a hablar.',
        content: [
          'Cuando preguntamos "¿Cómo te fue?" y recibimos un "Bien", a veces cerramos la conversación por falta de tiempo o exceso de juicio.',
          'Preguntas específicas como "¿Qué fue lo más divertido o lo más difícil de tu día?" abren ventanas al corazón de nuestros hijos.'
        ],
        keyPrinciple: 'Quien se siente escuchado sin ser juzgado vuelve a buscar consejo en casa.'
      },
      {
        id: 'm2-l2',
        title: 'Validar emociones sin aprobar malas conductas',
        durationMinutes: 13,
        summary: 'La diferencia crucial entre aceptar lo que el hijo siente y poner límite a lo que hace.',
        content: [
          'Validar no significa decir "tienes razón en golpear a tu hermano". Significa decir: "Entiendo que estabas muy enojado porque tomó tu juguete, pero en esta casa no nos lastimamos".',
          'Cuando el niño siente que su emoción fue entendida, baja sus defensas y puede escuchar la guía.'
        ],
        keyPrinciple: 'Todas las emociones son válidas; no todas las conductas son aceptables.'
      },
      {
        id: 'm2-l3',
        title: 'El poder del lenguaje en primera persona ("Mensajes Yo")',
        durationMinutes: 10,
        summary: 'Expresar necesidades y límites sin etiquetar ni humillar.',
        content: [
          'En lugar de acusar con etiquetas ("Eres un desordenado e irresponsable"), el mensaje en primera persona describe el hecho y el sentimiento: "Cuando quedan los zapatos en la sala me preocupa que alguien tropiece; necesito que los guardes antes de cenar".'
        ],
        keyPrinciple: 'Corrige la conducta con claridad, nunca la dignidad de la persona.'
      }
    ],
    caseExample: {
      title: 'La nota baja en matemáticas',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Sofía, de 11 años, esconde su examen reprobado por temor al regaño. Su madre lo encuentra en la mochila.',
      analysis: 'Si la madre grita "¡Siempre lo mismo, eres floja!", Sofía aprenderá a mentir mejor. Si respira y dice: "Vi tu examen y me preocupa que te sientas sola con esto. Cuéntame qué parte se te dificultó para buscar solución juntas", promueve honestidad y responsabilidad.'
    },
    practicalExercises: [
      'Sustituir una frase etiquetadora ("siempre eres...") por un "Mensaje Yo" descriptivo.',
      'Practicar 5 minutos de escucha silenciosa resumiendo al final lo que tu hijo quiso expresar.'
    ],
    reflectionQuestions: [
      '¿Qué hace que mis hijos duden antes de contarme un problema?',
      '¿Suelo dar sermones largos cuando en realidad solo necesitan ser escuchados primero?'
    ],
    quiz: [
      {
        id: 'm2-q1',
        question: '¿Cuál es un ejemplo correcto de validación emocional?',
        options: [
          '"No llores por tonterías, ya estás grande."',
          '"Veo que estás muy frustrado porque se rompió tu proyecto; vamos a respirar y ver qué podemos hacer."',
          '"Si sigues llorando te vas a tu cuarto."'
        ],
        correctIndex: 1,
        explanation: 'Nombrar y acoger la emoción calma el sistema nervioso y facilita la búsqueda de soluciones.'
      },
      {
        id: 'm2-q2',
        question: '¿Qué busca el "Mensaje Yo" en la comunicación familiar?',
        options: [
          'Imponer la voluntad del adulto sin dar explicaciones.',
          'Expresar el impacto de una situación concreta sin atacar ni etiquetar al hijo.',
          'Evitar poner reglas para que nadie se moleste.'
        ],
        correctIndex: 1,
        explanation: 'Describe hechos y necesidades con respeto, evitando la escalada defensiva.'
      }
    ],
    readingRecommendations: [
      { title: 'Cómo hablar para que sus hijos le escuchen y cómo escuchar para que le hablen', author: 'Adele Faber y Elaine Mazlish', note: 'Clásico práctico con diálogos concretos.' }
    ],
    familyActivity: {
      title: 'La mesa de las 3 preguntas',
      description: 'Durante una cena familiar, cada integrante responde tres preguntas breves.',
      steps: [
        '1. ¿Qué aprendiste o descubriste hoy?',
        '2. ¿En qué momento sentiste alegría o tranquilidad?',
        '3. ¿En qué te podemos apoyar mañana como familia?'
      ]
    }
  },
  {
    id: 'mod-3',
    number: 3,
    title: 'Disciplina con amor y establecimiento de límites',
    subtitle: 'Firmeza serena y afecto profundo sin violencia ni permisividad',
    category: 'Crianza Respetuosa',
    objectives: [
      'Distinguir entre disciplina formativa, castigo punitivo y permisividad.',
      'Establecer límites claros, predecibles y acordes a la edad.',
      'Aplicar consecuencias naturales y lógicas con respeto.'
    ],
    lessons: [
      {
        id: 'm3-l1',
        title: 'Ni autoritarismo que asusta, ni permisividad que desorienta',
        durationMinutes: 12,
        summary: 'El equilibrio entre calidez afectiva y estructura clara forma hijos seguros.',
        content: [
          'La disciplina proviene de la palabra "discípulo": enseñar y guiar. El castigo busca hacer sufrir para que el niño obedezca por miedo; la disciplina busca enseñar habilidades para la vida.',
          'Los límites son como las barandas de un puente: no existen para encerrar, sino para que el niño camine seguro.'
        ],
        keyPrinciple: 'Amabilidad sin firmeza se vuelve caos; firmeza sin amabilidad se vuelve dureza.'
      },
      {
        id: 'm3-l2',
        title: 'Consecuencias lógicas y acuerdos previos',
        durationMinutes: 13,
        summary: 'Cómo lograr que las normas tengan sentido y no dependan del estado de ánimo del adulto.',
        content: [
          'Una consecuencia lógica está relacionada con la conducta, es respetuosa y fue conocida con anticipación. Ejemplo: si se derrama jugo por jugar en la mesa, la consecuencia lógica es ayudar a limpiar juntos, no prohibir salir todo el mes.'
        ],
        keyPrinciple: 'Las reglas claras protegen la relación porque el límite no es un capricho personal.'
      }
    ],
    caseExample: {
      title: 'El conflicto diario a la hora de dormir',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Cada noche a las 9:00 p.m. hay gritos porque los niños no quieren apagar la televisión.',
      analysis: 'En lugar de repetir la orden diez veces hasta gritar, los padres establecen una rutina visual: cena, cepillado, cuento y descanso, con aviso 10 minutos antes y tono firme pero amable.'
    },
    practicalExercises: [
      'Definir 3 reglas esenciales del hogar en lenguaje positivo ("Caminamos en casa", "Nos hablamos con respeto").',
      'Acordar con tu cónyuge o co-cuidador qué consecuencias lógicas aplicarán ante incumplimientos.'
    ],
    reflectionQuestions: [
      '¿Mis límites dependen de mi cansancio del día o son constantes y predecibles?',
      '¿Qué regla en casa necesita explicarse mejor esta semana?'
    ],
    quiz: [
      {
        id: 'm3-q1',
        question: '¿Cuál es el rasgo principal de una consecuencia lógica saludable?',
        options: [
          'Es inesperada y busca humillar para que aprenda.',
          'Guarda relación directa con la acción, es respetuosa y enseña responsabilidad.',
          'Se aplica solo cuando el adulto está muy molesto.'
        ],
        correctIndex: 1,
        explanation: 'Las consecuencias lógicas educan la responsabilidad sin dañar la autoestima.'
      }
    ],
    readingRecommendations: [
      { title: 'Disciplina sin lágrimas', author: 'Daniel J. Siegel y Tina Payne Bryson', note: 'Estrategias para redirigir conductas conectando primero con la emoción.' }
    ],
    familyActivity: {
      title: 'Cartel de acuerdos del hogar',
      description: 'Redacten juntos 4 compromisos visibles que apliquen tanto para adultos como para hijos.',
      steps: [
        'Escriban los acuerdos en positivo.',
        'Fírmenlos todos los miembros de la familia.',
        'Colóquenlos en un lugar visible como recordatorio amistoso.'
      ]
    }
  },
  {
    id: 'mod-4',
    number: 4,
    title: 'Inteligencia emocional en la familia',
    subtitle: 'Reconocer, nombrar y regular el mundo emocional en casa',
    category: 'Desarrollo Emocional',
    objectives: [
      'Comprender las cinco dimensiones de la inteligencia emocional aplicadas al hogar.',
      'Enseñar a los hijos un vocabulario emocional amplio más allá de "bien" o "mal".',
      'Crear herramientas concretas de calma familiar (rincón de la calma, respiración).'
    ],
    lessons: [
      {
        id: 'm4-l1',
        title: 'El adulto como co-regulador emocional',
        durationMinutes: 12,
        summary: 'Un niño desbordado no puede calmarse solo si el adulto también entra en tormenta.',
        content: [
          'El cerebro infantil aún está desarrollando su corteza prefrontal, encargada del autocontrol. Cuando un niño hace una rabieta, su sistema de alarma está encendido. Necesita que el adulto preste su calma, no que añada más fuego.',
          'Primero calma y seguridad; después conversación y aprendizaje.'
        ],
        keyPrinciple: 'No podemos pedirle a un hijo la autorregulación que nosotros no modelamos.'
      },
      {
        id: 'm4-l2',
        title: 'Alfabetización emocional: nombrar para domesticar',
        durationMinutes: 10,
        summary: 'Diferenciar tristeza, frustración, celos, vergüenza y ansiedad.',
        content: [
          'Cuando ayudamos a un niño a poner palabras a lo que siente ("Parece que sientes frustración porque no salió la torre"), disminuye la intensidad fisiológica de la emoción y aumenta la capacidad de pensar.'
        ],
        keyPrinciple: 'Nombrar lo que sentimos abre la puerta para gestionarlo con sabiduría.'
      }
    ],
    caseExample: {
      title: 'La tormenta después del colegio',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Daniel, de 6 años, llega llorando y lanza su mochila porque perdió su borrador favorito.',
      analysis: 'El borrador es solo el detonante de un día cansado. Acompañarlo con un vaso de agua y un abrazo antes de exigir explicaciones permite que su cuerpo vuelva al equilibrio.'
    },
    practicalExercises: [
      'Crear en casa una "Zona de Calma" (no de castigo) con respiración, agua o un cuaderno para dibujar.',
      'Practicar la respiración 4-4-4 en familia antes de dormir.'
    ],
    reflectionQuestions: [
      '¿Qué emoción me cuesta más aceptar en mis hijos (llanto, rabia, miedo)?',
      '¿Cómo expreso yo mi propio enojo frente a ellos?'
    ],
    quiz: [
      {
        id: 'm4-q1',
        question: '¿Qué es lo primero que necesita un niño durante un desborde emocional intenso?',
        options: [
          'Un sermón inmediato sobre cómo debe comportarse.',
          'Seguridad física y co-regulación tranquila por parte del adulto.',
          'Que lo ignoren por completo hasta que deje de sentir.'
        ],
        correctIndex: 1,
        explanation: 'Solo cuando baja la activación emocional el cerebro está listo para reflexionar y aprender.'
      }
    ],
    readingRecommendations: [
      { title: 'Inteligencia emocional', author: 'Daniel Goleman', note: 'Obra base sobre autoconciencia, autorregulación y empatía.' }
    ],
    familyActivity: {
      title: 'El termómetro de emociones',
      description: 'Dibujen juntos una escala del 1 al 5 para expresar cómo se siente cada uno al llegar a casa.',
      steps: [
        'Asignen un color y una acción de cuidado a cada nivel.',
        'Úsenlo antes de hablar de tareas o responsabilidades.'
      ]
    }
  },
  {
    id: 'mod-5',
    number: 5,
    title: 'Crianza y educación de adolescentes',
    subtitle: 'Acompañar la autonomía, la identidad y el vínculo en una etapa de transición',
    category: 'Etapas del Desarrollo',
    objectives: [
      'Comprender los cambios neurobiológicos y emocionales de la adolescencia.',
      'Pasar del control rígido a la influencia basada en confianza y acuerdos.',
      'Proteger la autoestima y el proyecto de vida adolescente.'
    ],
    lessons: [
      {
        id: 'm5-l1',
        title: 'El cerebro adolescente en remodelación',
        durationMinutes: 14,
        summary: 'Entender la búsqueda de pertenencia, la impulsividad y la necesidad de intimidad sin tomarlo como rechazo personal.',
        content: [
          'Durante la adolescencia ocurre una profunda reorganización cerebral. Los jóvenes buscan definir quiénes son diferenciándose de sus padres, pero siguen necesitando profundamente su respaldo, límites claros y amor incondicional.',
          'El error más común es responder al silencio adolescente con interrogatorios invasivos o críticas constantes.'
        ],
        keyPrinciple: 'El adolescente no necesita padres que sean sus amigos iguales, ni carceleros; necesita guías confiables.'
      },
      {
        id: 'm5-l2',
        title: 'Negociar responsabilidades y libertad progresiva',
        durationMinutes: 12,
        summary: 'Más libertad siempre acompañada de mayor responsabilidad comprobada.',
        content: [
          'A los 13-17 años, las normas funcionan mejor cuando se dialogan el "para qué" y se construyen acuerdos de horarios, salidas y deberes con consecuencias claras.'
        ],
        keyPrinciple: 'La autonomía sana se entrena con confianza graduada y acompañamiento cercano.'
      }
    ],
    caseExample: {
      title: 'La puerta cerrada del dormitorio',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Valeria, de 15 años, pasa horas en su habitación y responde con monosílabos. Su padre siente que perdió su cariño.',
      analysis: 'Invitarla a una actividad compartida de bajo conflicto (un café, escuchar su música en el auto) abre espacios espontáneos sin presión frontal.'
    },
    practicalExercises: [
      'Invitar a tu hijo adolescente a una salida breve donde el único objetivo sea disfrutar sin sermones.',
      'Revisar una norma familiar y preguntar su opinión para construir un acuerdo mutuo.'
    ],
    reflectionQuestions: [
      '¿Qué cosas buenas admiro hoy en la personalidad de mi hijo o hija adolescente?',
      '¿Estoy escuchando sus intereses aunque sean distintos a los míos?'
    ],
    quiz: [
      {
        id: 'm5-q1',
        question: '¿Qué actitud fortalece más la relación con un adolescente?',
        options: [
          'Revisar a escondidas todas sus cosas para mantener el control.',
          'Mantener límites claros explicando su propósito, respetar su privacidad razonable y mostrar interés genuino en su mundo.',
          'Retirar todas las reglas para evitar discusiones.'
        ],
        correctIndex: 1,
        explanation: 'Combinar estructura clara con respeto y disponibilidad emocional protege la confianza.'
      }
    ],
    readingRecommendations: [
      { title: 'Tormenta cerebral', author: 'Daniel J. Siegel', note: 'Desmonta mitos sobre el cerebro adolescente y ofrece claves de vínculo.' }
    ],
    familyActivity: {
      title: 'Cita individual uno a uno',
      description: 'Dedicar 45 minutos este mes a una actividad elegida por el adolescente.',
      steps: [
        'Deja que elija el lugar o actividad.',
        'Escucha con curiosidad y evita dar consejos no solicitados durante la salida.'
      ]
    }
  },
  {
    id: 'mod-6',
    number: 6,
    title: 'Matrimonio, convivencia y resolución de conflictos',
    subtitle: 'El cuidado de la pareja como cimiento emocional del hogar',
    category: 'Matrimonio y Pareja',
    objectives: [
      'Reconocer que la salud del matrimonio o pareja impacta directamente en la seguridad de los hijos.',
      'Aprender técnicas de negociación y pausa antes de herirse en discusiones.',
      'Cultivar el perdón, la ternura y el proyecto común.'
    ],
    lessons: [
      {
        id: 'm6-l1',
        title: 'Discutir sin destruir: los cuatro jinetes a evitar',
        durationMinutes: 13,
        summary: 'Evitar la crítica destructiva, el desprecio, la actitud defensiva y la ley del hielo.',
        content: [
          'Las investigaciones del psicólogo John Gottman muestran que todas las parejas tienen diferencias; lo determinante es cómo las abordan. El desprecio (sarcasmo, burla, superioridad) erosiona el respeto.',
          'Pedir un "tiempo fuera de 20 minutos" cuando la conversación sube de tono protege el vínculo para retomar el diálogo con respeto.'
        ],
        keyPrinciple: 'El problema está enfrente de nosotros, no somos enemigos el uno del otro.'
      },
      {
        id: 'm6-l2',
        title: 'Unidad de criterio frente a los hijos',
        durationMinutes: 11,
        summary: 'No desautorizarse delante de los niños y conversar diferencias de crianza en privado.',
        content: [
          'Cuando mamá dice sí y papá dice no frente a los hijos, se genera inseguridad y triangulación. Las diferencias pedagógicas se dialogan en privado para presentar un frente amoroso y coherente.'
        ],
        keyPrinciple: 'Los hijos descansan cuando ven respeto y equipo entre quienes los cuidan.'
      }
    ],
    caseExample: {
      title: 'Desacuerdo por los permisos del fin de semana',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Frente a sus hijos, una pareja comienza a reprocharse quién es demasiado blando o demasiado estricto.',
      analysis: 'Acordar una frase puente ("Vamos a conversarlo un momento tu mamá y yo y te respondemos en 5 minutos") protege a los hijos y preserva el respeto de la pareja.'
    },
    practicalExercises: [
      'Acordar una señal respetuosa de "pausa" para detener discusiones acaloradas.',
      'Planificar un espacio semanal de conversación de pareja donde no solo se hable de cuentas o problemas.'
    ],
    reflectionQuestions: [
      '¿Qué necesita hoy mi cónyuge o compañero de crianza para sentirse valorado y apoyado?',
      '¿Qué tema recurrente podemos abordar con calma esta semana?'
    ],
    quiz: [
      {
        id: 'm6-q1',
        question: '¿Qué hacer si surge un desacuerdo sobre una regla frente a los hijos?',
        options: [
          'Discutir ahí mismo para demostrar quién tiene la razón.',
          'Posponer la decisión brevemente, dialogar en privado y dar una respuesta unificada.',
          'Dejar que el hijo decida qué padre tiene razón.'
        ],
        correctIndex: 1,
        explanation: 'Conversar en privado evita que los hijos queden atrapados en medio del conflicto adulto.'
      }
    ],
    readingRecommendations: [
      { title: 'Siete reglas de oro para vivir en pareja', author: 'John Gottman', note: 'Principios prácticos sobre amistad conyugal y manejo del conflicto.' }
    ],
    familyActivity: {
      title: 'Acuerdo de cuidado mutuo',
      description: 'Espacio de 20 minutos para que la pareja o los cuidadores principales revisen cargas y gratitudes.',
      steps: [
        'Agradezcan dos esfuerzos concretos de la semana.',
        'Redistribuyan una tarea pesada para aliviar el cansancio mutuo.'
      ]
    }
  },
  {
    id: 'mod-7',
    number: 7,
    title: 'Crianza en la era digital',
    subtitle: 'Acompañamiento, criterio ético y equilibrio frente a pantallas y redes',
    category: 'Entorno Digital',
    objectives: [
      'Establecer hábitos digitales saludables según la edad del menor.',
      'Acompañar el uso de internet desde la educación y la prevención, no solo desde la prohibición.',
      'Proteger el sueño, la privacidad digital y el diálogo cara a cara.'
    ],
    lessons: [
      {
        id: 'm7-l1',
        title: 'Zonas y horarios libres de pantallas en el hogar',
        durationMinutes: 11,
        summary: 'Proteger la mesa familiar y el descanso nocturno para toda la familia, incluidos los adultos.',
        content: [
          'La luz azul y la sobreestimulación nocturna afectan seriamente el sueño infantil y adolescente. Dejar los dispositivos cargando fuera del dormitorio es una de las medidas más protectoras.',
          'Los adultos somos el primer modelo digital: si revisamos el celular en la mesa, será incoherente pedir lo contrario.'
        ],
        keyPrinciple: 'La tecnología es una buena herramienta, pero un mal sustituto de la presencia humana.'
      },
      {
        id: 'm7-l2',
        title: 'Ciudadanía digital y prevención de riesgos en línea',
        durationMinutes: 13,
        summary: 'Hablar con claridad sobre privacidad, huella digital, ciberacoso y contenido inapropiado.',
        content: [
          'Más que espiar en secreto, conviene educar con transparencia: qué no se comparte nunca (dirección, colegio, fotos íntimas), cómo bloquear perfiles sospechosos y la certeza de que ante cualquier chantaje o incomodidad deben acudir de inmediato a sus padres sin miedo a ser culpados.'
        ],
        keyPrinciple: 'La confianza en casa es el mejor filtro de seguridad digital.'
      }
    ],
    caseExample: {
      title: 'El grupo de chat escolar y las burlas',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Tomás, de 12 años, muestra un mensaje donde otros compañeros se burlan de un niño en un chat grupal.',
      analysis: 'Es una oportunidad valiosa para reforzar empatía digital: no reenviar burlas, apoyar al compañero afectado y fortalecer el criterio ético en redes.'
    },
    practicalExercises: [
      'Crear una estación de carga nocturna fuera de los dormitorios para todos los celulares.',
      'Revisar juntos las configuraciones de privacidad de las aplicaciones que usan los hijos.'
    ],
    reflectionQuestions: [
      '¿Qué ejemplo digital doy yo cuando estoy en casa con mi familia?',
      '¿Saben mis hijos qué hacer si un desconocido les escribe o ven algo que los incomoda?'
    ],
    quiz: [
      {
        id: 'm7-q1',
        question: '¿Cuál es la medida más efectiva para proteger el descanso y la seguridad nocturna digital?',
        options: [
          'Permitir que duerman con el celular bajo la almohada.',
          'Establecer una hora de apagado y dejar los dispositivos cargando en un espacio común fuera del dormitorio.',
          'Prohibir hablar sobre internet.'
        ],
        correctIndex: 1,
        explanation: 'Retirar pantallas del dormitorio mejora el sueño y previene usos nocturnos sin supervisión.'
      }
    ],
    readingRecommendations: [
      { title: 'Educar en el mundo digital', author: 'Guía Pedagógica JAIRRESTAURA', note: 'Pautas prácticas por edades para familias.' }
    ],
    familyActivity: {
      title: 'Domingo analógico de dos horas',
      description: 'Elegir dos horas sin dispositivos para jugar juegos de mesa, cocinar o caminar juntos.',
      steps: [
        'Guardar todos los teléfonos en una cesta.',
        'Elegir una actividad manual o juego compartido.'
      ]
    }
  },
  {
    id: 'mod-8',
    number: 8,
    title: 'Prevención, protección y seguridad familiar',
    subtitle: 'Cuidado integral de la niñez, límites corporales y detección temprana',
    category: 'Protección y Cuidado',
    objectives: [
      'Enseñar educación preventiva sobre el cuidado del cuerpo y los secretos seguros vs. inseguros.',
      'Identificar señales de alerta emocional, escolar o relacional.',
      'Fortalecer redes de apoyo seguras y saber cuándo acudir a profesionales.'
    ],
    lessons: [
      {
        id: 'm8-l1',
        title: 'Secretos buenos y secretos que no se guardan',
        durationMinutes: 12,
        summary: 'Dotar a niños y niñas de lenguaje claro para proteger su integridad.',
        content: [
          'Desde temprana edad debemos enseñar con naturalidad y sin miedo: "Tu cuerpo es tuyo y merece respeto. Nadie puede tocar tus partes privadas ni pedirte que guardes un secreto que te haga sentir incómodo, asustado o confundido".',
          'Diferenciar entre una sorpresa alegre (un regalo de cumpleaños) y un secreto dañino protege enormemente a los menores.'
        ],
        keyPrinciple: 'Creerle al niño y agradecerle cuando habla salva vidas y dignidad.'
      },
      {
        id: 'm8-l2',
        title: 'Señales de alerta y búsqueda de ayuda oportuna',
        durationMinutes: 11,
        summary: 'Cambios bruscos en el sueño, aislamiento o rendimiento escolar merecen atención amorosa.',
        content: [
          'Acompañar responsablemente también significa saber cuándo pedir ayuda a psicólogos infantiles, pediatras, orientadores escolares o redes comunitarias confiables.'
        ],
        keyPrinciple: 'Pedir apoyo profesional a tiempo es un acto de amor y responsabilidad.'
      }
    ],
    caseExample: {
      title: 'El cambio repentino antes de ir a entrenar',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Un niño que amaba su clase deportiva comienza a inventar dolores de estómago cada vez que debe asistir.',
      analysis: 'En lugar de obligarlo sin indagar, los padres conversan con suavidad sobre si algo o alguien lo hace sentir incómodo o amenazado, revisan el entorno y observan señales.'
    },
    practicalExercises: [
      'Conversar con los hijos sobre la lista de "5 adultos de confianza" a quienes siempre pueden acudir.',
      'Tener a mano teléfonos de emergencia locales y orientación profesional.'
    ],
    reflectionQuestions: [
      '¿He hablado con claridad y calma con mis hijos sobre el respeto corporal y los límites?',
      '¿Saben mis hijos que nunca serán culpados si cuentan algo difícil?'
    ],
    quiz: [
      {
        id: 'm8-q1',
        question: '¿Cómo debemos explicar a los niños el tema de los secretos?',
        options: [
          'Que todos los secretos deben guardarse siempre por lealtad.',
          'Que las sorpresas alegres se revelan pronto, pero ningún secreto que cause miedo, daño o incomodidad debe guardarse.',
          'No hablar del tema para no preocuparlos.'
        ],
        correctIndex: 1,
        explanation: 'Diferenciar sorpresas de secretos inseguros empodera al menor para pedir ayuda.'
      }
    ],
    readingRecommendations: [
      { title: 'Proteger con amor y verdad', author: 'Manual de Prevención Familiar JAIRRESTAURA', note: 'Criterios claros para padres y cuidadores.' }
    ],
    familyActivity: {
      title: 'Nuestra red de apoyo segura',
      description: 'Dibujar la mano de la confianza con 5 adultos seguros a quienes acudir ante cualquier dificultad.',
      steps: [
        'Dibujen el contorno de la mano del niño en una hoja.',
        'Escriban en cada dedo el nombre de un adulto confiable.'
      ]
    }
  },
  {
    id: 'mod-9',
    number: 9,
    title: 'Familias que atraviesan situaciones difíciles',
    subtitle: 'Resiliencia, duelo, crisis económicas, cambios y esperanza en tiempos de prueba',
    category: 'Resiliencia Familiar',
    objectives: [
      'Acompañar a los hijos durante duelos, separaciones, enfermedades o crisis económicas con verdad acorde a su edad.',
      'Evitar que los menores carguen responsabilidades emocionales de los adultos.',
      'Construir resiliencia comunitaria y esperanza práctica.'
    ],
    lessons: [
      {
        id: 'm9-l1',
        title: 'Hablar con verdad y ternura en medio de la crisis',
        durationMinutes: 13,
        summary: 'Los niños perciben la tensión aunque no se les explique; dar palabras sencillas reduce la angustia.',
        content: [
          'Cuando la familia enfrenta pérdida de empleo, enfermedad o duelo, ocultar por completo lo que ocurre deja a los niños imaginando escenarios peores o sintiéndose culpables.',
          'La clave es decir la verdad necesaria según la edad, asegurando: "Estamos pasando un momento difícil, los adultos nos estamos ocupando de resolverlo, y tú sigues siendo cuidado y amado".'
        ],
        keyPrinciple: 'La verdad dosificada con amor da más paz que el silencio lleno de tensión.'
      },
      {
        id: 'm9-l2',
        title: 'El arte de sostenerse unos a otros sin perder la esperanza',
        durationMinutes: 12,
        summary: 'Pequeñas rutinas cotidianas que devuelven estabilidad cuando todo parece cambiar.',
        content: [
          'Mantener horarios básicos de comida, descanso, escucha y fe ofrece anclas de estabilidad en medio de la incertidumbre. También es vital recordar que el dolor no invalida la necesidad de ayuda profesional cuando el duelo se vuelve abrumador.'
        ],
        keyPrinciple: 'Las crisis no definen el final de una familia; pueden revelar su capacidad de cuidado mutuo.'
      }
    ],
    caseExample: {
      title: 'Reajuste económico en el hogar',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Tras la pérdida de un empleo, los padres sienten vergüenza y responden con irritabilidad cuando sus hijos piden cosas.',
      analysis: 'Reunir a la familia para explicar con serenidad que durante unos meses habrá prioridades nuevas ("vamos a cuidarnos en equipo") convierte la tensión en solidaridad.'
    },
    practicalExercises: [
      'Identificar una rutina sencilla que puedan mantener estable en tiempos de cambio.',
      'Escribir una carta o lista de recursos y personas que apoyan a la familia.'
    ],
    reflectionQuestions: [
      '¿Estoy cargando en mis hijos preocupaciones que corresponden solo a los adultos?',
      '¿Qué fortaleza ha demostrado mi familia en pruebas pasadas?'
    ],
    quiz: [
      {
        id: 'm9-q1',
        question: '¿Qué es recomendable al comunicar una crisis familiar a niños pequeños?',
        options: [
          'Contarles todos los detalles angustiantes para que se preparen.',
          'Explicar con sencillez y honestidad acorde a su edad, reafirmando que los adultos se están haciendo cargo y que no están solos.',
          'No decir nada y enojarse si preguntan.'
        ],
        correctIndex: 1,
        explanation: 'La claridad serena evita fantasías de culpa y transmite contención emocional.'
      }
    ],
    readingRecommendations: [
      { title: 'Resiliencia familiar', author: 'Froma Walsh', note: 'Cómo las familias superan adversidades fortaleciendo sus vínculos.' }
    ],
    familyActivity: {
      title: 'El frasco de la esperanza',
      description: 'Escribir en papelitos momentos difíciles superados o motivos de aliento para leer juntos.',
      steps: [
        'Cada miembro escribe una palabra de ánimo o recuerdo feliz.',
        'Léanlo cuando alguien en casa tenga un día difícil.'
      ]
    }
  },
  {
    id: 'mod-10',
    number: 10,
    title: 'Familia, valores, espiritualidad y fe',
    subtitle: 'Sentido de vida, coherencia ética y legado espiritual entre generaciones',
    category: 'Valores y Legado',
    objectives: [
      'Integrar los valores éticos y la fe cristiana como fuente de amor, servicio y paz, no de imposición.',
      'Cultivar la gratitud, el perdón y la compasión en la vida cotidiana.',
      'Proyectar un legado familiar consciente para hijos y nietos.'
    ],
    lessons: [
      {
        id: 'm10-l1',
        title: 'Valores que se viven antes de predicarse',
        durationMinutes: 12,
        summary: 'La coherencia diaria entre lo que creemos y cómo tratamos a nuestra familia.',
        content: [
          'La espiritualidad familiar saludable se nota en el tono de voz, la generosidad con el necesitado, el perdón sincero y el trato digno en casa.',
          'Desde la visión pastoral de JAIRRESTAURA, la fe no es un instrumento de miedo ni culpa, sino una raíz viva que nutre la esperanza, el propósito y la restauración de los vínculos.'
        ],
        keyPrinciple: 'Los valores más duraderos son los que nuestros hijos ven practicados en lo cotidiano.'
      },
      {
        id: 'm10-l2',
        title: 'Construir un legado que trascienda generaciones',
        durationMinutes: 13,
        summary: 'Conectar la historia pasada con las decisiones presentes y las futuras generaciones.',
        content: [
          'Cada palabra de bendición, cada comida compartida, cada historia contada sobre los abuelos y cada perdón otorgado siembra semillas para quienes vendrán después de nosotros.'
        ],
        keyPrinciple: 'Formar padres es transformar generaciones desde el corazón del hogar.'
      }
    ],
    caseExample: {
      title: 'De la rutina vacía al propósito compartido',
      disclaimer: 'Ejemplo ilustrativo ficticio con fines pedagógicos.',
      scenario: 'Una familia siente que sus semanas se reducen a trabajar, estudiar y dormir sin sentido compartido.',
      analysis: 'Al iniciar un pequeño gesto semanal de servicio comunitario o gratitud espiritual en casa, la familia recupera propósito y unión.'
    },
    practicalExercises: [
      'Definir los 3 valores irrenunciables que representan a tu hogar.',
      'Escribir tu primera carta en el módulo "Mi Legado" dirigida a tus hijos o futuras generaciones.'
    ],
    reflectionQuestions: [
      '¿Qué legado espiritual y humano deseo que recuerden de mí dentro de veinte años?',
      '¿Cómo reflejan mis acciones diarias los valores que digo profesar?'
    ],
    quiz: [
      {
        id: 'm10-q1',
        question: '¿Cómo se transmiten de forma más duradera los valores y la fe en el hogar?',
        options: [
          'Mediante discursos largos aunque no se practiquen en casa.',
          'A través de la coherencia cotidiana, el trato amoroso, el perdón y el ejemplo vivo.',
          'Exigiendo obediencia ciega sin espacio para preguntas.'
        ],
        correctIndex: 1,
        explanation: 'La coherencia afectiva y ética hace creíbles y atractivos los valores familiares.'
      }
    ],
    readingRecommendations: [
      { title: 'El legado del hogar', author: 'Pastor Psicólogo Jair Hernández (JAIRRESTAURA)', note: 'Reflexiones sobre fe, familia y restauración generacional.' }
    ],
    familyActivity: {
      title: 'Declaración de valores familiares',
      description: 'Redacten una frase breve que resuma quiénes quieren ser como familia.',
      steps: [
        'Elijan 3 valores esenciales (ej. respeto, gratitud, fe).',
        'Conviértanlos en un lema para su escudo familiar en el taller de Heráldica.'
      ]
    }
  }
];
