import type {
  CaregiverActionId,
  HardwareLayer,
  MoodOption,
  RoomScenario,
  SituationOption,
} from '../types';

export const ASSETS = {
  wallRoom: '/src/assets/images/veille_room_generic_1796351004942.jpg',
  studioAssembled: '/src/assets/images/veille_studio_assembled_1796351007194.jpg',
  studioExploded: '/src/assets/images/veille_studio_exploded_1796351008172.jpg',
  videoLevitating:
    '/assets/aistudio/Boucle_parfaite_levitating_device_1e7ea04c.mp4',
  videoExploding:
    '/assets/aistudio/Hardware_components_separating_i__fa13b0f6_1080p_8ee0bbc7.mp4',
  videoComponentsFloating:
    '/assets/aistudio/Components_levitating_in_studio___8efa6efe_1080p_d257fc70.mp4',
} as const;

export const NAV_SECTIONS = [
  { id: 'objet', label: 'Objet', beatIndex: 1 },
  { id: 'anatomie', label: 'Anatomie', beatIndex: 3 },
  { id: 'patient', label: 'Patient', beatIndex: 11 },
  { id: 'soignant', label: 'Soignant', beatIndex: 12 },
  { id: 'demo', label: 'Démo', beatIndex: 13 },
] as const;

// Coordinates calibrated to Components_levitating_in_studio___8efa6efe_1080p_d257fc70.mp4
export const HARDWARE_LAYERS: HardwareLayer[] = [
  {
    id: 'shell',
    index: '01',
    shortName: 'Coque bio',
    title: 'Coque biodégradable',
    subtitle: 'Bio-polymère PHA biosourcé',
    description:
      'Matériau biosourcé mat, démontable et réparable — conçu pour la chambre sans plastique jetable.',
    specDetail: 'Bio-polymère PHA compostable industriellement',
    safeguard: 'Écoconçue & démontable',
    markerX: 22,
    markerY: 62,
    zoom: 1.48,
  },
  {
    id: 'halo',
    index: '02',
    shortName: 'Lumière',
    title: 'Signal lumineux doux',
    subtitle: 'Halo chaud basse intensité',
    description:
      'Guide le lever nocturne et confirme la réception d’un message sans aucune alarme sonore.',
    specDetail: 'LED blanc chaud 2700 K progressif',
    safeguard: 'Zéro sonnerie stressante',
    markerX: 29,
    markerY: 45,
    zoom: 1.82,
  },
  {
    id: 'display',
    index: '03',
    shortName: 'Écran',
    title: 'Écran tactile paysage',
    subtitle: 'Dalle mate antireflet',
    description:
      'Neutre en veille, il révèle au toucher trois visages évidents puis six situations du quotidien.',
    specDetail: 'Dalle IPS 7" haute lisibilité jour/nuit',
    safeguard: 'Zéro jargon médical',
    markerX: 41,
    markerY: 50,
    zoom: 1.54,
  },
  {
    id: 'radar',
    index: '04',
    shortName: 'Radar',
    title: 'Radar millimétrique 60 GHz',
    subtitle: 'Antennes planaires · Sans optique',
    description:
      'Mesure uniquement des variations agrégées de distance et d’allure — jamais d’image ni de silhouette.',
    specDetail: 'Radar 60 GHz basse puissance · portée 4 m',
    safeguard: 'Zéro caméra · Zéro vidéo',
    markerX: 47,
    markerY: 31,
    zoom: 1.9,
  },
  {
    id: 'compute',
    index: '05',
    shortName: 'Raspberry Pi',
    title: 'Raspberry Pi embarqué',
    subtitle: 'Calcul 100 % local au bord',
    description:
      'Agrège localement les repères de mouvement, pilote l’écran et alimente le poste soignant.',
    specDetail: 'Architecture ouverte et remplaçable',
    safeguard: 'Traitement local · Intimité préservée',
    markerX: 64,
    markerY: 38,
    zoom: 1.72,
  },
  {
    id: 'speakers',
    index: '06',
    shortName: 'Haut-parleurs',
    title: 'La voix d’accompagnement',
    subtitle: 'Double haut-parleur · diffusion vocale claire',
    description:
      'Deux haut-parleurs symétriques diffusent une voix calme au patient pendant que l’équipe arrive. Jamais une sonnerie.',
    specDetail: 'Paire stéréo calibrée pour la voix',
    safeguard: 'Une voix qui rassure, pas une alarme',
    markerX: 63,
    markerY: 54,
    zoom: 1.86,
  },
  {
    id: 'microphone',
    index: '07',
    shortName: 'Microphone',
    title: 'Microphone MEMS ponctuel',
    subtitle: 'Capteur dédié en partie basse',
    description:
      'Séparé des haut-parleurs et coupé matériellement par défaut — activé uniquement à la demande.',
    specDetail: 'MEMS numérique avec coupure physique',
    safeguard: 'Aucune écoute continue',
    markerX: 59,
    markerY: 69,
    zoom: 1.95,
  },
];

