'use client';
import React, { useState } from 'react';
import { REFORMS_200 } from './worldData';

const h = React.createElement;
const CONTINENT_DATA = {
  'Ameria Nord': {
    prefix: 'NA-',
    label_fr: 'Ameria Nord',
    label_en: 'North Ameria',
    reforms: [
      { id: 'CONT-NA-1', title_fr: 'Fonds Fédéral des Autoroutes & Pipelines Transcontinentaux', title_en: 'Transcontinental Highways & Pipelines Fund', cost: 14, rev: 4.5, growth: 0.35, inf: -0.15, stab: 3 },
      { id: 'CONT-NA-2', title_fr: 'Pacte Industriel de la Silicon Valley & Aérospatiale', title_en: 'Silicon Valley & Aerospace Industrial Pact', cost: 18, rev: 5.5, growth: 0.45, inf: -0.10, stab: 4 }
    ],
    resources: [
      { id: 'RES-NA-1', name_fr: '🛢️ Pétrole brut (Ameria Nord)', name_en: '🛢️ Crude Oil (North Ameria)', cost: 12, rev: 6.0, growth: 0.30, inf: -0.35 },
      { id: 'RES-NA-2', name_fr: '🔥 Gaz de schiste (Ameria Nord)', name_en: '🔥 Shale Gas (North Ameria)', cost: 10, rev: 5.2, growth: 0.25, inf: -0.40 }
    ]
  },
  'Ameria Sud': {
    prefix: 'SA-',
    label_fr: 'Ameria Sud',
    label_en: 'South Ameria',
    reforms: [
      { id: 'CONT-SA-1', title_fr: 'Plan d’Intégration Agro-Industrielle & Ports Atlantiques', title_en: 'Agro-Industrial & Atlantic Ports Plan', cost: 10, rev: 3.8, growth: 0.35, inf: -0.20, stab: 3 },
      { id: 'CONT-SA-2', title_fr: 'Programme de Valorisation de la Biodiversité & Hydroélectricité', title_en: 'Biodiversity & Hydropower Valorization', cost: 12, rev: 4.2, growth: 0.30, inf: -0.30, stab: 5 }
    ],
    resources: [
      { id: 'RES-SA-1', name_fr: '🐄 Élevage de bétail extensif (Ameria Sud)', name_en: '🐄 Extensive Cattle Ranching (South Ameria)', cost: 8, rev: 4.5, growth: 0.25, inf: -0.30 },
      { id: 'RES-SA-2', name_fr: '💎 Mines de pierres précieuses & émeraudes (Ameria Sud)', name_en: '💎 Precious Stones & Emerald Mines (South Ameria)', cost: 14, rev: 7.0, growth: 0.35, inf: 0.05 }
    ]
  },
  'Europa': {
    prefix: 'EU-',
    label_fr: 'Europa',
    label_en: 'Europa',
    reforms: [
      { id: 'CONT-EU-1', title_fr: 'Marché Unique Énergétique & Réseau Ferroviaire Grande Vitesse', title_en: 'Single Energy Market & High-Speed Rail Grid', cost: 15, rev: 4.8, growth: 0.35, inf: -0.25, stab: 4 },
      { id: 'CONT-EU-2', title_fr: 'Fonds Européen de Réindustrialisation Verte & Patrimoine', title_en: 'European Green Reindustrialization & Heritage Fund', cost: 13, rev: 4.0, growth: 0.30, inf: -0.20, stab: 5 }
    ],
    resources: [
      { id: 'RES-EU-1', name_fr: '🪵 Exploitation forestière & Bois durable (Europa)', name_en: '🪵 Sustainable Timber & Forestry (Europa)', cost: 8, rev: 4.2, growth: 0.20, inf: -0.20 },
      { id: 'RES-EU-2', name_fr: '🌾 Grandes cultures de céréales : blé, maïs, orge (Europa)', name_en: '🌾 Major Cereal Crops: Wheat, Corn, Barley (Europa)', cost: 9, rev: 4.8, growth: 0.25, inf: -0.35 }
    ]
  },
  'Afriqua': {
    prefix: 'AF-',
    label_fr: 'Afriqua',
    label_en: 'Afriqua',
    reforms: [
      { id: 'CONT-AF-1', title_fr: 'Corridor Panafricain de Transport & Électrification Solaire', title_en: 'Pan-African Transport & Solar Electrification Corridor', cost: 11, rev: 4.2, growth: 0.45, inf: -0.25, stab: 4 },
      { id: 'CONT-AF-2', title_fr: 'Pacte de Transformation Locale des Matières Premières', title_en: 'Local Raw Materials Processing Pact', cost: 13, rev: 5.0, growth: 0.40, inf: -0.15, stab: 4 }
    ],
    resources: [
      { id: 'RES-AF-1', name_fr: '🥇 Extraction d’or pur & raffinage (Afriqua)', name_en: '🥇 Pure Gold Mining & Refining (Afriqua)', cost: 15, rev: 7.5, growth: 0.35, inf: -0.10 },
      { id: 'RES-AF-2', name_fr: '🥭 Exportation de fruits exotiques, cacao & café (Afriqua)', name_en: '🥭 Exotic Fruits, Cocoa & Coffee Exports (Afriqua)', cost: 7, rev: 4.3, growth: 0.30, inf: -0.25 }
    ]
  },
  'Asiana': {
    prefix: 'AS-',
    label_fr: 'Asiana',
    label_en: 'Asiana',
    reforms: [
      { id: 'CONT-AS-1', title_fr: 'Nouvelles Routes de la Soie Maritimes & Zones Économiques', title_en: 'New Maritime Silk Roads & Economic Zones', cost: 16, rev: 5.8, growth: 0.45, inf: -0.15, stab: 3 },
      { id: 'CONT-AS-2', title_fr: 'Plan Géant de Semi-Conducteurs & Villes Intelligentes', title_en: 'Mega Semiconductors & Smart Cities Plan', cost: 20, rev: 6.5, growth: 0.50, inf: -0.20, stab: 4 }
    ],
    resources: [
      { id: 'RES-AS-1', name_fr: '🔥 Gisements de gaz naturel géants (Asiana)', name_en: '🔥 Giant Natural Gas Fields (Asiana)', cost: 13, rev: 6.4, growth: 0.30, inf: -0.40 },
      { id: 'RES-AS-2', name_fr: '🛢️ Champs pétrolifères continentaux (Asiana)', name_en: '🛢️ Continental Oil Fields (Asiana)', cost: 14, rev: 6.8, growth: 0.32, inf: -0.35 }
    ]
  },
  'Oceania': {
    prefix: 'OC-',
    label_fr: 'Oceania',
    label_en: 'Oceania',
    reforms: [
      { id: 'CONT-OC-1', title_fr: 'Alliance Maritime du Pacifique & Protection des Récifs', title_en: 'Pacific Maritime Alliance & Reef Protection', cost: 9, rev: 3.5, growth: 0.30, inf: -0.15, stab: 5 },
      { id: 'CONT-OC-2', title_fr: 'Hub Aéronautique & Télécoms Trans-Pacifique', title_en: 'Trans-Pacific Aviation & Telecom Hub', cost: 11, rev: 4.2, growth: 0.35, inf: -0.20, stab: 4 }
    ],
    resources: [
      { id: 'RES-OC-1', name_fr: '🏖️ Extraction de sable industriel & silice pure (Oceania)', name_en: '🏖️ Industrial Sand & Pure Silica Mining (Oceania)', cost: 7, rev: 4.0, growth: 0.25, inf: -0.20 },
      { id: 'RES-OC-2', name_fr: '🪨 Carrières de roche granitique & granulats (Oceania)', name_en: '🪨 Granite Rock Quarries & Aggregates (Oceania)', cost: 8, rev: 4.4, growth: 0.28, inf: -0.25 }
    ]
  }
};

