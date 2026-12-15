-- FitLocker starter catalogue: 4 categories, 28 products, every product has >= 1 variant.
-- Weights come in kg variants, each with its own price and stock.

insert into public.categories (name, slug) values
  ('Weights', 'weights'), ('Mats', 'mats'), ('Machines', 'machines'), ('Bands', 'bands');

create temporary table seed (
  name text, slug text, cat text, material text, description text, variants jsonb
);

insert into seed values
-- WEIGHTS
('Hex Rubber Dumbbell', 'hex-rubber-dumbbell', 'weights', 'Cast iron, rubber-coated',
 'Six-sided heads stop it rolling away. Chrome knurled handle for a firm grip.',
 '[{"l":"2 kg","w":2,"p":499,"s":40},{"l":"5 kg","w":5,"p":1099,"s":30},{"l":"10 kg","w":10,"p":1999,"s":20}]'),
('Neoprene Dumbbell', 'neoprene-dumbbell', 'weights', 'Cast iron, neoprene-coated',
 'Soft-touch coating that is kind to floors and hands. Great for toning and cardio.',
 '[{"l":"2 kg","w":2,"p":399,"s":50},{"l":"5 kg","w":5,"p":899,"s":35},{"l":"10 kg","w":10,"p":1699,"s":15}]'),
('Chrome Dumbbell', 'chrome-dumbbell', 'weights', 'Chrome-plated steel',
 'Classic gym-floor look with a contoured, knurled grip.',
 '[{"l":"2 kg","w":2,"p":599,"s":25},{"l":"5 kg","w":5,"p":1299,"s":20},{"l":"10 kg","w":10,"p":2399,"s":10}]'),
('Cast Iron Kettlebell', 'cast-iron-kettlebell', 'weights', 'Solid cast iron, powder-coated',
 'One-piece casting with a wide handle for two-hand swings.',
 '[{"l":"5 kg","w":5,"p":1199,"s":20},{"l":"10 kg","w":10,"p":2199,"s":15},{"l":"16 kg","w":16,"p":3299,"s":8}]'),
('Vinyl Kettlebell', 'vinyl-kettlebell', 'weights', 'Cement fill, vinyl shell',
 'Colour-coded beginner kettlebell with a smooth, wide handle.',
 '[{"l":"2 kg","w":2,"p":449,"s":30},{"l":"5 kg","w":5,"p":849,"s":25},{"l":"10 kg","w":10,"p":1499,"s":12}]'),
('Bumper Plate', 'bumper-plate', 'weights', 'Dense recycled rubber, steel insert',
 'Olympic 50 mm plate made to be dropped. Sold singly.',
 '[{"l":"5 kg","w":5,"p":1499,"s":30},{"l":"10 kg","w":10,"p":2699,"s":20},{"l":"25 kg","w":25,"p":5999,"s":10}]'),
('Weight Plate (Standard)', 'standard-weight-plate', 'weights', 'Cast iron',
 'Standard 28 mm hole plate for home bars and dumbbell handles.',
 '[{"l":"2 kg","w":2,"p":299,"s":60},{"l":"5 kg","w":5,"p":699,"s":40},{"l":"10 kg","w":10,"p":1299,"s":25}]'),
('Adjustable Dumbbell Set', 'adjustable-dumbbell-set', 'weights', 'Steel handles, cast iron plates',
 'Two spin-lock handles with plates. Grows with you from beginner to intermediate.',
 '[{"l":"10 kg set","w":10,"p":2499,"s":15},{"l":"20 kg set","w":20,"p":3999,"s":10},{"l":"30 kg set","w":30,"p":5499,"s":6}]'),

-- MATS
('Yoga Mat 6 mm', 'yoga-mat-6mm', 'mats', 'TPE',
 'Non-slip, reversible mat with alignment lines. Light enough to carry to class.',
 '[{"l":"Standard","w":0.9,"p":999,"s":40}]'),
('Yoga Mat 4 mm Pro', 'yoga-mat-4mm-pro', 'mats', 'Natural rubber with PU top',
 'Grippy wet-or-dry surface for hot yoga and serious practice.',
 '[{"l":"Standard","w":2.3,"p":2999,"s":20}]'),
('Exercise Mat 10 mm', 'exercise-mat-10mm', 'mats', 'NBR foam',
 'Extra-thick cushioning for knees and spine during floor work.',
 '[{"l":"Standard","w":0.8,"p":799,"s":45}]'),
('Gym Floor Tiles (Pack of 4)', 'gym-floor-tiles', 'mats', 'EVA foam',
 'Interlocking 60 cm tiles that protect floors under machines and weights.',
 '[{"l":"Pack of 4","w":2.4,"p":1199,"s":30}]'),
