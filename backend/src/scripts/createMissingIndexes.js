// Creates the MongoDB indexes that the models declare but the Atlas database
// does not have yet. Run it once after creating a new Atlas database, before
// `npm run admin:bootstrap` (which refuses to run without the unique indexes).
//
//   npm run db:indexes          -> dry run: lists what exists and what is missing, changes nothing
//   npm run db:indexes:apply    -> creates only the missing indexes
//
// It never drops or rebuilds an index and never touches documents.
// The connection string is read from ATLAS_MONGODB_URI (.env or environment)
// and is never printed.
import mongoose from 'mongoose';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { loadBackendEnvironment } from '../config/runtimeEnv.js';
import { resolveMongoConfig } from '../config/dbConfig.js';
import { assertAtlasConnection } from '../utils/adminBootstrap.js';
import { runIndexPlan } from '../utils/indexPlan.js';

export const redactConnectionStrings = (text) => text.replace(/mongodb(?:\+srv)?:\/\/\S+/gi, '[connection string hidden]');

export const parseArgs = (argv) => {
  const known = new Set(['--apply']);
  const unknown = argv.filter((arg) => !known.has(arg));
  if (unknown.length) throw new Error(`Unknown option(s): ${unknown.join(' ')}. Use --apply to create missing indexes.`);
  return { apply: argv.includes('--apply') };
};

const main = async () => {
  const { apply } = parseArgs(process.argv.slice(2));
  loadBackendEnvironment();
  const config = resolveMongoConfig(process.env);

  let connected = false;
  try {
    const connection = await mongoose.connect(config.uri, {
      dbName: config.databaseName,
      autoIndex: false,
      autoCreate: false,
      serverSelectionTimeoutMS: 10000,
    });
    connected = true;
    assertAtlasConnection(connection.connection);

    console.log(`Database: ${config.databaseName} | Mode: ${apply ? 'APPLY (create missing indexes only)' : 'DRY RUN (no changes)'}`);
    const models = await import('../models/index.js');
    const summary = await runIndexPlan({
      models,
      apply,
      listCollectionNames: async () => (await mongoose.connection.db.listCollections({}, { nameOnly: true }).toArray())
        .map((collection) => collection.name),
    });

    console.log(`\nSummary: ${summary.present} already present, ${summary.missing} missing, ${summary.conflicts} conflict(s).`);
    if (!apply) {
      console.log(summary.missing
        ? `Dry run only: nothing was changed. Run "npm run db:indexes:apply" to create the ${summary.missing} missing index(es).`
        : 'Dry run only: nothing was changed. No indexes are missing.');
    } else {
      console.log(`Created ${summary.created} index(es); ${summary.failed.length} failed.`);
    }
    if (summary.conflicts) console.log('Conflicts were left unchanged. Review them before relying on those rules.');
    if (summary.failed.length || (apply && summary.conflicts)) process.exitCode = 1;
  } finally {
    if (connected) await mongoose.disconnect();
  }
};

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main().catch((error) => {
    // Print only the message, with any connection string removed.
    const message = error?.name === 'MongoServerSelectionError'
      ? 'Could not reach the Atlas database. Check ATLAS_MONGODB_URI and Atlas Network Access.'
      : redactConnectionStrings(String(error?.message || error));
    console.error(`[db:indexes] ${message}`);
    process.exitCode = 1;
  });
}
