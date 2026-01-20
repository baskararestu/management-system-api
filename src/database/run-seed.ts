import 'dotenv/config';
import { AppDataSource } from './data-source';
import { runSeeds } from './seeds/seed';

async function main() {
  try {
    console.log('Connecting to database...');
    await AppDataSource.initialize();
    console.log('Connected to database');

    await runSeeds(AppDataSource);

    await AppDataSource.destroy();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error running seeds:', error);
    process.exit(1);
  }
}

main();
