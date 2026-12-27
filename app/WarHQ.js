'use client';
import React, { useState } from 'react';
import { WAR_REFORMS } from './worldData';

const h = React.createElement;
const TWO_HOURS_MS = 2 * 60 * 60 * 1000;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export default function WarHQ({
  current,
  countries,
  activeIdx,
  setCountries,
  setSubTab,
  triggerElections,
  isEn,
  loading,
  setLoading,
  box,
  inp,
  btn
}) {
  const [warTarget, setWarTarget] = useState('');
  const [annexCount, setAnnexCount] = useState(2);
  const [reparationAmount, setReparationAmount] = useState(10);
  const [opName, setOpName] = useState('');
  const [opTheater, setOpTheater] = useState('Front terrestre');
  const [opTactic, setOpTactic] = useState('Encerclement blindé');
  const [opDetails, setOpDetails] = useState('');

  if (!current) return null;

  const declareWar = (targetName) => {
    if (!targetName || targetName === current.name) return;
    if (current.active_war) {
      alert(isEn ? 'You are already at war!' : 'Vous êtes déjà en guerre !');
      return;
    }
    const initWar = (enemyName) => ({
      enemy: enemyName,
      winner_score: 5,
      collapse_score: 5,
      victory_unlocked: false,
      last_reform_ms: 0,
      enacted_unique: [],
      arsenal: { tanks: 0, jets: 0, drones: 0, air_defense: 0 },
      logs: [{
        id: Date.now(),
        text_fr: '⚔️ Déclaration de guerre officielle ! Les troupes prennent position sur la frontière.',
        text_en: '⚔️ Official declaration of war! Troops take positions on the border.'
      }]
    });
    setCountries(countries.map((c) => {
      if (c.name === current.name) return { ...c, active_war: initWar(targetName) };
      if (c.name === targetName && !c.active_war) return { ...c, active_war: initWar(current.name) };
      return c;
    }));
  };

  const buildWarUnit = (unitKey, costB, milBoost, winBonus, defBonus) => {
    const war = current.active_war;
    if (!war) return;
    const arsenal = { tanks: 0, jets: 0, drones: 0, air_defense: 0, ...(war.arsenal || {}) };
    arsenal[unitKey] = (arsenal[unitKey] || 0) + 1;
    const labels = {
      tanks: isEn ? 'Heavy Tank Division (+1)' : 'Division de Chars Lourds (+1)',
      jets: isEn ? 'Stealth Fighter Squadron (+1)' : 'Escadron de Chasseurs Furtifs (+1)',
      drones: isEn ? 'Drone Swarm Battalion (+1)' : 'Bataillon de Drones Kamikazes (+1)',
      air_defense: isEn ? 'Air Defense Battery (+1)' : 'Batterie Antiaérienne (+1)'
    };
    const newLog = {
      id: Date.now(),
      text_fr: '🏭 Arsenal : ' + labels[unitKey] + ' déployée (-' + costB + ' Mds $, Puissance militaire +' + milBoost + ').',
      text_en: '🏭 Arsenal: ' + labels[unitKey] + ' deployed (-' + costB + ' B $, Military Power +' + milBoost + ').'
    };
    setCountries(countries.map((c, i) => i !== activeIdx ? c : {
      ...c,
      budget_spending: Number(((c.budget_spending || 168) + costB).toFixed(1)),
      military_power: Math.min(100, (c.military_power || 50) + milBoost),
      active_war: {
        ...war,
        arsenal,
        winner_score: Math.min(100, (war.winner_score || 0) + winBonus),
        collapse_score: Math.max(0, (war.collapse_score || 0) - defBonus),
        logs: [newLog, ...(war.logs || [])].slice(0, 25)
      }
    }));
  };

  const launchCustomOperation = async () => {
    const war = current.active_war;
    if (!war || !opName.trim()) {
      alert(isEn ? 'Name your military operation first!' : 'Donnez d’abord un nom à votre opération militaire !');
      return;
    }
    if (Date.now() - (war.last_reform_ms || 0) < TWO_HOURS_MS) {
      const mins = Math.ceil((TWO_HOURS_MS - (Date.now() - (war.last_reform_ms || 0))) / 60000);
      alert(isEn ? ('HQ Cooldown: wait ' + mins + ' min before next major action.') : ('Temps de préparation QG : attendez encore ' + mins + ' min avant la prochaine action majeure.'));
      return;
    }
    const enemy = countries.find((c) => c.name === war.enemy) || { name: war.enemy, military_power: 50 };
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'war_operation',
          payload: { country: current, enemy, opName, theater: opTheater, tactic: opTactic, details: opDetails || opTactic, arsenal: war.arsenal }
        })
      });
      const out = await res.json();
      if (out.error) throw new Error(out.error);

      const phase = (war.winner_score || 0) >= 70 ? 3 : ((war.winner_score || 0) >= 35 ? 2 : 1);
      const rawWin = Number(out.winner_delta || 5);
      const scaledWin = phase === 3 ? Math.round(rawWin * 0.5) : rawWin;
      const netWin = scaledWin - Number(out.enemy_counter_delta || 0);
      const nextWinner = Math.min(100, Math.max(0, (war.winner_score || 0) + netWin));
      const nextCollapse = Math.min(100, Math.max(0, (war.collapse_score || 0) + Number(out.collapse_delta || 4)));

      const logItem = {
        id: Date.now(),
        text_fr: '🎯 [' + opName + ' • ' + opTheater + '] ' + out.report_fr + ' (Bilan front : ' + (netWin >= 0 ? '+' : '') + netWin + ' pts Vainqueur, riposte ennemie -' + (out.enemy_counter_delta || 0) + ' pts)',
        text_en: '🎯 [' + opName + ' • ' + opTheater + '] ' + out.report_en + ' (Front result: ' + (netWin >= 0 ? '+' : '') + netWin + ' Winner pts, enemy counter -' + (out.enemy_counter_delta || 0) + ' pts)'
      };

      setCountries(countries.map((c, i) => i !== activeIdx ? c : {
        ...c,
        budget_spending: Number(((c.budget_spending || 168) + Number(out.cost_b || 6)).toFixed(1)),
        active_war: {
          ...war,
          last_reform_ms: Date.now(),
          winner_score: nextWinner,
          collapse_score: nextCollapse,
          victory_unlocked: nextWinner >= 100,
          logs: [logItem, ...(war.logs || [])].slice(0, 25)
        }
      }));
      setOpName('');
      setOpDetails('');
    } catch (err) {
      alert((isEn ? 'Error: ' : 'Erreur : ') + err.message);
    }
    setLoading(false);
  };

  const enactWarReform = (wRef) => {
    const war = current.active_war;
    if (!war) return;
    if (Date.now() - (war.last_reform_ms || 0) < TWO_HOURS_MS) {
      const mins = Math.ceil((TWO_HOURS_MS - (Date.now() - (war.last_reform_ms || 0))) / 60000);
      alert(isEn ? ('Cooldown active: wait ' + mins + ' minute(s) before enacting another war reform.') : ('Délai de commandement actif : attendez encore ' + mins + ' minute(s) avant de voter une nouvelle réforme de guerre.'));
      return;
    }
    const enactedUnique = war.enacted_unique || [];
    if (wRef.one_time && enactedUnique.includes(wRef.id)) {
      alert(isEn ? 'This structural war law has already been enacted!' : 'Cette loi de guerre exceptionnelle a déjà été promulguée !');
      return;
    }

    const enemy = countries.find((c) => c.name === war.enemy);
    const enemyMil = enemy ? (enemy.military_power || 50) : 50;
    const myMil = current.military_power || 50;
    const phase = (war.winner_score || 0) >= 70 ? 3 : ((war.winner_score || 0) >= 35 ? 2 : 1);
    const costMult = phase === 2 ? 1.3 : (phase === 3 ? 1.6 : 1.0);

    const airDef = war.arsenal?.air_defense || 0;
    const enemyCounter = wRef.winner_delta > 0
      ? Math.max(0, Math.round((enemyMil / 25) + Math.random() * 4 - airDef * 0.8))
      : 0;

    let extraCollapse = 0;
    if (current.gdp_growth < 0.5) extraCollapse += 4;
    if ((current.budget_revenue - current.budget_spending) < -15) extraCollapse += 5;
    if (enemyMil - myMil > 10) extraCollapse += Math.round((enemyMil - myMil) * 0.4);
    if (current.inflation > 5) extraCollapse += 4;
    if ((current.stability ?? 70) < 40) extraCollapse += 5;

    const newRev = Math.max(10, Number(((current.budget_revenue || 160) + wRef.rev_delta).toFixed(1)));
    const actualSpend = Number((wRef.spend_delta * costMult).toFixed(1));
    const newSpend = Math.max(10, Number(((current.budget_spending || 168) + actualSpend).toFixed(1)));
    const newStab = Math.min(100, Math.max(0, Math.round((current.stability ?? 60) + wRef.stab_delta)));
    const newMil = Math.min(100, Math.max(1, (current.military_power || 50) + wRef.mil_delta));

    const scaledWin = phase === 3 ? Math.round(wRef.winner_delta * 0.5) : wRef.winner_delta;
    const netWinDelta = scaledWin - enemyCounter;
    let nextWinner = Math.min(100, Math.max(0, (war.winner_score || 0) + netWinDelta));
    let nextCollapse = Math.min(100, Math.max(0, (war.collapse_score || 0) + wRef.collapse_delta + extraCollapse));

    const battleLog = {
      id: Date.now(),
      text_fr: '📜 [' + wRef.title_fr + '] Phase ' + phase + ' • Progression net : ' + (netWinDelta >= 0 ? '+' : '') + netWinDelta + ' pts (riposte adverse : -' + enemyCounter + ' pts).',
      text_en: '📜 [' + wRef.title_en + '] Phase ' + phase + ' • Net progress: ' + (netWinDelta >= 0 ? '+' : '') + netWinDelta + ' pts (enemy counter: -' + enemyCounter + ' pts).'
    };

    if (nextCollapse >= 100) {
      nextCollapse = 0;
      nextWinner = Math.max(0, nextWinner - 35);
      setCountries(countries.map((c, i) => i !== activeIdx ? c : {
        ...c,
        budget_revenue: newRev,
        budget_spending: newSpend,
        stability: Math.max(10, newStab - 12),
        military_power: newMil,
        last_election_ms: 0,
        active_war: { ...war, last_reform_ms: Date.now(), winner_score: nextWinner, collapse_score: 0, logs: [battleLog, ...(war.logs || [])].slice(0, 25) }
      }));
      alert(isEn
        ? '🔥 COLLAPSE SCORE AT 100%! Popular revolution erupted! Winner Score -35 pts and general elections triggered immediately!'
        : '🔥 SCORE DE CRAQUAGE À 100% ! Une révolution éclate ! Score de Vainqueur -35 pts et élections déclenchées immédiatement !');
      setTimeout(() => triggerElections(), 300);
      return;
    }

    const wonNow = nextWinner >= 100;
    setCountries(countries.map((c, i) => i !== activeIdx ? c : {
...c,
budget_revenue: newRev,
budget_spending: newSpend,
stability: newStab,
military_power: newMil,
active_war: {
...war,
last_reform_ms: Date.now(),
enacted_unique: wRef.one_time ? [...enactedUnique, wRef.id] : enactedUnique,
winner_score: nextWinner,
collapse_score: nextCollapse,
victory_unlocked: wonNow,
logs: [battleLog, ...(war.logs || [])].slice(0, 25)
}
}));
if (wonNow) {
alert(isEn ? '🏆 WINNER SCORE AT 100%! Impose your peace terms now!' : '🏆 SCORE DE VAINQUEUR À 100% ! Imposez vos conditions de paix maintenant !');
}
};
const enforcePeaceTreaty = (mode) => {
const war = current.active_war;
if (!war || !war.victory_unlocked) return;
const enemyName = war.enemy;
const enemy = countries.find((c) => c.name === enemyName);
if (!enemy) return;
const enemyProvs = enemy.provinces || [];
const maxAnnex = enemyProvs.length < 6 ? 2 : 4;
const takeCount = mode === 'ANNEX' ? Math.min(maxAnnex, Math.max(1, Number(annexCount)), enemyProvs.length) : 0;
const takenProvs = enemyProvs.slice(0, takeCount);
const repVal = mode === 'REPARATIONS' ? Math.min(10, Math.max(1, Number(reparationAmount))) : 0;
const threeMonthsMs = Date.now() + 90 * ONE_DAY_MS;
setCountries(countries.map((c) => {
if (c.name === current.name) {
const nextReps = repVal > 0
? [...(c.war_reparations || []), { payer: enemyName, receiver: current.name, amount: repVal, expiresAt: threeMonthsMs }]
: (c.war_reparations || []);
return { ...c, provinces: [...(c.provinces || []), ...takenProvs], war_reparations: nextReps, active_war: null };
}
if (c.name === enemyName) {
const nextReps = repVal > 0
? [...(c.war_reparations || []), { payer: enemyName, receiver: current.name, amount: repVal, expiresAt: threeMonthsMs }]
: (c.war_reparations || []);
return { ...c, provinces: (c.provinces || []).filter((p) => !takenProvs.includes(p)), war_reparations: nextReps, active_war: null };
}
return c;
}));
alert(mode === 'ANNEX'
? (isEn ? ('🏳️ Peace signed! You annexed ' + takenProvs.length + ' province(s) from ' + enemyName + '!') : ('🏳️ Paix signée ! Vous avez annexé ' + takenProvs.length + ' province(s) à ' + enemyName + ' !'))
: (isEn ? ('🏳️ Peace signed! ' + enemyName + ' will pay you ' + repVal + ' B $/month for 3 real months!') : ('🏳️ Paix signée ! ' + enemyName + ' vous versera ' + repVal + ' Mds $/mois pendant 3 vrais mois !'))
);
setSubTab('reformes');
};
if (!current.active_war) {
return h('div', { style: { ...box, borderColor: '#dc2626' } },
h('h3', { style: { marginTop: 0, color: '#f87171' } }, isEn ? '⚔️ Declare War & Invade a Country' : '⚔️ Déclarer la Guerre & Envahir un Pays'),
h('p', { style: { fontSize: '13px', color: '#cbd5e1' } },
isEn
? 'Invading a country opens Military HQ: produce weapons, plan custom AI operations, and enact 12 War Reforms (1 action every 2 hours). Reach 100 Winner Score to annex provinces or demand 3-month war reparations!'
: 'Envahir un pays ouvre votre Quartier Général : produisez des armes, planifiez des opérations IA sur mesure et votez 12 Réformes de Guerre (1 action toutes les 2h). Atteignez 100 pts de Vainqueur pour annexer des provinces ou exiger des réparations sur 3 vrais mois !'
),
countries.length <= 1
? h('p', { style: { color: '#fbbf24' } }, isEn ? 'At least 2 countries must exist on the map to start a war.' : 'Il faut au moins 2 pays sur la carte pour lancer une invasion.')
: h('div', null,
h('select', {
value: warTarget || countries.find((c) => c.name !== current.name)?.name || '',
onChange: (e) => setWarTarget(e.target.value),
style: inp
},
countries.filter((c) => c.name !== current.name).map((c) =>
h('option', { key: c.name, value: c.name }, c.name + ' (Militaire : ' + (c.military_power || 50) + '/100 • ' + (c.provinces?.length || 0) + ' prov.)')
)
),
h('button', {
onClick: () => declareWar(warTarget || countries.find((c) => c.name !== current.name)?.name),
style: btn('#dc2626')
}, isEn ? '⚔️ Launch Invasion Now' : '⚔️ Lancer l’invasion maintenant')
)
);
}
const w = current.active_war;
const phase = (w.winner_score || 0) >= 70 ? 3 : ((w.winner_score || 0) >= 35 ? 2 : 1);
const phaseName = phase === 1
? (isEn ? 'Phase 1/3: Border Skirmishes (Normal costs)' : 'Phase 1/3 : Guerre des Frontières (Coûts normaux)')
: (phase === 2
? (isEn ? 'Phase 2/3: Enemy Territory Breakthrough (+30% operation costs)' : 'Phase 2/3 : Percée en Territoire Ennemi (Coûts +30%)')
: (isEn ? 'Phase 3/3: Siege of Enemy Capital (+60% costs, gains halved!)' : 'Phase 3/3 : Siège de la Capitale Adverse (Coûts +60%, gains divisés par 2 !)'));
const waitMs = Math.max(0, TWO_HOURS_MS - (Date.now() - (w.last_reform_ms || 0)));
const waitMins = Math.ceil(waitMs / 60000);
const ars = w.arsenal || { tanks: 0, jets: 0, drones: 0, air_defense: 0 };
const enemyObj = countries.find((c) => c.name === w.enemy);
const eProvLen = enemyObj?.provinces?.length || 0;
const maxAllowed = eProvLen < 6 ? 2 : 4;
return h('div', null,
h('div', { style: { ...box, borderColor: '#ef4444', background: '#450a0a' } },
h('h3', { style: { marginTop: 0, color: '#fca5a5' } }, (isEn ? '⚔️ WAR HQ — AGAINST: ' : '⚔️ QG DE GUERRE — CONTRE : ') + w.enemy),
h('div', { style: { fontSize: '12px', color: '#fde68a', marginBottom: '8px' } },
(isEn ? 'Daily war attrition: -0.05% Growth, +0.8% Inflation, -0.25% Stock Market' : 'Usure quotidienne de guerre : -0,05% Croissance, +0,8% Inflation, -0,25% Bourse')
),
h('div', { style: { marginBottom: '10px' } },
h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' } },
h('strong', { style: { color: '#4ade80' } }, (isEn ? '🏆 Winner Score: ' : '🏆 Score de Vainqueur : ') + (w.winner_score || 0) + ' / 100'),
h('span', { style: { color: '#bbf7d0' } }, '100 = Victoire')
),
h('div', { style: { width: '100%', height: '10px', background: '#1e293b', borderRadius: '5px', overflow: 'hidden' } },
h('div', { style: { width: (w.winner_score || 0) + '%', height: '100%', background: '#22c55e' } })
)
),
h('div', null,
h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' } },
h('strong', { style: { color: '#fbbf24' } }, (isEn ? '💥 Collapse Score: ' : '💥 Score de Craquage : ') + (w.collapse_score || 0) + ' / 100'),
h('span', { style: { color: '#fde68a' } }, '100 = Révolution & Élections !')
),
h('div', { style: { width: '100%', height: '10px', background: '#1e293b', borderRadius: '5px', overflow: 'hidden' } },
h('div', { style: { width: (w.collapse_score || 0) + '%', height: '100%', background: '#f59e0b' } })
)
)
),
h('div', { style: { ...box, borderColor: '#f59e0b', background: '#1e1b18' } },
h('strong', { style: { color: '#fbbf24', display: 'block', marginBottom: '4px' } }, '🗺️ ' + phaseName),
h('div', { style: { fontSize: '12px', color: '#cbd5e1' } },
waitMs > 0
? (isEn ? ('⏳ HQ Command Cooldown: ' + waitMins + ' min remaining before next reform/operation.') : ('⏳ Temps de commandement QG : ' + waitMins + ' min restantes avant la prochaine réforme/opération.'))
: (isEn ? '✅ High Command ready to launch a reform or operation!' : '✅ État-Major prêt à lancer une réforme ou une opération !')
)
),
w.victory_unlocked && h('div', { style: { ...box, borderColor: '#22c55e', background: '#052e16' } },
h('h3', { style: { marginTop: 0, color: '#4ade80' } }, isEn ? '🏆 TOTAL VICTORY — Impose Your Peace Terms!' : '🏆 VICTOIRE TOTALE — Imposez vos conditions de paix !'),
h('div', { style: { marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid #14532d' } },
h('strong', { style: { display: 'block', marginBottom: '6px' } },
(isEn ? 'Option 1 — Annex Provinces (Max ' : 'Option 1 — Annexion de provinces (Max ') + maxAllowed + (eProvLen < 6 ? ' car adversaire < 6 prov.) :' : ' prov.) :')
),
h('input', { type: 'number', min: 1, max: maxAllowed, value: Math.min(annexCount, maxAllowed), onChange: (e) => setAnnexCount(Number(e.target.value)), style: { ...inp, width: '100px', display: 'inline-block', marginRight: '8px' } }),
h('button', { onClick: () => enforcePeaceTreaty('ANNEX'), style: btn('#16a34a') }, isEn ? 'Annex Provinces & End War' : 'Annexer ces provinces & Signer la paix')
),
h('div', null,
h('strong', { style: { display: 'block', marginBottom: '6px' } }, isEn ? 'Option 2 — War Reparations (Max 10 B $/month for 3 real months):' : 'Option 2 — Réparations de guerre (Max 10 Mds $/mois pendant 3 vrais mois) :'),
h('input', { type: 'number', min: 1, max: 10, value: reparationAmount, onChange: (e) => setReparationAmount(Number(e.target.value)), style: { ...inp, width: '100px', display: 'inline-block', marginRight: '8px' } }),
h('button', { onClick: () => enforcePeaceTreaty('REPARATIONS'), style: btn('#0284c7') }, isEn ? 'Impose Reparations (3 Real Months)' : 'Exiger les réparations (3 vrais mois)')
)
),
h('div', { style: { ...box, borderColor: '#38bdf8' } },
h('h3', { style: { marginTop: 0, color: '#38bdf8' } }, isEn ? '🏭 Military Arsenal & Unit Production' : '🏭 Arsenal Militaire & Production d’Unités'),
h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(210px, 1fr))', gap: '8px' } },
[
{ k: 'tanks', fr: '🛡️ Chars Lourds (' + ars.tanks + ')', en: '🛡️ Heavy Tanks (' + ars.tanks + ')', cost: 5, mil: 2, win: 2, def: 0, desc: '+2 Militaire, +2 Vainqueur (5 Mds $)' },
{ k: 'jets', fr: '✈️ Chasseurs Furtifs (' + ars.jets + ')', en: '✈️ Stealth Jets (' + ars.jets + ')', cost: 8, mil: 3, win: 3, def: 0, desc: '+3 Militaire, +3 Vainqueur (8 Mds $)' },
{ k: 'drones', fr: '🛸 Essaims de Drones (' + ars.drones + ')', en: '🛸 Drone Swarms (' + ars.drones + ')', cost: 4, mil: 1, win: 2, def: 1, desc: '+1 Militaire, +2 Vainqueur (4 Mds $)' },
{ k: 'air_defense', fr: '🚀 Défense Antiaérienne (' + ars.air_defense + ')', en: '🚀 Air Defense (' + ars.air_defense + ')', cost: 6, mil: 2, win: 0, def: 3, desc: 'Réduit ripostes ennemies, -3 Craquage (6 Mds $)' }
].map((u) =>
h('div', { key: u.k, style: { background: '#020617', padding: '8px', borderRadius: '6px', border: '1px solid #334155' } },
h('strong', { style: { color: '#7dd3fc', display: 'block', fontSize: '13px' } }, isEn ? u.en : u.fr),
h('div', { style: { fontSize: '11px', color: '#94a3b8', margin: '4px 0 6px' } }, u.desc),
h('button', { onClick: () => buildWarUnit(u.k, u.cost, u.mil, u.win, u.def), style: btn('#0284c7') }, isEn ? 'Produce' : 'Produire')
)
)
)
),
h('div', { style: { ...box, borderColor: '#a855f7' } },
h('h3', { style: { marginTop: 0, color: '#d8b4fe' } }, isEn ? '🎯 Custom Military Operation Planner (AI)' : '🎯 Planificateur d’Opérations Sur Mesure (IA)'),
h('input', { placeholder: isEn ? 'Operation Code Name (e.g. Operation Iron Storm)...' : 'Nom de code de l’opération (ex: Opération Tempête d’Acier)...', value: opName, onChange: (e) => setOpName(e.target.value), style: inp }),
h('div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } },
h('select', { value: opTheater, onChange: (e) => setOpTheater(e.target.value), style: { ...inp, flex: 1 } },
h('option', { value: 'Front terrestre' }, isEn ? 'Land Front' : 'Front terrestre'),
h('option', { value: 'Supériorité aérienne' }, isEn ? 'Air Superiority' : 'Supériorité aérienne'),
h('option', { value: 'Blocus maritime' }, isEn ? 'Naval Blockade' : 'Blocus maritime'),
h('option', { value: 'Guerre cyber & drones' }, isEn ? 'Cyber & Drone Warfare' : 'Guerre cyber & drones')
),
h('select', { value: opTactic, onChange: (e) => setOpTactic(e.target.value), style: { ...inp, flex: 1 } },
h('option', { value: 'Encerclement blindé' }, isEn ? 'Armored Encirclement' : 'Encerclement blindé'),
h('option', { value: 'Frappes chirurgicales' }, isEn ? 'Surgical Strikes' : 'Frappes chirurgicales'),
h('option', { value: 'Assaut frontal massif' }, isEn ? 'Massive Frontal Assault' : 'Assaut frontal massif'),
h('option', { value: 'Guerre d’usure et sabotage' }, isEn ? 'Attrition & Sabotage' : 'Guerre d’usure et sabotage')
)
),
h('input', { placeholder: isEn ? 'Specific tactical orders (optional)...' : 'Ordres tactiques précis (optionnel)...', value: opDetails, onChange: (e) => setOpDetails(e.target.value), style: inp }),
h('button', { onClick: launchCustomOperation, disabled: loading || waitMs > 0, style: btn(waitMs > 0 ? '#475569' : '#9333ea') },
loading ? (isEn ? 'AI simulating battle...' : 'Simulation bataille IA...') : (isEn ? '🚀 Launch Custom Operation' : '🚀 Lancer l’opération sur mesure')
)
),
(w.logs || []).length > 0 && h('div', { style: { ...box, borderColor: '#475569', maxHeight: '180px', overflowY: 'auto' } },
h('h4', { style: { marginTop: 0, color: '#fbbf24' } }, isEn ? '📡 Live Frontline War Room Feed' : '📡 Journal de Front en Direct'),
(w.logs || []).map((lg) =>
h('div', { key: lg.id, style: { fontSize: '12px', padding: '5px 0', borderBottom: '1px solid #1e293b', color: '#e2e8f0' } }, isEn ? lg.text_en : lg.text_fr)
)
),
h('h3', { style: { color: '#f87171' } }, isEn ? '🎖️ War Reforms Panel (12 Measures)' : '🎖️ Panel des Réformes de Guerre (12 Mesures)'),
h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px' } },
WAR_REFORMS.map((wRef) => {
const alreadyEnacted = wRef.one_time && (w.enacted_unique || []).includes(wRef.id);
return h('div', { key: wRef.id, style: { ...box, borderColor: alreadyEnacted ? '#475569' : '#dc2626', marginBottom: 0, opacity: alreadyEnacted ? 0.65 : 1 } },
h('strong', { style: { color: '#fca5a5', display: 'block', marginBottom: '4px' } }, isEn ? wRef.title_en : wRef.title_fr),
h('p', { style: { fontSize: '12px', color: '#e2e8f0', margin: '0 0 8px' } }, isEn ? wRef.desc_en : wRef.desc_fr),
h('button', {
onClick: () => enactWarReform(wRef),
disabled: alreadyEnacted || waitMs > 0,
style: btn(alreadyEnacted || waitMs > 0 ? '#475569' : '#dc2626')
}, alreadyEnacted ? (isEn ? 'Already enacted' : 'Déjà promulguée') : (isEn ? 'Enact War Measure' : 'Appliquer cette mesure'))
);
})
)
);
}
