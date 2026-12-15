export type Locale = 'es' | 'en'
export type GroupSlug = 'tech' | 'gaming' | 'poker-night' | 'general' | 'rodadas' | 'consejo'
export type PageKey = 'home' | 'events' | GroupSlug

interface GroupCopy {
  avatarAlt: string
  kicker: string
  headline: string
  description: string
  tags: readonly string[]
  activities: readonly (readonly [string, string])[]
  note: string
}

export interface Group {
  slug: GroupSlug
  name: string
  image: string
  icon: 'code-xml' | 'gamepad-2' | 'spade' | 'messages-square' | 'route' | 'lock-keyhole'
  private: boolean
  es: GroupCopy
  en: GroupCopy
}

export const groups: readonly Group[] = [
  {
    slug: 'tech',
    name: 'Tech',
    image: 'the-cult-tech',
    icon: 'code-xml',
    private: false,
    es: {
      avatarAlt: 'Fede escribe en un portátil rojo.',
      kicker: 'Código, diseño y café.',
      headline: '¿Me probás\nesta app?',
      description:
        'Traé un boceto, una pantalla a medio hacer o ese error que solo te sale a vos. Acá aprendemos a diseñar y programar entre amigos.',
      tags: ['Código', 'Diseño', 'Prototipos'],
      activities: [
        [
          'Dibujá la idea',
          '¿Cómo elegimos película sin mandar cien mensajes? Dibujá la pantalla que usarías para votar.'
        ],
        ['Pasá el celular', 'Dale el prototipo a alguien del parche. ¿Encontró dónde votar sin que le dieras pistas?'],
        ['Mostrá qué cambió', 'Compará las dos versiones. A veces basta con cambiar lo que dice un botón.']
      ],
      note: '¿Apenas estás empezando? Probar lo que hizo alguien más y contarle dónde te enredaste ya es un aporte.'
    },
    en: {
      avatarAlt: 'Fede types on a red laptop.',
      kicker: 'Code, design and coffee.',
      headline: 'Try my app\nfor a sec?',
      description:
        'Bring a sketch, a half-built screen or that bug that only happens on your phone. We learn to design and code by building things with friends.',
      tags: ['Code', 'Design', 'Prototypes'],
      activities: [
        [
          'Sketch an idea',
          'How do we pick a movie without sending a hundred messages? Sketch a screen where everyone can vote.'
        ],
        ['Hand over your phone', 'Let a friend try your prototype. Can they find where to vote without a hint?'],
        ['Show what changed', 'Put both versions side by side. Sometimes all it takes is a better label on a button.']
      ],
      note: 'Just getting started? Try a friend’s project and tell them where you got stuck. That helps more than you might think.'
    }
  },
  {
    slug: 'gaming',
    name: 'Gaming',
    image: 'the-cult-videojuegos',
    icon: 'gamepad-2',
    private: false,
    es: {
      avatarAlt: 'Lito sostiene el control con las dos manos.',
      kicker: 'Una partida y nos vamos.',
      headline: 'Nos falta uno.\n¿Entrás?',
      description:
        'Armamos equipo para jugar en línea. A veces ganamos. A veces nos quedamos en el chat de voz una hora después de perder.',
      tags: ['Cooperativo', 'Competitivo', 'Chat de voz'],
      activities: [
        ['Armá el equipo', 'Contá qué querés jugar, en qué plataforma, a qué hora y cuántos puestos quedan.'],
        ['Mostrá el mapa', 'Si alguien llega por primera vez, hacé una ronda de práctica y mostrale por dónde ir.'],
        [
          'Pedí la revancha',
          'Preguntá quién se queda para otra. Si alguien se tiene que ir, le guardamos puesto para la próxima.'
        ]
      ],
      note: 'Si se te cayó el internet o cambiaste de plan, avisá cuando podás. Así sabemos si te esperamos.'
    },
    en: {
      avatarAlt: 'Lito holds a game controller in both hands.',
      kicker: 'Just one more round.',
      headline: 'One spot left.\nYou in?',
      description:
        'We team up to play online. Sometimes we win. Sometimes we’re still in voice chat an hour after we’ve lost.',
      tags: ['Co-op', 'Competitive', 'Voice chat'],
      activities: [
        [
          'Get a squad together',
          'Tell us what you’re playing, on which platform, when you’re starting and how many spots are open.'
        ],
        ['Give a map tour', 'Got a first-timer on the team? Play a practice round and show them the way around.'],
        ['Call a rematch', 'See who’s up for another round. If someone needs to head out, save them a spot next time.']
      ],
      note: 'Internet down? Change of plans? Give us a heads-up when you can so we know whether to wait.'
    }
  },
  {
    slug: 'poker-night',
    name: 'Poker Night',
    image: 'the-cult-poker',
    icon: 'spade',
    private: false,
    es: {
      avatarAlt: 'Lito sonríe y muestra tres cartas.',
      kicker: 'Cartas, fichas y algo de picar.',
      headline: 'Esa cara\nte delata.',
      description:
        'Hay quien sabe disimular y hay quien se ríe apenas ve las cartas. Jugamos al póker entre amigos, con fichas y sin dinero.',
      tags: ['Póker', 'Sin dinero', 'Principiantes'],
      activities: [
        ['Poné la mesa', 'Acordemos dónde jugar, cuántas sillas hay y quién lleva las cartas, las fichas y la picada.'],
        [
          'Una mano de prueba',
          'Jugá una mano con las cartas a la vista para que todos vean por qué un color le gana a una escalera.'
        ],
        ['Pasá el mazo', 'Después de cada mano, reparte quien está a tu izquierda. Así todos aprendemos a repartir.']
      ],
      note: '¿Es tu primera vez? Preguntá lo que quieras. Hasta quien trajo el mazo ha tenido que mirar cuánto vale cada mano.'
    },
    en: {
      avatarAlt: 'Lito grins and holds up three cards.',
      kicker: 'Cards, chips and snacks.',
      headline: 'That grin\ngave you away.',
      description:
        'Some of us can bluff. Some of us start laughing the second we see our cards. We play poker for fun with chips and no cash at stake.',
      tags: ['Poker', 'No money', 'Beginner friendly'],
      activities: [
        ['Set the table', 'Pick a place, count the seats and work out who’s bringing cards, chips and snacks.'],
        ['Deal a practice hand', 'Play a hand face up so everyone can see why a flush beats a straight.'],
        ['Take turns dealing', 'Pass the deck to the left after each hand so everyone gets a turn as dealer.']
      ],
      note: 'First time playing? Ask away. Even the person who brought the deck has had to look up which hand wins.'
    }
  },
  {
    slug: 'general',
    name: 'General',
    image: 'the-cult-general',
    icon: 'messages-square',
    private: false,
    es: {
      avatarAlt: 'Fede te guarda puesto con el café listo.',
      kicker: 'Acá empieza el parche.',
      headline: '¿Quién dijo\nempanadas?',
      description:
        'Este es el chat de todos los días. Entre memes, antojos y recomendaciones, alguien pregunta «¿quién va?» y ya tenemos plan.',
      tags: ['Charlas', 'Memes', 'Planes'],
      activities: [
        [
          'Soltá el dato',
          '¿Sabés dónde venden las mejores empanadas? Contanos dónde queda el local y qué tanto pica el ají.'
        ],
        [
          'Poné dos horarios',
          'Si te animás a organizar, proponé dos opciones. Cuando tengamos fecha, pasamos los detalles a un Círculo, el chat temporal del plan.'
        ],
        [
          'Guardá una silla',
          '¿Querés presentar a un amigo? Preguntá primero al anfitrión si hay cupo. Si tu amigo se anima, lleguen juntos.'
        ]
      ],
      note: 'Acá se vale llegar con un «hola» y tomarse el tiempo de conocer a la gente. Respetá el ritmo de cada quien.'
    },
    en: {
      avatarAlt: 'Fede saves you a seat with coffee in hand.',
      kicker: 'It all starts here.',
      headline: 'Did someone\nsay empanadas?',
      description:
        'This is our everyday group chat. Somewhere between the memes and the food tips, someone asks “Who’s coming?” and we’ve got a plan.',
      tags: ['Chat', 'Memes', 'Plans'],
      activities: [
        [
          'Share a local tip',
          'Know the best empanada spot in town? Tell us where to find it and how hot the sauce really is.'
        ],
        [
          'Offer two times',
          'Up for organizing? Suggest two times. Once we’ve picked a date, move the details into a temporary group chat for the outing.'
        ],
        [
          'Save a seat',
          'Want to introduce a friend? Check with the host first. If there’s room and your friend is up for it, walk in together.'
        ]
      ],
      note: 'A simple hello is plenty. Take your time getting to know people and give others the same space.'
    }
  },
  {
    slug: 'rodadas',
    name: 'Rodadas',
    image: 'the-cult-rodadas-grupo',
    icon: 'route',
    private: false,
    es: {
      avatarAlt: 'Fede maneja un convertible rojo.',
      kicker: 'Carretera y café con vista.',
      headline: '¿A qué pueblo\nnos vamos?',
      description:
        'Acá armamos paseos en carros y motos. Vos proponés la ruta y entre todos buscamos dónde parar por un café con vista.',
      tags: ['Carros y motos', 'Rutas', 'Paradas'],
      activities: [
        ['Proponé la ruta', 'Decinos a qué pueblo querés ir, cuánto dura el recorrido y qué día te sirve.'],
        [
          'Cuadrá los puestos',
          'Antes de salir, acordemos quién maneja, cuántos puestos hay y cuánto cuestan la gasolina y los peajes.'
        ],
        [
          'Planeá la vuelta',
          'Revisemos el clima y fijemos las paradas y la hora de regreso. Vamos al ritmo del grupo, sin carreras.'
        ]
      ],
      note: 'Cada salida se confirma dentro de la comunidad. Para la próxima rodada todavía no hay una fecha anunciada.'
    },
    en: {
      avatarAlt: 'Fede drives a red convertible.',
      kicker: 'Road trips and coffee stops.',
      headline: 'Which town\nis next?',
      description:
        'We plan car and motorcycle trips together. You pick the route and we’ll find a coffee stop with a view.',
      tags: ['Cars and motorcycles', 'Routes', 'Pit stops'],
      activities: [
        [
          'Suggest a route',
          'Tell us which town you’d like to visit, how long the trip takes and what day works for you.'
        ],
        ['Sort out rides', 'Agree on who’s driving, how many seats are free and what to budget for fuel and tolls.'],
        [
          'Plan the trip home',
          'Check the weather and agree on stops and a return time. We travel at the group’s pace and leave racing out of it.'
        ]
      ],
      note: 'We confirm each outing within the community. So far, no date has been announced for the next trip.'
    }
  },
  {
    slug: 'consejo',
    name: 'El Consejo',
    image: 'the-cult-admin',
    icon: 'lock-keyhole',
    private: true,
    es: {
      avatarAlt: 'Fede guiña un ojo y Lito sonríe a su lado.',
      kicker: 'El parche que cuida al parche.',
      headline: '¿Quién cuida\nla casa?',
      description:
        'El Consejo es el grupo privado de administradores de El Culto. Cuidamos el parche y a veces perdemos la seriedad con un sticker.',
      tags: ['Solo admins', 'Convivencia', 'Stickers'],
      activities: [
        [
          'Dar la bienvenida',
          'Ayudar a quien llega a encontrar el grupo que le interesa y explicarle cómo proponer su primer plan.'
        ],
        [
          'Escuchar en privado',
          'Si algo te incomoda, hablá con un administrador. Podés pedir ayuda sin contar tu historia en el chat de todos.'
        ],
        ['Darle una mano al anfitrión', 'Ayudar a dejar claros los cupos y avisar a los asistentes si cambia un plan.']
      ],
      note: 'Esta es una presentación pública. El grupo, sus conversaciones y sus decisiones son privados.'
    },
    en: {
      avatarAlt: 'Fede winks and Lito grins beside him.',
      kicker: 'Looking out for the crew.',
      headline: 'Who keeps\nthings running?',
      description:
        'El Consejo is the private group for El Culto’s admins. We look after the community. One good sticker and we’re all laughing again.',
      tags: ['Admins only', 'Community care', 'Stickers'],
      activities: [
        ['Welcome newcomers', 'Help new friends find a group that fits and show them how to suggest their first plan.'],
        [
          'Listen in private',
          'If something feels off, talk to an admin. You can ask for help without telling your story in the group chat.'
        ],
        [
          'Help the host',
          'Make sure everyone knows how many spots are available and let attendees know if plans change.'
        ]
      ],
      note: 'This is a public introduction. The group, its conversations and its decisions are private.'
    }
  }
]

