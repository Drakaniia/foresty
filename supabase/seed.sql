-- Seed Philippines-first NGO partners, 6 active reforestation sites, verified batches,
-- 1 active sponsor pool, and the 4 core Foresty quiz categories with curated eco questions.

insert into public.partners (id, name, slug, website, verified) values
  ('11111111-1111-1111-1111-111111111101', 'Sierra Madre Canopy Coalition', 'sierra-madre-coalition', 'https://foresty.ph/partners/sierra-madre', true),
  ('11111111-1111-1111-1111-111111111102', 'Mindanao Highland Reforestation', 'mindanao-highland', 'https://foresty.ph/partners/mindanao', true),
  ('11111111-1111-1111-1111-111111111103', 'Palawan Biodiversity Trust', 'palawan-biodiversity', 'https://foresty.ph/partners/palawan', true),
  ('11111111-1111-1111-1111-111111111104', 'Visayas Coastal & Upland Green', 'visayas-coastal-green', 'https://foresty.ph/partners/visayas', true)
on conflict (slug) do nothing;

insert into public.planting_sites (id, partner_id, name, slug, region, country_code, cost_per_tree_php, map_x, map_y, description, species_summary, is_recommended) values
  ('22222222-2222-2222-2222-222222222201', '11111111-1111-1111-1111-111111111101', 'Sierra Madre', 'sierra-madre', 'Luzon', 'PH', 50, 56.00, 26.00,
   'Strengthening Luzon''s natural typhoon barrier by restoring native dipterocarp rainforest corridors.',
   'Narra, Lauan, Molave, Kamagong', true),
  ('22222222-2222-2222-2222-222222222202', '11111111-1111-1111-1111-111111111102', 'Bukidnon', 'bukidnon', 'Northern Mindanao', 'PH', 50, 68.00, 74.00,
   'Restoring woodland biodiversity and watershed resilience across Mt. Kitanglad foothills.',
   'Philippine Oak, Almaciga, Falcata, Native Bamboo', false),
  ('22222222-2222-2222-2222-222222222203', '11111111-1111-1111-1111-111111111101', 'Taguig City', 'taguig-city', 'Metro Manila', 'PH', 50, 47.00, 38.00,
   'Urban heat-island cooling pockets and lakeside riparian buffers along Laguna de Bay.',
   'Banaba, Narra, Fire Tree, Ilang-Ilang', false),
  ('22222222-2222-2222-2222-222222222204', '11111111-1111-1111-1111-111111111103', 'Palawan', 'palawan', 'MIMAROPA', 'PH', 50, 26.00, 64.00,
   'Protecting coastal mangroves and last-frontier lowland forests for endemic wildlife.',
   'Bakawan, Ipil, Dao, Mangroves', false),
  ('22222222-2222-2222-2222-222222222205', '11111111-1111-1111-1111-111111111102', 'Misamis Oriental', 'misamis-oriental', 'Northern Mindanao', 'PH', 50, 66.00, 69.00,
   'Community-stewarded agroforestry slopes stabilizing rivers above Macajalar Bay.',
   'Cacao Shade Trees, Narra, Mahogany Alternatives', false),
  ('22222222-2222-2222-2222-222222222206', '11111111-1111-1111-1111-111111111104', 'Leyte', 'leyte', 'Eastern Visayas', 'PH', 50, 72.00, 56.00,
   'Rebuilding coastal mangrove shields and upland native canopies across typhoon-exposed watersheds.',
   'Bakawan Babae, Talisay, Bagras, Narra', true)
on conflict (slug) do nothing;