('Rubber Gym Flooring', 'rubber-gym-flooring', 'mats', 'Recycled rubber',
 'Heavy-duty 15 mm mat for deadlift zones. One 1 m x 1 m sheet.',
 '[{"l":"1 m x 1 m","w":14,"p":2499,"s":15}]'),
('Travel Yoga Mat', 'travel-yoga-mat', 'mats', 'Natural tree rubber',
 'Foldable 1.5 mm mat that packs into a backpack.',
 '[{"l":"Standard","w":1.1,"p":1499,"s":25}]'),
('Treadmill Mat', 'treadmill-mat', 'mats', 'PVC',
 'Cuts noise and vibration under treadmills and bikes.',
 '[{"l":"Standard","w":3.5,"p":1399,"s":20}]'),

-- MACHINES
('Folding Treadmill T200', 'folding-treadmill-t200', 'machines', 'Steel frame, ABS deck cover',
 '2 HP motor, 12 km/h top speed, folds flat for small rooms.',
 '[{"l":"Standard","w":48,"p":24999,"s":6}]'),
('Magnetic Exercise Bike', 'magnetic-exercise-bike', 'machines', 'Steel frame, aluminium flywheel',
 'Silent magnetic resistance with 8 levels and a seat that fits most heights.',
 '[{"l":"Standard","w":28,"p":14999,"s":8}]'),
('Adjustable Weight Bench', 'adjustable-weight-bench', 'machines', 'Steel frame, PU leather pad',
 'Flat, incline and decline positions. Holds up to 250 kg.',
 '[{"l":"Standard","w":18,"p":6499,"s":12}]'),
('Power Rack', 'power-rack', 'machines', '50 mm square steel tube',
 'Safety bars and pull-up bar for heavy squats and bench at home.',
 '[{"l":"Standard","w":62,"p":21999,"s":4}]'),
('Rowing Machine', 'rowing-machine', 'machines', 'Aluminium rail, steel frame',
 'Air and magnetic resistance with a monitor for time, distance and strokes.',
 '[{"l":"Standard","w":32,"p":18999,"s":5}]'),
('Elliptical Cross Trainer', 'elliptical-cross-trainer', 'machines', 'Steel frame',
 'Low-impact full-body cardio with 16 resistance levels.',
 '[{"l":"Standard","w":45,"p":22999,"s":3}]'),
('Doorway Pull-up Bar', 'doorway-pull-up-bar', 'machines', 'Steel, foam grips',
 'Fits door frames 70 to 92 cm. No screws needed.',
 '[{"l":"Standard","w":2.5,"p":1299,"s":30}]'),

-- BANDS
('Resistance Loop Band Set', 'resistance-loop-band-set', 'bands', 'Latex',
 'Five colour-coded loops from extra light to extra heavy.',
 '[{"l":"Set of 5","w":0.3,"p":599,"s":60}]'),
('Fabric Hip Band', 'fabric-hip-band', 'bands', 'Cotton-polyester fabric, latex grip',
 'Will not roll or snap during glute and leg work.',
 '[{"l":"Light","w":0.15,"p":449,"s":40},{"l":"Medium","w":0.17,"p":499,"s":40},{"l":"Heavy","w":0.2,"p":549,"s":30}]'),
('Tube Band with Handles', 'tube-band-with-handles', 'bands', 'TPE tubing, nylon handles',
 'Door anchor included for chest presses, rows and curls.',
 '[{"l":"Light","w":0.4,"p":499,"s":35},{"l":"Medium","w":0.45,"p":549,"s":35},{"l":"Heavy","w":0.5,"p":599,"s":25}]'),
('Power Band (Pull-up Assist)', 'power-band', 'bands', 'Layered natural latex',
 'Long loop band for assisted pull-ups, mobility and stretching.',
 '[{"l":"15-35 kg","w":0.3,"p":899,"s":30},{"l":"25-55 kg","w":0.5,"p":1199,"s":20}]'),
('Mini Band Trio', 'mini-band-trio', 'bands', 'Latex',
 'Three small loops for warm-ups and physio exercises.',
 '[{"l":"Set of 3","w":0.1,"p":299,"s":80}]'),
('Figure-8 Band', 'figure-8-band', 'bands', 'TPE tubing, foam handles',
 'Compact band for upper-body toning on the go.',
 '[{"l":"Standard","w":0.25,"p":349,"s":40}]');

insert into public.products (name, slug, category_id, material, description)
select s.name, s.slug, c.id, s.material, s.description
  from seed s join public.categories c on c.slug = s.cat;

insert into public.product_variants (product_id, label, weight_kg, price, stock)
select p.id, v->>'l', (v->>'w')::numeric, (v->>'p')::int, (v->>'s')::int
  from seed s
  join public.products p on p.slug = s.slug
  cross join jsonb_array_elements(s.variants) v;

drop table seed;