const MARITIME_ZONES = [
  { id: 'ZEE-1', name_fr: 'Champ pétrolier Atlantia Nord', name_en: 'North Atlantia Oil Field', req_mil: 35, base_cost: 8, rev_bonus: 3.5, growth_bonus: 0.15 },
  { id: 'ZEE-2', name_fr: 'Détroit commercial Méditerrania', name_en: 'Mediterrania Trade Strait', req_mil: 45, base_cost: 12, rev_bonus: 5.0, growth_bonus: 0.25 },
  { id: 'ZEE-3', name_fr: 'Câbles sous-marins Pacifia', name_en: 'Pacifia Subsea Fiber Cables', req_mil: 50, base_cost: 14, rev_bonus: 4.5, growth_bonus: 0.35 },
  { id: 'ZEE-4', name_fr: 'Nodules polymétalliques Australis', name_en: 'Australis Deep-Sea Minerals', req_mil: 60, base_cost: 18, rev_bonus: 6.5, growth_bonus: 0.40 },
  { id: 'ZEE-5', name_fr: 'Route maritime Boréale Arctique', name_en: 'Boreal Arctic Shipping Route', req_mil: 55, base_cost: 15, rev_bonus: 5.5, growth_bonus: 0.30 }
];

const MEGA_PROJECTS = [
  { id: 'MEGA-1', title_fr: 'Canal Interocéanique Stratégique', title_en: 'Strategic Interoceanic Canal', cost: 28, rev_bonus: 7.0, growth_bonus: 0.50, stab_bonus: 4, stock_pct: 6 },
  { id: 'MEGA-2', title_fr: 'Tunnel Sous-Marin Intercontinental', title_en: 'Intercontinental Undersea Tunnel', cost: 35, rev_bonus: 6.0, growth_bonus: 0.65, stab_bonus: 5, stock_pct: 7 },
  { id: 'MEGA-3', title_fr: 'Réacteur à Fusion Commercial', title_en: 'Commercial Fusion Reactor', cost: 45, rev_bonus: 8.0, growth_bonus: 0.85, inf_bonus: -0.60, stab_bonus: 6, stock_pct: 10 },
  { id: 'MEGA-4', title_fr: 'Cité Flottante Écologique Souveraine', title_en: 'Sovereign Eco-Floating City', cost: 32, rev_bonus: 4.0, growth_bonus: 0.45, inf_bonus: -0.30, stab_bonus: 8, stock_pct: 8 },
  { id: 'MEGA-5', title_fr: 'Ascenseur Spatial Orbital', title_en: 'Orbital Space Elevator', cost: 70, rev_bonus: 14.0, growth_bonus: 1.30, inf_bonus: -0.90, stab_bonus: 12, stock_pct: 15 }
];

const TECH_TREE = [
  { id: 'TECH-1', title_fr: 'Intelligence Artificielle Souveraine', title_en: 'Sovereign Artificial Intelligence', cost: 12, growth: 0.35, inf: -0.15, stock: 5 },
  { id: 'TECH-2', title_fr: 'Informatique Quantique & Cryptographie', title_en: 'Quantum Computing & Cryptography', cost: 18, growth: 0.45, inf: -0.20, stock: 7 },
  { id: 'TECH-3', title_fr: 'Biotechnologies & Médecine Génique', title_en: 'Biotech & Gene Medicine', cost: 15, growth: 0.30, stab: 5, stock: 4 },
  { id: 'TECH-4', title_fr: 'Réseaux Électriques Intelligents & Hydrogène', title_en: 'Smart Grids & Green Hydrogen', cost: 16, growth: 0.30, inf: -0.35, stock: 5 },
  { id: 'TECH-5', title_fr: 'Semi-conducteurs Gravure 1nm & Photonique', title_en: '1nm Semiconductors & Photonics', cost: 22, growth: 0.50, inf: -0.25, stock: 8 },
  { id: 'TECH-6', title_fr: 'Robotique Humanoïde & Usines Autonomes', title_en: 'Humanoid Robotics & Autonomous Factories', cost: 20, growth: 0.45, inf: -0.20, stock: 6 },
  { id: 'TECH-7', title_fr: 'Dessalement Solaire & Agriculture Verticale', title_en: 'Solar Desalination & Vertical Farming', cost: 14, growth: 0.25, inf: -0.45, stab: 4, stock: 4 },
  { id: 'TECH-8', title_fr: 'Propulsion Spatiale Nucléaire & Boucliers', title_en: 'Nuclear Space Propulsion & Shields', cost: 28, growth: 0.55, stab: 5, stock: 9 }
];

