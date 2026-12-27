'use client';
import React, { useState } from 'react';

const h = React.createElement;

const MARITIME_ZONES = [
  { id: 'ZEE-1', name_fr: 'Champ pétrolier Atlantia Nord', name_en: 'North Atlantia Oil Field', req_mil: 35, cost: 8, rev_bonus: 3.5, growth_bonus: 0.15 },
  { id: 'ZEE-2', name_fr: 'Détroit commercial Méditerrania', name_en: 'Mediterrania Trade Strait', req_mil: 45, cost: 12, rev_bonus: 5.0, growth_bonus: 0.25 },
  { id: 'ZEE-3', name_fr: 'Câbles sous-marins Pacifia', name_en: 'Pacifia Subsea Fiber Cables', req_mil: 50, cost: 14, rev_bonus: 4.5, growth_bonus: 0.35 },
  { id: 'ZEE-4', name_fr: 'Nodules polymétalliques Australis', name_en: 'Australis Deep-Sea Minerals', req_mil: 60, cost: 18, rev_bonus: 6.5, growth_bonus: 0.40 },
  { id: 'ZEE-5', name_fr: 'Route maritime Boréale Arctique', name_en: 'Boreal Arctic Shipping Route', req_mil: 55, cost: 15, rev_bonus: 5.5, growth_bonus: 0.30 }
];

