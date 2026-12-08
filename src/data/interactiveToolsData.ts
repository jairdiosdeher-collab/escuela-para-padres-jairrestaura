export interface ConversationNode {
  id: string;
  childStatement: string;
  emotionLabel: string;
  choices: {
    label: string;
    style: 'Autoritario' | 'Permisivo' | 'Empático y Firme';
    childReaction: string;
    pedagogicalFeedback: string;
    nextTip: string;
  }[];
}

export interface ConversationScenario {
  id: string;
  title: string;
  ageGroup: string;
  context: string;
  node: ConversationNode;
}

export const CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: 'sim-1',
    title: 'El celular a la hora de la cena',
    ageGroup: 'Adolescente (14 años)',
    context: 'Toda la familia está sentada para cenar, pero tu hijo/a sigue escribiendo en su teléfono con audífonos puestos.',
    node: {
      id: 'n1',
      childStatement: '"¡Ay, ya voy! Solo estoy terminando un mensaje súper importante con mis amigos, no exageren."',
      emotionLabel: 'Defensivo y absorbido por el grupo',
      choices: [
        {
          label: '"¡Dame ese teléfono ahora mismo o te quedas sin salidas todo el mes!"',
          style: 'Autoritario',
          childReaction: 'Cierra los ojos con rabia, tira el tenedor y se levanta de la mesa en silencio.',
          pedagogicalFeedback: 'La amenaza desproporcionada genera lucha de poder y rompe la convivencia de la mesa.',
          nextTip: 'El límite puede ser igual de firme sin gritos ni amenazas excesivas.'
        },
        {
          label: '"Bueno, está bien, termina tranquilo mientras cenamos nosotros."',
          style: 'Permisivo',
          childReaction: 'Sigue en el teléfono otros 25 minutos y apenas prueba bocado ni conversa con la familia.',
          pedagogicalFeedback: 'Ceder por evitar molestia debilita el valor del encuentro familiar y confunde las normas.',
          nextTip: 'La amabilidad necesita acompañarse de constancia en los acuerdos.'
        },
        {
          label: '"Entiendo que tu chat es importante para ti. En esta mesa cenamos sin pantallas; tienes dos minutos para despedirte y guardarlo."',
          style: 'Empático y Firme',
          childReaction: 'Suspira un poco, pero siente que no lo atacan; envía su último mensaje y guarda el celular.',
          pedagogicalFeedback: 'Excelente: validaste su mundo social, mantuviste la regla del hogar con calma y diste un margen breve y respetuoso.',
          nextTip: 'Cuando guarde el dispositivo, agradece el gesto y pregúntale por su día sin sermonear.'
        }
      ]
    }
  },
  {
    id: 'sim-2',
    title: 'Miedo a equivocarse y frustración con la tarea',
    ageGroup: 'Infancia media (8 años)',
    context: 'Tu hijo/a borra con fuerza su cuaderno hasta romper la hoja y dice que no sirve para estudiar.',
    node: {
      id: 'n2',
      childStatement: '"¡Soy tonto! Todo me sale mal, ya no quiero hacer esta tarea nunca más."',
      emotionLabel: 'Frustrado y avergonzado',
      choices: [
        {
          label: '"No digas tonterías, es facilísimo. Si no te apuras no hay televisión."',
          style: 'Autoritario',
          childReaction: 'Se bloquea aún más, empieza a llorar en silencio y siente que además decepciona a sus padres.',
          pedagogicalFeedback: 'Minimizar la dificultad ("es facilísimo") aumenta la vergüenza cuando alguien se siente incapaz.',
          nextTip: 'Un cerebro asustado o avergonzado no puede procesar matemáticas ni lectura.'
        },
        {
          label: '"Pobrecito, déjalo así, yo te lo hago rápido para que no sufras."',
          style: 'Permisivo',
          childReaction: 'Se calma en el momento, pero aprende que cuando algo cuesta esfuerzo debe rendirse para que otro lo resuelva.',
          pedagogicalFeedback: 'Rescatar haciendo la tarea por él debilita su sentido de competencia y autoeficacia.',
          nextTip: 'Acompañar no es sustituir el esfuerzo del niño, sino sostenerlo mientras lo intenta.'
        },
        {
          label: '"Veo lo frustrado que estás porque te importa hacerlo bien. Tomemos agua 3 minutos y luego revisamos solo el primer paso juntos."',
          style: 'Empático y Firme',
          childReaction: 'Deja el lápiz, respira contigo y acepta intentar el primer ejercicio acompañado.',
          pedagogicalFeedback: 'Muy bien: separaste su identidad del error, regulaste el estrés con pausa breve y dividiste el reto en un paso alcanzable.',
          nextTip: 'Elogia el esfuerzo y la perseverancia, no solo el resultado perfecto.'
        }
      ]
    }
  },
  {
    id: 'sim-3',
    title: 'Conflicto entre hermanos por un juguete',
    ageGroup: 'Niñez (5 y 9 años)',
    context: 'Ambos hermanos discuten a gritos en la sala tirando del mismo control o juguete.',
    node: {
      id: 'n3',
      childStatement: '"¡Yo lo tenía primero! / ¡Pero él nunca me lo presta y siempre me empuja!"',
      emotionLabel: 'Enojados y buscando un juez',
      choices: [
        {
          label: '"¡Estoy harto de sus peleas! Los dos castigados en su cuarto ahora mismo."',
          style: 'Autoritario',
          childReaction: 'Cada uno culpa al otro en secreto y crece el resentimiento entre hermanos.',
          pedagogicalFeedback: 'El castigo general corta el ruido temporalmente pero no enseña habilidades de negociación.',
          nextTip: 'Los conflictos entre hermanos son el primer laboratorio de convivencia social.'
        },
        {
          label: '"¡Ya denle el juguete al pequeño porque es más chiquito!"',
          style: 'Permisivo',
          childReaction: 'El hermano mayor siente injusticia y el menor aprende a llorar para ganar.',
          pedagogicalFeedback: 'Tomar partido automático por edad alimenta rivalidades y etiquetas injustas.',
          nextTip: 'Ayudar a ambos a proponer turnos protege la justicia.'
        },
        {
          label: '"Guardo el juguete en la mesa mientras se calman. Cuando estén listos, me dicen qué turnos acuerdan para usarlo."',
          style: 'Empático y Firme',
          childReaction: 'Protestan un instante, luego negocian turnos de 10 minutos cada uno para recuperar el juego.',
          pedagogicalFeedback: 'Excelente: detuviste el forcejeo físico sin humillar y devolviste la responsabilidad del acuerdo a los hijos.',
          nextTip: 'Refuerza positivamente cuando logren resolver un desacuerdo con palabras.'
        }
      ]
    }
  }
];

