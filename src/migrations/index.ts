import * as migration_20261129_135606_baseline from './20261129_135606_baseline';
import * as migration_20261201_084157_testimonial_carousel_labels from './20261201_084157_testimonial_carousel_labels';
import * as migration_20261202_090540_homepage_banners from './20261202_090540_homepage_banners';
import * as migration_20261202_122437_causes_mental_health from './20261202_122437_causes_mental_health';
import * as migration_20261202_125432_causes_intro from './20261202_125432_causes_intro';
import * as migration_20261202_133347_homepage_register_and_give from './20261202_133347_homepage_register_and_give';
import * as migration_20261202_193433_give_tax_note from './20261202_193433_give_tax_note';

export const migrations = [
  {
    up: migration_20261129_135606_baseline.up,
    down: migration_20261129_135606_baseline.down,
    name: '20261129_135606_baseline',
  },
  {
    up: migration_20261201_084157_testimonial_carousel_labels.up,
    down: migration_20261201_084157_testimonial_carousel_labels.down,
    name: '20261201_084157_testimonial_carousel_labels',
  },
  {
    up: migration_20261202_090540_homepage_banners.up,
    down: migration_20261202_090540_homepage_banners.down,
    name: '20261202_090540_homepage_banners',
  },
  {
    up: migration_20261202_122437_causes_mental_health.up,
    down: migration_20261202_122437_causes_mental_health.down,
    name: '20261202_122437_causes_mental_health',
  },
  {
    up: migration_20261202_125432_causes_intro.up,
    down: migration_20261202_125432_causes_intro.down,
    name: '20261202_125432_causes_intro',
  },
  {
    up: migration_20261202_133347_homepage_register_and_give.up,
    down: migration_20261202_133347_homepage_register_and_give.down,
    name: '20261202_133347_homepage_register_and_give',
  },
  {
    up: migration_20261202_193433_give_tax_note.up,
    down: migration_20261202_193433_give_tax_note.down,
    name: '20261202_193433_give_tax_note'
  },
];