const MEGA_PROJECTS = [
  { id: 'MEGA-1', title_fr: 'Canal Interocéanique Stratégique', title_en: 'Strategic Interoceanic Canal', cost: 28, rev_bonus: 7.0, growth_bonus: 0.50, stab_bonus: 4, stock_pct: 6 },
  { id: 'MEGA-2', title_fr: 'Tunnel Sous-Marin Intercontinental', title_en: 'Intercontinental Undersea Tunnel', cost: 35, rev_bonus: 6.0, growth_bonus: 0.65, stab_bonus: 5, stock_pct: 7 },
  { id: 'MEGA-3', title_fr: 'Réacteur à Fusion Commercial', title_en: 'Commercial Fusion Reactor', cost: 45, rev_bonus: 8.0, growth_bonus: 0.85, inf_bonus: -0.60, stab_bonus: 6, stock_pct: 10 },
  { id: 'MEGA-4', title_fr: 'Cité Flottante Écologique Souveraine', title_en: 'Sovereign Eco-Floating City', cost: 32, rev_bonus: 4.0, growth_bonus: 0.45, inf_bonus: -0.30, stab_bonus: 8, stock_pct: 8 },
  { id: 'MEGA-5', title_fr: 'Ascenseur Spatial Orbital', title_en: 'Orbital Space Elevator', cost: 70, rev_bonus: 14.0, growth_bonus: 1.30, inf_bonus: -0.90, stab_bonus: 12, stock_pct: 15 }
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
  isEn,
  box,
  inp,
  btn
}) {
  const [spyTarget, setSpyTarget] = useState('');
  const [spyMission, setSpyMission] = useState('tech');

  if (!current) return null;

  const claimedZEE = current.claimed_zee || [];
  const builtMegas = current.mega_projects || [];
  const gdp = current.gdp_billions || 450;
  const rev = current.budget_revenue || 160;
  const spend = current.budget_spending || 168;
  const deficitPct = Number((((spend - rev) / gdp) * 100).toFixed(1));
  const rating = getCreditRating(deficitPct, current.debt_gdp || 55, current.gdp_growth || 2);

  // 1. Revendiquer une Zone Maritime (ZEE)
  const claimSeaZone = (zone) => {
    if (claimedZEE.includes(zone.id)) return;
    if ((current.military_power || 50) < zone.req_mil) {
      alert(isEn
        ? ('Naval power too weak! Military power >= ' + zone.req_mil + '/100 required.')
        : ('Flotte navale insuffisante ! Puissance militaire >= ' + zone.req_mil + '/100 requise.'));
      return;
    }
    const alreadyTakenByOther = countries.find((c, i) => i !== activeIdx && (c.claimed_zee || []).includes(zone.id));
    if (alreadyTakenByOther) {
      alert(isEn
        ? ('This maritime zone is already controlled by ' + alreadyTakenByOther.name + '!')
        : ('Cette zone maritime est déjà contrôlée par ' + alreadyTakenByOther.name + ' !'));
      return;
    }
    setCountries(countries.map((c, i) => i !== activeIdx ? c : {
      ...c,
      claimed_zee: [...claimedZEE, zone.id],
      budget_spending: Number(((c.budget_spending || 168) + zone.cost).toFixed(1)),
      budget_revenue: Number(((c.budget_revenue || 160) + zone.rev_bonus).toFixed(1)),
      gdp_growth: Number((c.gdp_growth + zone.growth_bonus).toFixed(2))
    }));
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

  // 3. Plan de sauvetage FMI
  const requestIMFBailout = () => {
    if (current.imf_active) {
      alert(isEn ? 'An IMF plan is already active!' : 'Un plan FMI est déjà en cours !');
      return;
    }
    setCountries(countries.map((c, i) => i !== activeIdx ? c : {
      ...c,
      imf_active: true,
      budget_revenue: Number(((c.budget_revenue || 160) + 18).toFixed(1)),
      budget_spending: Math.max(10, Number(((c.budget_spending || 168) - 12).toFixed(1))),
      debt_gdp: Math.max(0, Number(((c.debt_gdp || 55) - 10).toFixed(2))),
      stability: Math.max(5, (c.stability ?? 60) - 8)
    }));
    alert(isEn
      ? '🏦 IMF Bailout signed! +18 B $ aid, -12 B $ spending cuts, -10% Debt/GDP, Stability -8.'
      : '🏦 Plan FMI signé ! +18 Mds $ d’aide, -12 Mds $ de coupes budgétaires, Dette -10%, Stabilité -8.');
  };

  // 4. Opération Secrète d'Espionnage
  const runSpyOperation = () => {
    const targetName = spyTarget || countries.find((c) => c.name !== current.name)?.name;
    if (!targetName) {
      alert(isEn ? 'Select a target country first!' : 'Sélectionnez d’abord un pays cible !');
      return;
    }
    const success = Math.random() < 0.68;
    const cost = 4;
    if (!success) {
      setCountries(countries.map((c, i) => i !== activeIdx ? c : {
        ...c,
        budget_spending: Number(((c.budget_spending || 168) + cost).toFixed(1)),
        stability: Math.max(0, (c.stability ?? 60) - 5),
        spy_logs: [{ id: Date.now(), text_fr: '🚨 ÉCHEC ! Vos agents ont été démasqués dans ' + targetName + ' (-4 Mds $, Stabilité -5).', text_en: '🚨 FAILED! Your agents were exposed in ' + targetName + ' (-4 B $, Stability -5).' }, ...(c.spy_logs || [])]
      }));
      return;
    }

    setCountries(countries.map((c, i) => {
      if (i === activeIdx) {
        const logTextFr = spyMission === 'tech'
          ? ('🕵️ Vol de brevets réussi chez ' + targetName + ' : Croissance +0,35% !')
          : (spyMission === 'sabotage'
            ? ('💥 Sabotage industriel réussi chez ' + targetName + ' : leur croissance chute de -0,45% !')
            : ('📢 Campagne de déstabilisation réussie chez ' + targetName + ' : leur stabilité chute de -8% !'));
        const logTextEn = spyMission === 'tech'
          ? ('🕵️ Tech theft succeeded in ' + targetName + ': Growth +0.35%!')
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
    // SECTION 1 : AGENCE DE NOTATION & FMI
    h('div', { style: { ...box, borderColor: rating.color } },
      h('h3', { style: { marginTop: 0, color: rating.color } },
        (isEn ? '🏦 Sovereign Credit Rating: ' : '🏦 Note Souveraine (Agence de Notation) : ') + rating.grade
      ),
      h('p', { style: { fontSize: '13px', margin: '0 0 8px', color: '#e2e8f0' } }, isEn ? rating.desc_en : rating.desc_fr),
      (rating.grade === 'BB' || rating.grade === 'CCC / D') && !current.imf_active && h('button', { onClick: requestIMFBailout, style: btn('#dc2626') },
        isEn ? '🆘 Negotiate Emergency IMF Bailout' : '🆘 Négocier un Plan de Sauvetage FMI'
      )
    ),

    // SECTION 2 : CONQUÊTE MARITIME & ZEE
    h('div', { style: { ...box, borderColor: '#0284c7' } },
      h('h3', { style: { marginTop: 0, color: '#38bdf8' } }, isEn ? '🌊 Maritime Conquest & Exclusive Economic Zones (EEZ)' : '🌊 Conquête Maritime & Zones Économiques Exclusives (ZEE)'),
      h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '8px' } },
        MARITIME_ZONES.map((z) => {
const ownedByMe = claimedZEE.includes(z.id);
const ownerOther = countries.find((c, i) => i !== activeIdx && (c.claimed_zee || []).includes(z.id));
return h('div', { key: z.id, style: { background: '#020617', padding: '10px', borderRadius: '6px', border: '1px solid ' + (ownedByMe ? '#22c55e' : '#334155') } },
h('strong', { style: { color: '#7dd3fc', display: 'block', fontSize: '13px' } }, isEn ? z.name_en : z.name_fr),
h('div', { style: { fontSize: '11px', color: '#94a3b8', margin: '4px 0 6px' } },
(isEn ? 'Req. Military: ' : 'Militaire requis : ') + z.req_mil + '/100 • Coût : ' + z.cost + ' Mds $ • +' + z.rev_bonus + ' Mds $/an, +' + z.growth_bonus + '% PIB'
),
ownedByMe
? h('span', { style: { color: '#4ade80', fontSize: '12px', fontWeight: 'bold' } }, isEn ? '✅ Controlled by your Navy' : '✅ Contrôlée par votre Marine')
: (ownerOther
? h('span', { style: { color: '#f87171', fontSize: '12px' } }, (isEn ? '🔒 Controlled by ' : '🔒 Contrôlée par ') + ownerOther.name)
: h('button', { onClick: () => claimSeaZone(z), style: btn('#0284c7') }, isEn ? 'Claim Maritime Zone' : 'Revendiquer cette zone'))
);
})
)
),
// SECTION 3 : GRANDS PROJETS NATIONAUX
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
// SECTION 4 : SERVICES SECRETS & ESPIONNAGE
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
