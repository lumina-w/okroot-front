import Dexie, { type Table } from 'dexie';

export class RootDatabase extends Dexie {
  // Tables are declared here once schemas are defined.
  // Example: meals!: Table<Meal, string>;

  constructor() {
    super('root');
    this.version(1).stores({
      // Schema intentionally empty — populated when feature work begins.
    });
  }
}

export const db = new RootDatabase();

export type { Table };