insert into public.planting_batches (id, site_id, partner_batch_code, target_trees, planted_trees, status, geojson_polygon, planted_at, survival_rate_pct, field_photos) values
  ('33333333-3333-3333-3333-333333333301', '22222222-2222-2222-2222-222222222201', 'PH-SM-2026-Q4', 5000, 3420, 'verified',
   '{"type":"Polygon","coordinates":[[[121.38,14.78],[121.44,14.78],[121.44,14.83],[121.38,14.83],[121.38,14.78]]]}'::jsonb,
   now() - interval '28 days', 91.50, '[]'::jsonb),
  ('33333333-3333-3333-3333-333333333302', '22222222-2222-2222-2222-222222222202', 'PH-BK-2026-Q4', 4000, 2890, 'verified',
   '{"type":"Polygon","coordinates":[[[124.92,8.12],[124.98,8.12],[124.98,8.17],[124.92,8.17],[124.92,8.12]]]}'::jsonb,
   now() - interval '21 days', 89.20, '[]'::jsonb),
  ('33333333-3333-3333-3333-333333333303', '22222222-2222-2222-2222-222222222203', 'PH-TG-2026-Q4', 1500, 980, 'planted',
   '{"type":"Polygon","coordinates":[[[121.06,14.51],[121.08,14.51],[121.08,14.53],[121.06,14.53],[121.06,14.51]]]}'::jsonb,
   now() - interval '14 days', 94.00, '[]'::jsonb),
  ('33333333-3333-3333-3333-333333333304', '22222222-2222-2222-2222-222222222204', 'PH-PL-2026-Q4', 3500, 2110, 'verified',
   '{"type":"Polygon","coordinates":[[[118.70,9.72],[118.76,9.72],[118.76,9.77],[118.70,9.77],[118.70,9.72]]]}'::jsonb,
   now() - interval '35 days', 93.40, '[]'::jsonb),
  ('33333333-3333-3333-3333-333333333305', '22222222-2222-2222-2222-222222222205', 'PH-MO-2026-Q4', 2500, 1450, 'nursery',
   '{"type":"Polygon","coordinates":[[[124.65,8.48],[124.71,8.48],[124.71,8.53],[124.65,8.53],[124.65,8.48]]]}'::jsonb,
   null, 88.00, '[]'::jsonb),
  ('33333333-3333-3333-3333-333333333306', '22222222-2222-2222-2222-222222222206', 'PH-LY-2026-Q4', 6000, 4120, 'verified',
   '{"type":"Polygon","coordinates":[[[124.96,11.18],[125.02,11.18],[125.02,11.24],[124.96,11.24],[124.96,11.18]]]}'::jsonb,
   now() - interval '18 days', 90.80, '[]'::jsonb)
on conflict (partner_batch_code) do nothing;

insert into public.sponsor_campaigns (id, sponsor_name, site_id, budget_trees, remaining_trees, promo_code, starts_at, ends_at) values
  ('44444444-4444-4444-4444-444444444401', 'Foresty Youth Seed Pool PH', '22222222-2222-2222-2222-222222222201', 10000, 8450, 'FORESTYPH', now() - interval '30 days', now() + interval '365 days')
on conflict (promo_code) do nothing;

insert into public.quiz_categories (id, slug, title, icon_key, sort_order) values
  ('55555555-5555-5555-5555-555555555501', 'nature-wildlife', 'Nature & Wildlife', 'tree', 1),
  ('55555555-5555-5555-5555-555555555502', 'forestry-trees', 'Forestry & Tree Knowledge', 'roots', 2),
  ('55555555-5555-5555-5555-555555555503', 'climate-change', 'Climate Change', 'earth', 3),
  ('55555555-5555-5555-5555-555555555504', 'sustainable-living', 'Sustainable Living', 'recycle', 4)
on conflict (slug) do nothing;