function getCreditRating(deficitPct, debtGdp, growth) {
  let score = 100 - debtGdp * 0.45 - Math.max(0, deficitPct) * 3.5 + growth * 2.5;
  if (score >= 82) return { grade: 'AAA', color: '#4ade80', desc_fr: 'Signature souveraine d’excellence (Taux minimaux)', desc_en: 'Prime sovereign credit (Lowest rates)' };
  if (score >= 70) return { grade: 'AA', color: '#86efac', desc_fr: 'Très haute qualité financière', desc_en: 'Very high credit quality' };
  if (score >= 58) return { grade: 'A', color: '#38bdf8', desc_fr: 'Bonne solvabilité', desc_en: 'Good solvency' };
  if (score >= 45) return { grade: 'BBB', color: '#fbbf24', desc_fr: 'Qualité moyenne (Surveillance des marchés)', desc_en: 'Medium grade (Market watch)' };
  if (score >= 30) return { grade: 'BB', color: '#fb923c', desc_fr: 'Catégorie spéculative ! Risque de fuite des capitaux', desc_en: 'Speculative grade! Capital flight risk' };
  return { grade: 'CCC / D', color: '#ef4444', desc_fr: 'Détresse financière ! Plan FMI recommandé d’urgence', desc_en: 'Financial distress! Emergency IMF bailout recommended' };
}