export const getGroup = (slug: GroupSlug) => {
  const group = groups.find(item => item.slug === slug)

  if (!group) throw new Error(`Unknown group: ${slug}`)

  return group
}

export const archivedIdeas = [
  {
    slug: 'cine',
    category: 'city',
    es: {
      name: 'Cine',
      description: 'Una película y la charla después de créditos.'
    },
    en: {
      name: 'Movies',
      description: 'A film and the conversation after the credits.'
    }
  },
  {
    slug: 'asado',
    category: 'table',
    es: {
      name: 'Asado',
      description: 'Parrilla, algo para compartir y una tarde sin afán.'
    },
    en: {
      name: 'BBQ',
      description: 'A grill, food to share, and an afternoon with no rush.'
    }
  },
  {
    slug: 'picnic',
    category: 'outside',
    es: {
      name: 'Picnic',
      description: 'Manta, snacks y una buena excusa para salir.'
    },
    en: {
      name: 'Picnic',
      description: 'A blanket, snacks, and a good reason to get outside.'
    }
  },
  {
    slug: 'caminata',
    category: 'outside',
    es: {
      name: 'Caminatas',
      description: 'Un camino, buena compañía y tiempo para respirar.'
    },
    en: {
      name: 'Hikes',
      description: 'A trail, good company, and time to breathe.'
    }
  },
  {
    slug: 'viaje',
    category: 'outside',
    es: {
      name: 'Viajes',
      description: 'Cambiar de paisaje. Volver con historias.'
    },
    en: {
      name: 'Trips',
      description: 'A change of scenery. More stories to bring home.'
    }
  },
  {
    slug: 'juegos-de-mesa',
    category: 'table',
    es: {
      name: 'Juegos de mesa',
      description: 'Se explica una vez. Se pide revancha varias.'
    },
    en: {
      name: 'Board games',
      description: 'Explain it once. Ask for a rematch more than once.'
    }
  },
  {
    slug: 'comida-brunch',
    category: 'table',
    es: {
      name: 'Comida y brunch',
      description: 'Ese lugar que alguien lleva semanas recomendando.'
    },
    en: {
      name: 'Food and brunch',
      description: 'That place someone has been recommending for weeks.'
    }
  },
  {
    slug: 'concierto',
    category: 'city',
    es: {
      name: 'Conciertos',
      description: 'La banda, la fila y cantar como si nadie escuchara.'
    },
    en: {
      name: 'Concerts',
      description: 'The band, the queue, and singing like no one is listening.'
    }
  },
  {
    slug: 'karaoke',
    category: 'city',
    es: {
      name: 'Karaoke',
      description: 'La afinación es opcional. La actitud, no tanto.'
    },
    en: {
      name: 'Karaoke',
      description: 'Being in tune is optional. Enthusiasm is less optional.'
    }
  },
  {
    slug: 'taller-creativo',
    category: 'table',
    es: {
      name: 'Talleres creativos',
      description: 'Aprender algo, hacer algo, ensuciarse las manos.'
    },
    en: {
      name: 'Creative workshops',
      description: 'Learn something, make something, get your hands dirty.'
    }
  },
  {
    slug: 'eventos',
    category: 'city',
    es: {
      name: 'Y lo que se nos ocurra',
      description: 'Museos, teatro, cumpleaños o una idea que aún no tiene nombre.'
    },
    en: {
      name: 'And whatever comes next',
      description: 'Museums, theater, birthdays, or an idea without a name yet.'
    }
  }
] as const

