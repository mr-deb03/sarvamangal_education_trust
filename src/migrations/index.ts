import * as migration_20261129_135606_baseline from './20261129_135606_baseline';

export const migrations = [
  {
    up: migration_20261129_135606_baseline.up,
    down: migration_20261129_135606_baseline.down,
    name: '20261129_135606_baseline'
  },
];
