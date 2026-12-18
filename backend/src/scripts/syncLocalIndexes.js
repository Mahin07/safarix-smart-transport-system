// Developer helper: creates the MongoDB indexes (including the unique email/mobile
// indexes) on the ordinary local development database.
//
// Why: in LOCAL mode the backend connects with autoIndex disabled, so a brand-new local
// database has no unique indexes until they are created once. The first-Admin bootstrap
// script refuses to run without them.
//
// Safety: only runs against the loopback local database selected by the normal backend
// configuration (USE_LOCAL_DB=true, ALLOW_MAIN_LOCAL_DB=true). It does not change any data.
import mongoose from 'mongoose';
import { loadBackendEnvironment } from '../config/runtimeEnv.js';
import { DEFAULT_DATABASE_NAME, resolveMongoConfig } from '../config/dbConfig.js';
import * as models from '../models/index.js';

loadBackendEnvironment();

let connected = false;
try {
  const config = resolveMongoConfig(process.env);
  if (config.mode !== 'LOCAL' || config.databaseName !== DEFAULT_DATABASE_NAME) {
    throw new Error('Set USE_LOCAL_DB=true and ALLOW_MAIN_LOCAL_DB=true to target the local development database.');
  }
  await mongoose.connect(config.uri, {
    dbName: config.databaseName,
    directConnection: true,
    autoIndex: false,
    serverSelectionTimeoutMS: 5000,
  });
  connected = true;
  let count = 0;
  for (const model of Object.values(models)) {
    if (typeof model?.syncIndexes === 'function') {
      await model.syncIndexes();
      count += 1;
    }
  }
  console.log(`Indexes synced for ${count} models in ${config.databaseName}.`);
} catch (error) {
  console.error(`[Sync local indexes] ${error.message}`);
  process.exitCode = 1;
} finally {
  if (connected) await mongoose.disconnect();
}
