// Curated offline-ready Philippine reforestation sites, NGO batches, quiz questions, and subscription tiers.
// Mirrors supabase/seed.sql so the app works offline-first out of the box and syncs cleanly when Supabase is configured.

import type { SubscriptionTier } from '../lib/gameRules';

export interface PlantingBatch {
  id: string;
  batchCode: string;
  status: 'pledged' | 'nursery' | 'planted' | 'verified';
  targetTrees: number;
  plantedTrees: number;
  survivalRatePct: number;
  plantedDateLabel: string;
  gpsLabel: string;
  polygonCoords: [number, number][];
}

export interface PlantingSite {
  id: string;
  slug: string;
  name: string;
  region: string;
  headline: string;
  description: string;
  species: string[];
  costPerTreePhp: number;
  isRecommended: boolean;
  mapX: number; // 0..100 percentage on Philippines SVG map
  mapY: number; // 0..100 percentage on Philippines SVG map
  accentColor: string;
  partner: {
    name: string;
    verified: boolean;
    website: string;
  };
  batch: PlantingBatch;
}

export const PLANTING_SITES: PlantingSite[] = [
  {
    id: '22222222-2222-2222-2222-222222222201',
    slug: 'sierra-madre',
    name: 'Sierra Madre',
    region: 'Luzon',
    headline: 'Protecting Luzon’s Natural Typhoon Shield',
    description:
      'Sierra Madre acts as Luzon’s living barrier against super typhoons while safeguarding critically endangered dipterocarp corridors.',
    species: ['Narra', 'White Lauan', 'Molave', 'Kamagong'],
    costPerTreePhp: 50,
    isRecommended: true,
    mapX: 55,
    mapY: 26,
    accentColor: '#136F2D',
    partner: {
      name: 'Sierra Madre Canopy Coalition',
      verified: true,
      website: 'https://foresty.ph/partners/sierra-madre',
    },
    batch: {
      id: '33333333-3333-3333-3333-333333333301',
      batchCode: 'PH-SM-2026-Q4',
      status: 'verified',
      targetTrees: 5000,
      plantedTrees: 3420,
      survivalRatePct: 91.5,
      plantedDateLabel: 'Oct 2026',
      gpsLabel: '14.805° N, 121.410° E',
      polygonCoords: [
        [121.38, 14.78],
        [121.44, 14.78],
        [121.44, 14.83],
        [121.38, 14.83],
      ],
    },
  },
  {
    id: '22222222-2222-2222-2222-222222222202',
    slug: 'bukidnon',
    name: 'Bukidnon',
    region: 'Northern Mindanao',
    headline: 'Restoring Woodland Biodiversity in Bukidnon',
    description:
      'Highland native forest restoration along the Mt. Kitanglad foothills, rebuilding watershed flow and Philippine Eagle habitat.',
    species: ['Philippine Oak', 'Almaciga', 'Native Bamboo', 'Falcata'],
    costPerTreePhp: 50,
    isRecommended: false,
    mapX: 69,
    mapY: 75,
    accentColor: '#17A00D',
    partner: {
      name: 'Mindanao Highland Reforestation',
      verified: true,
      website: 'https://foresty.ph/partners/mindanao',
    },
    batch: {
      id: '33333333-3333-3333-3333-333333333302',
      batchCode: 'PH-BK-2026-Q4',
      status: 'verified',
      targetTrees: 4000,
      plantedTrees: 2890,
      survivalRatePct: 89.2,
      plantedDateLabel: 'Nov 2026',
      gpsLabel: '8.145° N, 124.950° E',
      polygonCoords: [
        [124.92, 8.12],
        [124.98, 8.12],
        [124.98, 8.17],
        [124.92, 8.17],
      ],
    },
  },
  {
    id: '22222222-2222-2222-2222-222222222206',
    slug: 'leyte',
    name: 'Leyte',
    region: 'Eastern Visayas',
    headline: 'Coastal Mangroves & Upland Canopies in Leyte',
    description:
      'Rebuilding typhoon-resilient mangrove shields and upland native hardwoods with local fisherfolk and youth stewards.',
    species: ['Bakawan Babae', 'Talisay', 'Bagras', 'Narra'],
    costPerTreePhp: 50,
    isRecommended: true,
    mapX: 73,
    mapY: 57,
    accentColor: '#0DB12B',
    partner: {
      name: 'Visayas Coastal & Upland Green',
      verified: true,
      website: 'https://foresty.ph/partners/visayas',
    },
    batch: {
      id: '33333333-3333-3333-3333-333333333306',
      batchCode: 'PH-LY-2026-Q4',
      status: 'verified',
      targetTrees: 6000,
      plantedTrees: 4120,
      survivalRatePct: 90.8,
      plantedDateLabel: 'Nov 2026',
      gpsLabel: '11.210° N, 124.990° E',
      polygonCoords: [
        [124.96, 11.18],
        [125.02, 11.18],
        [125.02, 11.24],
        [124.96, 11.24],
      ],
    },
  },
  {
    id: '22222222-2222-2222-2222-222222222204',
    slug: 'palawan',
    name: 'Palawan',
    region: 'MIMAROPA',
    headline: 'Safeguarding Palawan’s Last Ecological Frontier',
    description:
      'Protecting coastal blue-carbon mangroves and lowland wildlife corridors for endemic hornbills and marine nurseries.',
    species: ['Bakawan', 'Ipil', 'Dao', 'Mangrove'],
    costPerTreePhp: 50,
    isRecommended: false,
    mapX: 28,
    mapY: 64,
    accentColor: '#15803D',
    partner: {
      name: 'Palawan Biodiversity Trust',
      verified: true,
      website: 'https://foresty.ph/partners/palawan',
    },
    batch: {
      id: '33333333-3333-3333-3333-333333333304',
      batchCode: 'PH-PL-2026-Q4',
      status: 'verified',
      targetTrees: 3500,
      plantedTrees: 2110,
      survivalRatePct: 93.4,
      plantedDateLabel: 'Oct 2026',
      gpsLabel: '9.745° N, 118.730° E',
      polygonCoords: [
        [118.7, 9.72],
        [118.76, 9.72],
        [118.76, 9.77],
        [118.7, 9.77],
      ],
    },
  },
  {
    id: '22222222-2222-2222-2222-222222222203',
    slug: 'taguig-city',
    name: 'Taguig City',
    region: 'Metro Manila',
    headline: 'Cooling Urban Pocket Forests in Taguig City',
    description:
      'Native urban shade corridors and Laguna de Bay shoreline trees lowering neighborhood temperatures for students and commuters.',
    species: ['Banaba', 'Narra', 'Fire Tree', 'Ilang-Ilang'],
    costPerTreePhp: 50,
    isRecommended: false,
    mapX: 46,
    mapY: 38,
    accentColor: '#1E8E3E',
    partner: {
      name: 'Sierra Madre Canopy Coalition',
      verified: true,
      website: 'https://foresty.ph/partners/sierra-madre',
    },
    batch: {
      id: '33333333-3333-3333-3333-333333333303',
      batchCode: 'PH-TG-2026-Q4',
      status: 'planted',
      targetTrees: 1500,
      plantedTrees: 980,
      survivalRatePct: 94.0,
      plantedDateLabel: 'Nov 2026',
      gpsLabel: '14.520° N, 121.070° E',
      polygonCoords: [
        [121.06, 14.51],
        [121.08, 14.51],
        [121.08, 14.53],
        [121.06, 14.53],
      ],
    },
  },
  {
    id: '22222222-2222-2222-2222-222222222205',
    slug: 'misamis-oriental',
    name: 'Misamis Oriental',
    region: 'Northern Mindanao',
    headline: 'Agroforestry Slopes in Misamis Oriental',
    description:
      'Community-managed cacao shade canopies stabilizing riverbanks above Macajalar Bay while supporting farmer livelihoods.',
    species: ['Narra', 'Cacao Shade Trees', 'Lauan', 'Bitaog'],
    costPerTreePhp: 50,
    isRecommended: false,
    mapX: 66,
    mapY: 69,
    accentColor: '#166534',
    partner: {
      name: 'Mindanao Highland Reforestation',
      verified: true,
      website: 'https://foresty.ph/partners/mindanao',
    },
    batch: {
      id: '33333333-3333-3333-3333-333333333305',
      batchCode: 'PH-MO-2026-Q4',
      status: 'nursery',
      targetTrees: 2500,
      plantedTrees: 1450,
      survivalRatePct: 88.0,
      plantedDateLabel: 'Dec 2026',
      gpsLabel: '8.505° N, 124.680° E',
      polygonCoords: [
        [124.65, 8.48],
        [124.71, 8.48],
        [124.71, 8.53],
        [124.65, 8.53],
      ],
    },
  },
];

