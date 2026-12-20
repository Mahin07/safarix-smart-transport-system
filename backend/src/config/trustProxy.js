// How many proxy hops sit between the internet and this server.
//
// Express ignores the X-Forwarded-For header unless it is told how many proxies
// to trust. Without this, every request that arrives through a host's load
// balancer (Render, for example) seems to come from the same proxy address,
// so the per-IP login limiter would lock out every user at once.
//
// Only a hop count is accepted. `true` would make Express believe the left-most
// X-Forwarded-For entry, which the client can write itself, so attackers could
// dodge the login limiter by sending a fake address.
export const MAX_TRUST_PROXY_HOPS = 10;

export const resolveTrustProxySetting = (env = process.env) => {
  const rawValue = env.TRUST_PROXY_HOPS;
  if (rawValue === undefined || String(rawValue).trim() === '') return false;

  const value = String(rawValue).trim();
  if (!/^\d+$/.test(value)) {
    throw new Error(
      `TRUST_PROXY_HOPS must be a whole number from 0 to ${MAX_TRUST_PROXY_HOPS} (the number of proxies in front of the API).`,
    );
  }

  const hops = Number(value);
  if (hops > MAX_TRUST_PROXY_HOPS) {
    throw new Error(`TRUST_PROXY_HOPS must be ${MAX_TRUST_PROXY_HOPS} or less.`);
  }
  return hops === 0 ? false : hops;
};