export const stickerSets = [
  {
    id: 'el-duo',
    name: 'El Dúo',
    title: 'El Culto · El Dúo · Fede y Lito',
    extra: null,
    es: 'Lito, el Diablito, arma el parche. Fede, el Devoto, te guarda puesto.',
    en: 'Lito, el Diablito, gets everyone together. Fede, el Devoto, saves you a seat.',
    poses: [
      { id: 'devoto', es: 'El guiño de Fede', en: 'Fede winks' },
      { id: 'diablito', es: 'La sonrisa de Lito', en: 'Lito grins' },
      { id: 'pregon', es: 'Fede llama al parche', en: 'Fede calls the crew' },
      { id: 'fiesta', es: 'Lito está de fiesta', en: 'Lito celebrates' },
      { id: 'cafe', es: 'Fede te guarda puesto', en: 'Fede saves you a seat' },
      { id: 'gaming', es: 'Lito pide otra partida', en: 'Lito wants one more game' },
      { id: 'tech', es: 'Fede trabaja en el portátil', en: 'Fede works on his laptop' },
      { id: 'poker', es: 'Lito muestra sus cartas', en: 'Lito shows his cards' }
    ]
  },
  {
    id: 'el-consejo',
    name: 'El Consejo',
    title: 'El Consejo',
    extra: { file: 'el-consejo-extra.wastickers', title: 'El Consejo · La invocación', start: 20 },
    es: 'Pedí pruebas, convocá al parche y poné el plan a votación.',
    en: 'Call for evidence, gather the crew and put plans to a vote. Stickers are in Spanish.',
    poses: [
      { id: 'sin-objeciones', es: 'Sin objeciones', en: 'No objections' },
      { id: 'dare-el-veredicto', es: 'Daré el veredicto', en: 'I’ll give the verdict' },
      { id: 'objecion', es: '¡Objeción!', en: 'Objection!' },
      { id: 'manifiesta-tu-oposicion', es: 'Manifiesta tu oposición', en: 'State your objection' },
      { id: 'el-consejo-ha-decidido', es: 'El Consejo ha decidido', en: 'The Council has decided' },
      { id: 'me-atrapaste', es: 'Me atrapaste. ¡Yo soy el Consejo!', en: 'You got me. I am the Council!' },
      { id: 'mocion-denegada', es: 'Moción denegada', en: 'Motion denied' },
      { id: 'voto-silencioso', es: 'Fede brinda en silencio', en: 'Fede makes a silent toast' },
      { id: 'has-invocado-al-consejo', es: 'Has invocado al Consejo', en: 'You’ve summoned the Council' },
      { id: 'mocion-aprobada', es: 'Moción aprobada', en: 'Motion approved' },
      { id: 'se-abre-la-sesion', es: 'Se abre la sesión', en: 'The session is open' },
      { id: 'a-votar', es: '¡A votar!', en: 'Time to vote!' },
      { id: 'me-abstengo', es: 'Me abstengo', en: 'I abstain' },
      { id: 'que-conste-en-acta', es: 'Que conste en acta', en: 'Let the record show' },
      { id: 'no-hay-quorum', es: 'No hay quórum', en: 'No quorum' },
      { id: 'se-levanta-la-sesion', es: 'Se levanta la sesión', en: 'Session adjourned' },
      { id: 'exijo-pruebas', es: 'Exijo pruebas', en: 'I demand proof' },
      { id: 'apoyo-la-mocion', es: 'Apoyo la moción', en: 'I second the motion' },
      { id: 'quien-cae', es: '¿Quién cae?', en: 'Who’s coming?' },
      { id: 'de-una', es: '¡De una!', en: 'Count me in!' },
      { id: 'invoco-al-consejo', es: '¡Invoco al Consejo!', en: 'I summon the Council!' },
      { id: 'presente', es: '¡Presente!', en: 'Here!' },
      { id: 'el-consejo-delibera', es: 'El Consejo delibera', en: 'The Council is deliberating' },
      { id: 'caso-cerrado', es: '¡Caso cerrado!', en: 'Case closed!' },
      { id: 'tengo-otra-idea', es: 'Tengo otra idea', en: 'I have another idea' },
      { id: 'a-ver-conta', es: 'A ver, contá', en: 'Go on, let’s hear it' },
      { id: 'y-el-plan-b', es: '¿Y el plan B?', en: 'What’s plan B?' },
      { id: 'hagamosle', es: '¡Hagámosle!', en: 'Let’s do it!' }
    ]
  },
  {
    id: 'memes-del-parche',
    name: 'Memes del parche',
    title: 'Memes del parche',
    extra: null,
    es: 'Fede dice que todo bien. Lito ya sacó las crispetas.',
    en: 'Fede says everything’s fine. Lito’s already got the popcorn. Stickers are in Spanish.',
    poses: [
      { id: 'mucho-texto', es: 'Mucho texto', en: 'Too long, didn’t read' },
      { id: 'es-cine', es: 'Es cine', en: 'Absolute cinema' },
      { id: 'todo-bien', es: 'Todo bien', en: 'This is fine' },
      { id: 'no-lo-se-rick', es: 'No lo sé, Rick', en: 'I don’t know, Rick' },
      { id: 'mi-primera-chamba', es: 'Mi primera chamba', en: 'My first day on the job' },
      { id: 'se-tenia-que-decir', es: 'Se tenía que decir', en: 'Someone had to say it' },
      { id: 'que-bendicion', es: 'Qué bendición', en: 'What a blessing' },
      { id: 'yo-viendo-el-chisme', es: 'Yo viendo el chisme', en: 'Me watching the drama unfold' }
    ]
  }
] as const