export type QuizCategoryId = 'nature-wildlife' | 'forestry-trees' | 'climate-change' | 'sustainable-living';

export interface QuizCategory {
  id: QuizCategoryId;
  dbId: string;
  title: string;
  subtitle: string;
  iconKey: 'tree' | 'roots' | 'earth' | 'recycle';
  sponsorBadge?: string;
}

export const QUIZ_CATEGORIES: QuizCategory[] = [
  {
    id: 'nature-wildlife',
    dbId: '55555555-5555-5555-5555-555555555501',
    title: 'Nature & Wildlife',
    subtitle: 'Philippine biodiversity & ecosystems',
    iconKey: 'tree',
    sponsorBadge: 'Sierra Madre Youth Pool',
  },
  {
    id: 'forestry-trees',
    dbId: '55555555-5555-5555-5555-555555555502',
    title: 'Forestry & Tree Knowledge',
    subtitle: 'Native species, roots & canopy science',
    iconKey: 'roots',
  },
  {
    id: 'climate-change',
    dbId: '55555555-5555-5555-5555-555555555503',
    title: 'Climate Change',
    subtitle: 'Carbon sinks, typhoons & cooling cities',
    iconKey: 'earth',
  },
  {
    id: 'sustainable-living',
    dbId: '55555555-5555-5555-5555-555555555504',
    title: 'Sustainable Living',
    subtitle: 'Daily eco-habits that protect forests',
    iconKey: 'recycle',
  },
];

