const configuredApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim() || '';

export const API_BASE_URL = configuredApiBaseUrl.replace(/\/+$/, '');
export const usesStaticGitHubData = import.meta.env.BASE_URL !== '/' && !API_BASE_URL;

export const apiUrl = (path: string): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
};

export const githubCacheUrl = (path: string): string => {
  const normalizedPath = path
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  return `${import.meta.env.BASE_URL}data/${normalizedPath}`;
};