export const plans = [
  {
    art: 'cafe',
    es: {
      name: 'Una silla más',
      description:
        'Un café para conocer al amigo de un amigo. Preguntale a quien organiza si queda una silla antes de invitarlo.',
      message:
        '¿Quién se toma un café conmigo? Puedo el sábado en la mañana o el domingo en la tarde. Si hay espacio, ¿le guardamos una silla a alguien nuevo?'
    },
    en: {
      name: 'One more chair',
      description: 'Meet a friend of a friend over coffee. Check with the host before inviting someone new.',
      message:
        'Anyone up for coffee? Saturday morning or Sunday afternoon works for me. If there’s room, can we save a seat for someone new?'
    }
  },
  {
    art: 'tech',
    es: {
      name: 'Demo sin pena',
      description:
        'Cinco minutos para mostrar algo a medio hacer. Alguien lo prueba y vos te llevás una idea para destrabarlo.',
      message:
        'Tengo una demo de cinco minutos y me vendría bien otro par de ojos. ¿Quién se anima a probarla o a traer la suya? ¿Martes o jueves después del trabajo?'
    },
    en: {
      name: 'Show your draft',
      description:
        'Take five minutes to show what you’re making. Let someone try it and take home an idea for what to fix next.',
      message:
        'I’ve got a five-minute demo that could use a fresh pair of eyes. Want to try it or bring your own? Tuesday or Thursday after work?'
    }
  },
  {
    art: 'gaming',
    es: {
      name: 'Duplas al azar',
      description:
        'Mezclamos a quienes juegan siempre con quienes apenas están aprendiendo. Después de cada partida cambiamos de pareja.',
      message:
        '¿Y si armamos duplas al azar para jugar en línea? Enseñamos la primera ronda y cambiamos de pareja en la segunda. ¿Les sirve más el viernes o el sábado por la noche?'
    },
    en: {
      name: 'Shuffle the teams',
      description:
        'Pair a regular with a first-time player. Teach each other the controls, play a round, then switch partners.',
      message:
        'How about teaming up at random for a game online? We’ll teach the first round and swap partners for the next. Friday or Saturday night?'
    }
  }
] as const

