import type {
  CaregiverActionId,
  HardwareLayer,
  MoodOption,
  RoomScenario,
  SituationOption,
} from '../types';

export const ASSETS = {
  wallRoom: '/src/assets/images/veillance_hospital_wall_accurate_1796390251237.jpg',
  veillanceWithPager:
    '/src/assets/images/veillance_hospital_wall_accurate_1796390251237.jpg',
  studioWithEcho: '/assets/aistudio/image_b1ffc606.png',
  bipeurOled: '/src/assets/images/veillance_bipeur_oled_1796382303887.jpg',
  studioAssembled: '/assets/aistudio/image_b1ffc606.png',
  studioExploded: '/assets/aistudio/image_b1ffc606.png',
  videoLevitating:
    '/assets/aistudio/Boucle_parfaite_levitating_device_1e7ea04c.mp4',
  videoExploding:
    '/assets/aistudio/Hardware_exploded_view_animation_519abad5_1080p_dba59465.mp4',
  videoComponentsFloating:
    '/assets/aistudio/Hardware_exploded_view_animation_519abad5_1080p_dba59465.mp4',
  videoEchoExploding:
    '/assets/aistudio/Medical_pager_separating_into_la__2384daea_1080p_f08005ba.mp4',
  echoDockNurseStation:
    '/assets/aistudio/Pagers_resting_on_charging_tray_d8587612_2K_7d207c15.jpg',
  nurseStationDashboardPhoto:
    '/src/assets/images/nurse_monitor_vigilance_chutes_1796394317486.jpg',
} as const;

export const NAV_SECTIONS = [
  { id: 'objet', label: 'Produit', beatIndex: 1 },
  { id: 'anatomie', label: 'Anatomie', beatIndex: 3 },
  { id: 'echo', label: 'Veillance Écho', beatIndex: 13 },
  { id: 'confiance', label: 'IA & RGPD', beatIndex: 16 },
  { id: 'business', label: 'Business Plan', beatIndex: -1 },
] as const;

export const ECHO_HARDWARE_STACK = [
  {
    index: '01',
    name: 'Coque bio-polymère PHA',
    detail: 'Même grain mat blanc-crème que le boîtier mural, étanche IP65 et nettoyable aux solutions hospitalières.',
  },
  {
    index: '02',
    name: 'Écran OLED monochrome 0,96"',
    detail: 'Contraste pur noir/blanc ultra-lisible de nuit : numéro de chambre (204) ou motif court (VERTIGES, FREINS).',
  },
  {
    index: '03',
    name: 'Radio Sub-GHz & BLE 5.3',
    detail: 'Liaison directe à faible latence avec le boîtier mural — traverse les murs épais sans dépendre du Wi-Fi.',
  },
  {
    index: '04',
    name: 'Vibreur haptique & buzzer doux',
    detail: 'Alerte silencieuse par vibration en tournée de nuit, ou tonalité progressive non anxiogène en journée.',
  },
  {
    index: '05',
    name: 'Batterie LiPo 400 mAh',
    detail: 'Plus de 72 heures d’autonomie en garde active — se recharge automatiquement dès qu’il se clipse au mur ou sur le dock.',
  },
  {
    index: '06',
    name: 'Rail magnétique Pogo-Pin',
    detail: 'Aimants néodyme auto-centrants sur la tranche droite du boîtier Veillance + clip blouse en aluminium brossé.',
  },
] as const;

