import API from './axiosConfig';

// ─────────────────────────────────────────
// HOMEPAGE
// ─────────────────────────────────────────
export const getHomepageData = () => API.get('/homepage/');

// ─────────────────────────────────────────
// DRIVERS
// ─────────────────────────────────────────
export const getAllDrivers = () => API.get('/drivers/');
export const getDriverById = (id) => API.get(`/drivers/${id}/`);

// ─────────────────────────────────────────
// TEAMS
// ─────────────────────────────────────────
export const getAllTeams = () => API.get('/teams/');
export const getTeamById = (id) => API.get(`/teams/${id}/`);

// ─────────────────────────────────────────
// RACES / SCHEDULE
// ─────────────────────────────────────────
export const getRaces = (season = 2026) => API.get(`/races/?season=${season}`);
export const getRaceById = (id) => API.get(`/races/${id}/`);

// ─────────────────────────────────────────
// RESULTS
// ─────────────────────────────────────────
export const getRaceResults = (raceId) => API.get(`/results/${raceId}/`);

// ─────────────────────────────────────────
// STANDINGS
// ─────────────────────────────────────────
export const getDriverStandings = (season = 2026) =>
  API.get(`/standings/drivers/?season=${season}`);

export const getTeamStandings = (season = 2026) =>
  API.get(`/standings/teams/?season=${season}`);

// ─────────────────────────────────────────
// NEWS
// ─────────────────────────────────────────
export const getAllNews = (category = null, limit = null) => {
  let url = '/news/';
  const params = new URLSearchParams();
  if (category) params.append('category', category);
  if (limit) params.append('limit', limit);
  if (params.toString()) url += `?${params.toString()}`;
  return API.get(url);
};

export const getNewsBySlug = (slug) => API.get(`/news/${slug}/`);

// ─────────────────────────────────────────
// CIRCUITS
// ─────────────────────────────────────────
export const getAllCircuits = () => API.get('/circuits/')
export const getCircuitById = (id) => API.get(`/circuits/${id}/`)