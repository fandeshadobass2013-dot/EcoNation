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
  { name: 'Océan Atlantia', x: 35, y: 42 },
  { name: 'Océan Pacifia Nord', x: 6, y: 30 },
  { name: 'Océan Pacifia Sud', x: 92, y: 55 },
  { name: 'Mer Méditerrania', x: 51, y: 39 },
  { name: 'Océan Australis', x: 52, y: 89 },
  { name: 'Mer Boréale', x: 50, y: 8 },
];

export const CONTINENTS = [
  { id: 'Ameria Nord', prefix: 'AN', color: '#16a34a', poly: [[6,14],[26,12],[32,22],[28,36],[20,44],[14,42],[11,28]] },
  { id: 'Ameria Sud', prefix: 'AS', color: '#15803d', poly: [[22,50],[33,52],[37,65],[31,82],[25,85],[22,68]] },
  { id: 'Europa', prefix: 'EU', color: '#22c55e', poly: [[43,14],[58,13],[60,28],[55,36],[43,36],[41,25]] },
  { id: 'Afriqua', prefix: 'AF', color: '#ca8a04', poly: [[42,41],[57,41],[63,56],[56,77],[48,77],[42,58]] },
  { id: 'Asiana', prefix: 'AZ', color: '#059669', poly: [[61,14],[90,15],[93,36],[84,52],[67,50],[61,34]] },
  { id: 'Oceania', prefix: 'OC', color: '#0d9488', poly: [[76,61],[92,61],[94,78],[81,82],[74,72]] },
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
  const stepX = 0.45;
  const stepY = 0.45;
  const counters = {};
  CONTINENTS.forEach((c) => { counters[c.id] = 0; });

  for (let gx = 4; gx <= 96; gx += stepX) {
    for (let gy = 10; gy <= 88; gy += stepY) {
      const waveX = Math.sin(gy * 0.35) * 1.4;
      const waveY = Math.cos(gx * 0.35) * 1.2;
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
  { cat: 'Retraites & Social', title: 'Décalage de l’âge légal de départ à la retraite', unit: 'ans', min: 60, max: 70, step: 1, def: 64, revPerUnit: 6.5, spendPerUnit: -4.0 },
  { cat: 'Retraites & Social', title: 'Part de retraite par capitalisation obligatoire', unit: '%', min: 0, max: 50, step: 5, def: 10, revPerUnit: 0.4, spendPerUnit: -0.7 },
  { cat: 'Retraites & Social', title: 'Revalorisation des petites pensions minimales', unit: '%', min: 0, max: 20, step: 2, def: 4, revPerUnit: 0, spendPerUnit: 2.2 },
  { cat: 'Retraites & Social', title: 'Durée d’indemnisation de l’assurance chômage', unit: 'mois', min: 6, max: 36, step: 2, def: 18, revPerUnit: 0, spendPerUnit: 1.4 },
  { cat: 'Retraites & Social', title: 'Revenu universel d’activité citoyen', unit: '$/mois', min: 0, max: 1200, step: 100, def: 0, revPerUnit: 0.01, spendPerUnit: 0.08 },
  { cat: 'Retraites & Social', title: 'Allocations familiales dès le premier enfant', unit: '$/mois', min: 0, max: 400, step: 25, def: 100, revPerUnit: 0, spendPerUnit: 0.06 },
  { cat: 'Retraites & Social', title: 'Semaine légale de travail', unit: 'heures', min: 30, max: 48, step: 1, def: 35, revPerUnit: 2.8, spendPerUnit: -0.5 },
  { cat: 'Retraites & Social', title: 'Plafond des loyers en zone tendue', unit: '%', min: 0, max: 30, step: 5, def: 0, revPerUnit: -0.2, spendPerUnit: 0.3 },
  { cat: 'Économie & Tech', title: 'Plan d’investissement dans les nouvelles technologies & IA', unit: 'Mds $', min: 0, max: 80, step: 5, def: 15, revPerUnit: 0.35, spendPerUnit: 1.0 },
  { cat: 'Économie & Tech', title: 'Subventions aux usines de semi-conducteurs', unit: 'Mds $', min: 0, max: 60, step: 5, def: 10, revPerUnit: 0.3, spendPerUnit: 1.0 },
  { cat: 'Économie & Tech', title: 'Crédit d’impôt recherche (CIR) entreprises', unit: '%', min: 0, max: 40, step: 5, def: 15, revPerUnit: -0.7, spendPerUnit: 0 },
  { cat: 'Économie & Tech', title: 'Fonds souverain pour les start-ups industrielles', unit: 'Mds $', min: 0, max: 50, step: 5, def: 5, revPerUnit: 0.25, spendPerUnit: 1.0 },
  { cat: 'Économie & Tech', title: 'Plan national robotique & automatisation', unit: 'Mds $', min: 0, max: 45, step: 5, def: 5, revPerUnit: 0.3, spendPerUnit: 1.0 },
  { cat: 'Économie & Tech', title: 'Réseau national fibre optique & 6G', unit: 'Mds $', min: 0, max: 40, step: 4, def: 8, revPerUnit: 0.2, spendPerUnit: 1.0 },
  { cat: 'Économie & Tech', title: 'Déréglementation des créations d’entreprises', unit: 'niveau', min: 1, max: 10, step: 1, def: 5, revPerUnit: 2.1, spendPerUnit: 0 },
  { cat: 'Économie & Tech', title: 'Privatisation partielle d’entreprises publiques', unit: '%', min: 0, max: 50, step: 5, def: 0, revPerUnit: 1.2, spendPerUnit: -0.4 },
  { cat: 'Défense & Espace', title: 'Budget annuel de la Défense nationale', unit: '% PIB', min: 1, max: 8, step: 0.5, def: 2, revPerUnit: 0, spendPerUnit: 14.0 },
  { cat: 'Défense & Espace', title: 'Effectifs de l’armée professionnelle', unit: 'k soldats', min: 50, max: 800, step: 25, def: 200, revPerUnit: 0, spendPerUnit: 0.09 },
  { cat: 'Défense & Espace', title: 'Programme de dissuasion & missiles hypersoniques', unit: 'Mds $', min: 0, max: 60, step: 5, def: 10, revPerUnit: 0, spendPerUnit: 1.0 },
  { cat: 'Défense & Espace', title: 'Agence spatiale & lanceurs orbitaux', unit: 'Mds $', min: 0, max: 40, step: 2, def: 4, revPerUnit: 0.2, spendPerUnit: 1.0 },
  { cat: 'Défense & Espace', title: 'Cyberdéfense & renseignement stratégique', unit: 'Mds $', min: 0, max: 30, step: 2, def: 4, revPerUnit: 0, spendPerUnit: 1.0 },
  { cat: 'Défense & Espace', title: 'Service national universel obligatoire', unit: 'mois', min: 0, max: 18, step: 2, def: 0, revPerUnit: 0, spendPerUnit: 1.8 },
  { cat: 'Fiscalité & Budget', title: 'Taux normal de TVA sur la consommation', unit: '%', min: 5, max: 30, step: 1, def: 20, revPerUnit: 4.5, spendPerUnit: 0 },
  { cat: 'Fiscalité & Budget', title: 'Impôt sur les sociétés (IS)', unit: '%', min: 10, max: 40, step: 2, def: 25, revPerUnit: 2.6, spendPerUnit: 0 },
  { cat: 'Fiscalité & Budget', title: 'Tranche supérieure de l’impôt sur le revenu', unit: '%', min: 20, max: 65, step: 3, def: 45, revPerUnit: 1.5, spendPerUnit: 0 },
  { cat: 'Fiscalité & Budget', title: 'Taxe sur les transactions financières', unit: '%', min: 0, max: 2, step: 0.2, def: 0.2, revPerUnit: 9.0, spendPerUnit: 0 },
  { cat: 'Fiscalité & Budget', title: 'Droits de douane protectionnistes', unit: '%', min: 0, max: 35, step: 5, def: 5, revPerUnit: 1.4, spendPerUnit: 0 },
  { cat: 'Fiscalité & Budget', title: 'Impôt sur la fortune immobilière et financière', unit: '%', min: 0, max: 5, step: 0.5, def: 1, revPerUnit: 4.0, spendPerUnit: 0 },
  { cat: 'Fiscalité & Budget', title: 'Réduction des effectifs de la fonction publique', unit: '%', min: 0, max: 20, step: 2, def: 0, revPerUnit: 0, spendPerUnit: -3.2 },
  { cat: 'Énergie & Écologie', title: 'Construction de réacteurs nucléaires EPR', unit: 'réacteurs', min: 0, max: 20, step: 1, def: 2, revPerUnit: 0.5, spendPerUnit: 3.5 },
  { cat: 'Énergie & Écologie', title: 'Subventions parcs éoliens et solaires', unit: 'Mds $', min: 0, max: 50, step: 5, def: 10, revPerUnit: 0.1, spendPerUnit: 1.0 },
  { cat: 'Énergie & Écologie', title: 'Taxe carbone aux frontières et sur l’industrie', unit: '$/tonne', min: 0, max: 200, step: 10, def: 40, revPerUnit: 0.22, spendPerUnit: 0 },
  { cat: 'Énergie & Écologie', title: 'Prime à la rénovation thermique des logements', unit: 'Mds $', min: 0, max: 35, step: 5, def: 5, revPerUnit: 0.1, spendPerUnit: 1.0 },
  { cat: 'Santé & Éducation', title: 'Budget annuel de l’hôpital public', unit: 'Mds $', min: 20, max: 200, step: 10, def: 80, revPerUnit: 0, spendPerUnit: 1.0 },
  { cat: 'Santé & Éducation', title: 'Budget de l’Éducation nationale & Universités', unit: 'Mds $', min: 20, max: 180, step: 10, def: 75, revPerUnit: 0.15, spendPerUnit: 1.0 },
Utilisez le code avec précaution.
{ cat: 'Santé & Éducation', title: 'Salaire des enseignants et chercheurs', unit: '% hausse', min: 0, max: 30, step: 3, def: 3, revPerUnit: 0, spendPerUnit: 1.5 },
{ cat: 'Santé & Éducation', title: 'Bourses étudiantes au mérite et critères sociaux', unit: 'Mds $', min: 0, max: 25, step: 2, def: 6, revPerUnit: 0, spendPerUnit: 1.0 },
{ cat: 'Justice & Sécurité', title: 'Effectifs de police et de gendarmerie', unit: 'k agents', min: 50, max: 400, step: 25, def: 150, revPerUnit: 0, spendPerUnit: 0.08 },
{ cat: 'Justice & Sécurité', title: 'Construction de nouvelles places de prison', unit: 'k places', min: 0, max: 80, step: 5, def: 10, revPerUnit: 0, spendPerUnit: 0.25 },
{ cat: 'Transports & Infrastructures', title: 'Plan lignes ferroviaires à grande vitesse (TGV)', unit: 'Mds $', min: 0, max: 60, step: 5, def: 10, revPerUnit: 0.2, spendPerUnit: 1.0 },
];
const SECTORS = ['National', 'Industrie', 'Agriculture', 'Régions', 'Outre-Mer'];
export const REFORMS_200 = (() => {
const list = [];
let idx = 1;
for (let s = 0; s < SECTORS.length; s++) {
for (let t = 0; t < REFORM_TEMPLATES.length; t++) {
const tpl = REFORM_TEMPLATES[t];
const suffix = s === 0 ? '' : ' (' + SECTORS[s] + ')';
list.push({
id: 'REF-' + String(idx).padStart(3, '0'),
category: tpl.cat,
title: tpl.title + suffix,
unit: tpl.unit,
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