export const copy = {
  es: {
    home: 'Inicio',
    navigation: {
      main: 'Navegación principal',
      mobile: 'Navegación móvil',
      menu: 'Menú',
      groups: 'Grupos',
      events: 'Eventos',
      private: 'Privado'
    },
    groups: 'Los grupos',
    events: 'Eventos 2027',
    manifesto: 'El pacto',
    language: 'English',
    skip: 'Ir al contenido',
    back: 'Todos los grupos',
    private: 'Grupo privado',
    permanent: 'Grupo permanente',
    hero: 'Más parches. Más parceros.',
    intro: 'Somos un grupo de amigos en Medellín. Jugamos, armamos paseos y le ponemos fecha al «hay que vernos».',
    heroCta: 'Ver los grupos',
    duo: 'Fede guiña un ojo bajo su aureola ladeada. Lito, con cuernos rojos, sonríe de brazos cruzados.',
    groupTitle: '¿Cuál es tu parche?',
    groupCopy: 'Hay gente para salir a rodar, probar tu app o trasnochar jugando. Para todo lo demás está General.',
    techLabel: 'Tech · 2027',
    techNote: 'Queremos probar estas tres ideas en 2027. Faltan las fechas y alguien que se anime a arrancar.',
    eventTitle: 'Una silla más.',
    eventCopy:
      'En 2027 queremos que más amigos se conozcan. Si hay cupo, preguntale a quien arma el plan si podés llevar a alguien nuevo. Lleguen juntos y hacé las presentaciones.',
    eventCta: 'Ver ideas para 2027',
    council: 'Dos caras del mismo parche.',
    councilCopy: 'Fede te guarda puesto. Lito lleva media hora diciendo «una última y nos vamos».',
    councilCaption: 'Fede, el Devoto · Lito, el Diablito',
    councilAlt: ['Fede hace un guiño.', 'Lito sonríe con los brazos cruzados.'],
    announcements: 'Anuncios',
    announcementsCopy: 'Ahí avisamos cuando un plan ya tiene fecha y quién lo organiza.',
    pactTitle: 'La fe es llegar.',
    pactCopy: 'El nombre es en broma. Cuidarnos va en serio. Esto es lo que acordamos cuando entramos al parche.',
    rules: [
      [
        'Acá cabemos todos.',
        'Respetá las identidades, los pronombres y las formas de ser de los demás. El acoso no tiene espacio acá.'
      ],
      [
        'Dejá la pelea por fuera.',
        'Evitamos las discusiones de política, religión y fútbol. Podemos pensar distinto y compartir la mesa.'
      ],
      [
        'Pedí permiso primero.',
        'Antes de reenviar fotos, mensajes o invitaciones, preguntá. Quien organiza define el cupo.'
      ],
      [
        'Si cambia el plan, avisá.',
        'Si dijiste que ibas y ya no podés, contá con tiempo. De pronto alguien está esperando esa silla.'
      ]
    ],
    join: '¿Cómo entro?',
    joinCopy:
      'Hablá con alguien que ya esté en El Culto. Pedile que te presente y te cuente qué están armando. Las invitaciones se comparten en privado.',
    joinCta: 'Conocé General',
    stickerTitle: 'Del parche al chat.',
    stickerTip:
      'Con Sticker Maker podés pasar el paquete a WhatsApp. ¿Solo querés un sticker? Tocá la imagen. Si se abre la vista previa, elegí «Descargar sticker». Si no, el WebP se descarga de una.',
    packDownload: 'Descargar paquete',
    packExtra: 'Descargar solo los 8 nuevos',
    packExtraTip: '¿Ya tenés los 20 originales? Los 8 nuevos se instalan como un paquete aparte.',
    packGuide: 'Cómo instalar los stickers en WhatsApp',
    packHelp: 'Ver cómo instalarlo',
    packInstall: 'Instalá la app',
    packSave: 'Elegí un paquete',
    packFind:
      'Volvé a esta página en tu celular y tocá «Descargar paquete». Buscá el archivo .wastickers en Descargas.',
    packOpen: 'Abrilo con la app',
    packShare: 'Compartir',
    packOpenWith: 'Abrir con',
    packConfirm: 'En la app, tocá «Añadir a WhatsApp» y confirmá.',
    preview: 'Ver sticker',
    previousSticker: 'Sticker anterior',
    nextSticker: 'Siguiente sticker',
    closePreview: 'Cerrar vista previa',
    moreStickers: 'Ver más stickers',
    fewerStickers: 'Ver menos',
    councilStickers: 'Ver stickers de El Consejo',
    download: 'Descargar sticker',
    footer: 'Hecho entre amigos en Medellín.',
    lumen: 'Hecho con Lumen UI',
    what: '¿Qué hacemos acá?',
    how: 'Entre amigos',
    next: 'Otros parches',
    planTitle: 'Del boceto a la demo.',
    planSteps: [
      ['Aprender algo', 'Traé una duda y sentate con alguien que ya pasó por ahí.'],
      ['Hacer algo', 'Elegí una sola pantalla y armá una primera versión con otra persona.'],
      ['Mostrar algo', 'Dejá que alguien pruebe la demo sin pistas. ¿En qué se perdió?']
    ],
    eventEyebrow: 'Eventos · 2027',
    eventAlt: 'Lito salta entre el confeti.',
    eventPageTitle: '¿Y si armamos algo?',
    eventPageCopy:
      'En El Culto le decimos Rito a cada encuentro. Para arrancar el año tenemos estas tres ideas. Elegí una y proponela en tu grupo.',
    eventStatus: 'Todavía no hay fechas confirmadas. Avisamos por Anuncios cuando un plan esté listo.',
    ideas: 'Ideas para 2027',
    draft: 'Ver mensaje',
    copyMessage: 'Copiar mensaje',
    copied: '¡Copiado! Cambiá los horarios antes de enviarlo.',
    copyError: 'No se pudo copiar.',
    manual: 'Seleccioná el texto y copialo para tu grupo.',
    filters: ['Todas', 'Afuera', 'En la ciudad', 'En la mesa'],
    archive: 'Archivo de ideas · hasta 2026',
    archiveNote:
      'Guardamos estas propuestas para volver a ellas. La lista no indica qué encuentros se hicieron ni anuncia nuevas fechas.',
    cycleTitle: 'Del chat a la mesa.',
    cycle: [
      ['Proponé', 'Contá el plan, ofrecé dos horarios y decí si podés organizarlo.'],
      ['Confirmá', 'Acordá el cupo, el costo y el lugar. Compartí los detalles en un grupo temporal, el Círculo.'],
      ['Recibí', 'Si viene alguien por primera vez, esperalo y presentale al resto.'],
      ['Cerrá', 'Agradecé, pedí permiso para compartir fotos y cerrá el Círculo una semana después del resumen.']
    ],
    notFound: 'Este plan se perdió en el chat.',
    notFoundCopy: 'Lito juró que era por acá. Volvamos al inicio.',
    notFoundCta: 'Volver al inicio'
  },
  en: {
    home: 'Home',
    navigation: {
      main: 'Main navigation',
      mobile: 'Mobile navigation',
      menu: 'Menu',
      groups: 'Groups',
      events: 'Events',
      private: 'Private'
    },
    groups: 'The groups',
    events: 'Events in 2027',
    manifesto: 'The pact',
    language: 'Español',
    skip: 'Skip to content',
    back: 'All groups',
    private: 'Private group',
    permanent: 'Permanent group',
    hero: 'More plans. More friends.',
    intro:
      'We’re a group of friends in Medellín. We play games, take road trips and put a date on “let’s catch up sometime.”',
    heroCta: 'Explore the groups',
    duo: 'Fede winks beneath his tilted halo. Lito, sporting red horns, grins with his arms crossed.',
    groupTitle: 'Who’s your crowd?',
    groupCopy:
      'Find someone to hit the road, try your app or stay up late gaming with. For everything else, there’s General.',
    techLabel: 'Tech · 2027',
    techNote: 'Three ideas we’d love to try in 2027. We still need dates and someone to kick things off.',
    eventTitle: 'One more chair.',
    eventCopy:
      'In 2027 we want more friends to meet each other. If there’s room, ask the host about bringing someone new. Show up together and make the introductions.',
    eventCta: 'See ideas for 2027',
    council: 'Two sides of the same crew.',
    councilCopy: 'Fede saves you a seat. Lito’s been saying “one last game” for the past half hour.',
    councilCaption: 'Fede, el Devoto · Lito, el Diablito',
    councilAlt: ['Fede gives a wink.', 'Lito grins with his arms crossed.'],
    announcements: 'Announcements',
    announcementsCopy: 'Once a plan is set, that’s where you’ll find the date and who’s hosting.',
    pactTitle: 'We believe in showing up.',
    pactCopy:
      'We have fun with the name. We take looking after each other seriously. Here’s what we agree to when we join.',
    rules: [
      [
        'Everyone has a seat.',
        'Respect people’s identities, pronouns and ways of being. Harassment has no place here.'
      ],
      [
        'Leave the arguments outside.',
        'We skip debates about politics, religion and football. We can disagree and still share a table.'
      ],
      [
        'Ask first.',
        'Check before sharing photos, messages or invitations. The host decides how many people can come.'
      ],
      [
        'Tell us if plans change.',
        'Can’t make it after all? Give us a heads-up. Someone else might be waiting for that seat.'
      ]
    ],
    join: 'How do I join?',
    joinCopy:
      'Talk to a friend who’s already part of El Culto. Ask for an introduction and find out what they’re planning. Invitations are shared privately.',
    joinCta: 'Meet General',
    stickerTitle: 'Bring the crew to the chat.',
    stickerTip:
      'Use Sticker Maker to add a pack to WhatsApp. For one sticker, tap its image. If a preview opens, choose “Download sticker”. Otherwise, the WebP downloads directly.',
    packDownload: 'Download pack',
    packExtra: 'Download just the 8 new stickers',
    packExtraTip: 'Already have the original 20? The 8 new stickers install as a separate pack.',
    packGuide: 'How to install stickers in WhatsApp',
    packHelp: 'View installation steps',
    packInstall: 'Install the app',
    packSave: 'Choose a pack',
    packFind: 'Return to this page on your phone and tap “Download pack”. Find the .wastickers file in Downloads.',
    packOpen: 'Open it in the app',
    packShare: 'Share',
    packOpenWith: 'Open with',
    packConfirm: 'In the app, tap “Add to WhatsApp” and confirm.',
    preview: 'Preview sticker',
    previousSticker: 'Previous sticker',
    nextSticker: 'Next sticker',
    closePreview: 'Close preview',
    moreStickers: 'Show more stickers',
    fewerStickers: 'Show fewer',
    councilStickers: 'See El Consejo stickers',
    download: 'Download sticker',
    footer: 'Made by friends in Medellín.',
    lumen: 'Built with Lumen UI',
    what: 'What do we do here?',
    how: 'Among friends',
    next: 'More groups',
    planTitle: 'From sketch to demo.',
    planSteps: [
      ['Learn something', 'Bring a question and sit down with someone who’s worked through it.'],
      ['Build something', 'Pick one screen and make a first version with a friend.'],
      ['Show something', 'Hand over the demo, hold the hints and see where someone gets stuck.']
    ],
    eventEyebrow: 'Events · 2027',
    eventAlt: 'Lito jumps into the air amid falling confetti.',
    eventPageTitle: 'Want to make plans?',
    eventPageCopy:
      'At El Culto we call each get-together a Rito. Here are three ideas to start the year. Pick one to suggest to your group.',
    eventStatus: 'No dates have been confirmed yet. Check Announcements once a plan is set.',
    ideas: 'Ideas for 2027',
    draft: 'See message',
    copyMessage: 'Copy message',
    copied: 'Copied! Adjust the times before sending.',
    copyError: 'Couldn’t copy.',
    manual: 'Select the text and copy it for your group.',
    filters: ['All ideas', 'Outside', 'In the city', 'At the table'],
    archive: 'Idea archive · through 2026',
    archiveNote:
      'We saved these suggestions to revisit. This list doesn’t say which meetups happened or announce any new dates.',
    cycleTitle: 'From chat to table.',
    cycle: [
      ['Suggest it', 'Share the idea, offer two times and say if you can host.'],
      ['Confirm it', 'Agree on capacity, cost and location. Share details in a temporary group called a Círculo.'],
      ['Welcome people', 'Meet first-timers when they arrive and introduce them to the group.'],
      ['Wrap up', 'Thank everyone, ask before sharing photos and close the Círculo a week after the recap.']
    ],
    notFound: 'This plan got lost in the chat.',
    notFoundCopy: 'Lito swore this was the way. Let’s go back to the start.',
    notFoundCta: 'Back to the start'
  }
} as const

