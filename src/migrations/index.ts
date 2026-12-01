import * as migration_20261129_135606_baseline from './20261129_135606_baseline';
import * as migration_20261201_084157_testimonial_carousel_labels from './20261201_084157_testimonial_carousel_labels';

export const migrations = [
  {
    up: migration_20261129_135606_baseline.up,
    down: migration_20261129_135606_baseline.down,
    name: '20261129_135606_baseline',
  },
  {
    up: migration_20261201_084157_testimonial_carousel_labels.up,
    down: migration_20261201_084157_testimonial_carousel_labels.down,
    name: '20261201_084157_testimonial_carousel_labels'
  },
];
