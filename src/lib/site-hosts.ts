/**
 * The hosts that serve this site. hyperdrift.eu carries the links in first outreach emails and serves the same
 * pages; every canonical, share and structured-data URL stays on hyperdrift.io.
 */
export const SITE_HOSTS: readonly string[] = ['hyperdrift.io', 'hyperdrift.eu'];
export const SITE_ORIGINS: readonly string[] = SITE_HOSTS.map((host) => `https://${host}`);
