import { AppDataSource } from '../src/data-source';
import * as fs from 'fs';

import * as path from 'path';

async function run() {
  await AppDataSource.initialize();
  const sqlPath = path.join(__dirname, 'temp_hoakhanh.sql');
  const query = fs.readFileSync(sqlPath, 'utf8');
  await AppDataSource.query(query);
  console.log('Seed executed successfully!');
  process.exit(0);
}
run().catch(console.error);
