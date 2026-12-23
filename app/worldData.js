export const DISASTERS = [
  { id: 'none', fr: 'Aucune catastrophe', en: 'No disaster', eff_fr: 'Aucun impact négatif.', eff_en: 'No negative impact.', gdp: 0, inf: 0, trade: 0 },
  { id: 'quake', fr: 'Séisme majeur (8.5)', en: 'Major Earthquake (8.5)', eff_fr: 'Commerce mondial -2%, croissance PIB -0,25%.', eff_en: 'World trade -2%, GDP growth -0.25%.', gdp: -0.25, inf: 0.2, trade: -2 },
  { id: 'strait', fr: 'Blocage d’un détroit stratégique', en: 'Strait Blockade', eff_fr: 'Inflation +2,5%, commerce mondial -6%, croissance -1%.', eff_en: 'Inflation +2.5%, world trade -6%, GDP -1%.', gdp: -1.0, inf: 2.5, trade: -6 },
  { id: 'tsunami', fr: 'Tsunami dévastateur', en: 'Devastating Tsunami', eff_fr: 'Commerce -4%, inflation +1,2%, croissance -0,6%.', eff_en: 'Trade -4%, inflation +1.2%, GDP -0.6%.', gdp: -0.6, inf: 1.2, trade: -4 },
  { id: 'volcano', fr: 'Éruption volcanique majeure', en: 'Volcanic Eruption', eff_fr: 'Commerce -3%, inflation +1,8%, croissance -0,8%.', eff_en: 'Trade -3%, inflation +1.8%, GDP -0.8%.', gdp: -0.8, inf: 1.8, trade: -3 },
  { id: 'drought', fr: 'Méga-sécheresse mondiale', en: 'Global Mega-drought', eff_fr: 'Inflation alimentaire +3,0%, croissance -0,7%.', eff_en: 'Food inflation +3.0%, GDP -0.7%.', gdp: -0.7, inf: 3.0, trade: -1.5 },
  { id: 'crash', fr: 'Krach financier mondial', en: 'Financial Crash', eff_fr: 'Commerce -5%, croissance -1,5%, inflation -0,5%.', eff_en: 'Trade -5%, GDP -1.5%, inflation -0.5%.', gdp: -1.5, inf: -0.5, trade: -5 },
];

export function generate35kProvinces() {
  const regions = [
    { c: 'Europa', p: 'EU', n: 6500, x0: 44, x1: 58, y0: 18, y1: 36, col: '#22c55e' },
    { c: 'Ameria Nord', p: 'NA', n: 6000, x0: 10, x1: 32, y0: 16, y1: 42, col: '#16a34a' },
    { c: 'Ameria Sud', p: 'SA', n: 4500, x0: 24, x1: 38, y0: 52, y1: 84, col: '#15803d' },
    { c: 'Afriqua', p: 'AF', n: 7000, x0: 44, x1: 62, y0: 42, y1: 78, col: '#eab308' },
    { c: 'Asiana', p: 'AS', n: 8500, x0: 60, x1: 88, y0: 16, y1: 54, col: '#10b981' },
    { c: 'Oceania', p: 'OC', n: 2500, x0: 76, x1: 92, y0: 62, y1: 84, col: '#14b8a6' },
  ];
  const list = [];
  regions.forEach((r) => {
    for (let i = 1; i <= r.n; i++) {
      const x = Number((r.x0 + (((i * 37) % 100) / 100) * (r.x1 - r.x0)).toFixed(1));
      const y = Number((r.y0 + (((i * 53) % 100) / 100) * (r.y1 - r.y0)).toFixed(1));
      list.push({ code: `${r.p}-${String(i).padStart(4, '0')}`, name: `${r.c} Prov. ${i}`, continent: r.c, x, y, col: r.col });
    }
  });
  return list;
}
