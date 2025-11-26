import { Question } from './types';

// The map layout. 
// # = Wall
// . = Path (Empty)
// o = Question Pellet (Objective)
// P = Player Start
// G = Ghost Start
export const LEVEL_MAP = [
  "#####################",
  "#P........#........o#",
  "#.###.###.#.###.###.#",
  "#o#...#.......#...#.#",
  "#.###.#.#####.#.###.#",
  "#.......#...#.......#",
  "#####.###.#.###.#####",
  "#o.................o#",
  "#####.###.#.###.#####",
  "#.......#G..#.......#",
  "#.###.#####.#####.###",
  "#o#.......#.......#o#",
  "#.###.###.#.###.###.#",
  "#.........o.........#",
  "#####################"
];

export const CELL_SIZE = 24; // Base size for calculations, responsive scaling handled in CSS
export const GAME_SPEED_MS = 200;
export const GHOST_SPEED_MODIFIER = 1.5; // Ghosts move every X ticks

export const QUESTIONS: Question[] = [
  {
    id: 1,
    question: "¿Cuál debe ser el punto de partida de una situación de aprendizaje según el texto?",
    options: [
      "Los saberes básicos",
      "Las competencias específicas",
      "Los criterios de evaluación",
      "El libro de texto"
    ],
    correctIndex: 1,
    explanation: "El texto indica explícitamente que debemos iniciar con las competencias específicas para mantener el enfoque competencial."
  },
  {
    id: 2,
    question: "¿Por qué NO se debe partir de los saberes básicos?",
    options: [
      "Porque son demasiado difíciles",
      "Porque ya no existen en la LOMLOE",
      "Porque supondría una ruptura con el enfoque competencial",
      "Porque los alumnos se aburren"
    ],
    correctIndex: 2,
    explanation: "Partir de los saberes básicos es un error típico que rompe con la visión competencial de la LOMLOE."
  },
  {
    id: 3,
    question: "¿Cuántas competencias específicas se recomienda seleccionar?",
    options: [
      "Todas las del currículo",
      "Una, dos o tres",
      "Al menos diez",
      "Ninguna"
    ],
    correctIndex: 1,
    explanation: "El texto recomienda no seleccionar un número elevado; con una, dos o tres puede ser más que suficiente."
  },
  {
    id: 4,
    question: "¿Qué elementos están automáticamente vinculados a las competencias específicas?",
    options: [
      "Las actividades extraescolares",
      "Los exámenes finales",
      "Los descriptores operativos y las competencias clave",
      "La programación del año pasado"
    ],
    correctIndex: 2,
    explanation: "Las competencias específicas conectan curricularmente con los descriptores operativos y las competencias clave."
  },
  {
    id: 5,
    question: "¿Qué debemos elegir después de las competencias específicas?",
    options: [
      "Los materiales didácticos",
      "Los saberes básicos",
      "Los criterios de evaluación",
      "La fecha del examen"
    ],
    correctIndex: 2,
    explanation: "Tras las competencias, debemos elegir los criterios de evaluación relacionados con ellas."
  },
  {
    id: 6,
    question: "¿Cuál es el rol de los 'saberes básicos' en una situación de aprendizaje?",
    options: [
      "Son el eje fundamental",
      "Son un elemento más, pero no el punto de partida",
      "Son opcionales",
      "Son lo único importante"
    ],
    correctIndex: 1,
    explanation: "Son un elemento prescriptivo del currículo que hay que integrar, pero no deben ser el eje fundamental."
  },
  {
    id: 7,
    question: "¿A qué contribuye la situación de aprendizaje al final del proceso?",
    options: [
      "Al desarrollo del perfil de salida",
      "A la nota media del centro",
      "A memorizar el temario",
      "A rellenar burocracia"
    ],
    correctIndex: 0,
    explanation: "No debemos olvidar la contribución al desarrollo del perfil de salida, establecido a partir de los descriptores operativos."
  },
  {
    id: 8,
    question: "¿Cómo debe concebirse la concreción curricular?",
    options: [
      "Como un galimatías imposible",
      "Como una lista de tareas aisladas",
      "Como una red de elementos conectados (engranaje)",
      "Como un documento administrativo sin valor"
    ],
    correctIndex: 2,
    explanation: "Debe verse como una amplia red de elementos curriculares perfectamente conectados formando un engranaje."
  }
];