export default function Innovation1({
  current,
  countries,
  activeIdx,
  setCountries,
  allProvinces,
  ownedProvMap,
  isAdmin,
  isEn,
  box,
  inp,
 btn,
  messages,
  setMessages,
  gameCal
}) {
  const [spyTarget, setSpyTarget] = useState('');
  const [spyMission, setSpyMission] = useState('tech');
  const [tradePartner, setTradePartner] = useState('');
  const [tradeType, setTradeType] = useState('fta');
  const [expProvsInput, setExpProvsInput] = useState('');
  const [expReason, setExpReason] = useState('');

  React.useEffect(() => {
    if (!countries || countries.length === 0) return;
    const now = Date.now();
    let changed = false;
    const updated = countries.map((c) => {
      const annex = c.peaceful_annexation;
      if (!annex || !annex.remaining || annex.remaining.length === 0) return c;
      const total = annex.totalCount || annex.remaining.length;
      const elapsedRatio = Math.min(1, Math.max(0, (now - annex.startedMs) / (7 * 24 * 60 * 60 * 1000)));
      const shouldHaveGranted = Math.floor(elapsedRatio * total);
      const alreadyGranted = total - annex.remaining.length;
      const toGrantNow = Math.max(0, shouldHaveGranted - alreadyGranted);
      if (toGrantNow <= 0) return c;
      changed = true;
      const grantedSlice = annex.remaining.slice(0, toGrantNow);
      const rest = annex.remaining.slice(toGrantNow);
      return {
        ...c,
        provinces: [...(c.provinces || []), ...grantedSlice],
        peaceful_annexation: rest.length > 0 ? { ...annex, remaining: rest } : null
      };
    });
    if (changed) setCountries(updated);
  }, [countries]);

  const submitExpansionRequest = () => {
    const rawNames = expProvsInput.split(',').map((s) => s.trim()).filter(Boolean);
    if (rawNames.length === 0 || !expReason.trim()) {
      alert(isEn ? 'Enter neutral province names and a 3-line justification!' : 'Indiquez des provinces neutres et une justification de 3 lignes !');
      return;
    }
    const validNeutral = rawNames.filter((pName) => {
      const exists = (allProvinces || []).some((p) => p.name.toLowerCase() === pName.toLowerCase());
      const taken = ownedProvMap && ownedProvMap[pName];
      return exists && !taken;
    });
    if (validNeutral.length === 0) {
      alert(isEn ? 'None of these provinces are free neutral provinces!' : 'Aucune de ces provinces n’est une province neutre libre valide !');
      return;
    }
    const reqObj = { id: Date.now(), provinces: validNeutral, reason: expReason.trim(), status: 'PENDING' };
    setCountries(countries.map((c, i) => i !== activeIdx ? c : {
      ...c,
      expansion_requests: [reqObj, ...(c.expansion_requests || [])]
    }));
    setExpProvsInput('');
    setExpReason('');
    alert(isEn ? 'Peaceful expansion request sent to Admins!' : 'Demande d’expansion pacifique envoyée aux Admins !');
  };

  const handleAdminExpansion = (countryName, reqId, approve) => {
    setCountries(countries.map((c) => {
      if (c.name !== countryName) return c;
      const req = (c.expansion_requests || []).find((r) => r.id === reqId);
      const nextReqs = (c.expansion_requests || []).filter((r) => r.id !== reqId);
      if (!approve || !req) return { ...c, expansion_requests: nextReqs };
      return {
        ...c,
        expansion_requests: nextReqs,
        peaceful_annexation: {
          startedMs: Date.now(),
          totalCount: req.provinces.length,
          remaining: req.provinces
        }
      };
    }));
  };

  if (!current) return null;

  const claimedZEE = current.claimed_zee || [];
  const builtMegas = current.mega_projects || [];
  const unlockedTechs = current.unlocked_techs || [];
  const gdp = current.gdp_billions || 450;
  const rev = current.budget_revenue || 160;
  const spend = current.budget_spending || 168;
  const deficitPct = Number((((spend - rev) / gdp) * 100).toFixed(1));
  const rating = getCreditRating(deficitPct, current.debt_gdp || 55, current.gdp_growth || 2);

  // Prix actuel d'une ZEE (+10% à chaque prise de contrôle)
  const getZonePrice = (zone) => {
    let takeovers = 0;
    countries.forEach((c) => {
      if (c.zee_prices && typeof c.zee_prices[zone.id] === 'number') {
        takeovers = Math.max(takeovers, c.zee_prices[zone.id]);
      }
    });
    if (takeovers > 0) return takeovers;
    return zone.base_cost;
  };

  // 1A. Revendiquer une ZEE libre OU mener un Assaut Naval pour la prendre à un rival
  const claimOrAssaultSeaZone = (zone) => {
    if (claimedZEE.includes(zone.id)) return;
    const myMil = current.military_power || 50;
    if (myMil < zone.req_mil) {
      alert(isEn
        ? ('Naval power too weak! Military power >= ' + zone.req_mil + '/100 required.')
        : ('Flotte navale insuffisante ! Puissance militaire >= ' + zone.req_mil + '/100 requise.'));
      return;
    }

    const ownerOther = countries.find((c, i) => i !== activeIdx && (c.claimed_zee || []).includes(zone.id));
    const currentPrice = getZonePrice(zone);
    const nextPriceForFuture = Number((currentPrice * 1.10).toFixed(2));

    // Si la ZEE appartient déjà à un rival, duel naval !
    if (ownerOther) {
      const enemyMil = ownerOther.military_power || 50;
      const myScore = myMil + Math.floor(Math.random() * 20);
      const enemyScore = enemyMil + Math.floor(Math.random() * 18);

      if (myScore < enemyScore) {
        setCountries(countries.map((c, i) => i !== activeIdx ? c : {
          ...c,
          budget_spending: Number(((c.budget_spending || 168) + Number((currentPrice * 0.5).toFixed(1))).toFixed(1)),
          military_power: Math.max(10, myMil - 2)
        }));
        alert(isEn
          ? ('⚓ NAVAL DEFEAT! ' + ownerOther.name + ' repelled your fleet (' + myScore + ' vs ' + enemyScore + '). You lost half the deployment cost and -2 Military Power!')
          : ('⚓ ÉCHEC DE L’ASSAUT NAVAL ! ' + ownerOther.name + ' a repoussé votre flotte (' + myScore + ' contre ' + enemyScore + '). Vous perdez la moitié du budget engagé et -2 Puissance Militaire !'));
        return;
      }
    }

    setCountries(countries.map((c, i) => {
      if (i === activeIdx) {
        return {
          ...c,
          claimed_zee: [...claimedZEE, zone.id],
          zee_prices: { ...(c.zee_prices || {}), [zone.id]: nextPriceForFuture },
          budget_spending: Number(((c.budget_spending || 168) + currentPrice).toFixed(2)),
          budget_revenue: Number(((c.budget_revenue || 160) + zone.rev_bonus).toFixed(2)),
          gdp_growth: Number((c.gdp_growth + zone.growth_bonus).toFixed(2))
        };
      }
      if (ownerOther && c.name === ownerOther.name) {
        return {
          ...c,
          claimed_zee: (c.claimed_zee || []).filter((id) => id !== zone.id),
          zee_prices: { ...(c.zee_prices || {}), [zone.id]: nextPriceForFuture },
          budget_revenue: Math.max(10, Number(((c.budget_revenue || 160) - zone.rev_bonus).toFixed(2))),
          gdp_growth: Number((c.gdp_growth - zone.growth_bonus).toFixed(2)),
          military_power: Math.max(10, (c.military_power || 50) - 1)
        };
      }
      return c;
    }));

    if (ownerOther) {
      alert(isEn
        ? ('⚓ NAVAL VICTORY! Your fleet seized ' + zone.name_en + ' from ' + ownerOther.name + ' (' + currentPrice + ' B $)! They lost all its bonuses.')
        : ('⚓ VICTOIRE NAVALE ! Votre flotte a conquis ' + zone.name_fr + ' face à ' + ownerOther.name + ' (' + currentPrice + ' Mds $) ! Ils perdent tous ses bénéfices.'));
    }
  };

  // 1B. Sabotage Clandestin par Nageurs de Combat (Espionnage maritime)
  const sabotageSeaZone = (zone, ownerOther) => {
    const sabotageCost = 5;
    const success = Math.random() < 0.62;
    if (!success) {
      setCountries(countries.map((c, i) => i !== activeIdx ? c : {
        ...c,
        budget_spending: Number(((c.budget_spending || 168) + sabotageCost).toFixed(1)),
        stability: Math.max(0, (c.stability ?? 60) - 4)
      }));
      alert(isEn
        ? ('🚨 COVERT SABOTAGE FAILED! Your naval commandos were captured near ' + zone.name_en + ' (-5 B $, Stability -4).')
        : ('🚨 SABOTAGE RATÉ ! Vos nageurs de combat ont été interceptés près de ' + zone.name_fr + ' (-5 Mds $, Stabilité -4).'));
      return;
    }

    setCountries(countries.map((c, i) => {
      if (i === activeIdx) {
        return {
          ...c,
          budget_spending: Number(((c.budget_spending || 168) + sabotageCost).toFixed(1))
        };
      }
      if (c.name === ownerOther.name) {
        return {
          ...c,
          claimed_zee: (c.claimed_zee || []).filter((id) => id !== zone.id),
          budget_revenue: Math.max(10, Number(((c.budget_revenue || 160) - zone.rev_bonus).toFixed(2))),
          gdp_growth: Number((c.gdp_growth - zone.growth_bonus).toFixed(2))
        };
      }
      return c;
    }));

    alert(isEn
      ? ('💣 SABOTAGE SUCCESS! ' + ownerOther.name + ' lost control and all bonuses of ' + zone.name_en + '! The zone is now neutral and open to claim.')
      : ('💣 SABOTAGE RÉUSSI ! ' + ownerOther.name + ' perd le contrôle et tous les bénéfices de ' + zone.name_fr + ' ! La zone est redevenue libre.'));
  };

  // 2. Construire un Grand Projet National
  const buildMegaProject = (mp) => {
    if (builtMegas.includes(mp.id)) return;
    setCountries(countries.map((c, i) => i !== activeIdx ? c : {
      ...c,
      mega_projects: [...builtMegas, mp.id],
budget_spending: Number(((c.budget_spending || 168) + mp.cost).toFixed(1)),
budget_revenue: Number(((c.budget_revenue || 160) + mp.rev_bonus).toFixed(1)),
gdp_growth: Number((c.gdp_growth + mp.growth_bonus).toFixed(2)),
inflation: Math.max(-4, Number((c.inflation + (mp.inf_bonus || 0)).toFixed(2))),
stability: Math.min(100, Math.round((c.stability ?? 60) + mp.stab_bonus)),
stock_index: Number(((c.stock_index || 1000) * (1 + mp.stock_pct / 100)).toFixed(1))
}));
};
// 3. Plan de sauvetage FMI PROPORTIONNEL AU PIB
const requestIMFBailout = () => {
if (current.imf_active) {
alert(isEn ? 'An IMF plan is already active!' : 'Un plan FMI est déjà en cours !');
return;
}
const aidAmount = Math.max(1.5, Number((gdp * 0.04).toFixed(1)));
const spendCut = Math.max(1.0, Number((gdp * 0.025).toFixed(1)));
setCountries(countries.map((c, i) => i !== activeIdx ? c : {
...c,
imf_active: true,
budget_revenue: Number(((c.budget_revenue || 160) + aidAmount).toFixed(1)),
budget_spending: Math.max(5, Number(((c.budget_spending || 168) - spendCut).toFixed(1))),
debt_gdp: Math.max(0, Number(((c.debt_gdp || 55) - 8).toFixed(2))),
stability: Math.max(5, (c.stability ?? 60) - 7)
}));
alert(isEn
? ('🏦 Proportional IMF Bailout signed! +' + aidAmount + ' B $ aid (4% of GDP), -' + spendCut + ' B $ cuts, Debt -8%, Stability -7.')
: ('🏦 Plan FMI proportionnel signé ! +' + aidAmount + ' Mds $ d’aide (4% de votre PIB), -' + spendCut + ' Mds $ de coupes, Dette -8%, Stabilité -7.'));
};
// 4. Recherche Scientifique & Technologies
const researchTech = (tech) => {
if (unlockedTechs.includes(tech.id)) return;
setCountries(countries.map((c, i) => i !== activeIdx ? c : {
...c,
unlocked_techs: [...unlockedTechs, tech.id],
budget_spending: Number(((c.budget_spending || 168) + tech.cost).toFixed(1)),
gdp_growth: Number((c.gdp_growth + (tech.growth || 0)).toFixed(2)),
inflation: Math.max(-4, Number((c.inflation + (tech.inf || 0)).toFixed(2))),
stability: Math.min(100, Math.round((c.stability ?? 60) + (tech.stab || 0))),
stock_index: Number(((c.stock_index || 1000) * (1 + (tech.stock || 0) / 100)).toFixed(1))
}));
};
// 5. Traités Commerciaux & Embargos
const signTradeAction = () => {
  const targetName = tradePartner || countries.find((c) => c.name !== current.name)?.name;
  if (!targetName) return;
  const currentStatus = current.trade_agreements?.[targetName] || 'none';
  if (currentStatus === tradeType) {
    alert(tradeType === 'fta'
      ? (isEn ? 'A Free Trade Agreement is already active with this country!' : 'Un accord de libre-échange est déjà actif avec ce pays !')
      : (isEn ? 'A trade embargo is already active on this country!' : 'Un embargo commercial est déjà actif sur ce pays !'));
    return;
  }
  const hadFta = currentStatus === 'fta';
  const growthDeltaMe = tradeType === 'fta' ? 0.25 : (hadFta ? -0.35 : -0.10);
  const revDeltaMe = tradeType === 'fta' ? 2.5 : (hadFta ? -4.0 : -1.5);
  const growthDeltaTarget = tradeType === 'fta' ? 0.25 : (hadFta ? -0.60 : -0.35);
  const revDeltaTarget = tradeType === 'fta' ? 2.5 : (hadFta ? -5.5 : -3.0);

  setCountries(countries.map((c) => {
    if (c.name === current.name) {
      return {
        ...c,
        trade_agreements: { ...(c.trade_agreements || {}), [targetName]: tradeType },
        gdp_growth: Number((c.gdp_growth + growthDeltaMe).toFixed(2)),
        budget_revenue: Math.max(10, Number(((c.budget_revenue || 160) + revDeltaMe).toFixed(1)))
      };
    }
    if (c.name === targetName) {
      return {
        ...c,
        trade_agreements: { ...(c.trade_agreements || {}), [current.name]: tradeType },
        gdp_growth: Number((c.gdp_growth + growthDeltaTarget).toFixed(2)),
        budget_revenue: Math.max(10, Number(((c.budget_revenue || 160) + revDeltaTarget).toFixed(1)))
      };
    }
    return c;
  }));
  alert(tradeType === 'fta'
    ? (isEn ? ('🤝 Free Trade Agreement signed with ' + targetName + '! (+0.25% Growth)') : ('🤝 Accord de Libre-Échange signé avec ' + targetName + ' ! (+0,25% Croissance)'))
    : (isEn ? ('🚫 Trade Embargo imposed on ' + targetName + '! Previous FTA bonuses cancelled.') : ('🚫 Embargo imposé à ' + targetName + ' ! Les bonus de libre-échange sont annulés.')));
};

// 6. Opération Secrète d'Espionnage (Budgets Intérieur/Extérieur + Alerte au pays visé)
const runSpyOperation = () => {
  const targetName = spyTarget || countries.find((c) => c.name !== current.name)?.name;
  const targetCountry = countries.find((c) => c.name === targetName);
  if (!targetName || !targetCountry) return;

  const extRef = REFORMS_200.find((r) => (r.title_fr || '').toLowerCase().includes('services secrets extérieurs'));
  const intRef = REFORMS_200.find((r) => (r.title_fr || '').toLowerCase().includes('services secrets intérieurs'));
  const myExtBudget = extRef ? (current.reform_levels?.[extRef.id] ?? extRef.defaultValue) : 4;
  const enemyIntBudget = intRef ? (targetCountry.reform_levels?.[intRef.id] ?? intRef.defaultValue) : 4;

  const successChance = Math.min(0.92, Math.max(0.10, 0.50 + (myExtBudget - enemyIntBudget) * 0.015));
  const success = Math.random() < successChance;
  const cost = 4;

  if (!success) {
    if (setMessages) {
      setMessages([
        {
          id: Date.now(),
          from: '🕵️ Contre-Espionnage (' + targetName + ')',
          to: targetName,
          date: gameCal?.shortLabel || 'Alerte',
          text: isEn
            ? ('🚨 SECURITY ALERT: Foreign agents from ' + current.name + ' were caught trying to infiltrate our country (' + spyMission + ')!')
            : ('🚨 ALERTE SÉCURITÉ : Des agents secrets de ' + current.name + ' ont été interceptés en train d’espionner votre pays (' + spyMission + ') !')
        },
        ...(messages || [])
      ]);
    }
    setCountries(countries.map((c, i) => i !== activeIdx ? c : {
      ...c,
      budget_spending: Number(((c.budget_spending || 168) + cost).toFixed(1)),
      stability: Math.max(0, (c.stability ?? 60) - 5),
      spy_logs: [{
        id: Date.now(),
        text_fr: '🚨 ÉCHEC (' + Math.round(successChance * 100) + '% de chances) ! Vos agents ont été démasqués dans ' + targetName + ' et un message d’alerte leur a été envoyé (-4 Mds $, Stabilité -5).',
        text_en: '🚨 FAILED (' + Math.round(successChance * 100) + '% chance)! Your agents were exposed in ' + targetName + ' and an alert was sent to them (-4 B $, Stability -5).'
      }, ...(c.spy_logs || [])]
    }));
    return;
  }

  setCountries(countries.map((c, i) => {
    if (i === activeIdx) {
      const logTextFr = spyMission === 'tech'
        ? ('🕵️ Vol de brevets réussi chez ' + targetName + ' (' + Math.round(successChance * 100) + '% chances) : Croissance +0,35% !')
        : (spyMission === 'sabotage'
          ? ('💥 Sabotage industriel réussi chez ' + targetName + ' : leur croissance chute de -0,45% !')
          : ('📢 Campagne de déstabilisation réussie chez ' + targetName + ' : leur stabilité chute de -8% !'));
      const logTextEn = spyMission === 'tech'
        ? ('🕵️ Tech theft succeeded in ' + targetName + ' (' + Math.round(successChance * 100) + '% chance): Growth +0.35%!')
        : (spyMission === 'sabotage'
          ? ('💥 Industrial sabotage succeeded in ' + targetName + ': their growth drops -0.45%!')
          : ('📢 Destabilization campaign succeeded in ' + targetName + ': their stability drops -8%!'));
      return {
        ...c,
        budget_spending: Number(((c.budget_spending || 168) + cost).toFixed(1)),
        gdp_growth: spyMission === 'tech' ? Number((c.gdp_growth + 0.35).toFixed(2)) : c.gdp_growth,
        spy_logs: [{ id: Date.now(), text_fr: logTextFr, text_en: logTextEn }, ...(c.spy_logs || [])]
      };
    }
    if (c.name === targetName) {
      return {
        ...c,
        gdp_growth: spyMission === 'sabotage' ? Number((c.gdp_growth - 0.45).toFixed(2)) : c.gdp_growth,
        stability: spyMission === 'destab' ? Math.max(0, (c.stability ?? 60) - 8) : (c.stability ?? 60)
      };
    }
    return c;
  }));
};
return h('div', null,
          (() => {
    const firstProv = (current.provinces || [])[0] || '';
    const contKey = Object.keys(CONTINENT_DATA).find((k) => firstProv.startsWith(k)) || 'Europa';
    const cData = CONTINENT_DATA[contKey];
    const enactedCont = current.continent_reforms || [];
    const exploitCont = (item) => {
      if (enactedCont.includes(item.id)) return;
      setCountries(countries.map((c, i) => i !== activeIdx ? c : {
        ...c,
        continent_reforms: [...enactedCont, item.id],
        budget_spending: Number(((c.budget_spending || 168) + item.cost).toFixed(1)),
        budget_revenue: Number(((c.budget_revenue || 160) + item.rev).toFixed(1)),
        gdp_growth: Number((c.gdp_growth + item.growth).toFixed(2)),
        inflation: Math.max(-4, Number((c.inflation + (item.inf || 0)).toFixed(2))),
        stability: Math.min(100, Math.round((c.stability ?? 60) + (item.stab || 0)))
      }));
    };
    return h('div', { style: { ...box, borderColor: '#22c55e' } },
      h('h3', { style: { marginTop: 0, color: '#4ade80' } },
        (isEn ? '🌿 Continental Reforms & Natural Resources — ' : '🌿 Réformes Continentales & Ressources Naturelles — ') + (isEn ? cData.label_en : cData.label_fr)
      ),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '8px' } },
        [...cData.reforms, ...cData.resources].map((item) => {
          const done = enactedCont.includes(item.id);
          const label = isEn ? (item.title_en || item.name_en) : (item.title_fr || item.name_fr);
          return h('div', { key: item.id, style: { background: '#020617', padding: '10px', borderRadius: '6px', border: '1px solid ' + (done ? '#22c55e' : '#334155') } },
            h('strong', { style: { color: '#86efac', display: 'block', fontSize: '13px' } }, label),
            h('div', { style: { fontSize: '11px', color: '#94a3b8', margin: '4px 0 6px' } },
              'Coût : ' + item.cost + ' Mds $ • +' + item.rev + ' Mds $ recettes, +' + item.growth + '% PIB'
            ),
            done
              ? h('span', { style: { color: '#4ade80', fontSize: '12px', fontWeight: 'bold' } }, isEn ? '✅ Active' : '✅ Exploité / Actif')
              : h('button', { onClick: () => exploitCont(item), style: btn('#16a34a') }, isEn ? 'Activate / Exploit' : 'Activer / Exploiter')
          );
        })
      )
    );
  })(),
         h('div', { style: { ...box, borderColor: '#38bdf8', background: '#0c4a6e' } },
      h('h3', { style: { marginTop: 0, color: '#7dd3fc' } }, isEn ? '🗺️ Peaceful Territorial Expansion (1-Week Progressive Annexation)' : '🗺️ Expansion Pacifique des Provinces (Annexion progressive sur 1 semaine)'),
      current.peaceful_annexation && h('div', { style: { background: '#020617', padding: '8px', borderRadius: '6px', marginBottom: '8px', fontSize: '12px', color: '#4ade80' } },
        (isEn ? '⏳ Progressive annexation in progress: ' : '⏳ Annexion progressive en cours : ') +
        (current.peaceful_annexation.totalCount - current.peaceful_annexation.remaining.length) + ' / ' + current.peaceful_annexation.totalCount +
        (isEn ? ' provinces integrated (completed over 7 real days).' : ' provinces intégrées (fin sous 7 jours réels).')
      ),
      h('input', {
        placeholder: isEn ? 'Neutral province names separated by commas (e.g. Europa-012, Europa-013)...' : 'Noms exacts des provinces neutres séparés par des virgules (ex: Europa-012, Europa-013)...',
        value: expProvsInput,
        onChange: (e) => setExpProvsInput(e.target.value),
        style: inp
      }),
      h('textarea', {
        rows: 3,
        placeholder: isEn ? '3-line justification for Admins (historical ties, development plan, local agreement)...' : 'Justification en 3 lignes pour les Admins (liens historiques, projet de développement, accord local)...',
        value: expReason,
        onChange: (e) => setExpReason(e.target.value),
        style: inp
      }),
      h('button', { onClick: submitExpansionRequest, style: btn('#0284c7') }, isEn ? '📜 Send Expansion Request to Admins' : '📜 Envoyer la demande d’expansion aux Admins'),
      isAdmin && countries.some((c) => (c.expansion_requests || []).length > 0) && h('div', { style: { marginTop: '10px', paddingTop: '8px', borderTop: '1px solid #38bdf8' } },
        h('strong', { style: { color: '#fbbf24', display: 'block', marginBottom: '6px' } }, isEn ? '🛡️ Admin Validation — Pending Province Requests:' : '🛡️ Validation Admin — Demandes de Provinces en attente :'),
        countries.map((c) => (c.expansion_requests || []).map((req) =>
          h('div', { key: req.id, style: { background: '#020617', padding: '8px', borderRadius: '6px', marginBottom: '6px', fontSize: '12px' } },
            h('strong', { style: { color: '#38bdf8' } }, c.name + ' ➔ ' + req.provinces.join(', ')),
            h('p', { style: { margin: '4px 0', color: '#e2e8f0', whiteSpace: 'pre-line' } }, req.reason),
            h('button', { onClick: () => handleAdminExpansion(c.name, req.id, true), style: btn('#16a34a') }, isEn ? 'Approve (7-Day Annexation)' : 'Accepter (Annexion sur 7 jours)'),
            h('button', { onClick: () => handleAdminExpansion(c.name, req.id, false), style: btn('#dc2626') }, isEn ? 'Reject' : 'Refuser')
          )
        ))
      )
    ),