export const PATIENT_MOODS: MoodOption[] = [
  {
    id: 'serein',
    label: 'Bien',
    shortLabel: 'Bien',
    description: 'Je me sens stable et à l’aise pour me déplacer.',
    toneText: 'Ressenti rassurant',
    accentHex: '#2E9E47',
    surfaceClass: 'bg-[#54C86C] border-[#42B35A] text-[#111318]',
  },
  {
    id: 'fragile',
    label: 'Moyen',
    shortLabel: 'Moyen',
    description: 'Un peu fatigué, hésitant au lever ou besoin d’attention.',
    toneText: 'Vigilance partagée',
    accentHex: '#B48300',
    surfaceClass: 'bg-[#F3D449] border-[#E0BE2D] text-[#111318]',
  },
  {
    id: 'inquiet',
    label: 'Pas bien',
    shortLabel: 'Pas bien',
    description: 'Inconfort marqué, vertige ou besoin d’aide pour me lever.',
    toneText: 'Échange soignant souhaité',
    accentHex: '#C53930',
    surfaceClass: 'bg-[#E55248] border-[#D03E34] text-white',
  },
];

export const PATIENT_SITUATIONS: SituationOption[] = [
  {
    id: 'etourdissement',
    label: 'Étourdissement au lever',
    detail: 'Tête qui tourne en passant de la position assise à debout.',
    contextFactor: 'Sensation de vertige au lever',
  },
  {
    id: 'sol-glissant',
    label: 'Sol glissant ou obstacle',
    detail: 'Tapis, câble ou sol humide gênant le passage.',
    contextFactor: 'Obstacle signalé dans la chambre',
  },
  {
    id: 'fatigue-jambes',
    label: 'Fatigue ou jambes lourdes',
    detail: 'Manque d’énergie ou appui moins sûr.',
    contextFactor: 'Fatigue musculaire ressentie',
  },
  {
    id: 'eclairage-nuit',
    label: 'Éclairage trop faible la nuit',
    detail: 'Difficulté à distinguer le chemin vers la salle d’eau.',
    contextFactor: 'Visibilité nocturne insuffisante',
  },
  {
    id: 'besoin-appui',
    label: 'Besoin d’appui pour marcher',
    detail: 'Souhait d’une canne, d’un déambulateur ou d’un accompagnement.',
    contextFactor: 'Demande d’appui au déplacement',
  },
  {
    id: 'inconfort-traitement',
    label: 'Somnolence ou inconfort',
    detail: 'Sensation inhabituelle après un changement de rythme.',
    contextFactor: 'Inconfort général à relire ensemble',
  },
];

