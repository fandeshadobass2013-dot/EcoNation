export const DISASTERS = [
  { id: 'none', fr: 'Aucune catastrophe', en: 'No disaster', eff_fr: 'Aucun impact négatif.', eff_en: 'No negative impact.', gdp: 0, inf: 0, trade: 0 },
  { id: 'quake', fr: 'Séisme majeur (8.5)', en: 'Major Earthquake (8.5)', eff_fr: 'Commerce mondial -2%, croissance PIB -0,25%.', eff_en: 'World trade -2%, GDP growth -0.25%.', gdp: -0.25, inf: 0.2, trade: -2 },
  { id: 'strait', fr: 'Blocage d’un détroit stratégique', en: 'Strait Blockade', eff_fr: 'Inflation +2,5%, commerce mondial -6%, croissance -1%.', eff_en: 'Inflation +2.5%, world trade -6%, GDP -1%.', gdp: -1.0, inf: 2.5, trade: -6 },
  { id: 'tsunami', fr: 'Tsunami dévastateur', en: 'Devastating Tsunami', eff_fr: 'Commerce -4%, inflation +1,2%, croissance -0,6%.', eff_en: 'Trade -4%, inflation +1.2%, GDP -0.6%.', gdp: -0.6, inf: 1.2, trade: -4 },
  { id: 'volcano', fr: 'Éruption volcanique majeure', en: 'Volcanic Eruption', eff_fr: 'Commerce -3%, inflation +1,8%, croissance -0,8%.', eff_en: 'Trade -3%, inflation +1.8%, GDP -0.8%.', gdp: -0.8, inf: 1.8, trade: -3 },
  { id: 'drought', fr: 'Méga-sécheresse mondiale', en: 'Global Mega-drought', eff_fr: 'Inflation alimentaire +3,0%, croissance -0,7%.', eff_en: 'Food inflation +3.0%, GDP -0.7%.', gdp: -0.7, inf: 3.0, trade: -1.5 },
  { id: 'crash', fr: 'Krach financier mondial', en: 'Financial Crash', eff_fr: 'Commerce -5%, croissance -1,5%, inflation -0,5%.', eff_en: 'Trade -5%, GDP -1.5%, inflation -0.5%.', gdp: -1.5, inf: -0.5, trade: -5 },
];

export const SEAS = [
  { name_fr: 'Océan Atlantia', name_en: 'Atlantia Ocean', x: 34, y: 44 },
  { name_fr: 'Océan Pacifia Nord', name_en: 'North Pacifia Ocean', x: 1, y: 26 },
  { name_fr: 'Océan Pacifia Sud', name_en: 'South Pacifia Ocean', x: 91, y: 54 },
  { name_fr: 'Mer Méditerrania', name_en: 'Mediterrania Sea', x: 48, y: 39 },
  { name_fr: 'Océan Australis', name_en: 'Australis Ocean', x: 48, y: 91 },
  { name_fr: 'Mer Boréale', name_en: 'Boreal Sea', x: 46, y: 7 },
];

export const CONTINENTS = [
  { id: 'Ameria Nord', name_fr: 'Ameria Nord', name_en: 'North Ameria', prefix: 'AN', color: '#16a34a', poly: [[3,10],[31,9],[36,22],[32,39],[21,47],[11,45],[6,28]] },
  { id: 'Ameria Sud', name_fr: 'Ameria Sud', name_en: 'South Ameria', prefix: 'AS', color: '#15803d', poly: [[17,49],[35,51],[40,66],[33,86],[22,88],[17,69]] },
  { id: 'Europa', name_fr: 'Europa', name_en: 'Europa', prefix: 'EU', color: '#22c55e', poly: [[39,10],[60,9],[62,29],[56,38],[40,38],[38,24]] },
  { id: 'Afriqua', name_fr: 'Afriqua', name_en: 'Afriqua', prefix: 'AF', color: '#ca8a04', poly: [[38,40],[59,40],[66,57],[58,82],[45,82],[38,59]] },
  { id: 'Asiana', name_fr: 'Asiana', name_en: 'Asiana', prefix: 'AZ', color: '#059669', poly: [[61,10],[96,11],[98,38],[88,55],[66,53],[60,34]] },
  { id: 'Oceania', name_fr: 'Oceania', name_en: 'Oceania', prefix: 'OC', color: '#0d9488', poly: [[71,58],[96,58],[98,81],[80,86],[69,73]] },
];

function pointInPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > y) !== (yj > y)) && (x < ((xj - xi) * (y - yi)) / (yj - yi + 0.00001) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

export function generateWorldMap24k() {
  const provinces = [];
  const stepX = 1.15;
  const stepY = 1.15;
  const counters = {};
  CONTINENTS.forEach((c) => { counters[c.id] = 0; });

  for (let gx = 2; gx <= 98; gx += stepX) {
    for (let gy = 8; gy <= 89; gy += stepY) {
      const waveX = Math.sin(gy * 0.35) * 1.1;
      const waveY = Math.cos(gx * 0.35) * 1.0;
      const tx = gx + waveX;
      const ty = gy + waveY;

      for (let k = 0; k < CONTINENTS.length; k++) {
        const cont = CONTINENTS[k];
        if (pointInPoly(tx, ty, cont.poly)) {
          counters[cont.id] += 1;
          const num = counters[cont.id];
          provinces.push({
            id: cont.prefix + '-' + String(num).padStart(4, '0'),
            name: cont.id + ' #' + num,
            name_en: cont.name_en + ' #' + num,
            continent: cont.id,
            x: Number(gx.toFixed(2)),
            y: Number(gy.toFixed(2)),
            w: stepX,
            h: stepY,
            color: cont.color,
          });
          break;
        }
      }
    }
  }
  return provinces;
}

const REFORM_TEMPLATES = [
  { cat_fr: 'Retraites & Social', cat_en: 'Pensions & Social', title_fr: 'Décalage de l’âge légal de départ à la retraite', title_en: 'Raise statutory retirement age', unit_fr: 'ans', unit_en: 'yrs', min: 60, max: 70, step: 1, def: 64, revPerUnit: 6.5, spendPerUnit: -4.0 },
  { cat_fr: 'Retraites & Social', cat_en: 'Pensions & Social', title_fr: 'Part de retraite par capitalisation obligatoire', title_en: 'Mandatory funded pension share', unit_fr: '%', unit_en: '%', min: 0, max: 50, step: 5, def: 10, revPerUnit: 0.4, spendPerUnit: -0.7 },
  { cat_fr: 'Retraites & Social', cat_en: 'Pensions & Social', title_fr: 'Revalorisation des petites pensions minimales', title_en: 'Minimum pension increase', unit_fr: '%', unit_en: '%', min: 0, max: 20, step: 2, def: 4, revPerUnit: 0, spendPerUnit: 2.2 },
  { cat_fr: 'Retraites & Social', cat_en: 'Pensions & Social', title_fr: 'Durée d’indemnisation de l’assurance chômage', title_en: 'Unemployment benefit duration', unit_fr: 'mois', unit_en: 'mos', min: 6, max: 36, step: 2, def: 18, revPerUnit: 0, spendPerUnit: 1.4 },
  { cat_fr: 'Retraites & Social', cat_en: 'Pensions & Social', title_fr: 'Revenu universel d’activité citoyen', title_en: 'Citizen universal basic income', unit_fr: '$/mois', unit_en: '$/mo', min: 0, max: 1200, step: 100, def: 0, revPerUnit: 0.01, spendPerUnit: 0.08 },
  { cat_fr: 'Retraites & Social', cat_en: 'Pensions & Social', title_fr: 'Allocations familiales dès le premier enfant', title_en: 'Child allowance from first child', unit_fr: '$/mois', unit_en: '$/mo', min: 0, max: 400, step: 25, def: 100, revPerUnit: 0, spendPerUnit: 0.06 },
  { cat_fr: 'Retraites & Social', cat_en: 'Pensions & Social', title_fr: 'Semaine légale de travail', title_en: 'Legal workweek', unit_fr: 'heures', unit_en: 'hours', min: 30, max: 48, step: 1, def: 35, revPerUnit: 2.8, spendPerUnit: -0.5 },
  { cat_fr: 'Retraites & Social', cat_en: 'Pensions & Social', title_fr: 'Plafond des loyers en zone tendue', title_en: 'Rent cap in high-demand areas', unit_fr: '%', unit_en: '%', min: 0, max: 30, step: 5, def: 0, revPerUnit: -0.2, spendPerUnit: 0.3 },
  { cat_fr: 'Économie & Tech', cat_en: 'Economy & Tech', title_fr: 'Plan d’investissement dans les nouvelles technologies & IA', title_en: 'New technologies & AI investment plan', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 80, step: 5, def: 15, revPerUnit: 0.35, spendPerUnit: 1.0 },
  { cat_fr: 'Économie & Tech', cat_en: 'Economy & Tech', title_fr: 'Subventions aux usines de semi-conducteurs', title_en: 'Semiconductor fab subsidies', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 60, step: 5, def: 10, revPerUnit: 0.3, spendPerUnit: 1.0 },
  { cat_fr: 'Économie & Tech', cat_en: 'Economy & Tech', title_fr: 'Crédit d’impôt recherche (CIR) entreprises', title_en: 'Corporate R&D tax credit', unit_fr: '%', unit_en: '%', min: 0, max: 40, step: 5, def: 15, revPerUnit: -0.7, spendPerUnit: 0 },
  { cat_fr: 'Économie & Tech', cat_en: 'Economy & Tech', title_fr: 'Fonds souverain pour les start-ups industrielles', title_en: 'Sovereign fund for industrial startups', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 50, step: 5, def: 5, revPerUnit: 0.25, spendPerUnit: 1.0 },
  { cat_fr: 'Économie & Tech', cat_en: 'Economy & Tech', title_fr: 'Plan national robotique & automatisation', title_en: 'National robotics & automation plan', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 45, step: 5, def: 5, revPerUnit: 0.3, spendPerUnit: 1.0 },
  { cat_fr: 'Économie & Tech', cat_en: 'Economy & Tech', title_fr: 'Réseau national fibre optique & 6G', title_en: 'National fiber optic & 6G network', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 40, step: 4, def: 8, revPerUnit: 0.2, spendPerUnit: 1.0 },
  { cat_fr: 'Économie & Tech', cat_en: 'Economy & Tech', title_fr: 'Déréglementation des créations d’entreprises', title_en: 'Business creation deregulation', unit_fr: 'niveau', unit_en: 'level', min: 1, max: 10, step: 1, def: 5, revPerUnit: 2.1, spendPerUnit: 0 },
  { cat_fr: 'Économie & Tech', cat_en: 'Economy & Tech', title_fr: 'Privatisation partielle d’entreprises publiques', title_en: 'Partial privatization of state-owned enterprises', unit_fr: '%', unit_en: '%', min: 0, max: 50, step: 5, def: 0, revPerUnit: 1.2, spendPerUnit: -0.4 },
  { cat_fr: 'Défense & Espace', cat_en: 'Defense & Space', title_fr: 'Budget annuel de la Défense nationale', title_en: 'Annual National Defense budget', unit_fr: '% PIB', unit_en: '% GDP', min: 1, max: 8, step: 0.5, def: 2, revPerUnit: 0, spendPerUnit: 14.0 },
  { cat_fr: 'Défense & Espace', cat_en: 'Defense & Space', title_fr: 'Effectifs de l’armée professionnelle', title_en: 'Professional army personnel', unit_fr: 'k soldats', unit_en: 'k troops', min: 50, max: 800, step: 25, def: 200, revPerUnit: 0, spendPerUnit: 0.09 },
  { cat_fr: 'Défense & Espace', cat_en: 'Defense & Space', title_fr: 'Programme de dissuasion & missiles hypersoniques', title_en: 'Deterrence & hypersonic missiles program', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 60, step: 5, def: 10, revPerUnit: 0, spendPerUnit: 1.0 },
  { cat_fr: 'Défense & Espace', cat_en: 'Defense & Space', title_fr: 'Agence spatiale & lanceurs orbitaux', title_en: 'Space agency & orbital launchers', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 40, step: 2, def: 4, revPerUnit: 0.2, spendPerUnit: 1.0 },
{ cat_fr: 'Défense & Espace', cat_en: 'Defense & Space', title_fr: 'Cyberdéfense & renseignement stratégique', title_en: 'Cyberdefense & strategic intelligence', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 30, step: 2, def: 4, revPerUnit: 0, spendPerUnit: 1.0 },
{ cat_fr: 'Défense & Espace', cat_en: 'Defense & Space', title_fr: 'Service national universel obligatoire', title_en: 'Mandatory universal national service', unit_fr: 'mois', unit_en: 'mos', min: 0, max: 18, step: 2, def: 0, revPerUnit: 0, spendPerUnit: 1.8 },
{ cat_fr: 'Fiscalité & Budget', cat_en: 'Taxation & Budget', title_fr: 'Taux normal de TVA sur la consommation', title_en: 'Standard VAT consumption tax rate', unit_fr: '%', unit_en: '%', min: 5, max: 30, step: 1, def: 20, revPerUnit: 4.5, spendPerUnit: 0 },
{ cat_fr: 'Fiscalité & Budget', cat_en: 'Taxation & Budget', title_fr: 'Impôt sur les sociétés (IS)', title_en: 'Corporate income tax rate', unit_fr: '%', unit_en: '%', min: 10, max: 40, step: 2, def: 25, revPerUnit: 2.6, spendPerUnit: 0 },
{ cat_fr: 'Fiscalité & Budget', cat_en: 'Taxation & Budget', title_fr: 'Tranche supérieure de l’impôt sur le revenu', title_en: 'Top personal income tax bracket', unit_fr: '%', unit_en: '%', min: 20, max: 65, step: 3, def: 45, revPerUnit: 1.5, spendPerUnit: 0 },
{ cat_fr: 'Fiscalité & Budget', cat_en: 'Taxation & Budget', title_fr: 'Taxe sur les transactions financières', title_en: 'Financial transaction tax', unit_fr: '%', unit_en: '%', min: 0, max: 2, step: 0.2, def: 0.2, revPerUnit: 9.0, spendPerUnit: 0 },
{ cat_fr: 'Fiscalité & Budget', cat_en: 'Taxation & Budget', title_fr: 'Droits de douane protectionnistes', title_en: 'Protectionist import tariffs', unit_fr: '%', unit_en: '%', min: 0, max: 35, step: 5, def: 5, revPerUnit: 1.4, spendPerUnit: 0 },
{ cat_fr: 'Fiscalité & Budget', cat_en: 'Taxation & Budget', title_fr: 'Impôt sur la fortune immobilière et financière', title_en: 'Real estate and financial wealth tax', unit_fr: '%', unit_en: '%', min: 0, max: 5, step: 0.5, def: 1, revPerUnit: 4.0, spendPerUnit: 0 },
{ cat_fr: 'Fiscalité & Budget', cat_en: 'Taxation & Budget', title_fr: 'Réduction des effectifs de la fonction publique', title_en: 'Civil service workforce reduction', unit_fr: '%', unit_en: '%', min: 0, max: 20, step: 2, def: 0, revPerUnit: 0, spendPerUnit: -3.2 },
{ cat_fr: 'Énergie & Écologie', cat_en: 'Energy & Ecology', title_fr: 'Construction de réacteurs nucléaires EPR', title_en: 'Construction of EPR nuclear reactors', unit_fr: 'réacteurs', unit_en: 'reactors', min: 0, max: 20, step: 1, def: 2, revPerUnit: 0.5, spendPerUnit: 3.5 },
{ cat_fr: 'Énergie & Écologie', cat_en: 'Energy & Ecology', title_fr: 'Subventions parcs éoliens et solaires', title_en: 'Wind and solar farm subsidies', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 50, step: 5, def: 10, revPerUnit: 0.1, spendPerUnit: 1.0 },
{ cat_fr: 'Énergie & Écologie', cat_en: 'Energy & Ecology', title_fr: 'Taxe carbone aux frontières et sur l’industrie', title_en: 'Border and industrial carbon tax', unit_fr: '$/tonne', unit_en: '$/ton', min: 0, max: 200, step: 10, def: 40, revPerUnit: 0.22, spendPerUnit: 0 },
{ cat_fr: 'Énergie & Écologie', cat_en: 'Energy & Ecology', title_fr: 'Prime à la rénovation thermique des logements', title_en: 'Home thermal renovation grants', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 35, step: 5, def: 5, revPerUnit: 0.1, spendPerUnit: 1.0 },
{ cat_fr: 'Santé & Éducation', cat_en: 'Health & Education', title_fr: 'Budget annuel de l’hôpital public', title_en: 'Annual public hospital budget', unit_fr: 'Mds $', unit_en: 'B $', min: 20, max: 200, step: 10, def: 80, revPerUnit: 0, spendPerUnit: 1.0 },
{ cat_fr: 'Santé & Éducation', cat_en: 'Health & Education', title_fr: 'Budget de l’Éducation nationale & Universités', title_en: 'National Education & Universities budget', unit_fr: 'Mds $', unit_en: 'B $', min: 20, max: 180, step: 10, def: 75, revPerUnit: 0.15, spendPerUnit: 1.0 },
{ cat_fr: 'Santé & Éducation', cat_en: 'Health & Education', title_fr: 'Salaire des enseignants et chercheurs', title_en: 'Teachers and researchers salary raise', unit_fr: '% hausse', unit_en: '% raise', min: 0, max: 30, step: 3, def: 3, revPerUnit: 0, spendPerUnit: 1.5 },
{ cat_fr: 'Santé & Éducation', cat_en: 'Health & Education', title_fr: 'Bourses étudiantes au mérite et critères sociaux', title_en: 'Merit and need-based student grants', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 25, step: 2, def: 6, revPerUnit: 0, spendPerUnit: 1.0 },
{ cat_fr: 'Justice & Sécurité', cat_en: 'Justice & Security', title_fr: 'Effectifs de police et de gendarmerie', title_en: 'Police and law enforcement personnel', unit_fr: 'k agents', unit_en: 'k officers', min: 50, max: 400, step: 25, def: 150, revPerUnit: 0, spendPerUnit: 0.08 },
{ cat_fr: 'Justice & Sécurité', cat_en: 'Justice & Security', title_fr: 'Construction de nouvelles places de prison', title_en: 'Construction of new prison capacity', unit_fr: 'k places', unit_en: 'k beds', min: 0, max: 80, step: 5, def: 10, revPerUnit: 0, spendPerUnit: 0.25 },
{ cat_fr: 'Transports & Infrastructures', cat_en: 'Transport & Infrastructure', title_fr: 'Plan lignes ferroviaires à grande vitesse (TGV)', title_en: 'High-speed rail network plan', unit_fr: 'Mds $', unit_en: 'B $', min: 0, max: 60, step: 5, def: 10, revPerUnit: 0.2, spendPerUnit: 1.0 },
];
const SECTORS = [
{ fr: 'National', en: 'National' },
{ fr: 'Industrie', en: 'Industry' },
{ fr: 'Agriculture', en: 'Agriculture' },
{ fr: 'Régions', en: 'Regions' },
{ fr: 'Outre-Mer', en: 'Overseas' }
];
export const REFORMS_200 = (() => {
const list = [];
let idx = 1;
for (let s = 0; s < SECTORS.length; s++) {
for (let t = 0; t < REFORM_TEMPLATES.length; t++) {
const tpl = REFORM_TEMPLATES[t];
const suffix_fr = s === 0 ? '' : ' (' + SECTORS[s].fr + ')';
const suffix_en = s === 0 ? '' : ' (' + SECTORS[s].en + ')';
list.push({
id: 'REF-' + String(idx).padStart(3, '0'),
category: tpl.cat_fr,
category_fr: tpl.cat_fr,
category_en: tpl.cat_en,
title: tpl.title_fr + suffix_fr,
title_fr: tpl.title_fr + suffix_fr,
title_en: tpl.title_en + suffix_en,
unit: tpl.unit_fr,
unit_fr: tpl.unit_fr,
unit_en: tpl.unit_en,
min: tpl.min,
max: tpl.max,
step: tpl.step,
defaultValue: tpl.def,
revPerUnit: tpl.revPerUnit,
spendPerUnit: tpl.spendPerUnit,
});
idx += 1;
}
}
return list;
})();
