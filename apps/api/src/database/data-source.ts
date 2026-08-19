import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { getTypeOrmCliOptions } from './typeorm.config';

export default new DataSource(getTypeOrmCliOptions());
