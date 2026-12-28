'use client';
import React, { useState } from 'react';
import { REFORMS_200 } from './worldData';

const h = React.createElement;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const ONE_REAL_MONTH_MS = 30 * ONE_DAY_MS;

const SPACE_TIERS = [
  {
    tier: 1,
    title_fr: 'Palier 1 : Constellation de Satellites Souverains',
    title_en: 'Tier 1: Sovereign Satellite Constellation',
    desc_fr: 'Télécoms, GPS et renseignement orbital (+15% efficacité en guerre). Bonus achèvement : +0,25% Croissance, -0,20% Inflation, +3% Bourse.',
    desc_en: 'Telecoms, GPS & orbital intel (+15% war efficiency). Completion bonus: +0.25% Growth, -0.20% Inflation, +3% Stock Market.',
    req_space_budget: 6,
    launch_cost: 16,
    real_days: 1,
    growth_bonus: 0.25,
    inf_bonus: -0.20,
    stab_bonus: 2,
    stock_bonus_pct: 3
  },
  {
    tier: 2,
    title_fr: 'Palier 2 : Station Orbitale Habitée Nationale',
    title_en: 'Tier 2: National Crewed Orbital Station',
    desc_fr: 'Laboratoire en apesanteur et matériaux avancés. Bonus achèvement : +0,45% Croissance, -0,35% Inflation, +4 Stabilité, +5% Bourse.',
    desc_en: 'Zero-G lab & advanced materials. Completion bonus: +0.45% Growth, -0.35% Inflation, +4 Stability, +5% Stock Market.',
    req_space_budget: 15,
    launch_cost: 35,
    real_days: 2,
    growth_bonus: 0.45,
    inf_bonus: -0.35,
    stab_bonus: 4,
    stock_bonus_pct: 5
  },
  {
    tier: 3,
    title_fr: 'Palier 3 : Base Lunaire Permanente & Hélium-3',
    title_en: 'Tier 3: Permanent Lunar Base & Helium-3',
    desc_fr: 'Extraction énergétique lunaire. Bonus achèvement : +0,75% Croissance, -0,65% Inflation, +6 Stabilité, +8% Bourse.',
    desc_en: 'Lunar energy extraction. Completion bonus: +0.75% Growth, -0.65% Inflation, +6 Stability, +8% Stock Market.',
    req_space_budget: 24,
    launch_cost: 64,
    real_days: 3,
    growth_bonus: 0.75,
    inf_bonus: -0.65,
    stab_bonus: 6,
    stock_bonus_pct: 8
  },
  {
    tier: 4,
    title_fr: 'Palier 4 : Exploitation Minière d’Astéroïdes',
    title_en: 'Tier 4: Asteroid Mining Operations',
    desc_fr: 'Abondance de platine et terres rares. Bonus achèvement : +1,10% Croissance, -0,95% Inflation, +8 Stabilité, +12% Bourse.',
    desc_en: 'Abundance of platinum & rare earths. Completion bonus: +1.10% Growth, -0.95% Inflation, +8 Stability, +12% Stock Market.',
    req_space_budget: 33,
    launch_cost: 104,
    real_days: 5,
    growth_bonus: 1.10,
    inf_bonus: -0.95,
    stab_bonus: 8,
    stock_bonus_pct: 12
  },
  {
    tier: 5,
    title_fr: 'Palier 5 : Colonie Autonome sur Mars (Cité d’Arès)',
    title_en: 'Tier 5: Autonomous Mars Colony (Ares City)',
    desc_fr: 'Premier établissement humain permanent sur Mars. Bonus achèvement : +1,60% Croissance, -1,40% Inflation, +15 Stabilité, +18% Bourse.',
    desc_en: 'First permanent human settlement on Mars. Completion bonus: +1.60% Growth, -1.40% Inflation, +15 Stability, +18% Stock Market.',
    req_space_budget: 42,
    launch_cost: 152,
    real_days: 7,
    growth_bonus: 1.60,
    inf_bonus: -1.40,
    stab_bonus: 15,
    stock_bonus_pct: 18
  }
];