export interface QuizQuestion {
  id: string;
  categoryId: QuizCategoryId;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  ecoFact: string;
}

export const ONBOARDING_MICRO_QUIZ: QuizQuestion = {
  id: 'onboarding-sierra-madre',
  categoryId: 'nature-wildlife',
  prompt: 'Which Philippine mountain range is known as the backbone of Luzon’s biodiversity?',
  options: ['Cordillera Central', 'Sierra Madre', 'Mt. Apo Ridge', 'Zambales Range'],
  correctIndex: 1,
  ecoFact: 'The Sierra Madre stretches 540 km along eastern Luzon, weakening typhoons before they hit cities.',
};

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Nature & Wildlife (10)
  {
    id: 'nw-1',
    categoryId: 'nature-wildlife',
    prompt: 'What is the largest rainforest in the world?',
    options: ['Congo Rainforest', 'Amazon Rainforest', 'Daintree Rainforest', 'Valdivian Rainforest'],
    correctIndex: 1,
    ecoFact: 'The Amazon spans nine countries and stores over 150 billion metric tons of carbon.',
  },
  {
    id: 'nw-2',
    categoryId: 'nature-wildlife',
    prompt: 'Which critically endangered raptor depends on old-growth Philippine forests?',
    options: ['Philippine Eagle', 'Brahminy Kite', 'Peregrine Falcon', 'White-bellied Sea Eagle'],
    correctIndex: 0,
    ecoFact: 'Each nesting pair of Philippine Eagles requires up to 130 km² of healthy forest.',
  },
  {
    id: 'nw-3',
    categoryId: 'nature-wildlife',
    prompt: 'Why are mangrove roots vital to coastal marine life in Palawan and Leyte?',
    options: ['They remove salt from fish', 'They shelter juvenile fish and crabs', 'They block all waves forever', 'They warm shallow bays'],
    correctIndex: 1,
    ecoFact: 'Mangrove prop roots serve as safe nurseries for fish while protecting shorelines from storm surge.',
  },
  {
    id: 'nw-4',
    categoryId: 'nature-wildlife',
    prompt: 'Which tiny nocturnal primate endemic to Bohol and Mindanao clings to slender saplings?',
    options: ['Long-tailed Macaque', 'Philippine Tarsier', 'Slow Loris', 'Proboscis Monkey'],
    correctIndex: 1,
    ecoFact: 'Philippine Tarsiers help control forest insect populations every night.',
  },
  {
    id: 'nw-5',
    categoryId: 'nature-wildlife',
    prompt: 'What role do hornbills play in Philippine rainforests?',
    options: ['They are seed dispersers across wide ridges', 'They chew down mature trunks', 'They dry out riverbanks', 'They migrate to Antarctica'],
    correctIndex: 0,
    ecoFact: 'Called "farmers of the forest," hornbills swallow large rainforest fruits and spread seeds kilometers away.',
  },
  {
    id: 'nw-6',
    categoryId: 'nature-wildlife',
    prompt: 'Which Palawan mammal is famous for its protective overlapping scales?',
    options: ['Binturong', 'Philippine Pangolin', 'Tamaraw', 'Cloud Rat'],
    correctIndex: 1,
    ecoFact: 'The Palawan pangolin keeps forest termite colonies balanced and urgently needs intact lowland habitat.',
  },
  {
    id: 'nw-7',
    categoryId: 'nature-wildlife',
    prompt: 'Which rare wild dwarf buffalo lives only on Mindoro Island?',
    options: ['Carabao', 'Tamaraw', 'Anoa', 'Gaur'],
    correctIndex: 1,
    ecoFact: 'Fewer than 600 wild Tamaraws survive, making upland grass-forest corridors essential.',
  },
  {
    id: 'nw-8',
    categoryId: 'nature-wildlife',
    prompt: 'What does a healthy watershed forest do during heavy monsoon rains?',
    options: ['Speeds up flash floods', 'Acts like a sponge and releases water slowly', 'Stops rain from falling', 'Turns soil into clay'],
    correctIndex: 1,
    ecoFact: 'Forest roots and leaf litter absorb rainfall, preventing mudslides and keeping streams flowing in dry months.',
  },
  {
    id: 'nw-9',
    categoryId: 'nature-wildlife',
    prompt: 'Roughly what share of land-dwelling animals and plants live in forests?',
    options: ['About 10%', 'About 30%', 'Over 80%', 'Less than 5%'],
    correctIndex: 2,
    ecoFact: 'Over 80% of terrestrial biodiversity relies on forest ecosystems for food and shelter.',
  },
  {
    id: 'nw-10',
    categoryId: 'nature-wildlife',
    prompt: 'Which mountain range is called Luzon’s biodiversity backbone?',
    options: ['Cordillera Central', 'Sierra Madre', 'Mt. Apo Ridge', 'Zambales Range'],
    correctIndex: 1,
    ecoFact: 'Sierra Madre holds one of the highest concentrations of endemic plants and birds in Southeast Asia.',
  },

  // Forestry & Tree Knowledge (10)
  {
    id: 'ft-1',
    categoryId: 'forestry-trees',
    prompt: 'Which tree species is known to live for thousands of years?',
    options: ['Cherry Blossom', 'Bristlecone Pine', 'Red Maple', 'Willow'],
    correctIndex: 1,
    ecoFact: 'Great Basin Bristlecone Pines can surpass 4,800 years thanks to ultra-dense resinous wood.',
  },
  {
    id: 'ft-2',
    categoryId: 'forestry-trees',
    prompt: 'What is the national tree of the Philippines?',
    options: ['Acacia', 'Narra', 'Mahogany', 'Banyan'],
    correctIndex: 1,
    ecoFact: 'Narra enriches degraded soil with nitrogen and blooms with fragrant yellow flowers for bees.',
  },
  {
    id: 'ft-3',
    categoryId: 'forestry-trees',
    prompt: 'Why do reforestation NGOs plant mixed native trees instead of exotic monocultures?',
    options: ['Native trees need zero sunlight', 'Native mixes support local wildlife and resist pests', 'Exotic trees make no oxygen', 'Monocultures grow underground'],
    correctIndex: 1,
    ecoFact: 'Diverse native plantings survive droughts and typhoons far better than single-species plantations.',
  },
  {
    id: 'ft-4',
    categoryId: 'forestry-trees',
    prompt: 'How do mycorrhizal fungi help young forest seedlings thrive?',
    options: ['They block water uptake', 'They link roots to share water and nutrients', 'They harden leaves into bark', 'They prevent pollination'],
    correctIndex: 1,
    ecoFact: 'Underground fungal networks act like nature’s highway, transferring nutrients between neighboring trees.',
  },
  {
    id: 'ft-5',
    categoryId: 'forestry-trees',
    prompt: 'Which internal tree tissue pulls water upward from roots to leaves?',
    options: ['Outer bark', 'Xylem', 'Petals', 'Seed coat'],
    correctIndex: 1,
    ecoFact: 'A single mature forest tree can pump hundreds of liters of water upward through its xylem each day.',
  },
  {
    id: 'ft-6',
    categoryId: 'forestry-trees',
    prompt: 'What does "survival rate" measure in verified reforestation batches?',
    options: ['How tall seeds are', 'Percentage of planted seedlings still healthy after 1–3 years', 'Number of leaves per branch', 'Cost of nursery pots'],
    correctIndex: 1,
    ecoFact: 'Monitoring survival rates ensures funded trees actually grow into resilient forest canopies.',
  },
  {
    id: 'ft-7',
    categoryId: 'forestry-trees',
    prompt: 'Which native Philippine tree family forms the tallest canopy in lowland rainforests?',
    options: ['Dipterocarps (e.g., Lauan)', 'Cacti', 'Tundra Birch', 'Arctic Willow'],
    correctIndex: 0,
    ecoFact: 'Winged dipterocarp seeds spin like helicopters on the breeze to colonize forest gaps.',
  },
  {
    id: 'ft-8',
    categoryId: 'forestry-trees',
    prompt: 'What is the best season to outplant nursery seedlings in tropical regions?',
    options: ['Peak dry heat', 'Start of the rainy season', 'During a direct typhoon', 'Mid-drought'],
    correctIndex: 1,
    ecoFact: 'Planting at the start of the wet season gives young roots months of moisture to anchor deeply.',
  },
  {
    id: 'ft-9',
    categoryId: 'forestry-trees',
    prompt: 'What is "agroforestry"?',
    options: ['Clearing all trees for concrete', 'Growing native trees alongside crops like cacao or coffee', 'Painting tree trunks', 'Planting only indoors'],
    correctIndex: 1,
    ecoFact: 'Agroforestry restores canopy cover while giving rural communities steady harvests and income.',
  },
  {
    id: 'ft-10',
    categoryId: 'forestry-trees',
    prompt: 'Why is mulching around newly planted seedlings helpful?',
    options: ['It traps moisture and suppresses competing weeds', 'It keeps roots frozen', 'It blocks rainfall', 'It turns soil into sand'],
    correctIndex: 0,
    ecoFact: 'Organic leaf mulch cools soil around young roots and decomposes into rich forest humus.',
  },

  // Climate Change (10)
  {
    id: 'cc-1',
    categoryId: 'climate-change',
    prompt: 'What gas is primarily responsible for human-driven global warming?',
    options: ['Oxygen (O2)', 'Nitrogen (N2)', 'Carbon Dioxide (CO2)', 'Helium (He)'],
    correctIndex: 2,
    ecoFact: 'Trees pull CO2 from the atmosphere via photosynthesis and lock carbon inside trunks, roots, and soil.',
  },
  {
    id: 'cc-2',
    categoryId: 'climate-change',
    prompt: 'Roughly how much forest area is lost worldwide every single second?',
    options: ['One classroom', 'A football pitch', 'A whole ocean', 'A single flower pot'],
    correctIndex: 1,
    ecoFact: 'Global tree cover loss averages roughly one football pitch every second—making daily action urgent.',
  },
  {
    id: 'cc-3',
    categoryId: 'climate-change',
    prompt: 'How do urban trees in cities like Taguig lower afternoon street heat?',
    options: ['By generating wind turbines', 'By shading pavement and cooling air via evapotranspiration', 'By absorbing Wi-Fi', 'By stopping clouds'],
    correctIndex: 1,
    ecoFact: 'Tree-lined streets can feel 2–5°C cooler than bare asphalt during Philippine summer peaks.',
  },
  {
    id: 'cc-4',
    categoryId: 'climate-change',
    prompt: 'Which coastal ecosystem stores up to 4x more carbon per hectare than inland forests?',
    options: ['Mangrove forests', 'Dry gravel beaches', 'Concrete seawalls', 'Parking lots'],
    correctIndex: 0,
    ecoFact: 'Mangrove mud holds "blue carbon" for centuries when kept intact and undisturbed.',
  },
  {
    id: 'cc-5',
    categoryId: 'climate-change',
    prompt: 'What is a "carbon sink"?',
    options: ['A coal warehouse', 'A natural system that absorbs more carbon than it emits', 'An exhaust pipe', 'A diesel tank'],
    correctIndex: 1,
    ecoFact: 'Forests, mangroves, and oceans absorb roughly half of human carbon emissions each year.',
  },
  {
    id: 'cc-6',
    categoryId: 'climate-change',
    prompt: 'About how much CO2 can one mature tropical tree absorb in a year?',
    options: ['0.2 kg', 'Around 20–22 kg', '5,000 kg', '0 kg'],
    correctIndex: 1,
    ecoFact: 'Over a 40-year lifespan, a single healthy native tree can sequester nearly a metric ton of CO2.',
  },
  {
    id: 'cc-7',
    categoryId: 'climate-change',
    prompt: 'Why does protecting existing old-growth forests matter alongside planting new trees?',
    options: ['Old trees release carbon faster', 'Old-growth forests already lock massive irreplaceable carbon stores', 'New saplings cannot grow near rain', 'Old forests have no wildlife'],
    correctIndex: 1,
    ecoFact: 'Conservation + native reforestation work together: protecting intact canopies prevents immediate emissions.',
  },
  {
    id: 'cc-8',
    categoryId: 'climate-change',
    prompt: 'How do highland forests in Bukidnon protect lowland towns during typhoons?',
    options: ['Roots stabilize steep slopes against landslides', 'Canopies turn rain into snow', 'Trees push storms west', 'Leaves freeze rivers'],
    correctIndex: 0,
    ecoFact: 'Deep tree root mats bind hillside soil, cutting deadly landslide risk after extreme rainfall.',
  },
  {
    id: 'cc-9',
    categoryId: 'climate-change',
    prompt: 'What happens to stored carbon when a tropical forest is burned?',
    options: ['It disappears permanently', 'It returns quickly to the atmosphere as CO2', 'It turns into liquid oxygen', 'It sinks into outer space'],
    correctIndex: 1,
    ecoFact: 'Deforestation and forest fires account for roughly 10% of global greenhouse gas emissions.',
  },
  {
    id: 'cc-10',
    categoryId: 'climate-change',
    prompt: 'What is "greenhouse effect" warming caused by?',
    options: ['Heat-trapping gases keeping extra solar energy in the lower atmosphere', 'Too many parks in cities', 'Planting native trees', 'Solar panels cooling rooftops'],
    correctIndex: 0,
    ecoFact: 'Cutting emissions and restoring forests work hand in hand to stabilize Earth’s energy balance.',
  },

  // Sustainable Living (10)
  {
    id: 'sl-1',
    categoryId: 'sustainable-living',
    prompt: 'Which of the following items is compostable?',
    options: ['Helium (He)', 'Banana Peel', 'Aluminum Foil', 'Styrofoam Cup'],
    correctIndex: 1,
    ecoFact: 'Composting fruit peels returns nutrients to soil instead of producing landfill methane.',
  },
  {
    id: 'sl-2',
    categoryId: 'sustainable-living',
    prompt: 'Which of the 3Rs prevents the most emissions before waste is even made?',
    options: ['Recycle', 'Reduce', 'Repaint', 'Replace'],
    correctIndex: 1,
    ecoFact: 'Reducing unnecessary consumption saves raw materials, factory energy, and shipping fuel upfront.',
  },
  {
    id: 'sl-3',
    categoryId: 'sustainable-living',
    prompt: 'Why does choosing more plant-forward meals help protect tropical forests?',
    options: ['Pasture and animal feed crops drive most deforestation', 'Vegetables grow without water', 'Meat cannot be shipped', 'Plants need more plastic'],
    correctIndex: 0,
    ecoFact: 'Shifting even a few meals a week toward local plants shrinks agricultural pressure on forests.',
  },
  {
    id: 'sl-4',
    categoryId: 'sustainable-living',
    prompt: 'What daily habit cuts hidden "phantom" electricity draw at home?',
    options: ['Turning brightness to max', 'Unplugging idle chargers and switching off power strips', 'Leaving fans running in empty rooms', 'Opening the fridge repeatedly'],
    correctIndex: 1,
    ecoFact: 'Standby electronics silently waste 5–10% of household electricity every month.',
  },
  {
    id: 'sl-5',
    categoryId: 'sustainable-living',
    prompt: 'Which label verifies paper or notebooks come from responsibly managed forests?',
    options: ['FSC Certified', 'Extra Glossy Coat', 'Single-Use Plastic', 'Neon Ink'],
    correctIndex: 0,
    ecoFact: 'FSC and 100% recycled paper reduce demand for virgin rainforest pulp.',
  },
  {
    id: 'sl-6',
    categoryId: 'sustainable-living',
    prompt: 'Which commuter habit has the smallest carbon footprint for short trips?',
    options: ['Solo idling SUV', 'Walking, biking, or public transit', 'Short-haul flight', 'Two separate cars'],
    correctIndex: 1,
    ecoFact: 'Active travel and shared transit cut urban air pollution and fossil fuel emissions dramatically.',
  },
  {
    id: 'sl-7',
    categoryId: 'sustainable-living',
    prompt: 'Why is a reusable tumbler better than daily single-use plastic cups?',
    options: ['Plastic cups biodegrade in 1 day', 'Reusing avoids hundreds of fossil-fuel cups per year', 'Tumblers make water colder forever', 'Single-use cups grow trees'],
    correctIndex: 1,
    ecoFact: 'One reusable bottle can replace more than 300 disposable cups and bottles every school year.',
  },
  {
    id: 'sl-8',
    categoryId: 'sustainable-living',
    prompt: 'What is the most climate-friendly way to handle clothes you outgrow?',
    options: ['Burn them outdoors', 'Repair, swap, or donate for reuse', 'Throw them in a river', 'Wrap them in plastic'],
    correctIndex: 1,
    ecoFact: 'Extending a garment’s life by just 9 months cuts its carbon and water footprint by over 20%.',
  },
  {
    id: 'sl-9',
    categoryId: 'sustainable-living',
    prompt: 'Why should cooking oil never be poured down household sinks?',
    options: ['It clogs pipes and contaminates local waterways', 'It turns tap water into juice', 'It waters street trees', 'It cleans drains'],
    correctIndex: 0,
    ecoFact: 'Collecting used cooking oil in a sealed jar protects rivers and allows recycling into biodiesel.',
  },
  {
    id: 'sl-10',
    categoryId: 'sustainable-living',
    prompt: 'How does playing a 2-minute daily eco-quiz create real-world impact?',
    options: ['Quiz traffic funds verified sponsor and ad-pool tree batches', 'Phones emit seeds', 'Screens absorb rain', 'Clicking stops wind'],
    correctIndex: 0,
    ecoFact: 'Consistent daily habits build climate literacy while pooling micro-funding for verified NGO plantings.',
  },
];