export const ROOM_SCENARIOS: RoomScenario[] = [
  {
    id: 'lever-nocturne',
    label: 'Lever nocturne',
    timeLabel: '03:14',
    haloLabel: 'Halo ambre doux — guidage au lever',
    haloColor: '#F59E0B',
    radarSummary: '3 levers depuis 23h avec pauses prolongées au bord du lit.',
    movementFactor: 'Levers nocturnes plus fréquents que d’habitude',
    cadenceValue: '0,48 m/s',
    transfersValue: '3 levers',
    dwellValue: '42 s',
    attentionLevel: 'À vérifier',
  },
  {
    id: 'hesitation-lit',
    label: 'Hésitation au lever',
    timeLabel: '07:42',
    haloLabel: 'Halo blanc chaud — présence apaisante',
    haloColor: '#EAB308',
    radarSummary: 'Deux essais de mise debout suivis d’un retour assis.',
    movementFactor: 'Transition assis-debout inhabituellement longue',
    cadenceValue: '0,36 m/s',
    transfersValue: '2 essais',
    dwellValue: '68 s',
    attentionLevel: 'Prioritaire',
  },
  {
    id: 'marche-lente',
    label: 'Allure ralentie',
    timeLabel: '14:20',
    haloLabel: 'Veille neutre discrète',
    haloColor: '#60A5FA',
    radarSummary: 'Trajet continu vers le fauteuil avec arrêts courts.',
    movementFactor: 'Ralentissement progressif sur 48 h',
    cadenceValue: '0,52 m/s',
    transfersValue: '1 trajet',
    dwellValue: '18 s',
    attentionLevel: 'À vérifier',
  },
  {
    id: 'calme',
    label: 'Rythme habituel',
    timeLabel: '10:05',
    haloLabel: 'Veille silencieuse',
    haloColor: '#34D399',
    radarSummary: 'Transitions fluides conformes aux repères de la semaine.',
    movementFactor: 'Aucune variation notable observée',
    cadenceValue: '0,78 m/s',
    transfersValue: '1 lever',
    dwellValue: '8 s',
    attentionLevel: 'Faible',
  },
];

export const CAREGIVER_ACTIONS: { id: CaregiverActionId; label: string; detail: string }[] = [
  {
    id: 'passer-chambre',
    label: 'Passer en chambre',
    detail: 'Vérifier l’environnement et accompagner le lever.',
  },
  {
    id: 'echanger-patient',
    label: 'Ouvrir un échange ponctuel',
    detail: 'Clarifier le ressenti avant toute décision.',
  },
  {
    id: 'ajuster-eclairage',
    label: 'Adapter le signal lumineux',
    detail: 'Renforcer la douceur du halo nocturne.',
  },
  {
    id: 'cloturer-suivi',
    label: 'Consigner aux transmissions',
    detail: 'Information relue sans action urgente.',
  },
];

export const STAGE_CHECKLIST = [
  {
    step: '01',
    title: 'Trois vidéos 1080p en boucle invisible',
    items: [
      'Lévitation assemblée en double tampon fondu (zéro saut de boucle), ouverture mécanique 1080p, puis boucle vivante des 7 pièces éclatées.',
    ],
  },
  {
    step: '02',
    title: 'Navigation continue scroll + clavier',
    items: [
      'Scrollez naturellement ou appuyez sur Flèche Bas / Espace (suivant), Flèche Haut (précédent), D (démo live), F (plein écran), Échap (retour).',
    ],
  },
  {
    step: '03',
    title: 'Projection 16:9 sombre',
    items: [
      'Fond unifié #07080A du début à la fin, plein écran (F), aucun flash blanc en salle sombre.',
    ],
  },
] as const;

// Comparatif avec la concurrence (anonymisé), organisé selon notre cahier des charges.
// Colonne « concurrence » : d'après la documentation publique d'un fournisseur de radar
// plafond (page technologie consultée le 2026-12-04). Ses affirmations ne sont pas vérifiées
// de façon indépendante. « unknown » signifie « non documenté sur cette page », pas « absent ».
export type CheckState = 'yes' | 'no' | 'unknown' | 'todo';

export interface ComparisonItem {
  id: string;
  criterion: string;
  veillance: CheckState;
  other: CheckState;
  note?: string;
}

export interface ComparisonGroup {
  id: string;
  label: string;
  items: ComparisonItem[];
}