insert into public.quiz_questions (category_id, prompt, options, correct_index, eco_fact, difficulty) values
  -- Nature & Wildlife
  ('55555555-5555-5555-5555-555555555501', 'Which Philippine mountain range is known as the backbone of Luzon''s biodiversity?', '["Cordillera Central", "Sierra Madre", "Mt. Apo Ridge", "Zambales Range"]', 1, 'The Sierra Madre stretches over 540 km and buffers Luzon from destructive Pacific typhoons.', 'easy'),
  ('55555555-5555-5555-5555-555555555501', 'What is the largest rainforest in the world?', '["Congo Rainforest", "Amazon Rainforest", "Daintree Rainforest", "Valdivian Rainforest"]', 1, 'The Amazon spans nine South American nations and produces roughly 20% of the world''s river discharge.', 'easy'),
  ('55555555-5555-5555-5555-555555555501', 'Which critically endangered raptor depends on old-growth Philippine forests?', '["Philippine Eagle", "Brahminy Kite", "Peregrine Falcon", "White-bellied Sea Eagle"]', 0, 'A single breeding pair of Philippine Eagles requires up to 130 square kilometers of intact forest.', 'easy'),
  ('55555555-5555-5555-5555-555555555501', 'Why are mangrove roots vital to coastal marine life in Palawan and Leyte?', '["They desalinate seawater", "They act as nurseries for juvenile fish", "They block all tides", "They heat shallow bays"]', 1, 'Tangled mangrove prop roots shelter juvenile fish, crabs, and shrimp while trapping coastal sediment.', 'normal'),
  ('55555555-5555-5555-5555-555555555501', 'Which primate endemic to Bohol and Mindanao relies on dense secondary forest?', '["Long-tailed Macaque", "Philippine Tarsier", "Slow Loris", "Proboscis Monkey"]', 1, 'Tarsiers are nocturnal insectivores that cling to slender forest saplings to hunt.', 'easy'),
  -- Forestry & Tree Knowledge
  ('55555555-5555-5555-5555-555555555502', 'Which tree species is known to live for thousands of years?', '["Cherry Blossom", "Bristlecone Pine", "Red Maple", "Willow"]', 1, 'Great Basin Bristlecone Pines can survive past 4,800 years thanks to dense, resin-rich wood.', 'normal'),
  ('55555555-5555-5555-5555-555555555502', 'What is the national tree of the Philippines?', '["Acacia", "Narra", "Mahogany", "Banyan"]', 1, 'Narra (Pterocarpus indicus) fixes nitrogen in soil and supports native pollinators when it blooms.', 'easy'),
  ('55555555-5555-5555-5555-555555555502', 'Why do reforestation experts prioritize native trees over exotic monocultures?', '["Native trees always grow faster", "Native trees support local wildlife and resist local pests", "Exotic trees do not absorb CO2", "Native seeds never need water"]', 1, 'Mixed native forests rebuild complex food webs and achieve higher long-term survival rates.', 'normal'),
  ('55555555-5555-5555-5555-555555555502', 'How do forest fungi (mycorrhizae) help young seedlings survive?', '["They block sunlight", "They connect roots to share water and nutrients", "They turn wood to stone", "They scare away birds"]', 1, 'Mycorrhizal networks expand a seedling''s root reach dramatically, boosting drought resilience.', 'normal'),
  ('55555555-5555-5555-5555-555555555502', 'What part of a tree transports water upward from roots to leaves?', '["Bark", "Xylem", "Petals", "Pollen"]', 1, 'Xylem vessels pull water up through transpiration, cooling the air around the canopy.', 'normal'),
  -- Climate Change
  ('55555555-5555-5555-5555-555555555503', 'What gas is primarily responsible for human-driven global warming?', '["Oxygen (O2)", "Nitrogen (N2)", "Carbon Dioxide (CO2)", "Helium (He)"]', 2, 'Burning fossil fuels and clearing forests release CO2 that traps heat in Earth''s atmosphere.', 'easy'),
  ('55555555-5555-5555-5555-555555555503', 'Roughly how much forest area is lost worldwide every second?', '["A classroom", "A football pitch", "An entire continent", "A single backyard"]', 1, 'Global deforestation clears roughly a football pitch of forest every single second.', 'easy'),
  ('55555555-5555-5555-5555-555555555503', 'How do urban trees in cities like Taguig reduce energy use?', '["By generating electricity", "By shading buildings and cooling air via evapotranspiration", "By reflecting radio waves", "By blocking rain completely"]', 1, 'Shaded neighborhoods can stay 2 to 5 degrees Celsius cooler, cutting air-conditioning demand.', 'normal'),
  ('55555555-5555-5555-5555-555555555503', 'Which coastal ecosystem stores up to four times more carbon per hectare than terrestrial forests?', '["Sandy dunes", "Mangrove forests", "Coral rubble", "Open surf zones"]', 1, 'Mangroves lock "blue carbon" deep inside oxygen-poor coastal mud for centuries.', 'normal'),
  ('55555555-5555-5555-5555-555555555503', 'What is a "carbon sink"?', '["A coal mine", "A natural system that absorbs more carbon than it releases", "A factory chimney", "A type of solar battery"]', 1, 'Healthy forests, oceans, and peatlands act as Earth''s primary carbon sinks.', 'easy'),
  -- Sustainable Living
  ('55555555-5555-5555-5555-555555555504', 'Which of the following items is compostable?', '["Helium (He)", "Banana Peel", "Aluminum Foil", "Styrofoam Cup"]', 1, 'Organic kitchen scraps like banana peels break down into nutrient-rich compost instead of landfill methane.', 'easy'),
  ('55555555-5555-5555-5555-555555555504', 'Which step of the 3Rs saves the most resources before waste is even created?', '["Recycle", "Reduce", "Repackage", "Replace"]', 1, 'Reducing consumption prevents extraction, manufacturing, and shipping emissions upfront.', 'easy'),
  ('55555555-5555-5555-5555-555555555504', 'Why does eating more local, plant-forward meals help protect forests?', '["Plants never need soil", "Livestock grazing and feed crops drive most tropical deforestation", "Local food needs more plastic", "It eliminates all rainfall"]', 1, 'Agricultural expansion for pasture and feed crops accounts for the majority of global forest loss.', 'normal'),
  ('55555555-5555-5555-5555-555555555504', 'What simple daily habit cuts hidden "phantom" electricity draw at home?', '["Leaving screens bright", "Unplugging idle chargers and power strips", "Running empty appliances", "Opening the fridge longer"]', 1, 'Standby electronics can account for 5 to 10 percent of household electricity use.', 'easy'),
  ('55555555-5555-5555-5555-555555555504', 'What should you look for when buying paper or notebooks sustainably?', '["Glossy plastic coating", "FSC-certified or recycled fiber labels", "Neon dye inks", "Double-wrapped sleeves"]', 1, 'FSC certification verifies wood fiber comes from responsibly managed forests.', 'easy');