export interface LeaderboardEntry {
  id: string;
  name: string;
  initials: string;
  avatarBg: string;
  monthTrees: number;
  yearTrees: number;
}

export const SAMPLE_LEADERBOARD: LeaderboardEntry[] = [
  { id: 'lb-1', name: 'Miershan Cantiver', initials: 'MC', avatarBg: '#17A00D', monthTrees: 24, yearTrees: 92 },
  { id: 'lb-2', name: 'Alistair Ybanez', initials: 'AY', avatarBg: '#0EA5E9', monthTrees: 18, yearTrees: 66 },
  { id: 'lb-3', name: 'Peter Marimon', initials: 'PM', avatarBg: '#F78E25', monthTrees: 14, yearTrees: 48 },
  { id: 'lb-4', name: 'John Paul Reyes', initials: 'JR', avatarBg: '#8B5CF6', monthTrees: 11, yearTrees: 35 },
  { id: 'lb-5', name: 'Melvis Santos', initials: 'MS', avatarBg: '#10B981', monthTrees: 9, yearTrees: 30 },
  { id: 'lb-6', name: 'Cedrick Cruz', initials: 'CC', avatarBg: '#EC4899', monthTrees: 7, yearTrees: 26 },
  { id: 'lb-7', name: 'Frenstein Lim', initials: 'FL', avatarBg: '#14B8A6', monthTrees: 5, yearTrees: 22 },
];

