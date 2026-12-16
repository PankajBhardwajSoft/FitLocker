-- Product photos: point each seeded product at its image in public/products/.
-- Photos are AI-generated (Figma AI); no real brand is shown.
update public.products
set image_url    = '/products/' || slug || '.webp',
    image_credit = 'AI-generated product image'
where slug in (
  'hex-rubber-dumbbell','neoprene-dumbbell','chrome-dumbbell','cast-iron-kettlebell',
  'vinyl-kettlebell','bumper-plate','standard-weight-plate','adjustable-dumbbell-set',
  'yoga-mat-6mm','yoga-mat-4mm-pro','exercise-mat-10mm','gym-floor-tiles',
  'rubber-gym-flooring','travel-yoga-mat','treadmill-mat','folding-treadmill-t200',
  'magnetic-exercise-bike','adjustable-weight-bench','power-rack','rowing-machine',
  'elliptical-cross-trainer','doorway-pull-up-bar','resistance-loop-band-set',
  'fabric-hip-band','tube-band-with-handles','power-band','mini-band-trio','figure-8-band'
);