export const COMPARISON_GROUPS: ComparisonGroup[] = [
  {
    id: 'techno',
    label: 'Technologiques',
    items: [
      { id: 'radar', criterion: 'Radar, sans caméra', veillance: 'yes', other: 'yes', note: 'Le socle commun aux deux solutions.' },
      { id: 'levers', criterion: 'Suivi des levers et de l’allure', veillance: 'yes', other: 'yes' },
      { id: 'vitaux', criterion: 'Aucune mesure physiologique (respiration, rythme cardiaque)', veillance: 'yes', other: 'no', note: 'Le concurrent annonce mesurer des micro-mouvements vitaux.' },
      { id: 'ouvert', criterion: 'Architecture ouverte et remplaçable', veillance: 'yes', other: 'unknown' },
    ],
  },
  {
    id: 'legal',
    label: 'Légales',
    items: [
      { id: 'image', criterion: 'Aucune image ni vidéo', veillance: 'yes', other: 'yes' },
      { id: 'local', criterion: 'Données traitées sur place, sans quitter la chambre', veillance: 'yes', other: 'no', note: 'Le concurrent transmet en temps réel vers un cloud (Suisse ou UE).' },
      { id: 'micro', criterion: 'Micro coupé physiquement par défaut', veillance: 'yes', other: 'unknown' },
      { id: 'statut', criterion: 'Statut réglementaire validé', veillance: 'todo', other: 'unknown', note: 'Aucun marquage cité sur la page du concurrent. Pour nous : qualification à faire valider.' },
    ],
  },
  {
    id: 'adoption',
    label: 'Adoption (patients et professionnels)',
    items: [
      { id: 'ressenti', criterion: 'Le patient exprime son ressenti sur un écran tactile', veillance: 'yes', other: 'unknown' },
      { id: 'voix', criterion: 'Voix d’accompagnement jusqu’à l’arrivée du soignant', veillance: 'yes', other: 'unknown' },
      { id: 'texte', criterion: 'Messages aussi affichés en texte', veillance: 'yes', other: 'unknown' },
      { id: 'halo', criterion: 'Signal lumineux doux, sans sonnerie stressante', veillance: 'yes', other: 'unknown' },
      { id: 'humain', criterion: 'Validation soignante obligatoire', veillance: 'yes', other: 'unknown' },
    ],
  },
  {
    id: 'scal',
    label: 'Scalabilité',
    items: [
      { id: 'integration', criterion: 'Intégration aux alarmes, à l’appel malade et au dossier patient', veillance: 'todo', other: 'yes', note: 'À construire de notre côté.' },
      { id: 'preuves', criterion: 'Résultats en conditions réelles à l’hôpital', veillance: 'todo', other: 'yes', note: 'Étude intermédiaire annoncée par le concurrent (chiffre du fournisseur). Aucune étude pour nous à ce stade.' },
    ],
  },
  {
    id: 'eco',
    label: 'Économiques et environnementales',
    items: [
      { id: 'coque', criterion: 'Coque biodégradable, matériel démontable et réparable', veillance: 'yes', other: 'unknown' },
      { id: 'cout', criterion: 'Coût et retour sur investissement chiffrés', veillance: 'todo', other: 'unknown', note: 'Aucun prix publié sur la page du concurrent. À chiffrer de notre côté.' },
    ],
  },
];

// Phrases d'exemple de l'accompagnement vocal. À valider avec les équipes soignantes.
export const VOICE_LINES = [
  {
    id: 'bord',
    moment: 'Le patient s’assoit au bord du lit',
    text: 'Bonjour, je suis là. Prenez votre temps, quelqu’un vient vous aider.',
  },
  {
    id: 'lever',
    moment: 'Le patient se lève seul',
    text: 'Restez près de votre lit un instant, s’il vous plaît. Une personne arrive dans un moment.',
  },
  {
    id: 'attente',
    moment: 'L’attente se prolonge',
    text: 'On sait que vous attendez. L’équipe a été prévenue, elle arrive. Vous pouvez vous rasseoir.',
  },
] as const;