export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  tagline: string;
  priceLabel: string;
  accent: string;
  badge?: string;
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    tier: 'seedling',
    name: 'Seedling (Free)',
    tagline: 'Play daily quizzes funded by sponsors & light ads',
    priceLabel: '₱0 / month',
    accent: '#F78E25',
    features: [
      'Free daily eco-quizzes up to 300 tree pts/day',
      'Standard PH site map & batch tracking',
      '1 free Streak Freeze every week',
    ],
  },
  {
    tier: 'sapling',
    name: 'Sapling (Standard)',
    tagline: '14-day free trial • Cancel anytime',
    priceLabel: '₱149 / month',
    accent: '#17A00D',
    badge: 'MOST POPULAR',
    features: [
      'Play games completely ad-free',
      'Achievement badges & 2 Streak Freezes/week',
      'Enhanced tree batch photos & survival updates',
      'Exclusive sustainable forestry deep-dives',
    ],
  },
  {
    tier: 'forest',
    name: 'Forest (Premium)',
    tagline: '14-day free trial • Auto-plant real trees monthly',
    priceLabel: '₱349 / month',
    accent: '#0A3D1C',
    badge: 'MAX IMPACT',
    features: [
      'Everything in Sapling (ad-free + 2 freezes/week)',
      '5 verified PH trees auto-planted every month',
      'Priority group & school impact certificate badge',
    ],
  },
];