// SECTION 1 : AGENCE DE NOTATION & FMI PROPORTIONNEL
h('div', { style: { ...box, borderColor: rating.color } },
h('h3', { style: { marginTop: 0, color: rating.color } },
(isEn ? '🏦 Sovereign Credit Rating: ' : '🏦 Note Souveraine (Agence de Notation) : ') + rating.grade
),
h('p', { style: { fontSize: '13px', margin: '0 0 8px', color: '#e2e8f0' } }, isEn ? rating.desc_en : rating.desc_fr),
(rating.grade === 'BB' || rating.grade === 'CCC / D') && !current.imf_active && h('button', { onClick: requestIMFBailout, style: btn('#dc2626') },
isEn ? ('🆘 Negotiate IMF Bailout (+' + Math.max(1.5, Number((gdp * 0.04).toFixed(1))) + ' B $)') : ('🆘 Négocier un Plan FMI (+' + Math.max(1.5, Number((gdp * 0.04).toFixed(1))) + ' Mds $ adaptés à votre PIB)')
)
),
// SECTION 2 : CONQUÊTE MARITIME (ASSAUT NAVAL +10% OU SABOTAGE SECRET)
h('div', { style: { ...box, borderColor: '#0284c7' } },
h('h3', { style: { marginTop: 0, color: '#38bdf8' } }, isEn ? '🌊 Maritime Conquest (Naval Assault +10% or Covert Sabotage)' : '🌊 Conquête Maritime & ZEE (Assaut Naval +10% ou Sabotage Secret)'),
h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px' } },
MARITIME_ZONES.map((z) => {
const ownedByMe = claimedZEE.includes(z.id);
const ownerOther = countries.find((c, i) => i !== activeIdx && (c.claimed_zee || []).includes(z.id));
const price = getZonePrice(z);
return h('div', { key: z.id, style: { background: '#020617', padding: '10px', borderRadius: '6px', border: '1px solid ' + (ownedByMe ? '#22c55e' : '#334155') } },
h('strong', { style: { color: '#7dd3fc', display: 'block', fontSize: '13px' } }, isEn ? z.name_en : z.name_fr),
h('div', { style: { fontSize: '11px', color: '#94a3b8', margin: '4px 0 8px' } },
(isEn ? 'Req. Military: ' : 'Militaire requis : ') + z.req_mil + '/100 • Coût : ' + price + ' Mds $ • +' + z.rev_bonus + ' Mds $/an, +' + z.growth_bonus + '% PIB'
),
ownedByMe
? h('span', { style: { color: '#4ade80', fontSize: '12px', fontWeight: 'bold' } }, isEn ? '✅ Controlled by your Navy' : '✅ Contrôlée par votre Marine')
: (ownerOther
? h('div', null,
h('div', { style: { fontSize: '11px', color: '#fbbf24', marginBottom: '6px' } },
(isEn ? 'Held by: ' : 'Détenue par : ') + ownerOther.name + ' (Militaire ' + (ownerOther.military_power || 50) + '/100)'
),
h('button', { onClick: () => claimOrAssaultSeaZone(z), style: btn('#dc2626') },
(isEn ? '⚓ Naval Assault (' : '⚓ Assaut Naval (') + price + ' Mds $)'
),
h('button', { onClick: () => sabotageSeaZone(z, ownerOther), style: btn('#9333ea') },
isEn ? '💣 Sabotage (5 B $)' : '💣 Saboter (5 Mds $)'
)
)
: h('button', { onClick: () => claimOrAssaultSeaZone(z), style: btn('#0284c7') },
(isEn ? 'Claim (' : 'Revendiquer (') + price + ' Mds $)'
))
);
})
)
),
// SECTION 3 : TRAITÉS COMMERCIAUX & EMBARGOS
countries.length > 1 && h('div', { style: { ...box, borderColor: '#10b981' } },
h('h3', { style: { marginTop: 0, color: '#34d399' } }, isEn ? '🚢 International Trade Treaties & Embargoes' : '🚢 Traités Commerciaux & Embargos'),
h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
h('select', { value: tradePartner || countries.find((c) => c.name !== current.name)?.name || '', onChange: (e) => setTradePartner(e.target.value), style: { ...inp, flex: 1 } },
countries.filter((c) => c.name !== current.name).map((c) => h('option', { key: c.name, value: c.name }, c.name))
),
h('select', { value: tradeType, onChange: (e) => setTradeType(e.target.value), style: { ...inp, flex: 1 } },
h('option', { value: 'fta' }, isEn ? 'Free Trade Agreement (+0.25% Growth)' : 'Accord de Libre-Échange (+0,25% Croissance)'),
h('option', { value: 'embargo' }, isEn ? 'Total Trade Embargo (-0.35% Target Growth)' : 'Embargo Commercial Total (-0,35% Croissance cible)')
)
),
h('button', { onClick: signTradeAction, style: btn('#059669') }, isEn ? 'Execute Trade Policy' : 'Appliquer ce traité')
),
// SECTION 4 : RECHERCHE SCIENTIFIQUE & TECHNOLOGIES
h('div', { style: { ...box, borderColor: '#06b6d4' } },
h('h3', { style: { marginTop: 0, color: '#22d3ee' } }, isEn ? '🔬 National Research & Tech Tree' : '🔬 Recherche Scientifique & Technologies'),
h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '8px' } },
TECH_TREE.map((t) => {
const done = unlockedTechs.includes(t.id);
return h('div', { key: t.id, style: { background: '#020617', padding: '10px', borderRadius: '6px', border: '1px solid ' + (done ? '#06b6d4' : '#334155') } },
h('strong', { style: { color: '#67e8f9', display: 'block', fontSize: '13px' } }, isEn ? t.title_en : t.title_fr),
h('div', { style: { fontSize: '11px', color: '#94a3b8', margin: '4px 0 6px' } },
'Coût : ' + t.cost + ' Mds $ • +' + t.growth + '% PIB, +' + t.stock + '% Bourse'
),
done
? h('span', { style: { color: '#22d3ee', fontSize: '12px', fontWeight: 'bold' } }, isEn ? '✅ Tech Unlocked' : '✅ Technologie Débloquée')
: h('button', { onClick: () => researchTech(t), style: btn('#0891b2') }, isEn ? 'Research' : 'Lancer la recherche')
);
})
)
),
// SECTION 5 : GRANDS PROJETS NATIONAUX
h('div', { style: { ...box, borderColor: '#eab308' } },
h('h3', { style: { marginTop: 0, color: '#facc15' } }, isEn ? '🏗️ National Megaprojects & Wonders' : '🏗️ Grands Projets Nationaux & Mégastructures'),
h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '8px' } },
MEGA_PROJECTS.map((mp) => {
const done = builtMegas.includes(mp.id);
return h('div', { key: mp.id, style: { background: '#020617', padding: '10px', borderRadius: '6px', border: '1px solid ' + (done ? '#eab308' : '#334155') } },
h('strong', { style: { color: '#fde047', display: 'block', fontSize: '13px' } }, isEn ? mp.title_en : mp.title_fr),
h('div', { style: { fontSize: '11px', color: '#94a3b8', margin: '4px 0 6px' } },
'Coût : ' + mp.cost + ' Mds $ • +' + mp.rev_bonus + ' Mds $ recettes, +' + mp.growth_bonus + '% PIB, +' + mp.stock_pct + '% Bourse'
),
done
? h('span', { style: { color: '#facc15', fontSize: '12px', fontWeight: 'bold' } }, isEn ? '🏛️ Wonder Built' : '🏛️ Mégastructure Inaugurée')
: h('button', { onClick: () => buildMegaProject(mp), style: btn('#ca8a04') }, isEn ? 'Build Megaproject' : 'Lancer le chantier')
);
})
)
),
// SECTION 6 : SERVICES SECRETS & ESPIONNAGE
countries.length > 1 && h('div', { style: { ...box, borderColor: '#a855f7' } },
h('h3', { style: { marginTop: 0, color: '#d8b4fe' } }, isEn ? '🕵️ Intelligence Agency & Covert Operations' : '🕵️ Services Secrets & Opérations Clandestines'),
h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
h('select', { value: spyTarget || countries.find((c) => c.name !== current.name)?.name || '', onChange: (e) => setSpyTarget(e.target.value), style: { ...inp, flex: 1 } },
countries.filter((c) => c.name !== current.name).map((c) => h('option', { key: c.name, value: c.name }, c.name))
),
h('select', { value: spyMission, onChange: (e) => setSpyMission(e.target.value), style: { ...inp, flex: 1 } },
h('option', { value: 'tech' }, isEn ? 'Industrial Espionage (+0.35% Growth)' : 'Espionnage industriel (+0,35% Croissance)'),
h('option', { value: 'sabotage' }, isEn ? 'Sabotage Enemy Factories (-0.45% Enemy Growth)' : 'Sabotage d’usines (-0,45% Croissance adverse)'),
h('option', { value: 'destab' }, isEn ? 'Political Destabilization (-8% Enemy Stability)' : 'Déstabilisation politique (-8% Stabilité adverse)')
)
),
h('button', { onClick: runSpyOperation, style: btn('#9333ea') }, isEn ? '🕵️ Launch Covert Operation (4 B $)' : '🕵️ Lancer l’opération secrète (4 Mds $)'),
(current.spy_logs || []).slice(0, 5).map((lg) =>
h('div', { key: lg.id, style: { marginTop: '6px', fontSize: '12px', color: '#e9d5ff' } }, isEn ? lg.text_en : lg.text_fr)
)
)
);
}