// Coordinates calibrated to Hardware_exploded_view_animation_519abad5_1080p_dba59465.mp4 (settled 9-part exploded view)
export const HARDWARE_LAYERS: HardwareLayer[] = [
  {
    id: 'shell',
    index: '01',
    shortName: 'Coque PHA',
    title: 'Coque frontale biodégradable',
    subtitle: 'Bio-polymère PHA biosourcé',
    description:
      'Façade mate démontable et réparable en bio-polymère PHA — micro-perforée pour le son et conçue sans plastique jetable.',
    specDetail: 'Bio-polymère PHA compostable industriellement',
    safeguard: 'Écoconçue & entièrement démontable',
    markerX: 11,
    markerY: 64,
    zoom: 1.58,
  },
  {
    id: 'halo',
    index: '02',
    shortName: 'Halo LED',
    title: 'Signal lumineux doux',
    subtitle: 'Anneau chaud basse intensité',
    description:
      'Diffuse un halo ambre apaisant au lever nocturne et confirme visuellement l’envoi d’un message sans alarme sonore stressante.',
    specDetail: 'Anneau LED blanc chaud 2700 K progressif',
    safeguard: 'Zéro sonnerie brutale en chambre',
    markerX: 15,
    markerY: 31,
    zoom: 2.05,
  },
  {
    id: 'display',
    index: '03',
    shortName: 'Écran 7"',
    title: 'Écran tactile paysage 7"',
    subtitle: 'Dalle mate antireflet haute lisibilité',
    description:
      'Calme et neutre en veille, il révèle au doigt trois visages évidents puis six pictogrammes concrets pour une inclusivité totale.',
    specDetail: 'Dalle IPS 7" antireflet jour/nuit',
    safeguard: 'Zéro jargon médical · 100 % accessible',
    markerX: 30,
    markerY: 49,
    zoom: 1.72,
  },
  {
    id: 'radar',
    index: '04',
    shortName: 'Radar 60 GHz',
    title: 'Radar millimétrique 60 GHz',
    subtitle: 'Antenne planaire dorée · Sans optique',
    description:
      'Mesure uniquement des vecteurs agrégés de distance, de lever, d’entrée en fauteuil ou de déplacement de lit — jamais d’image ni de silhouette.',
    specDetail: 'Radar 60 GHz basse puissance · portée 4 m',
    safeguard: 'Zéro caméra · Zéro vidéo · Conformité RGPD',
    markerX: 41,
    markerY: 44,
    zoom: 2.0,
  },
  {
    id: 'compute',
    index: '05',
    shortName: 'Raspberry Pi',
    title: 'Calcul local embarqué',
    subtitle: 'Raspberry Pi · Edge AI en chambre',
    description:
      'Traite localement les signaux radar en temps réel, pilote la voix préventive IA et détruit les données brutes sans les envoyer sur un cloud tiers.',
    specDetail: 'Architecture ouverte, modulaire et remplaçable',
    safeguard: 'Traitement 100 % local · Intimité préservée',
    markerX: 52,
    markerY: 50,
    zoom: 1.92,
  },
  {
    id: 'speakers',
    index: '06',
    shortName: 'Haut-parleurs',
    title: 'Double haut-parleur vocal',
    subtitle: 'Paire stéréo calibrée pour la voix',
    description:
      'Deux transducteurs acoustiques ovales offrant une voix naturelle et chaleureuse pour les rappels freins et le contrôle « Allez-vous bien ? ».',
    specDetail: 'Double transducteur vocal clair basse distorsion',
    safeguard: 'Volume adapté jour/nuit sans sursaut',
    markerX: 62,
    markerY: 44,
    zoom: 1.9,
  },
  {
    id: 'microphone',
    index: '07',
    shortName: 'Micro MEMS',
    title: 'Microphone MEMS isolé',
    subtitle: 'Sous-carte dédiée en partie basse',
    description:
      'Séparé physiquement des haut-parleurs et coupé matériellement par défaut : activé uniquement lors de l’échange vocal consenti.',
    specDetail: 'MEMS numérique isolé avec coupure matérielle',
    safeguard: 'Aucune écoute continue · Zéro enregistrement passif',
    markerX: 62,
    markerY: 71,
    zoom: 2.15,
  },
  {
    id: 'power',
    index: '08',
    shortName: 'Alim & Tampon',
    title: 'Alimentation encastrée & batterie tampon',
    subtitle: 'Secteur continu + cellule LiPo de secours',
    description:
      'Branché proprement au mur sans aucun fil au sol, avec une batterie tampon intégrée pour absorber toute micro-coupure électrique.',
    specDetail: 'Régulation murale encastrée + relais LiPo 20 min',
    safeguard: 'Zéro câble au sol · Continuité 24 h/24',
    markerX: 74,
    markerY: 49,
    zoom: 1.86,
  },
  {
    id: 'echo-dock',
    index: '09',
    shortName: 'Veillance Écho',
    title: 'Dock magnétique & stylet Veillance Écho',
    subtitle: 'Charge Pogo-Pin latérale · OLED 0,96"',
    description:
      'Le châssis arrière intègre un rail aimanté qui recharge en continu le bipeur OLED détachable sur la tranche droite du boîtier.',
    specDetail: 'Aimants néodyme + contacts Pogo-Pin + OLED 204',
    safeguard: 'Toujours chargé · Prêt en poche à la demande',
    markerX: 90,
    markerY: 48,
    zoom: 1.85,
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
    label: 'Freins ou inconfort général',
    detail: 'Vérification des freins du fauteuil ou sensation inhabituelle.',
    contextFactor: 'Inconfort ou sécurité matériel à relire ensemble',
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
    openingVoicePrompt:
      'Bonjour, je viens de détecter que vous vous levez. Allez-vous bien ?',
    quickReplies: [
      {
        id: 'ok',
        label: '« Oui, je vais bien »',
        spokenText: 'Oui, je vais bien, je bois juste un verre d’eau.',
        tone: 'positive',
      },
      {
        id: 'non-seul',
        label: '« Non… » (déclenche la question IA)',
        spokenText: 'Non, pas vraiment…',
        tone: 'uncertain',
      },
      {
        id: 'vertiges',
        label: '« J’ai la tête qui tourne en me levant »',
        spokenText: 'Non, j’ai la tête qui tourne beaucoup depuis que je me suis assis au bord du lit.',
        tone: 'alert',
      },
      {
        id: 'toilettes',
        label: '« J’ai besoin d’aide pour marcher »',
        spokenText: 'J’ai les jambes faibles et j’ai peur de tomber en allant aux toilettes.',
        tone: 'alert',
      },
    ],
  },
  {
    id: 'hesitation-lit',
    label: 'Hésitation bord de lit',
    timeLabel: '07:42',
    haloLabel: 'Halo blanc chaud — présence apaisante',
    haloColor: '#EAB308',
    radarSummary: 'Deux essais de mise debout suivis d’un retour assis.',
    movementFactor: 'Transition assis-debout inhabituellement longue',
    cadenceValue: '0,36 m/s',
    transfersValue: '2 essais',
    dwellValue: '68 s',
    attentionLevel: 'Prioritaire',
    openingVoicePrompt:
      'Bonjour, vous semblez hésiter au bord du lit. Allez-vous bien ?',
    quickReplies: [
      {
        id: 'ok',
        label: '« Oui, je reprends juste mon souffle »',
        spokenText: 'Oui merci, tout va bien, je prends juste une seconde avant de me lever.',
        tone: 'positive',
      },
      {
        id: 'non-seul',
        label: '« Non, ça ne va pas »',
        spokenText: 'Non, ça ne va pas trop.',
        tone: 'uncertain',
      },
      {
        id: 'douleur',
        label: '« J’ai mal à la jambe droite »',
        spokenText: 'J’ai une vive douleur dans la jambe droite quand j’essaie de me lever.',
        tone: 'alert',
      },
      {
        id: 'glissant',
        label: '« Le sol est mouillé près du lit »',
        spokenText: 'Il y a de l’eau par terre près du lit et j’ai peur de glisser.',
        tone: 'alert',
      },
    ],
  },
  {
    id: 'fauteuil-freins',
    label: 'Fauteuil roulant',
    timeLabel: '14:20',
    haloLabel: 'Message vocal préventif — entrée fauteuil',
    haloColor: '#3B82F6',
    radarSummary: 'Entrée en fauteuil roulant détectée avant transfert vers le lit.',
    movementFactor: 'Prévention active des transferts sans freins',
    cadenceValue: '0,62 m/s',
    transfersValue: '1 entrée',
    dwellValue: '12 s',
    attentionLevel: 'À vérifier',
    openingVoicePrompt:
      'Bonjour, pensez bien à vérifier que les freins de votre fauteuil roulant sont bloqués avant de vous lever. Allez-vous bien ?',
    quickReplies: [
      {
        id: 'ok',
        label: '« Oui, mes freins sont bien bloqués »',
        spokenText: 'Oui merci pour le rappel, les freins sont bloqués et tout va bien.',
        tone: 'positive',
      },
      {
        id: 'frein-bloque',
        label: '« Je n’arrive pas à bloquer le frein gauche »',
        spokenText: 'Non, le frein gauche est trop dur, je n’arrive pas à le bloquer tout seul.',
        tone: 'alert',
      },
      {
        id: 'non-seul',
        label: '« Non, j’ai un souci »',
        spokenText: 'Non, j’ai un petit souci.',
        tone: 'uncertain',
      },
    ],
  },
  {
    id: 'lit-deplace',
    label: 'Lit déplacé',
    timeLabel: '16:05',
    haloLabel: 'Rappel soignant — freins du lit',
    haloColor: '#10B981',
    radarSummary: 'Déplacement du lit détecté en chambre 204 après soin.',
    movementFactor: 'Vérification des roues du lit recommandée',
    cadenceValue: '0,00 m/s',
    transfersValue: 'Lit bougé',
    dwellValue: '4 s',
    attentionLevel: 'Faible',
    openingVoicePrompt:
      'Rappel préventif pour l’équipe soignante : le lit vient d’être déplacé, pensez à bien enclencher les freins des roues. Tout est-il en ordre ?',
    quickReplies: [
      {
        id: 'ok',
        label: '« Oui, freins du lit verrouillés »',
        spokenText: 'Oui, c’est bon, les freins du lit sont bien enclenchés.',
        tone: 'positive',
      },
      {
        id: 'besoin-aide',
        label: '« Non, le patient glisse du bord »',
        spokenText: 'Non, j’ai besoin d’un collègue en renfort pour réinstaller le patient en sécurité.',
        tone: 'alert',
      },
    ],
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
    title: 'Démo vocale + tactile sur scène',
    items: [
      'Cliquez sur « Démo live » (ou touche D) : lancez « Allez-vous bien ? » avec la voix IA, testez « Oui » puis « Non » pour déclencher la question de suivi et le bipeur OLED Veillance Écho.',
    ],
  },
  {
    step: '02',
    title: 'Navigation fluide scroll + clavier',
    items: [
      'Scrollez librement ou utilisez Flèche Bas / Espace (suivant), Flèche Haut (précédent), D (démo live), B (Business Plan & Slides), F (plein écran).',
    ],
  },
  {
    step: '03',
    title: 'Vidéo flottante Veillance Écho',
    items: [
      'Dans la section Veillance Écho, vous pouvez charger directement votre fichier MP4 du bipeur flottant pour le lire en boucle sur la scène noire.',
    ],
  },
] as const;