export const pagePath = (locale: Locale, key: PageKey): string => {
  const prefix = locale === 'en' ? '/en/' : '/'

  if (key === 'home') return prefix

  if (key === 'events') return `${prefix}${locale === 'es' ? 'eventos' : 'events'}/`

  return `${prefix}${key}/`
}

export const pageMetadata = (locale: Locale, key: PageKey) => {
  const t = copy[locale]

  if (key === 'home') {
    return {
      title: `El Culto | ${t.hero}`,
      description: t.intro,
      imageAlt: `El Culto 2027 · ${t.hero} ${t.duo}`
    }
  }

  if (key === 'events') {
    return {
      title: `${t.events} | El Culto`,
      description: t.eventPageCopy,
      imageAlt: `El Culto 2027 · ${t.navigation.events}. ${t.eventPageTitle} ${t.eventTitle} ${t.eventAlt}`
    }
  }

  const group = getGroup(key)
  const { description, headline, kicker, avatarAlt } = group[locale]

  return {
    title: `${group.name} | ${locale === 'es' ? 'El Culto, entre amigos' : 'El Culto, among friends'}`,
    description,
    imageAlt: `El Culto 2027 · ${group.name}. ${headline.replaceAll('\n', ' ')} ${kicker} ${avatarAlt}`
  }
}

export const socialImageName = (locale: Locale, key: PageKey): string => {
  if (key === 'home') return locale === 'es' ? 'index.webp' : 'en.webp'

  return `${locale}-${key}.webp`
}