export default function SpaceAgency({
  current,
  countries,
  activeIdx,
  setCountries,
  isEn,
  loading,
  setLoading,
  box,
  inp,
  btn
}) {
  const [probeTarget, setProbeTarget] = useState('Face cachée de la Lune');

  if (!current) return null;

  const spaceRef = REFORMS_200.find((r) => (r.title_fr || '').toLowerCase().includes('agence spatiale'));
  const spaceBudget = spaceRef ? (current.reform_levels?.[spaceRef.id] ?? spaceRef.defaultValue) : 5;
  const completedTier = current.space_tier || 0;
  const activeProject = current.space_project || null;

  const startTierProject = (tierObj) => {
    if (activeProject) {
      alert(isEn ? 'A space mission is already under construction!' : 'Un programme spatial est déjà en cours de construction !');
      return;
    }
    if (spaceBudget < tierObj.req_space_budget) {
      alert(isEn
        ? ('Insufficient Space Agency budget! Increase "National Space Agency" reform to at least ' + tierObj.req_space_budget + ' B $ first.')
        : ('Budget insuffisant ! Augmentez d’abord la réforme "Agence Spatiale Nationale" à au moins ' + tierObj.req_space_budget + ' Mds $ (actuel : ' + spaceBudget + ' Mds $).'));
      return;
    }
    const endMs = Date.now() + tierObj.real_days * ONE_DAY_MS;
    const costExpiresAt = Date.now() + ONE_REAL_MONTH_MS;
    setCountries(countries.map((c, i) => i !== activeIdx ? c : {
      ...c,
      budget_spending: Number(((c.budget_spending || 168) + tierObj.launch_cost).toFixed(1)),
      temp_costs: [...(c.temp_costs || []), { label: tierObj.title_fr, amount: tierObj.launch_cost, expiresAt: costExpiresAt }],
      space_project: { tier: tierObj.tier, endMs, startedMs: Date.now() }
    }));
  };

  const claimCompletedTier = () => {
    if (!activeProject || Date.now() < activeProject.endMs) return;
    const tierObj = SPACE_TIERS.find((t) => t.tier === activeProject.tier);
    if (!tierObj) return;

    const isFirstInWorld = !countries.some((c, i) => i !== activeIdx && (c.space_tier || 0) >= tierObj.tier);
    const pioneerStab = isFirstInWorld ? 5 : 0;

    setCountries(countries.map((c, i) => i !== activeIdx ? c : {
      ...c,
      space_tier: tierObj.tier,
      space_project: null,
      gdp_growth: Number((c.gdp_growth + tierObj.growth_bonus).toFixed(2)),
      inflation: Math.max(-4, Number((c.inflation + tierObj.inf_bonus).toFixed(2))),
      stability: Math.min(100, Math.round((c.stability ?? 60) + tierObj.stab_bonus + pioneerStab)),
      stock_index: Number(((c.stock_index || 1000) * (1 + tierObj.stock_bonus_pct / 100)).toFixed(1))
    }));

    alert(isEn
      ? ('🚀 ' + tierObj.title_en + ' COMPLETED! One-time bonuses applied: +' + tierObj.growth_bonus + '% Growth, ' + tierObj.inf_bonus + '% Inflation!' + (isFirstInWorld ? ' 🏆 WORLD FIRST PIONEER BONUS (+5 Stability)!' : ''))
      : ('🚀 ' + tierObj.title_fr + ' ACHEVÉ ! Bonus appliqués : +' + tierObj.growth_bonus + '% Croissance, ' + tierObj.inf_bonus + '% Inflation !' + (isFirstInWorld ? ' 🏆 PRIME DE PIONNIER MONDIAL (+5 Stabilité) !' : '')));
  };

  const launchProbeAI = async () => {
    const probeCost = 7; // +120% par rapport aux 3 Mds initiaux
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'special_mission',
          payload: {
            country: current,
            missionType: 'Exploration Spatiale',
            details: 'Envoi d une sonde scientifique vers : ' + probeTarget + ' (Palier spatial actuel : ' + completedTier + '/5)'
          }
        })
      });
      const out = await res.json();
      if (out.error) throw new Error(out.error);
      const costExpiresAt = Date.now() + ONE_REAL_MONTH_MS;
      setCountries(countries.map((c, i) => i !== activeIdx ? c : {
        ...c,
        budget_spending: Number(((c.budget_spending || 168) + probeCost).toFixed(1)),
        temp_costs: [...(c.temp_costs || []), { label: 'Sonde ' + probeTarget, amount: probeCost, expiresAt: costExpiresAt }],
        gdp_growth: Number((c.gdp_growth + 0.08).toFixed(2)),
        inflation: Math.max(-4, Number((c.inflation - 0.05).toFixed(2))),
        stability: Math.min(100, (c.stability ?? 60) + 2),
        space_discoveries: [{ id: Date.now(), target: probeTarget, text_fr: out.outcome_fr, text_en: out.outcome_en }, ...(c.space_discoveries || [])]
      }));
    } catch (err) {
      alert((isEn ? 'Error: ' : 'Erreur : ') + err.message);
    }
    setLoading(false);
  };

  const nextTier = SPACE_TIERS.find((t) => t.tier === completedTier + 1);
  const projectReady = activeProject && Date.now() >= activeProject.endMs;
  const hoursLeft = activeProject ? Math.max(0, Math.ceil((activeProject.endMs - Date.now()) / (1000 * 60 * 60))) : 0;

  return h('div', null,
    h('div', { style: { ...box, borderColor: '#818cf8', background: '#1e1b4b' } },
      h('h3', { style: { marginTop: 0, color: '#a5b4fc' } }, isEn ? '🚀 National Space Agency & Colonization Program' : '🚀 Agence Spatiale Nationale & Conquête Planétaire'),
      h('div', { style: { fontSize: '13px', color: '#e0e7ff', marginBottom: '6px' } },
        (isEn ? 'Current Space Tier: ' : 'Palier Spatial atteint : '),
        h('strong', { style: { color: '#4ade80' } }, completedTier + ' / 5'),
        ' • ',
        (isEn ? 'National Space Agency Budget: ' : 'Budget "Agence Spatiale Nationale" : '),
        h('strong', { style: { color: '#fbbf24' } }, spaceBudget + (isEn ? ' B $' : ' Mds $'))
      )
    ),

    activeProject && h('div', { style: { ...box, borderColor: projectReady ? '#22c55e' : '#f59e0b', background: projectReady ? '#052e16' : '#451a03' } },
      h('strong', { style: { color: projectReady ? '#4ade80' : '#fbbf24', display: 'block', marginBottom: '6px' } },
        projectReady
          ? (isEn ? ('🎉 MISSION READY! Tier ' + activeProject.tier + ' completed!') : ('🎉 MISSION ACCOMPLIE ! Le Palier ' + activeProject.tier + ' est terminé !'))
          : (isEn ? ('⏳ Construction in progress: Tier ' + activeProject.tier + ' (' + hoursLeft + ' real hours remaining)') : ('⏳ Construction en cours : Palier ' + activeProject.tier + ' (encore ' + hoursLeft + ' heures réelles)'))
      ),
      projectReady && h('button', { onClick: claimCompletedTier, style: btn('#16a34a') }, isEn ? '🚀 Inaugurate & Claim Bonuses' : '🚀 Inaugurer & Recevoir les Bonus')
    ),

    nextTier && !activeProject && h('div', { style: { ...box, borderColor: '#38bdf8' } },
      h('h4', { style: { marginTop: 0, color: '#38bdf8' } }, (isEn ? 'Next Objective — ' : 'Prochain Objectif — ') + (isEn ? nextTier.title_en : nextTier.title_fr)),
      h('p', { style: { fontSize: '13px', color: '#cbd5e1', margin: '0 0 8px' } }, isEn ? nextTier.desc_en : nextTier.desc_fr),
h('div', { style: { fontSize: '12px', color: '#fbbf24', marginBottom: '8px' } },
(isEn ? 'Requirements: "National Space Agency" ≥ ' : 'Conditions : "Agence Spatiale Nationale" ≥ ') + nextTier.req_space_budget + (isEn ? ' B $ • One-time Launch Cost (1 real month): ' : ' Mds $ • Coût unique (pendant 1 vrai mois) : ') + nextTier.launch_cost + (isEn ? ' B $ • Duration: ' : ' Mds $ • Durée : ') + nextTier.real_days + (isEn ? ' day(s)' : ' jour(s)')
),
h('button', {
onClick: () => startTierProject(nextTier),
style: btn(spaceBudget >= nextTier.req_space_budget ? '#4f46e5' : '#475569')
}, spaceBudget >= nextTier.req_space_budget
? (isEn ? '🚀 Launch Program' : '🚀 Lancer le programme (' + nextTier.real_days + ' j)')
: (isEn ? '🔒 Increase "National Space Agency" budget first' : '🔒 Augmentez "Agence Spatiale Nationale" à ' + nextTier.req_space_budget + ' Mds $'))
),
h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '8px', marginBottom: '12px' } },
SPACE_TIERS.map((t) => {
const done = completedTier >= t.tier;
return h('div', { key: t.tier, style: { ...box, borderColor: done ? '#22c55e' : '#334155', marginBottom: 0, opacity: done ? 1 : 0.7 } },
h('strong', { style: { color: done ? '#4ade80' : '#94a3b8', display: 'block', fontSize: '13px' } }, (done ? '✅ ' : '🔒 ') + (isEn ? t.title_en : t.title_fr)),
h('p', { style: { fontSize: '11px', color: '#cbd5e1', margin: '4px 0 0' } }, isEn ? t.desc_en : t.desc_fr)
);
})
),
h('div', { style: { ...box, borderColor: '#a855f7' } },
h('h4', { style: { marginTop: 0, color: '#d8b4fe' } }, isEn ? '🔭 Deep-Space Scientific Probe (AI Discovery)' : '🔭 Sonde Scientifique Lointaine (Découverte IA)'),
h('select', { value: probeTarget, onChange: (e) => setProbeTarget(e.target.value), style: inp },
h('option', { value: 'Face cachée de la Lune' }, isEn ? 'Far side of the Moon' : 'Face cachée de la Lune'),
h('option', { value: 'Cratère Jezero sur Mars' }, isEn ? 'Jezero Crater on Mars' : 'Cratère Jezero sur Mars'),
h('option', { value: 'Océan sous-glaciaire d’Europe (Jupiter)' }, isEn ? 'Subsurface ocean of Europa (Jupiter)' : 'Océan sous-glaciaire d’Europe (Jupiter)'),
h('option', { value: 'Lacs de méthane de Titan (Saturne)' }, isEn ? 'Methane lakes of Titan (Saturn)' : 'Lacs de méthane de Titan (Saturne)'),
h('option', { value: 'Astéroïde métallique Psyché-16' }, isEn ? 'Metallic asteroid Psyche-16' : 'Astéroïde métallique Psyché-16')
),
h('button', { onClick: launchProbeAI, disabled: loading, style: btn('#9333ea') },
loading ? (isEn ? 'Transmitting data...' : 'Analyse télémétrie IA...') : (isEn ? '🛰️ Launch Probe (7 B $ for 1 month)' : '🛰️ Lancer la sonde (7 Mds $ pendant 1 mois)')
),
(current.space_discoveries || []).map((d) =>
h('div', { key: d.id, style: { marginTop: '8px', padding: '8px', background: '#020617', borderRadius: '6px', border: '1px solid #334155', fontSize: '12px' } },
h('strong', { style: { color: '#38bdf8' } }, '📡 ' + d.target + ' : '),
h('span', null, isEn ? d.text_en : d.text_fr)
)
)
)
);
}
