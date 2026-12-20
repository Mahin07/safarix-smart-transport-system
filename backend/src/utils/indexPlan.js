// Plans and creates the MongoDB indexes that the Mongoose models declare.
//
// The backend connects with autoIndex disabled, so a brand-new Atlas database
// has none of the unique indexes the app relies on (for example one seat per
// schedule, unique PNRs, unique user email/mobile). This module works out which
// declared indexes are missing and, only when asked, creates exactly those.
//
// Safety rules:
// - It never drops, rebuilds or changes an index that already exists.
// - It never reads, changes or deletes documents.
// - An existing index with the same keys but different options is reported as
//   a conflict and left alone, for a person to decide.

// Options MongoDB needs to build the same index the model declares. Mongoose's
// `background` flag is ignored by MongoDB 4.2+ and is left out.
const RELEVANT_OPTIONS = ['unique', 'sparse', 'partialFilterExpression', 'expireAfterSeconds', 'collation'];

const stableStringify = (value) => {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value);
};

// Key order matters for compound indexes, so keep the declared order.
export const describeKey = (key) => Object.entries(key)
  .map(([field, direction]) => `${field}:${direction}`)
  .join(', ');

const keySignature = (key) => JSON.stringify(Object.entries(key));

export const cleanIndexOptions = (options = {}) => {
  const cleaned = {};
  for (const name of RELEVANT_OPTIONS) {
    if (options[name] !== undefined) cleaned[name] = options[name];
  }
  if (options.name !== undefined) cleaned.name = options.name;
  return cleaned;
};

const comparableOptions = (options = {}) => {
  const comparable = {};
  for (const name of RELEVANT_OPTIONS) {
    if (name === 'unique' || name === 'sparse') {
      if (options[name] === true) comparable[name] = true;
    } else if (options[name] !== undefined) {
      comparable[name] = options[name];
    }
  }
  return stableStringify(comparable);
};

export const planModelIndexes = ({ modelName, collectionName, declared, existing }) => declared.map(([key, rawOptions]) => {
  const options = cleanIndexOptions(rawOptions);
  const match = existing.find((index) => index.key && keySignature(index.key) === keySignature(key));
  const base = { modelName, collectionName, key, options };

  if (!match) return { ...base, action: 'create' };
  if (comparableOptions(match) === comparableOptions(options)) return { ...base, action: 'present' };
  return {
    ...base,
    action: 'conflict',
    existingName: match.name,
    reason: `an index named "${match.name}" already uses these keys with different options; it was not changed`,
  };
});

const describeOptions = (options) => {
  const parts = [];
  if (options.unique) parts.push('unique');
  if (options.sparse) parts.push('sparse');
  if (options.partialFilterExpression) parts.push(`only where ${stableStringify(options.partialFilterExpression)}`);
  if (options.expireAfterSeconds !== undefined) {
    parts.push(`auto-deletes each document ${options.expireAfterSeconds}s after the date in this field`);
  }
  return parts.length ? ` (${parts.join('; ')})` : '';
};

export const formatPlanLine = (item) => {
  const label = { present: 'ok     ', create: 'missing', conflict: 'CONFLICT' }[item.action];
  const line = `[${label}] ${item.collectionName} { ${describeKey(item.key)} }${describeOptions(item.options)}`;
  return item.action === 'conflict' ? `${line} -> ${item.reason}` : line;
};

// models: { Name: MongooseModel }. listCollectionNames: async () => string[].
// Only collection.indexes() and collection.createIndex() are ever called.
export const runIndexPlan = async ({ models, listCollectionNames, apply = false, log = console.log }) => {
  const existingCollections = new Set(await listCollectionNames());
  const plan = [];

  for (const [modelName, model] of Object.entries(models)) {
    if (!model?.schema || !model?.collection) continue;
    const collectionName = model.collection.collectionName;
    const existing = existingCollections.has(collectionName) ? await model.collection.indexes() : [];
    plan.push(...planModelIndexes({
      modelName,
      collectionName,
      declared: model.schema.indexes(),
      existing,
    }).map((item) => ({ ...item, model })));
  }

  for (const item of plan) log(formatPlanLine(item));

  const missing = plan.filter((item) => item.action === 'create');
  const conflicts = plan.filter((item) => item.action === 'conflict');
  const summary = {
    present: plan.filter((item) => item.action === 'present').length,
    missing: missing.length,
    conflicts: conflicts.length,
    created: 0,
    failed: [],
  };

  if (!apply) return summary;

  for (const item of missing) {
    try {
      await item.model.collection.createIndex(item.key, item.options);
      summary.created += 1;
      log(`[created] ${item.collectionName} { ${describeKey(item.key)} }`);
    } catch (error) {
      const duplicate = error?.code === 11000 || /duplicate key/i.test(String(error?.message));
      const reason = duplicate
        ? 'existing documents already break this unique rule; fix those records first (nothing was deleted)'
        : String(error?.codeName || error?.message || 'unknown error');
      summary.failed.push({ collectionName: item.collectionName, key: item.key, reason });
      log(`[failed ] ${item.collectionName} { ${describeKey(item.key)} } -> ${reason}`);
    }
  }
  return summary;
};