export interface ParentingQuizItem {
  id: string;
  question: string;
  options: { text: string; dimension: 'vinculo' | 'estructura' | 'autonomia' }[];
}

export const PARENTING_STYLE_QUIZ: ParentingQuizItem[] = [
  {
    id: 'pq-1',
    question: 'Cuando tu hijo o hija comete una falta importante en casa, ¿qué suele ser lo primero que buscas?',
    options: [
      { text: 'Escuchar qué sintió y qué ocurrió antes de explicar la consecuencia.', dimension: 'vinculo' },
      { text: 'Recordar con claridad la norma acordada y aplicar una consecuencia justa.', dimension: 'estructura' },
      { text: 'Invitarle a proponer cómo reparar el daño causado.', dimension: 'autonomia' }
    ]
  },
  {
    id: 'pq-2',
    question: 'En las rutinas diarias (estudio, orden, descanso), ¿cuál es tu mayor fortaleza actual?',
    options: [
      { text: 'Mantener la cercanía y el ánimo cuando están cansados.', dimension: 'vinculo' },
      { text: 'Sostener horarios claros y predecibles en el hogar.', dimension: 'estructura' },
      { text: 'Dejar que asuman tareas acordes a su edad sin hacerlo todo por ellos.', dimension: 'autonomia' }
    ]
  },
  {
    id: 'pq-3',
    question: 'Cuando surge una diferencia de opinión con un hijo mayor o adolescente:',
    options: [
      { text: 'Cuido mucho el tono afectivo para que no sienta rechazo.', dimension: 'vinculo' },
      { text: 'Dejo claros los límites irrenunciables de seguridad y respeto.', dimension: 'estructura' },
      { text: 'Escucho sus argumentos y negociamos lo que sí es flexible.', dimension: 'autonomia' }
    ]
  },
  {
    id: 'pq-4',
    question: '¿Qué aspecto deseas fortalecer más este mes en tu crianza?',
    options: [
      { text: 'Tener más paciencia y momentos de escucha sin prisa.', dimension: 'vinculo' },
      { text: 'Ser más constante con las reglas sin perder la calma.', dimension: 'estructura' },
      { text: 'Confiar más en su capacidad de aprender de sus propios aciertos y errores.', dimension: 'autonomia' }
    ]
  }
];

export interface WeeklyChallenge {
  id: string;
  weekLabel: string;
  title: string;
  description: string;
  suggestedModuleId: string;
}

export const WEEKLY_CHALLENGES: WeeklyChallenge[] = [
  {
    id: 'chal-1',
    weekLabel: 'Semana 1',
    title: 'Cena sin pantallas',
    description: 'Realizar al menos 3 comidas esta semana con todos los celulares fuera de la mesa.',
    suggestedModuleId: 'mod-7'
  },
  {
    id: 'chal-2',
    weekLabel: 'Semana 2',
    title: '15 minutos de atención plena',
    description: 'Dedicar 15 minutos diarios a escuchar o jugar con cada hijo siguiendo su iniciativa.',
    suggestedModuleId: 'mod-1'
  },
  {
    id: 'chal-3',
    weekLabel: 'Semana 3',
    title: 'Validar antes de corregir',
    description: 'Nombrar la emoción del hijo ("Veo que te frustró...") antes de indicar el límite.',
    suggestedModuleId: 'mod-2'
  },
  {
    id: 'chal-4',
    weekLabel: 'Semana 4',
    title: 'Relato de raíces en familia',
    description: 'Contar una historia de los abuelos o bisabuelos y registrarla en "Mi Historia Familiar".',
    suggestedModuleId: 'mod-10'
  }
];
