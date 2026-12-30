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
const stepX = 0.72;
const stepY = 0.72;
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

const UNIQUE_REFORMS_RAW = [
  // 1. FISCALITÉ & BUDGET (20 réformes distinctes)
  ['Fiscalité & Budget', 'Taxation & Budget', 'Taux normal de TVA sur la consommation', 'Standard VAT consumption tax rate', '%', '%', 5, 30, 1, 20, 4.5, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'TVA réduite sur les produits de première nécessité', 'Reduced VAT on essential goods', '%', '%', 0, 15, 1, 5, 2.2, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Impôt sur les sociétés (IS) des grandes entreprises', 'Corporate income tax for large companies', '%', '%', 10, 45, 2, 25, 2.8, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Impôt allégé sur les PME et petits commerces', 'Reduced tax rate for SMEs and small shops', '%', '%', 5, 30, 1, 15, 1.4, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Tranche supérieure de l’impôt sur le revenu des plus riches', 'Top income tax bracket for highest earners', '%', '%', 20, 70, 3, 45, 1.6, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Impôt sur le revenu des classes moyennes', 'Middle-class income tax rate', '%', '%', 5, 35, 2, 18, 2.4, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Cotisations sociales patronales sur les salaires', 'Employer social security contributions', '%', '%', 10, 45, 2, 28, 3.1, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Cotisations sociales salariales', 'Employee social security contributions', '%', '%', 5, 30, 2, 16, 2.5, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Impôts de production sur les usines et équipements', 'Industrial production taxes', '%', '%', 0, 15, 1, 4, 1.8, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Impôt sur la fortune immobilière et financière', 'Real estate and financial wealth tax', '%', '%', 0, 6, 0.5, 1, 3.8, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Taxe sur les dividendes et plus-values boursières (Flat Tax)', 'Capital gains and dividends flat tax', '%', '%', 5, 45, 2, 25, 1.7, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Taxe sur les transactions financières haute fréquence', 'High-frequency financial transaction tax', '%', '%', 0, 2, 0.2, 0.2, 8.5, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Droits de succession sur les grands patrimoines', 'Inheritance tax on large estates', '%', '%', 0, 55, 5, 20, 0.9, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Taxe numérique sur les géants du web (GAFAM)', 'Digital services tax on tech giants', '%', '%', 0, 15, 1, 3, 1.5, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Accises sur le tabac, l’alcool et les jeux', 'Excise duties on tobacco, alcohol and gambling', '%', '%', 10, 80, 5, 40, 0.6, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Taxe foncière nationale sur les résidences secondaires', 'Property tax on second homes', '%', '%', 0, 10, 1, 2, 1.3, 0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Budget de la lutte contre la fraude et l’évasion fiscale', 'Anti-tax evasion and fraud enforcement budget', 'Mds $', 'B $', 0, 15, 1, 2, 3.4, 1.0],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Réduction des effectifs administratifs de l’État', 'State administrative civil service reduction', '%', '%', 0, 25, 2, 0, 0, -3.2],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Règle d’or limitant le déficit budgétaire annuel', 'Constitutional annual deficit ceiling', '% PIB', '% GDP', 1, 10, 0.5, 3, 0, -2.5],
  ['Fiscalité & Budget', 'Taxation & Budget', 'Privatisation partielle des participations de l’État', 'Partial privatization of state-owned shares', '%', '%', 0, 50, 5, 0, 1.2, -0.4],

  // 2. RETRAITES, TRAVAIL & SOCIAL (20 réformes distinctes)
  ['Retraites & Social', 'Pensions & Social', 'Âge légal de départ à la retraite', 'Statutory retirement age', 'ans', 'yrs', 60, 70, 1, 64, 6.5, -4.0],
  ['Retraites & Social', 'Pensions & Social', 'Part de retraite par capitalisation obligatoire', 'Mandatory funded pension share', '%', '%', 0, 50, 5, 10, 0.4, -0.7],
  ['Retraites & Social', 'Pensions & Social', 'Revalorisation des petites pensions minimales', 'Minimum pension increase', '%', '%', 0, 20, 2, 4, 0, 2.2],
  ['Retraites & Social', 'Pensions & Social', 'Indexation des retraites sur l’inflation', 'Pension inflation indexation rate', '%', '%', 0, 100, 10, 80, 0, 0.35],
  ['Retraites & Social', 'Pensions & Social', 'Durée maximale d’indemnisation du chômage', 'Maximum unemployment benefit duration', 'mois', 'mos', 6, 36, 2, 18, 0, 1.4],
  ['Retraites & Social', 'Pensions & Social', 'Taux de remplacement des allocations chômage', 'Unemployment benefit replacement rate', '%', '%', 40, 85, 5, 65, 0, 0.9],
['Retraites & Social', 'Pensions & Social', 'Salaire minimum légal (SMIC horaire)', 'Statutory hourly minimum wage', '$/h', '$/h', 5, 25, 1, 12, 0.3, 1.4],
  ['Retraites & Social', 'Pensions & Social', 'Durée légale hebdomadaire du travail', 'Legal weekly working hours', 'heures', 'hours', 30, 48, 1, 35, 2.8, -0.5],
  ['Retraites & Social', 'Pensions & Social', 'Nombre de jours de congés payés annuels', 'Paid annual leave days', 'jours', 'days', 15, 40, 2, 25, -0.6, 0.2],
  ['Retraites & Social', 'Pensions & Social', 'Revenu universel d’activité citoyen', 'Citizen universal basic income', '$/mois', '$/mo', 0, 1200, 100, 0, 0.01, 0.08],
  ['Retraites & Social', 'Pensions & Social', 'Allocations familiales dès le premier enfant', 'Child allowance from first child', '$/mois', '$/mo', 0, 400, 25, 100, 0, 0.06],
['Retraites & Social', 'Pensions & Social', 'Durée du congé parental rémunéré', 'Paid parental leave duration', 'semaines', 'weeks', 4, 52, 4, 16, 0, 0.45],
['Retraites & Social', 'Pensions & Social', 'Aide personnalisée au logement (APL)', 'Housing assistance subsidies', 'Mds $', 'B $', 0, 40, 2, 14, 0, 1.0],
['Retraites & Social', 'Pensions & Social', 'Encadrement strict des loyers en zone tendue', 'Rent control cap in tight housing markets', '%', '%', 0, 30, 5, 0, -0.2, 0.3],
['Retraites & Social', 'Pensions & Social', 'Plan national de construction de logements sociaux', 'Social housing construction program', 'k log.', 'k units', 0, 250, 25, 60, 0.04, 0.14],
['Retraites & Social', 'Pensions & Social', 'Allocation adulte handicapé et dépendance', 'Disability and elderly care allowance', 'Mds $', 'B $', 5, 50, 3, 15, 0, 1.0],
['Retraites & Social', 'Pensions & Social', 'Barème des indemnités de licenciement', 'Severance pay protection level', 'niveau', 'level', 1, 10, 1, 5, -0.5, 0.2],
['Retraites & Social', 'Pensions & Social', 'Chèque énergie pour les ménages modestes', 'Energy voucher for low-income households', 'Mds $', 'B $', 0, 25, 2, 4, 0, 1.0],
['Retraites & Social', 'Pensions & Social', 'Budget de la formation professionnelle et reconversion', 'Vocational training and reskilling budget', 'Mds $', 'B $', 2, 40, 2, 10, 0.25, 1.0],
['Retraites & Social', 'Pensions & Social', 'Droit au télétravail et déconnexion garantie', 'Right to remote work and disconnect', 'niveau', 'level', 1, 10, 1, 4, 0.2, 0],
// 3. ÉCONOMIE, INDUSTRIE & TECH (20 réformes distinctes)
['Économie & Tech', 'Economy & Tech', 'Plan national d’investissement dans l’IA et le calcul quantique', 'National AI & quantum computing investment plan', 'Mds $', 'B $', 0, 80, 5, 15, 0.35, 1.0],
['Économie & Tech', 'Economy & Tech', 'Subventions aux mégafactories de semi-conducteurs', 'Semiconductor megafab subsidies', 'Mds $', 'B $', 0, 60, 5, 10, 0.3, 1.0],
['Économie & Tech', 'Economy & Tech', 'Crédit d’impôt recherche (CIR) pour l’innovation', 'R&D innovation tax credit', '%', '%', 0, 40, 5, 15, -0.7, 0],
['Économie & Tech', 'Economy & Tech', 'Fonds souverain pour les licornes et start-ups', 'Sovereign venture fund for startups', 'Mds $', 'B $', 0, 50, 5, 5, 0.25, 1.0],
['Économie & Tech', 'Economy & Tech', 'Plan robotisation et usines 4.0', 'Industrial robotics & Factory 4.0 plan', 'Mds $', 'B $', 0, 45, 5, 5, 0.3, 1.0],
['Économie & Tech', 'Economy & Tech', 'Déploiement national fibre optique et réseau 6G', 'National fiber optic & 6G rollout', 'Mds $', 'B $', 0, 40, 4, 8, 0.2, 1.0],
['Économie & Tech', 'Economy & Tech', 'Simplification administrative des créations d’entreprises', 'Business creation deregulation level', 'niveau', 'level', 1, 10, 1, 5, 2.1, 0],
['Économie & Tech', 'Economy & Tech', 'Aide à la relocalisation d’usines stratégiques', 'Strategic factory reshoring grants', 'Mds $', 'B $', 0, 50, 5, 6, 0.2, 1.0],
['Économie & Tech', 'Economy & Tech', 'Banque publique d’investissement pour l’export', 'Public export investment bank', 'Mds $', 'B $', 0, 40, 4, 8, 0.3, 1.0],
['Économie & Tech', 'Economy & Tech', 'Zones franches économiques à fiscalité zéro', 'Zero-tax special economic zones', 'zones', 'zones', 0, 30, 2, 4, 0.4, 0.3],
['Économie & Tech', 'Economy & Tech', 'Loi anti-monopole et démantèlement des cartels', 'Antitrust & anti-monopoly enforcement', 'niveau', 'level', 1, 10, 1, 5, 0.6, 0.2],
['Économie & Tech', 'Economy & Tech', 'Soutien à l’artisanat et au commerce de centre-ville', 'Local crafts and downtown retail support', 'Mds $', 'B $', 0, 20, 2, 3, 0.15, 1.0],
['Économie & Tech', 'Economy & Tech', 'Plan national biotechnologies et santé connectée', 'National biotech & digital health plan', 'Mds $', 'B $', 0, 35, 3, 5, 0.25, 1.0],
['Économie & Tech', 'Economy & Tech', 'Garantie publique des prêts bancaires aux PME', 'State guarantee for SME bank loans', 'Mds $', 'B $', 0, 60, 5, 10, 0.15, 0.4],
['Économie & Tech', 'Economy & Tech', 'Programme national de numérisation des services publics', 'Public services e-government digitization', 'Mds $', 'B $', 0, 25, 2, 4, 0.2, 0.7],
['Économie & Tech', 'Economy & Tech', 'Promotion du tourisme international et patrimoine', 'International tourism & heritage promotion', 'Mds $', 'B $', 0, 20, 2, 3, 0.45, 1.0],
['Économie & Tech', 'Economy & Tech', 'Contrôle des investissements étrangers stratégiques', 'Foreign direct investment screening level', 'niveau', 'level', 1, 10, 1, 5, -0.3, 0],
['Économie & Tech', 'Economy & Tech', 'Réserve stratégique de métaux rares et lithium', 'Strategic rare earths & lithium stockpile', 'Mds $', 'B $', 0, 35, 3, 4, 0.1, 1.0],
['Économie & Tech', 'Economy & Tech', 'Incitations fiscales à l’actionnariat salarié', 'Employee stock ownership tax incentives', '%', '%', 0, 30, 5, 5, -0.2, 0],
['Économie & Tech', 'Economy & Tech', 'Souveraineté cloud et centres de données nationaux', 'National cloud sovereignty & data centers', 'Mds $', 'B $', 0, 30, 3, 4, 0.2, 1.0],
// 4. COMMERCE INTERNATIONAL & MONNAIE (15 réformes distinctes)
['Commerce & Monnaie', 'Trade & Currency', 'Droits de douane protectionnistes généraux', 'General protectionist import tariffs', '%', '%', 0, 40, 5, 5, 1.4, 0],
['Commerce & Monnaie', 'Trade & Currency', 'Surtaxe douanière sur les produits manufacturés bas coût', 'Tariff surcharge on low-cost manufactured imports', '%', '%', 0, 50, 5, 5, 1.1, 0],
['Commerce & Monnaie', 'Trade & Currency', 'Subventions directes aux exportateurs nationaux', 'Direct subsidies for national exporters', 'Mds $', 'B $', 0, 35, 3, 4, 0.2, 1.0],
['Défense & Espace', 'Defense & Space', 'Programme national de télescopes spatiaux et sondes interplanétaires', 'National space telescopes & deep-space probes program', 'Mds $', 'B $', 0, 35, 3, 3, 0.2, 1.0],
['Commerce & Monnaie', 'Trade & Currency', 'Réserves d’or et de devises étrangères', 'Gold and foreign currency reserves', 'Mds $', 'B $', 10, 200, 10, 50, 0.1, 0.5],
['Commerce & Monnaie', 'Trade & Currency', 'Contrôle des capitaux et transferts financiers sortants', 'Capital outflow controls level', 'niveau', 'level', 0, 10, 1, 1, 0.2, 0.1],
['Commerce & Monnaie', 'Trade & Currency', 'Lancement d’une monnaie numérique de banque centrale (MNBC)', 'Central Bank Digital Currency (CBDC) adoption', '%', '%', 0, 100, 10, 0, 0.15, 0.2],
['Commerce & Monnaie', 'Trade & Currency', 'Régulation stricte des cryptomonnaies et stablecoins', 'Cryptocurrency and stablecoin regulation', 'niveau', 'level', 1, 10, 1, 4, 0.3, 0],
  UNIQUE_REFORMS_RAW.push(
  ['Défense & Espace', 'Defense & Space', 'Budget des services secrets intérieurs (contre-espionnage)', 'Domestic intelligence & counter-espionage budget', 'Mds $', 'B $', 0, 40, 2, 4, 0, 1.0],
  ['Défense & Espace', 'Defense & Space', 'Budget des services secrets extérieurs (espionnage)', 'Foreign intelligence & covert operations budget', 'Mds $', 'B $', 0, 40, 2, 4, 0, 1.0]
);

const seenReformTitles = new Set();
for (let i = UNIQUE_REFORMS_RAW.length - 1; i >= 0; i--) {
  const key = UNIQUE_REFORMS_RAW[i][2];
  if (seenReformTitles.has(key)) {
    UNIQUE_REFORMS_RAW.splice(i, 1);
  } else {
    seenReformTitles.add(key);
  }
}
['Commerce & Monnaie', 'Trade & Currency', 'Budget de la diplomatie économique et ambassades', 'Economic diplomacy & embassies budget', 'Mds $', 'B $', 1, 15, 1, 3, 0.2, 1.0],
['Commerce & Monnaie', 'Trade & Currency', 'Aide publique au développement international', 'International development aid budget', 'Mds $', 'B $', 0, 25, 2, 4, 0.05, 1.0],
['Commerce & Monnaie', 'Trade & Currency', 'Quota d’achats publics réservés aux entreprises locales ("Buy Local")', 'Public procurement "Buy Local" quota', '%', '%', 0, 100, 10, 30, 0.1, 0.3],
['Commerce & Monnaie', 'Trade & Currency', 'Taxe sur les transferts de fonds internationaux', 'International remittance transfer tax', '%', '%', 0, 15, 1, 0, 0.8, 0],
['Commerce & Monnaie', 'Trade & Currency', 'Assurance-crédit publique pour les grands contrats exports', 'State export credit insurance', 'Mds $', 'B $', 0, 30, 3, 5, 0.2, 0.5],
['Commerce & Monnaie', 'Trade & Currency', 'Normes techniques et sanitaires à l’importation', 'Import technical & sanitary standards strictness', 'niveau', 'level', 1, 10, 1, 5, 0.3, 0.1],
['Commerce & Monnaie', 'Trade & Currency', 'Fonds souverain d’investissement à l’étranger', 'Foreign sovereign wealth investment fund', 'Mds $', 'B $', 0, 100, 10, 10, 0.4, 0.8],
// 5. DÉFENSE, ESPACE & RENSEIGNEMENT (18 réformes distinctes)
['Défense & Espace', 'Defense & Space', 'Budget global de la Défense nationale', 'Overall National Defense budget', '% PIB', '% GDP', 1, 8, 0.5, 2, 0, 14.0],
['Défense & Espace', 'Defense & Space', 'Effectifs de l’armée de terre professionnelle', 'Professional standing army personnel', 'k soldats', 'k troops', 50, 800, 25, 200, 0, 0.09],
['Défense & Espace', 'Defense & Space', 'Flotte navale de haute mer et porte-avions', 'Blue-water naval fleet & carriers', 'navires', 'ships', 5, 150, 5, 30, 0, 0.45],
['Défense & Espace', 'Defense & Space', 'Escadrons d’avions de chasse de 6e génération', '6th-gen fighter jet squadrons', 'escadrons', 'squadrons', 2, 60, 2, 12, 0, 0.8],
['Défense & Espace', 'Defense & Space', 'Bouclier antimissile et défense antiaérienne multicouche', 'Multi-layer missile defense shield', 'Mds $', 'B $', 0, 50, 5, 8, 0, 1.0],
['Défense & Espace', 'Defense & Space', 'Arsenal de dissuasion et missiles hypersoniques', 'Strategic deterrence & hypersonic missiles', 'Mds $', 'B $', 0, 60, 5, 10, 0, 1.0],
['Défense & Espace', 'Defense & Space', 'Flotte de drones autonomes et essaims robotisés', 'Autonomous drone & robot swarm fleet', 'Mds $', 'B $', 0, 35, 3, 4, 0.1, 1.0],
['Défense & Espace', 'Defense & Space', 'Commandement cyberdéfense et guerre électronique', 'Cyberdefense & electronic warfare command', 'Mds $', 'B $', 0, 30, 2, 4, 0, 1.0],
['Défense & Espace', 'Defense & Space', 'Services de renseignement extérieur et contre-espionnage', 'Foreign intelligence & counter-espionage', 'Mds $', 'B $', 1, 25, 2, 4, 0, 1.0],
['Défense & Espace', 'Defense & Space', 'Agence Spatiale Nationale', 'National Space Agency', 'Mds $', 'B $', 0, 60, 3, 5, 0.25, 1.0],
['Défense & Espace', 'Defense & Space', 'Constellation souveraine de satellites militaires et GPS', 'Sovereign military satellite & GPS constellation', 'satellites', 'satellites', 0, 120, 10, 20, 0.1, 0.25],
['Défense & Espace', 'Defense & Space', 'Programme d’exploration lunaire et base orbitale', 'Lunar exploration & orbital station program', 'Mds $', 'B $', 0, 40, 4, 2, 0.15, 1.0],
['Défense & Espace', 'Defense & Space', 'Service militaire ou civique obligatoire', 'Mandatory military or civic service', 'mois', 'mos', 0, 18, 2, 0, 0, 1.8],
['Défense & Espace', 'Defense & Space', 'Garde nationale et réserve opérationnelle citoyenne', 'National Guard & citizen reserve force', 'k réserv.', 'k reserv.', 10, 500, 20, 60, 0, 0.03],
['Défense & Espace', 'Defense & Space', 'Exportations d’armement et industrie de défense', 'Arms exports & defense industry support', 'Mds $', 'B $', 0, 30, 3, 5, 0.6, 0.4],
['Défense & Espace', 'Defense & Space', 'Solde et primes de risque des militaires', 'Military pay & hazard bonus index', '%', '%', 80, 160, 5, 100, 0, 0.3],
['Défense & Espace', 'Defense & Space', 'Bunkers civils et défense passive de la population', 'Civilian bunkers & civil defense shelters', 'Mds $', 'B $', 0, 25, 2, 2, 0, 1.0],
['Défense & Espace', 'Defense & Space', 'Forces spéciales d’intervention rapide', 'Rapid reaction special forces', 'k opér.', 'k oper.', 2, 50, 2, 8, 0, 0.35],
// 6. ÉNERGIE & ÉCOLOGIE (18 réformes distinctes)
['Énergie & Écologie', 'Energy & Ecology', 'Construction de nouveaux réacteurs nucléaires EPR', 'Construction of new EPR nuclear reactors', 'réacteurs', 'reactors', 0, 20, 1, 2, 0.5, 3.5],
['Énergie & Écologie', 'Energy & Ecology', 'Recherche sur la fusion nucléaire et petits réacteurs SMR', 'Nuclear fusion & SMR reactor research', 'Mds $', 'B $', 0, 30, 3, 3, 0.2, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Subventions aux parcs éoliens offshore et terrestres', 'Offshore & onshore wind farm subsidies', 'Mds $', 'B $', 0, 40, 4, 6, 0.1, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Plan solaire photovoltaïque et stockage par batteries', 'Solar PV & grid battery storage plan', 'Mds $', 'B $', 0, 40, 4, 6, 0.15, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Barrages hydroélectriques et énergie géothermique', 'Hydroelectric dams & geothermal energy', 'Mds $', 'B $', 0, 30, 3, 4, 0.15, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Filière hydrogène vert pour l’industrie lourde', 'Green hydrogen for heavy industry', 'Mds $', 'B $', 0, 35, 3, 3, 0.15, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Taxe carbone aux frontières et sur les émissions CO2', 'Border & industrial CO2 carbon tax', '$/tonne', '$/ton', 0, 200, 10, 40, 0.22, 0],
['Énergie & Écologie', 'Energy & Ecology', 'Taxe intérieure sur les carburants fossiles (TICPE)', 'Fossil fuel excise tax', '%', '%', 10, 80, 5, 45, 0.45, 0],
['Énergie & Écologie', 'Energy & Ecology', 'Bouclier tarifaire sur les prix de l’électricité et du gaz', 'Electricity & gas price cap shield', 'Mds $', 'B $', 0, 50, 5, 0, 0, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Prime nationale à la rénovation thermique des logements', 'Home thermal insulation renovation grants', 'Mds $', 'B $', 0, 35, 5, 5, 0.1, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Bonus écologique à l’achat de véhicules électriques', 'Electric vehicle purchase subsidy', 'Mds $', 'B $', 0, 25, 2, 4, 0.1, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Interdiction progressive des véhicules thermiques neufs', 'Phase-out strictness for new combustion cars', 'niveau', 'level', 0, 10, 1, 3, -0.2, 0.1],
['Énergie & Écologie', 'Energy & Ecology', 'Reboisement massif et protection des forêts nationales', 'Mass reforestation & national forest protection', 'Mds $', 'B $', 0, 20, 2, 2, 0.05, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Plan de dessalement d’eau de mer et gestion de l’eau', 'Seawater desalination & water management plan', 'Mds $', 'B $', 0, 30, 3, 3, 0.1, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Taxe sur les plastiques à usage unique et emballages', 'Single-use plastic & packaging tax', '%', '%', 0, 40, 5, 5, 0.3, 0],
['Énergie & Écologie', 'Energy & Ecology', 'Subventions au recyclage et à l’économie circulaire', 'Recycling & circular economy subsidies', 'Mds $', 'B $', 0, 20, 2, 3, 0.15, 1.0],
['Énergie & Écologie', 'Energy & Ecology', 'Exploitation des réserves nationales de pétrole et gaz', 'Domestic oil & gas extraction level', 'niveau', 'level', 0, 10, 1, 4, 1.6, 0.3],
['Énergie & Écologie', 'Energy & Ecology', 'Normes anti-pollution dans les grandes métropoles (ZFE)', 'Low-emission urban traffic zones strictness', 'niveau', 'level', 0, 10, 1, 3, -0.15, 0.1],
// 7. SANTÉ & ÉDUCATION (18 réformes distinctes)
['Santé & Éducation', 'Health & Education', 'Budget de fonctionnement de l’hôpital public', 'Public hospital operating budget', 'Mds $', 'B $', 20, 200, 10, 80, 0, 1.0],
['Santé & Éducation', 'Health & Education', 'Construction de nouveaux hôpitaux et lits de réanimation', 'New hospitals & ICU beds construction', 'Mds $', 'B $', 0, 40, 4, 6, 0, 1.0],
['Santé & Éducation', 'Health & Education', 'Revalorisation salariale des médecins et infirmiers', 'Doctors and nurses salary increase', '%', '%', 0, 35, 3, 5, 0, 1.2],
['Santé & Éducation', 'Health & Education', 'Taux de remboursement des médicaments et soins courants', 'Prescription drugs & care reimbursement rate', '%', '%', 40, 100, 5, 75, 0, 0.6],
['Santé & Éducation', 'Health & Education', 'Numerus clausus et places en faculté de médecine', 'Medical school admissions quota', 'k places', 'k seats', 5, 60, 5, 15, 0, 0.2],
['Santé & Éducation', 'Health & Education', 'Lutte contre les déserts médicaux ruraux', 'Rural medical desert incentives', 'Mds $', 'B $', 0, 15, 1, 2, 0, 1.0],
['Santé & Éducation', 'Health & Education', 'Plan national de prévention, sport et santé mentale', 'National prevention, sports & mental health plan', 'Mds $', 'B $', 0, 20, 2, 3, 0.1, 1.0],
['Santé & Éducation', 'Health & Education', 'Production souveraine de médicaments essentiels', 'Sovereign essential medicines manufacturing', 'Mds $', 'B $', 0, 25, 2, 3, 0.15, 1.0],
['Santé & Éducation', 'Health & Education', 'Budget de l’enseignement primaire et secondaire', 'Primary & secondary school budget', 'Mds $', 'B $', 20, 160, 10, 65, 0.1, 1.0],
['Santé & Éducation', 'Health & Education', 'Budget des universités et laboratoires publics', 'Public universities & research labs budget', 'Mds $', 'B $', 10, 100, 5, 25, 0.25, 1.0],
['Santé & Éducation', 'Health & Education', 'Salaire des enseignants et professeurs', 'School teachers & professors salary raise', '%', '%', 0, 35, 3, 4, 0, 1.3],
['Santé & Éducation', 'Health & Education', 'Bourses étudiantes sur critères sociaux et au mérite', 'Need & merit-based student scholarships', 'Mds $', 'B $', 0, 25, 2, 6, 0, 1.0],
['Santé & Éducation', 'Health & Education', 'Frais d’inscription annuels dans les universités publiques', 'Annual public university tuition fees', '$', '$', 0, 10000, 500, 500, 0.002, 0],
['Santé & Éducation', 'Health & Education', 'Plan équipement numérique et tablettes dans les écoles', 'Digital classrooms & school tablets plan', 'Mds $', 'B $', 0, 15, 1, 2, 0.1, 1.0],
['Santé & Éducation', 'Health & Education', 'Développement des lycées professionnels et apprentissage', 'Vocational high schools & apprenticeships', 'Mds $', 'B $', 0, 25, 2, 5, 0.2, 1.0],
['Santé & Éducation', 'Health & Education', 'Cantines scolaires gratuites ou à tarif social', 'Free or subsidized school meals', 'Mds $', 'B $', 0, 15, 1, 2, 0, 1.0],
['Santé & Éducation', 'Health & Education', 'Obligation scolaire et âge de fin d’instruction', 'Compulsory schooling end age', 'ans', 'yrs', 14, 18, 1, 16, 0.2, 0.8],
['Santé & Éducation', 'Health & Education', 'Subventions aux crèches et modes de garde petite enfance', 'Public daycare & early childhood subsidies', 'Mds $', 'B $', 0, 25, 2, 4, 0.15, 1.0],
// 8. JUSTICE, SÉCURITÉ & INSTITUTIONS (18 réformes distinctes)
['Justice & Sécurité', 'Justice & Security', 'Effectifs nationaux de police et de gendarmerie', 'National police & gendarmerie force', 'k agents', 'k officers', 50, 400, 25, 150, 0, 0.08],
['Justice & Sécurité', 'Justice & Security', 'Équipement moderne et véhicules des forces de l’ordre', 'Police modern equipment & fleet budget', 'Mds $', 'B $', 1, 25, 2, 5, 0, 1.0],
['Justice & Sécurité', 'Justice & Security', 'Construction de nouvelles places de prison', 'New prison capacity construction', 'k places', 'k beds', 0, 80, 5, 10, 0, 0.25],
['Justice & Sécurité', 'Justice & Security', 'Budget des tribunaux et recrutement de magistrats', 'Courts budget & magistrate recruitment', 'Mds $', 'B $', 2, 30, 2, 7, 0.1, 1.0],
['Justice & Sécurité', 'Justice & Security', 'Sévérité des peines minimales (peines planchers)', 'Mandatory minimum sentencing strictness', 'niveau', 'level', 1, 10, 1, 5, 0, 0.3],
['Justice & Sécurité', 'Justice & Security', 'Vidéosurveillance intelligente dans l’espace public', 'Smart CCTV surveillance in public spaces', 'niveau', 'level', 0, 10, 1, 3, 0, 0.4],
['Justice & Sécurité', 'Justice & Security', 'Police aux frontières et contrôle migratoire', 'Border police & immigration control budget', 'Mds $', 'B $', 1, 30, 2, 5, 0, 1.0],
['Justice & Sécurité', 'Justice & Security', 'Quota annuel d’immigration économique qualifiée', 'Annual skilled economic immigration quota', 'k pers.', 'k people', 0, 300, 20, 60, 0.05, 0.01],
['Justice & Sécurité', 'Justice & Security', 'Brigade nationale anti-corruption et transparence publique', 'National anti-corruption & transparency agency', 'Mds $', 'B $', 0, 10, 1, 2, 0.6, 1.0],
['Justice & Sécurité', 'Justice & Security', 'Sécurité civile, pompiers et avions bombardiers d’eau', 'Civil protection, firefighters & water bombers', 'Mds $', 'B $', 1, 20, 1, 4, 0, 1.0],
['Justice & Sécurité', 'Justice & Security', 'Légalisation et taxation encadrée du cannabis', 'Legalization & regulated taxation of cannabis', 'niveau', 'level', 0, 10, 1, 0, 0.7, 0.1],
['Justice & Sécurité', 'Justice & Security', 'Budget de la réinsertion des détenus et peines alternatives', 'Inmate rehabilitation & alternative sentences', 'Mds $', 'B $', 0, 12, 1, 2, 0.1, 1.0],
['Justice & Sécurité', 'Justice & Security', 'Contrôle du port d’armes par les citoyens', 'Civilian gun control strictness', 'niveau', 'level', 1, 10, 1, 7, 0, 0.1],
['Justice & Sécurité', 'Justice & Security', 'Protection des lanceurs d’alerte et liberté de la presse', 'Whistleblower protection & press freedom level', 'niveau', 'level', 1, 10, 1, 6, 0.2, 0],
['Justice & Sécurité', 'Justice & Security', 'Décentralisation des pouvoirs vers les provinces', 'Decentralization of powers to provinces', '%', '%', 10, 80, 10, 30, 0.1, 0.1],
['Justice & Sécurité', 'Justice & Security', 'Organisation de référendums d’initiative citoyenne', 'Citizen-initiated referendums frequency', 'niveau', 'level', 0, 10, 1, 2, 0, 0.15],
['Justice & Sécurité', 'Justice & Security', 'Financement public des partis et campagnes électorales', 'Public campaign & political party financing', 'Mds $', 'B $', 0, 5, 0.5, 1, 0, 1.0],
['Justice & Sécurité', 'Justice & Security', 'Lutte contre la cybercriminalité et les arnaques en ligne', 'Cybercrime & online fraud taskforce', 'Mds $', 'B $', 0, 12, 1, 2, 0.15, 1.0],
// 9. TRANSPORTS & INFRASTRUCTURES (17 réformes distinctes)
['Transports & Infrastructures', 'Transport & Infrastructure', 'Plan de lignes ferroviaires à grande vitesse (TGV)', 'High-speed rail network expansion', 'Mds $', 'B $', 0, 60, 5, 10, 0.2, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Entretien et modernisation du réseau autoroutier national', 'National highway network maintenance', 'Mds $', 'B $', 2, 40, 2, 10, 0.15, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Tarification des péages autoroutiers nationaux', 'National highway toll pricing index', '%', '%', 0, 150, 10, 80, 0.15, 0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Subventions aux transports en commun urbains (métro, tram, bus)', 'Urban public transit subsidies (metro, tram, bus)', 'Mds $', 'B $', 0, 35, 3, 8, 0.15, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Passe transport national à tarif unique mensuel', 'Flat-rate national monthly transit pass', '$', '$', 0, 150, 10, 60, 0.08, -0.05],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Modernisation des ports maritimes et terminaux conteneurs', 'Maritime ports & container terminals upgrade', 'Mds $', 'B $', 0, 35, 3, 5, 0.3, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Extension des aéroports internationaux et hubs aériens', 'International airports & aviation hubs expansion', 'Mds $', 'B $', 0, 30, 3, 4, 0.25, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Taxe écologique sur les billets d’avion', 'Aviation fuel & airline ticket eco-tax', '%', '%', 0, 40, 5, 5, 0.35, 0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Développement du fret ferroviaire et fluvial', 'Rail & river freight transport development', 'Mds $', 'B $', 0, 25, 2, 3, 0.15, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Réseau national de bornes de recharge rapide', 'National fast EV charging station network', 'Mds $', 'B $', 0, 20, 2, 3, 0.1, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Plan national pistes cyclables et mobilités douces', 'National bike lanes & active mobility plan', 'Mds $', 'B $', 0, 12, 1, 2, 0.05, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Trains de nuit et petites lignes ferroviaires régionales', 'Night trains & regional rural rail lines', 'Mds $', 'B $', 0, 20, 2, 3, 0.05, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Grands ponts, tunnels et désenclavement montagneux', 'Major bridges, tunnels & mountain connectivity', 'Mds $', 'B $', 0, 30, 3, 4, 0.15, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Rénovation des réseaux d’eau potable et d’assainissement', 'Drinking water & sewage pipeline renovation', 'Mds $', 'B $', 1, 25, 2, 5, 0.1, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Plan de rénovation des bâtiments publics et monuments', 'Public buildings & monuments renovation', 'Mds $', 'B $', 0, 20, 2, 3, 0.05, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Soutien à la construction navale et flotte marchande', 'Shipbuilding & merchant marine support', 'Mds $', 'B $', 0, 20, 2, 2, 0.2, 1.0],
['Transports & Infrastructures', 'Transport & Infrastructure', 'Régulation des véhicules autonomes et taxis robots', 'Autonomous vehicles & robotaxi regulation', 'niveau', 'level', 0, 10, 1, 2, 0.2, 0],
// 10. AGRICULTURE, ALIMENTATION & CULTURE (16 réformes distinctes)
['Agriculture & Culture', 'Agriculture & Culture', 'Subventions directes aux exploitations agricoles (PAC nationale)', 'Direct farm income subsidies', 'Mds $', 'B $', 0, 45, 3, 12, 0.1, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Aide à l’installation des jeunes agriculteurs', 'Young farmers startup grants', 'Mds $', 'B $', 0, 15, 1, 2, 0.1, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Soutien à l’agriculture biologique et agroécologie', 'Organic farming & agroecology support', 'Mds $', 'B $', 0, 20, 2, 3, 0.05, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Assurance récolte publique contre les aléas climatiques', 'Public crop insurance against climate disasters', 'Mds $', 'B $', 0, 15, 1, 2, 0.05, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Taxe sur les engrais chimiques et pesticides', 'Chemical fertilizer & pesticide tax', '%', '%', 0, 50, 5, 10, 0.25, 0],
['Agriculture & Culture', 'Agriculture & Culture', 'Modernisation de l’irrigation et retenues d’eau agricoles', 'Agricultural irrigation & water reservoirs', 'Mds $', 'B $', 0, 20, 2, 3, 0.15, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Soutien à la pêche durable et modernisation des chalutiers', 'Sustainable fishing & fleet modernization', 'Mds $', 'B $', 0, 12, 1, 2, 0.1, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Réserve alimentaire nationale stratégique (céréales, lait)', 'Strategic national food reserve stockpile', 'Mds $', 'B $', 0, 20, 2, 3, 0.05, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Encadrement des marges de la grande distribution', 'Supermarket retail profit margin cap', '%', '%', 5, 40, 5, 25, -0.1, 0],
['Agriculture & Culture', 'Agriculture & Culture', 'Taxe nutritionnelle sur les produits ultra-transformés et sucrés', 'Sugar & ultra-processed food health tax', '%', '%', 0, 30, 5, 5, 0.4, 0],
['Agriculture & Culture', 'Agriculture & Culture', 'Budget du ministère de la Culture, musées et spectacle vivant', 'Culture, museums & performing arts budget', 'Mds $', 'B $', 1, 25, 2, 5, 0.1, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Financement de l’audiovisuel public (TV et radio)', 'Public broadcasting (TV & radio) funding', 'Mds $', 'B $', 0, 15, 1, 4, 0, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Fonds de soutien au cinéma national et aux jeux vidéo', 'National cinema & video game industry fund', 'Mds $', 'B $', 0, 12, 1, 2, 0.2, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Pass Culture universel pour les jeunes de 18 ans', 'Universal youth Culture Pass voucher', '$', '$', 0, 500, 50, 150, 0, 0.015],
['Agriculture & Culture', 'Agriculture & Culture', 'Budget des fédérations sportives et préparation olympique', 'Sports federations & Olympic preparation budget', 'Mds $', 'B $', 0, 15, 1, 2, 0.05, 1.0],
['Agriculture & Culture', 'Agriculture & Culture', 'Quotas de diffusion d’œuvres culturelles nationales', 'National cultural content broadcast quotas', '%', '%', 0, 80, 10, 40, 0.05, 0],
];
const EXTRA_REFORMS_30 = [
  ['Tourisme & Hôtellerie', 'Tourism & Hospitality', 'Budget promotion touristique internationale', 'International tourism promotion budget', 'Mds $', 'B $', 0, 30, 2, 3, 0.55, 1.0],
  ['Tourisme & Hôtellerie', 'Tourism & Hospitality', 'Taxe de séjour sur les nuits d’hôtel et locations', 'Hotel & vacation rental occupancy tax', '%', '%', 0, 15, 1, 3, 0.65, 0],
  ['Tourisme & Hôtellerie', 'Tourism & Hospitality', 'Plan de restauration des monuments et musées nationaux', 'National monuments & museums restoration plan', 'Mds $', 'B $', 0, 25, 2, 2, 0.35, 1.0],
  ['Tourisme & Hôtellerie', 'Tourism & Hospitality', 'Création de zones franches balnéaires et stations de ski', 'Coastal & ski resort tax-free tourism zones', 'Mds $', 'B $', 0, 20, 2, 1, 0.60, 1.0],
  ['Tourisme & Hôtellerie', 'Tourism & Hospitality', 'Visa touristique express et accueil aéroportuaire', 'Express tourist e-Visa & airport hospitality', 'Mds $', 'B $', 0, 15, 1, 2, 0.70, 1.0],
  ['Luxe & Gastronomie', 'Luxury & Gastronomy', 'Soutien aux maisons de haute couture et joaillerie', 'Haute couture & fine jewelry houses support', 'Mds $', 'B $', 0, 20, 2, 2, 0.65, 1.0],
  ['Luxe & Gastronomie', 'Luxury & Gastronomy', 'Label mondial de gastronomie et appellations d’origine', 'Global gastronomy label & protected origins', 'Mds $', 'B $', 0, 15, 1, 2, 0.50, 1.0],
  ['Luxe & Gastronomie', 'Luxury & Gastronomy', 'Taxe douanière sur les produits de grand luxe importés', 'Customs tax on imported ultra-luxury goods', '%', '%', 0, 35, 5, 10, 0.30, 0],
  ['Luxe & Gastronomie', 'Luxury & Gastronomy', 'Subventions aux exportateurs de vins, spiritueux et terroir', 'Wine, spirits & gourmet food export subsidies', 'Mds $', 'B $', 0, 18, 2, 2, 0.55, 1.0],
  ['Eau & Océans', 'Water & Oceans', 'Usines de dessalement d’eau de mer et aqueducs', 'Seawater desalination plants & aqueducts', 'Mds $', 'B $', 0, 40, 2, 4, 0.15, 1.0],
  ['Eau & Océans', 'Water & Oceans', 'Reboisement massif et sanctuaires de biodiversité', 'Mass reforestation & biodiversity sanctuaries', 'Mds $', 'B $', 0, 25, 2, 2, 0.10, 1.0],
  ['Eau & Océans', 'Water & Oceans', 'Redevance sur le pompage industriel des nappes phréatiques', 'Industrial groundwater pumping royalty', '%', '%', 0, 25, 5, 5, 0.40, 0],
  ['Eau & Océans', 'Water & Oceans', 'Flotte nationale de nettoyage des océans et littoraux', 'National ocean & coastline cleanup fleet', 'Mds $', 'B $', 0, 20, 2, 1, 0.10, 1.0],
  ['Sport & Grands Événements', 'Sports & Mega-Events', 'Budget des fédérations sportives et athlètes olympiques', 'Sports federations & Olympic athletes budget', 'Mds $', 'B $', 0, 25, 2, 2, 0.25, 1.0],
  ['Sport & Grands Événements', 'Sports & Mega-Events', 'Construction de grands stades et arénas multifonctions', 'Major stadiums & arenas construction', 'Mds $', 'B $', 0, 30, 2, 3, 0.35, 1.0],
  ['Sport & Grands Événements', 'Sports & Mega-Events', 'Candidature pour accueillir la Coupe du Monde ou les JO', 'Bid to host World Cup or Olympic Games', 'Mds $', 'B $', 0, 20, 2, 1, 0.75, 1.0],
  ['Sport & Grands Événements', 'Sports & Mega-Events', 'Taxe sur les paris sportifs et droits TV', 'Tax on sports betting & TV broadcasting rights', '%', '%', 0, 25, 5, 8, 0.45, 0],
  ['Justice & Prisons', 'Justice & Prisons', 'Budget des tribunaux et recrutement de magistrats', 'Courts budget & magistrates recruitment', 'Mds $', 'B $', 2, 35, 2, 5, 0.05, 1.0],
  ['Justice & Prisons', 'Justice & Prisons', 'Construction de centres pénitentiaires modernes', 'Modern correctional facilities construction', 'Mds $', 'B $', 1, 30, 2, 4, 0.05, 1.0],
  ['Justice & Prisons', 'Justice & Prisons', 'Programme de réinsertion professionnelle des détenus', 'Inmate vocational rehabilitation program', 'Mds $', 'B $', 0, 15, 1, 2, 0.15, 1.0],
  ['Justice & Prisons', 'Justice & Prisons', 'Fonds d’indemnisation et d’aide juridique aux victimes', 'Victims compensation & legal aid fund', 'Mds $', 'B $', 0, 15, 1, 2, 0.05, 1.0],
  ['Urbanisme & Logement', 'Urban Planning & Housing', 'Plan national de construction de logements sociaux', 'National public housing construction plan', 'Mds $', 'B $', 0, 55, 5, 10, 0.15, 1.0],
  ['Urbanisme & Logement', 'Urban Planning & Housing', 'Prêt à taux zéro pour les jeunes acheteurs immobiliers', 'Zero-interest mortgage for young homebuyers', 'Mds $', 'B $', 0, 40, 2, 5, 0.20, 1.0],
  ['Urbanisme & Logement', 'Urban Planning & Housing', 'Taxe sur les logements vacants dans les grandes villes', 'Vacant housing tax in major cities', '%', '%', 0, 20, 2, 4, 0.45, 0],
  ['Urbanisme & Logement', 'Urban Planning & Housing', 'Rénovation des quartiers anciens et isolation thermique', 'Historic districts & thermal insulation renovation', 'Mds $', 'B $', 0, 45, 3, 6, 0.25, 1.0],
  ['Médias, Presse & Cinéma', 'Media, Press & Cinema', 'Subventions à l’audiovisuel public et au cinéma national', 'Public broadcasting & national cinema subsidies', 'Mds $', 'B $', 0, 25, 2, 3, 0.20, 1.0],
  ['Médias, Presse & Cinéma', 'Media, Press & Cinema', 'Crédit d’impôt pour le tournage de films étrangers', 'Tax credit for foreign film productions', 'Mds $', 'B $', 0, 20, 2, 2, 0.55, 1.0],
  ['Médias, Presse & Cinéma', 'Media, Press & Cinema', 'Fonds de soutien au pluralisme de la presse écrite', 'Print journalism pluralism support fund', 'Mds $', 'B $', 0, 12, 1, 2, 0.05, 1.0],
  ['Diplomatie & Soft Power', 'Diplomacy & Soft Power', 'Réseau d’instituts culturels et lycées à l’étranger', 'Global cultural institutes & schools network', 'Mds $', 'B $', 0, 20, 2, 3, 0.25, 1.0],
  ['Diplomatie & Soft Power', 'Diplomacy & Soft Power', 'Aide humanitaire internationale et coopération', 'International humanitarian aid & cooperation', 'Mds $', 'B $', 0, 30, 2, 4, 0.10, 1.0]
];

export function scaleReformForCountry(ref, gdpBillions) {
  if (!ref) return ref;
  const isBillions = ref.unit_fr === 'Mds $';
  const sizeRatio = Math.max(0.25, Math.min(2.5, (Number(gdpBillions) || 450) / 450));
  if (!isBillions) {
    return ref;
  }
  const newMax = Math.max(ref.min + ref.step, Math.round(ref.max * sizeRatio));
  const newDef = Math.min(newMax, Math.max(ref.min, Math.round(ref.defaultValue * sizeRatio)));
  return {
    ...ref,
    max: newMax,
    defaultValue: newDef
  };
}

export const REFORMS_200 = [...UNIQUE_REFORMS_RAW, ...EXTRA_REFORMS_30].map((r, idx) => ({
  id: 'REF-' + String(idx + 1).padStart(3, '0'),
  category: r[0],
  category_fr: r[0],
  category_en: r[1],
  title: r[2],
  title_fr: r[2],
  title_en: r[3],
  unit: r[4],
  unit_fr: r[4],
  unit_en: r[5],
  min: r[6],
  max: r[7],
  step: r[8],
  defaultValue: r[9],
  revPerUnit: r[10],
  spendPerUnit: r[11],
}));
export const CRISIS_REFORMS = [
  {
    id: 'CRISIS-01',
    title_fr: 'Garantie publique des salaires et chômage partiel massif',
    title_en: 'State wage guarantee & massive short-time work',
    desc_fr: 'L’État paie 80% des salaires pour éviter les licenciements de masse.',
    desc_en: 'State covers 80% of wages to prevent mass layoffs.',
    cost_b: 28,
    stock_boost: 8
  },
  {
    id: 'CRISIS-02',
    title_fr: 'Plan de relance keynésien par les grands travaux',
    title_en: 'Keynesian public infrastructure stimulus plan',
    desc_fr: 'Injection massive dans les infrastructures pour relancer la demande.',
    desc_en: 'Massive infrastructure spending to boost aggregate demand.',
    cost_b: 35,
    stock_boost: 10
  },
  {
    id: 'CRISIS-03',
    title_fr: 'Baisse massive et temporaire des impôts sur les entreprises',
    title_en: 'Massive temporary corporate tax cut',
    desc_fr: 'Allègement choc de la fiscalité des sociétés pour sauver les marges et la Bourse.',
    desc_en: 'Shock corporate tax relief to save business margins and the Stock Exchange.',
    cost_b: 22,
    stock_boost: 16
  },
  {
    id: 'CRISIS-04',
    title_fr: 'Sauvetage bancaire et rachat des actifs toxiques',
    title_en: 'Bank bailout & toxic asset buyout',
    desc_fr: 'Nationalisation temporaire des pertes bancaires pour stopper la panique financière.',
    desc_en: 'Temporary state absorption of bank losses to stop financial panic.',
    cost_b: 40,
    stock_boost: 18
  },
  {
    id: 'CRISIS-05',
    title_fr: 'Plan de rigueur budgétaire et austérité stricte',
    title_en: 'Strict fiscal austerity & budget cuts',
    desc_fr: 'Réduction immédiate des dépenses pour rassurer les créanciers sur la dette.',
    desc_en: 'Immediate spending cuts to reassure sovereign bondholders.',
    cost_b: -18,
    stock_boost: -4
  },
  {
    id: 'CRISIS-06',
    title_fr: 'Laisser le marché se purger (Ne rien faire)',
    title_en: 'Let the market clear (Do nothing)',
    desc_fr: 'Aucune intervention publique : zéro coût budgétaire immédiat mais choc social fort.',
    desc_en: 'No state intervention: zero immediate budget cost but heavy social shock.',
    cost_b: 0,
    stock_boost: -6
  }
];
export const POLITICAL_REFORMS = [
  {
    id: 'POL-01',
    title_fr: 'Restreindre les libertés publiques et surveillance d’État',
    title_en: 'Restrict civil liberties & state surveillance',
    desc_fr: 'Renforce fortement l’ordre public (+11% Stabilité immédiate), mais double les dégâts des révoltes sous 15%.',
    desc_en: 'Strongly boosts public order (+11% immediate Stability), but doubles revolt damage under 15%.',
    stab_delta: 11,
    auth_delta: 25
  },
  {
    id: 'POL-02',
    title_fr: 'Censurer et contrôler la presse nationale',
    title_en: 'Censor & control national press',
    desc_fr: 'Musèle les critiques médiatiques (+10% Stabilité immédiate, +25 autoritarisme).',
    desc_en: 'Silences media criticism (+10% immediate Stability, +25 authoritarianism).',
    stab_delta: 10,
    auth_delta: 25
  },
  {
    id: 'POL-03',
    title_fr: 'Interdire les manifestations et grèves sur la voie publique',
    title_en: 'Ban public street protests & strikes',
    desc_fr: 'Interdit tout rassemblement (+14% Stabilité immédiate, +30 autoritarisme).',
    desc_en: 'Bans all public gatherings (+14% immediate Stability, +30 authoritarianism).',
    stab_delta: 14,
    auth_delta: 30
  },
  {
    id: 'POL-04',
    title_fr: 'Rétablir les libertés démocratiques et la presse libre',
    title_en: 'Restore democratic liberties & free press',
    desc_fr: 'Lève toutes les restrictions autoritaires (Autoritarisme remis à 0, +4% Stabilité).',
    desc_en: 'Lifts all authoritarian restrictions (Authoritarianism reset to 0, +4% Stability).',
    stab_delta: 4,
    auth_delta: -100
  }
];
export const WAR_REFORMS = [
  {
    id: 'WAR-01',
    one_time: false,
    title_fr: 'Lancer une offensive ciblée sur le front',
    title_en: 'Launch a targeted front offensive',
    desc_fr: 'Assaut coordonné : +8 Score Vainqueur, +6 Score Craquage, coût 6 Mds $.',
    desc_en: 'Coordinated assault: +8 Winner Score, +6 Collapse Score, cost 6 B $.',
    rev_delta: 0, spend_delta: 6, winner_delta: 8, collapse_delta: 6, mil_delta: 1, stab_delta: -1
  },
  {
    id: 'WAR-02',
    one_time: true,
    title_fr: 'Décréter la mobilisation générale (Loi unique)',
    title_en: 'Declare general mobilization (One-time law)',
    desc_fr: 'Conscription nationale : +12 Score Vainqueur, +14 Score Craquage, +7 Militaire, Stabilité -7, coût 14 Mds $.',
    desc_en: 'National conscription: +12 Winner Score, +14 Collapse Score, +7 Military, Stability -7, cost 14 B $.',
    rev_delta: 0, spend_delta: 14, winner_delta: 12, collapse_delta: 14, mil_delta: 7, stab_delta: -7
  },
  {
    id: 'WAR-03',
    one_time: true,
    title_fr: 'Passer en économie de guerre totale (Loi unique)',
    title_en: 'Switch to total war economy (One-time law)',
    desc_fr: 'Conversion des usines civiles : +7 Mds $ recettes, +8 Score Vainqueur, +11 Score Craquage, Stabilité -5.',
    desc_en: 'Convert civilian factories: +7 B $ revenue, +8 Winner Score, +11 Collapse Score, Stability -5.',
    rev_delta: 7, spend_delta: 3, winner_delta: 8, collapse_delta: 11, mil_delta: 3, stab_delta: -5
  },
  {
    id: 'WAR-04',
    one_time: true,
    title_fr: 'Nationaliser les industries d’armement (Loi unique)',
    title_en: 'Nationalize arms industries (One-time law)',
    desc_fr: 'Réquisition stratégique : +6 Mds $ recettes, +6 Score Vainqueur, +8 Score Craquage, Stabilité -4.',
    desc_en: 'Strategic requisition: +6 B $ revenue, +6 Winner Score, +8 Collapse Score, Stability -4.',
    rev_delta: 6, spend_delta: 2, winner_delta: 6, collapse_delta: 8, mil_delta: 2, stab_delta: -4
  },
  {
    id: 'WAR-05',
    one_time: false,
    title_fr: 'Campagne de propagande et union sacrée',
    title_en: 'Propaganda campaign & national unity',
    desc_fr: 'Soutient le moral civil : -10 Score Craquage, Stabilité +5, coût 4 Mds $.',
    desc_en: 'Boosts civilian morale: -10 Collapse Score, Stability +5, cost 4 B $.',
    rev_delta: 0, spend_delta: 4, winner_delta: 2, collapse_delta: -10, mil_delta: 0, stab_delta: 5
  },
  {
    id: 'WAR-06',
    one_time: true,
    title_fr: 'Rationnement et contrôle des prix de guerre (Loi unique)',
    title_en: 'Wartime rationing & price controls (One-time law)',
    desc_fr: 'Freine la surchauffe : -9 Score Craquage, +3 Mds $ économies, Stabilité -4.',
    desc_en: 'Curbs overheating: -9 Collapse Score, +3 B $ savings, Stability -4.',
    rev_delta: 0, spend_delta: -3, winner_delta: 1, collapse_delta: -9, mil_delta: 0, stab_delta: -4
  },
  {
    id: 'WAR-07',
    one_time: false,
    title_fr: 'Cyber-sabotage des réseaux logistiques ennemis',
    title_en: 'Cyber-sabotage of enemy logistics',
    desc_fr: 'Paralyse le ravitaillement adverse : +7 Score Vainqueur, +3 Score Craquage, coût 5 Mds $.',
    desc_en: 'Paralyzes enemy supply: +7 Winner Score, +3 Collapse Score, cost 5 B $.',
    rev_delta: 0, spend_delta: 5, winner_delta: 7, collapse_delta: 3, mil_delta: 1, stab_delta: 0
  },
  {
    id: 'WAR-08',
    one_time: false,
    title_fr: 'Blocus naval et aérien des ports adverses',
    title_en: 'Naval & air blockade of enemy ports',
    desc_fr: 'Asphyxie commerciale : +9 Score Vainqueur, +6 Score Craquage, coût 7 Mds $.',
    desc_en: 'Trade asphyxiation: +9 Winner Score, +6 Collapse Score, cost 7 B $.',
    rev_delta: 0, spend_delta: 7, winner_delta: 9, collapse_delta: 6, mil_delta: 2, stab_delta: -1
  },
  {
    id: 'WAR-09',
    one_time: false,
    title_fr: 'Émettre des bons du Trésor patriotiques',
    title_en: 'Issue patriotic war treasury bonds',
    desc_fr: 'Emprunt citoyen : +5 Mds $ recettes, +3 % dette/PIB, -5 Score Craquage.',
    desc_en: 'Citizen loan: +5 B $ revenue, +3% debt/GDP, -5 Collapse Score.',
    rev_delta: 5, spend_delta: 1, winner_delta: 2, collapse_delta: -5, mil_delta: 0, stab_delta: 2
  },
  {
    id: 'WAR-10',
    one_time: false,
    title_fr: 'Infiltration des forces spéciales derrière les lignes',
    title_en: 'Special forces infiltration behind lines',
    desc_fr: 'Frappes sur les dépôts ennemis : +8 Score Vainqueur, +4 Score Craquage, coût 5 Mds $.',
    desc_en: 'Strikes on enemy depots: +8 Winner Score, +4 Collapse Score, cost 5 B $.',
    rev_delta: 0, spend_delta: 5, winner_delta: 8, collapse_delta: 4, mil_delta: 2, stab_delta: 1
  },
  {
    id: 'WAR-11',
    one_time: false,
    title_fr: 'Fonds de soutien aux familles et blessés',
    title_en: 'Relief fund for war families & wounded',
    desc_fr: 'Apaise le front intérieur : -12 Score Craquage, Stabilité +6, coût 6 Mds $.',
    desc_en: 'Calms the home front: -12 Collapse Score, Stability +6, cost 6 B $.',
    rev_delta: 0, spend_delta: 6, winner_delta: 0, collapse_delta: -12, mil_delta: 0, stab_delta: 6
  },
  {
    id: 'WAR-12',
    one_time: false,
    title_fr: 'Offensive générale interarmées',
    title_en: 'All-arms general offensive',
    desc_fr: 'Percée majeure : +11 Score Vainqueur, +12 Score Craquage, Stabilité -4, coût 12 Mds $.',
    desc_en: 'Major breakthrough: +11 Winner Score, +12 Collapse Score, Stability -4, cost 12 B $.',
    rev_delta: 0, spend_delta: 12, winner_delta: 11, collapse_delta: 12, mil_delta: 3, stab_delta: -4
  }
];

export const PEACE_TERMS = [
  {
    id: 'PEACE-ANNEX',
    title_fr: 'Annexion territoriale (Cession de provinces)',
    title_en: 'Territorial Annexation (Province Cession)',
    desc_fr: 'Prend jusqu’à 4 provinces adverses (plafonné à 2 max si l’adversaire possède moins de 6 provinces).'
  },
  {
    id: 'PEACE-REPARATIONS',
    title_fr: 'Réparations de guerre (3 vrais mois)',
    title_en: 'War Reparations (3 real months)',
    desc_fr: 'L’adversaire vous verse jusqu’à 10 Mds $/mois pendant 3 vrais mois (baisse votre déficit, creuse le sien).'
  }
];