export interface CountryDialCode {
  name: string;
  dial: string;
  code: string;
}

export const COUNTRY_CODES: CountryDialCode[] = [
  { name: 'Philippines', dial: '+63', code: 'PH' },
  { name: 'Singapore', dial: '+65', code: 'SG' },
  { name: 'United States', dial: '+1', code: 'US' },
  { name: 'United Kingdom', dial: '+44', code: 'GB' },
  { name: 'Australia', dial: '+61', code: 'AU' },
  { name: 'Japan', dial: '+81', code: 'JP' },
  { name: 'South Korea', dial: '+82', code: 'KR' },
  { name: 'Malaysia', dial: '+60', code: 'MY' },
  { name: 'Indonesia', dial: '+62', code: 'ID' },
  { name: 'Canada', dial: '+1', code: 'CA' },
];

export const VALID_PROMO_CODES: Record<string, { sponsorName: string; siteId: string; bonusTrees: number }> = {
  FORESTYPH: {
    sponsorName: 'Foresty Youth Seed Pool PH',
    siteId: '22222222-2222-2222-2222-222222222201',
    bonusTrees: 1,
  },
  SIERRAMADRE: {
    sponsorName: 'Sierra Madre Campus Challenge',
    siteId: '22222222-2222-2222-2222-222222222201',
    bonusTrees: 2,
  },
};
