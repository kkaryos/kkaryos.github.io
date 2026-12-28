/** Adds the site's base folder, so links also work when the site is not at the root of a domain. */
export const url = (path: string) =>
  path.startsWith('/') ? import.meta.env.BASE_URL.replace(/\/$/, '') + path : path;
