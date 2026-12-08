export interface BusinessPlanSlide {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  metrics?: { label: string; value: string; note?: string }[];
  bullets?: string[];
  table?: {
    headers: string[];
    rows: string[][];
  };
  footnote?: string;
}

export const BUSINESS_PLAN_META = {
  deckTitle: 'Veillance — Business Plan & Mise en Production',
  tagline: 'Prévenir les chutes évitables, sans jamais filmer.',
  seedNeed: '280 000 €',
  unitPriceMain: '500 € TTC',
  unitPricePager: '50 € TTC',
  cogsMainSeries: '~138 €',
  cogsPagerSeries: '~11 €',
} as const;

export const BUSINESS_PLAN_SLIDES: BusinessPlanSlide[] = [
  {
    id: 'cover',
    number: '01',
    eyebrow: 'DOSSIER INVESTISSEURS & MISE EN PRODUCTION',
    title: 'Veillance',
    subtitle:
      'Boîtier mural écoconçu sans caméra + bipeur OLED détachable Veillance Écho pour prévenir les chutes évitables et fluidifier le lien patient-soignant.',
    metrics: [
      { label: 'Pack Veillance', value: '500 €', note: 'COGS série ~138 €' },
      { label: 'Veillance Écho', value: '50 €', note: 'COGS série ~11 €' },
      { label: 'Besoin amorçage', value: '280 k€', note: 'Mise en production 18 mois' },
    ],
    bullets: [
      'Zéro caméra, zéro vidéo, zéro silhouette identifiable : intimité respectée à 100 %.',
      'Traitement local sur le boîtier + validation humaine obligatoire des soignants.',
      'Double marché : Hôpitaux / EHPAD (B2B) et retour à domicile / proches aidants (B2C / HAD).',
    ],
  },
  {
    id: 'problem',
    number: '02',
    eyebrow: '01 · LE PROBLÈME EN FRANCE',
    title: 'Un enjeu majeur de santé publique, freiné par le rejet des caméras.',
    subtitle:
      'Les chutes représentent le premier événement indésirable évitable en établissement et la première cause de perte d’autonomie chez les seniors.',
    metrics: [
      { label: 'Chutes / an (65+)', value: '> 2 M', note: 'Santé publique France' },
      { label: 'Hospitalisations / an', value: '~130 000', note: 'Coût majeur pour l’assurance maladie' },
      { label: 'Décès / an', value: '~10 000', note: 'Plan national antichute' },
    ],
    bullets: [
      'Les moments les plus critiques : levers nocturnes, transferts lit-fauteuil, freins non verrouillés et vertiges non signalés.',
      'Les solutions actuelles coûtent 1 200 à 2 500 € par chambre et reposent souvent sur des caméras refusées par les familles et les équipes.',
      'Les soignants subissent une fatigue aux alarmes : ils ont besoin d’informations calmes, contextualisées et fiables.',
    ],
    footnote:
      'Objectif Veillance : agir sur les facteurs évitables là où les programmes multifactoriels réduisent les chutes de 20 à 30 % dans la littérature clinique.',
  },
  {
    id: 'product',
    number: '03',
    eyebrow: '02 · LA SOLUTION PRODUIT',
    title: 'Un duo hardware simple, calme et modulaire.',
    subtitle:
      'Un boîtier mural alimenté en encastré (zéro câble qui traîne) couplé à un bipeur magnétique détachable à écran OLED monochrome.',
    metrics: [
      { label: 'Capteur principal', value: 'Radar 60 GHz', note: 'Sans optique ni image' },
      { label: 'Écran bipeur', value: 'OLED 0,96"', note: 'Lisible dans le noir (~1,10 €)' },
      { label: 'Coque écoconçue', value: 'PHA biosourcé', note: 'Démontable et réparable' },
    ],
    bullets: [
      'Pack Veillance (500 €) : radar 60 GHz local, écran patient 3 visages (« Bien / Moyen / Pas bien »), messages vocaux doux contextuels (rappel freins fauteuil/lit) et halo nocturne.',
      'Veillance Écho (50 €) : bipeur OLED détachable, recharge magnétique sur la tranche droite, mode vibreur silencieux la nuit, étanchéité IP65.',
      'Double affichage du bipeur : « CH. 204 · LEVER » en hôpital (1 seul bipeur universel par soignant) ou motif direct (« VERTIGES », « LEVER NUIT ») pour le proche aidant à domicile.',
    ],
  },
  {
    id: 'ethics',
    number: '04',
    eyebrow: '03 · ARCHITECTURE & GARDE-FOUS',
    title: 'Conçu dès le premier jour pour la confiance clinique.',
    subtitle:
      'Pas de promesse magique : une aide factuelle à la compréhension du contexte, toujours sous contrôle humain.',
    bullets: [
      'Positionnement réglementaire clair au lancement : outil de communication et de prévention non intrusif — ni dispositif médical (hors DM), ni diagnostic, ni prédiction certaine.',
      'Intimité by-design : zéro capteur optique, micro MEMS physiquement séparé et coupé par défaut, calcul 100 % local au bord.',
      'Alimentation encastrée (gaine tête de lit / PoE) + mini batterie tampon 20 min pour encaisser les micro-coupures sans fil apparent au sol.',
      'Validation humaine obligatoire : chaque signal au poste soignant demande une lecture et une décision explicite de l’équipe.',
    ],
  },
  {
    id: 'bom',
    number: '05',
    eyebrow: '04 · COÛTS INDUSTRIELS (BOM SÉRIE 1 000 UNITÉS)',
    title: 'Des marges brutes hardware saines dès la première série.',
    subtitle:
      'Architecture basée sur des composants éprouvés, sans écran sur mesure coûteux ni moule LCD spécifique.',
    table: {
      headers: ['Sous-ensemble', 'Pack Veillance (500 €)', 'Veillance Écho (50 €)'],
      rows: [
        ['Électronique & radio (SoC / Radar 60 GHz / BLE)', '48,00 €', '1,80 €'],
        ['Écran (IPS 7" tactile vs OLED 0,96" monochrome)', '22,00 €', '1,10 €'],
        ['Audio, vibreur, batterie tampon / LiPo & charge', '14,00 €', '1,85 €'],
        ['PCB, connectique, aimants & capteurs annexes', '16,00 €', '2,10 €'],
        ['Coque PHA biodégradable & plaque aluminium', '20,00 €', '1,90 €'],
        ['Assemblage, tests QC, étanchéité IP65 & pack', '18,00 €', '2,25 €'],
        ['COÛT INDUSTRIEL TOTAL (COGS)', '138,00 € (marge ~67 %)', '11,00 € (marge ~74 %)'],
      ],
    },
    footnote:
      'Calcul de marge sur prix HT (416,67 € HT pour le boîtier, 41,67 € HT pour Veillance Écho). Prototypes initiaux (10 u.) estimés à ~290 € / boîtier et ~26,70 € / bipeur.',
  },
  {
    id: 'business-model',
    number: '06',
    eyebrow: '05 · MODÈLE ÉCONOMIQUE & PRICING',
    title: '3× moins cher que l’existant, avec récurrence B2B optionnelle.',
    subtitle:
      'Une offre lisible qui supprime les freins d’achat des EHPAD tout en créant un revenu récurrent sur le parc installé.',
    metrics: [
      { label: 'Pack Veillance', value: '500 € TTC', note: 'Achat unitaire ou leasing 24 mois' },
      { label: 'Veillance Écho', value: '50 € TTC', note: '1 par soignant ou par proche' },
      { label: 'Supervision B2B', value: '9 € / mois', note: 'Option poste soins, MAJ & SAV' },
    ],
    bullets: [
      'Offre Établissements (EHPAD / Cliniques / CHU) : 500 € par chambre + 50 € par Veillance Écho appairé à toute l’aile + option supervision/maintenance 9 €/chambre/mois.',
      'Offre Domicile / HAD (« Pack Sérénité ») : 550 € TTC (1 boîtier Veillance + 1 Veillance Écho aimanté), prêt à brancher, sans abonnement obligatoire.',
      'Panier moyen EHPAD (40 chambres + 8 bipeurs) : ~20 400 € de hardware + ~4 320 €/an de maintenance.',
    ],
  },
  {
    id: 'investment',
    number: '07',
    eyebrow: '06 · INVESTISSEMENT POUR LA MISE EN PRODUCTION',
    title: 'Besoin d’amorçage : 280 000 € pour passer du MVP à la série certifiée.',
    subtitle:
      'Un budget maîtrisé, finançable par mix subventions publiques (BPI France / régions) et amorçage privé.',
    table: {
      headers: ['Poste d’investissement', 'Montant', 'Part', 'Livrable clé'],
      rows: [
        ['Industrialisation & moules PHA (DFM)', '65 000 €', '23 %', 'Outillage coques boîtier + bipeur'],
        ['R&D embarquée, firmware & poste soins', '65 000 €', '23 %', 'Logiciel v1 stable + synthèse vocale'],
        ['Certifications (CE, RED 60 GHz, CEM, IP65)', '55 000 €', '20 %', 'Conformité mise sur marché UE'],
        ['Pré-série pilote (200 boîtiers + 300 bipeurs)', '45 000 €', '16 %', 'Stock de déploiement initial'],
        ['Pilotes cliniques & commercialisation', '35 000 €', '13 %', '2 établissements pilotes + salon'],
        ['Trésorerie de sécurité & imprévus', '15 000 €', '5 %', 'Tampon composants / logistique'],
      ],
    },
    footnote:
      'Mix financement cible : 100 k€ non-dilutif (BPI Bourse French Tech / concours santé) + 180 k€ Love Money / Business Angels.',
  },
  {
    id: 'roadmap',
    number: '08',
    eyebrow: '07 · FEUILLE DE ROUTE 18 MOIS',
    title: 'De la validation terrain aux 1 000 premières chambres équipées.',
    subtitle:
      'Dé-risquage progressif : preuve d’usage terrain avant d’engager les moules industriels.',
    bullets: [
      'M1 – M4 (Validation terrain) : 20 prototypes imprimés, tests ergonomiques avec 2 EHPAD partenaires, calibrage des messages vocaux anti-fatigue.',
      'M5 – M9 (Industrialisation & Certification) : Gel design mécanique (DFM), fabrication des moules PHA, passage laboratoire CE / RED (radar 60 GHz) / CEM / IP65.',
      'M10 – M12 (Pré-série & Premières ventes) : Production de 250 boîtiers et 350 bipeurs chez un EMS français/européen, déploiement des 5 premiers établissements.',
      'M13 – M18 (Montée en cadence) : Lancement du Pack Domicile (HAD / mutuelles / prestataires de santé à domicile) et objectif 1 500+ chambres équipées.',
    ],
  },
  {
    id: 'financials',
    number: '09',
    eyebrow: '08 · PRÉVISIONS FINANCIÈRES (3 ANS)',
    title: 'Atteinte du point mort dès la deuxième année d’exploitation.',
    subtitle:
      'Hypothèses prudentes basées sur 5 établissements en An 1, 35 en An 2 et 110 en An 3 + montée progressive du canal domicile.',
    table: {
      headers: ['Indicateur', 'Année 1', 'Année 2', 'Année 3'],
      rows: [
        ['Packs Veillance vendus (500 € TTC)', '250 u.', '1 800 u.', '6 000 u.'],
        ['Veillance Écho vendus (50 € TTC)', '350 u.', '2 200 u.', '7 500 u.'],
        ['Chiffre d’affaires total (HT)', '126 k€', '945 k€', '3 340 k€'],
        ['Dont récurrent B2B (maintenance 9 €/m)', '8 k€', '108 k€', '540 k€'],
        ['Marge brute globale', '64 %', '68 %', '71 %'],
        ['Résultat d’exploitation (EBITDA)', '-145 k€', '+65 k€', '+790 k€'],
      ],
    },
    footnote:
      'Point mort opérationnel estimé autour de ~1 100 boîtiers vendus par an (S2 Année 2).',
  },
  {
    id: 'ask',
    number: '10',
    eyebrow: '09 · PROCHAINES ÉTAPES & PARTENARIAT',
    title: 'Rejoignez le lancement industriel de Veillance.',
    subtitle:
      'Nous recherchons 280 k€ d’amorçage et 2 établissements pilotes pour prouver l’impact terrain dès cette année.',
    metrics: [
      { label: 'Amorçage recherché', value: '280 k€', note: 'Mix BPI + investisseurs' },
      { label: 'Pilotes cibles', value: '2 EHPAD / CHU', note: '20 à 40 chambres test' },
      { label: 'Mise sur marché', value: '12 mois', note: 'Première pré-série certifiée' },
    ],
    bullets: [
      'Démonstration live disponible dès maintenant : boîtier radar sans caméra + écran patient + poste soignant.',
      'Modèle transparent, matériel écoconçu et souverain, marges saines dès la première série.',
      'Parlons déploiement pilote ou tour d’amorçage : l’équipe Veillance est disponible après le pitch.',
    ],
  },
];
