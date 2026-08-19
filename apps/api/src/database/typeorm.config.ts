import { join } from 'node:path';
import { DataSourceOptions } from 'typeorm';
import { requireEnv } from '../env';

const srcRoot = join(__dirname, '..');

export function getPostgresConnectionOptions(): Extract<DataSourceOptions, { type: 'postgres' }> {
  return {
    type: 'postgres',
    url: requireEnv('DATABASE_URL'),
    synchronize: false,
  };
}

export function getTypeOrmCliOptions(): Extract<DataSourceOptions, { type: 'postgres' }> {
  return {
    ...getPostgresConnectionOptions(),
    entities: [join(srcRoot, '**', '*.entity.{ts,js}')],
    migrations: [join(srcRoot, 'migrations', '*.{ts,js}')],
  };
}
