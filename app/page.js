'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { DISASTERS, CONTINENTS, SEAS, generateWorldMap24k, REFORMS_200, CRISIS_REFORMS, POLITICAL_REFORMS, WAR_REFORMS } from './worldData';
const h = React.createElement;
const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const ONE_WEEK_MS = 7 * ONE_DAY_MS;
const DILEMMA_INTERVAL_SEC = 600;
const COUNTRY_COLORS = ['#e11d48', '#8b5cf6', '#0284c7', '#d97706', '#db2777', '#4f46e5', '#059669', '#ea580c', '#7c3aed', '#0891b2'];

const MICRO_DILEMMAS = [
  {
    id: 'dil_1',
    title_fr: 'Grève locale des aiguilleurs du rail',
    title_en: 'Local rail traffic controllers strike',
    desc_fr: 'Les syndicats ferroviaires réclament une prime ponctuelle pour éviter 48h de perturbations.',
    desc_en: 'Rail unions demand a one-off bonus to avoid 48 hours of transport disruption.',
    a_fr: 'Accorder la prime (-0,8 Mds $, Stabilité +2)',
    a_en: 'Grant the bonus (-0.8 B $, Stability +2)',
    b_fr: 'Refuser et tenir bon (Croissance -0,05%, Stabilité -2)',
    b_en: 'Refuse and hold firm (Growth -0.05%, Stability -2)',
    effA: { spend: 0.8, rev: 0, gdp: 0, inf: 0.05, unemp: 0, stab: 2 },
    effB: { spend: 0, rev: 0, gdp: -0.05, inf: 0, unemp: 0, stab: -2 }
  },
  {
    id: 'dil_2',
    title_fr: 'Découverte d’un gisement de terres rares',
    title_en: 'Rare earth mineral deposit discovered',
    desc_fr: 'Des géologues ont repéré un petit filon exploitable rapidement.',
    desc_en: 'Geologists found a small deposit that can be extracted quickly.',
    a_fr: 'Accorder les permis (+1,2 Mds $ recettes, Croissance +0,08%, Stabilité -1)',
    a_en: 'Grant permits (+1.2 B $ revenue, Growth +0.08%, Stability -1)',
    b_fr: 'Classer la zone en réserve naturelle (Stabilité +2, Inflation -0,03%)',
    b_en: 'Declare a nature reserve (Stability +2, Inflation -0.03%)',
    effA: { spend: 0, rev: 1.2, gdp: 0.08, inf: 0, unemp: -0.05, stab: -1 },
    effB: { spend: 0.2, rev: 0, gdp: 0, inf: -0.03, unemp: 0, stab: 2 }
  },
  {
    id: 'dil_3',
    title_fr: 'Tension sur les prix des fruits et légumes',
    title_en: 'Spike in fruit and vegetable prices',
    desc_fr: 'Une vague de froid tardive fait grimper les prix sur les marchés locaux.',
    desc_en: 'A late cold snap pushes food prices higher at local markets.',
    a_fr: 'Chèque alimentaire d’urgence (-1,1 Mds $, Inflation -0,08%, Stabilité +2)',
    a_en: 'Emergency food voucher (-1.1 B $, Inflation -0.08%, Stability +2)',
    b_fr: 'Laisser les prix s’ajuster (Inflation +0,12%, Stabilité -2)',
    b_en: 'Let prices adjust naturally (Inflation +0.12%, Stability -2)',
    effA: { spend: 1.1, rev: 0, gdp: 0.02, inf: -0.08, unemp: 0, stab: 2 },
    effB: { spend: 0, rev: 0, gdp: 0, inf: 0.12, unemp: 0, stab: -2 }
  },
  {
    id: 'dil_4',
    title_fr: 'Sommet technologique international',
    title_en: 'International Tech Summit',
    desc_fr: 'Plusieurs start-ups étrangères proposent d’ouvrir un centre de recherche dans votre capitale.',
    desc_en: 'Foreign startups offer to open an R&D hub in your capital city.',
    a_fr: 'Exonération fiscale ciblée (-0,6 Mds $ recettes, Croissance +0,10%, Chômage -0,08%)',
    a_en: 'Targeted tax break (-0.6 B $ revenue, Growth +0.10%, Unemployment -0.08%)',
    b_fr: 'Appliquer le taux normal (+0,5 Mds $ recettes, Croissance +0,02%)',
    b_en: 'Apply standard tax rate (+0.5 B $ revenue, Growth +0.02%)',
    effA: { spend: 0, rev: -0.6, gdp: 0.10, inf: 0, unemp: -0.08, stab: 1 },
    effB: { spend: 0, rev: 0.5, gdp: 0.02, inf: 0, unemp: 0, stab: 0 }
  },
  {
    id: 'dil_5',
    title_fr: 'Panne électrique régionale',
    title_en: 'Regional power grid outage',
    desc_fr: 'Un transformateur vieillissant a privé trois provinces d’électricité pendant 6 heures.',
    desc_en: 'An aging transformer left three provinces without power for 6 hours.',
    a_fr: 'Plan de maintenance immédiat (-1,5 Mds $, Stabilité +2)',
    a_en: 'Immediate maintenance plan (-1.5 B $, Stability +2)',
    b_fr: 'Reporter les travaux à l’an prochain (Croissance -0,05%, Stabilité -2)',
    b_en: 'Postpone repairs to next year (Growth -0.05%, Stability -2)',
    effA: { spend: 1.5, rev: 0, gdp: 0.03, inf: 0, unemp: -0.03, stab: 2 },
    effB: { spend: 0, rev: 0, gdp: -0.05, inf: 0.04, unemp: 0, stab: -2 }
  },
  {
    id: 'dil_6',
    title_fr: 'Boom touristique saisonnier',
    title_en: 'Seasonal tourism boom',
    desc_fr: 'Les réservations hôtelières dépassent toutes les prévisions ce mois-ci.',
    desc_en: 'Hotel bookings exceed all forecasts this month.',
    a_fr: 'Instaurer une petite taxe de séjour (+0,9 Mds $ recettes, Stabilité -1)',
    a_en: 'Introduce a small tourist tax (+0.9 B $ revenue, Stability -1)',
    b_fr: 'Laisser le secteur encaisser (Croissance +0,07%, Chômage -0,06%, Inflation +0,05%)',
    b_en: 'Let businesses keep gains (Growth +0.07%, Unemployment -0.06%, Inflation +0.05%)',
    effA: { spend: 0, rev: 0.9, gdp: 0.02, inf: 0, unemp: -0.02, stab: -1 },
    effB: { spend: 0, rev: 0.2, gdp: 0.07, inf: 0.05, unemp: -0.06, stab: 1 }
  }
];

function getGameCalendar(startMs, isEn) {
  const elapsedMs = Math.max(0, Date.now() - startMs);
  const totalGameMonths = elapsedMs / ONE_WEEK_MS;
  const weekIndex = Math.floor(totalGameMonths);
  const year = Math.floor(totalGameMonths / 12) + 1;
  const month = Math.floor(totalGameMonths % 12) + 1;
  const day = Math.floor((totalGameMonths % 1) * 30) + 1;
  const label = isEn
    ? 'Year ' + year + ' • Month ' + month + ' • Day ' + day
    : 'Année ' + year + ' • Mois ' + month + ' • Jour ' + day;
  const shortLabel = (isEn ? 'Y' : 'A') + year + '-M' + String(month).padStart(2, '0') + '-J' + String(day).padStart(2, '0');
  return { year, month, day, weekIndex, label, shortLabel };
}

function calcRealisticBondRate(worldRate, gdpGrowth, deficitPct, debtGdp) {
  let spread = 0.4;
  if (deficitPct > 0) spread += deficitPct * 0.28;
  else spread += deficitPct * 0.12;
  if (debtGdp > 60) spread += (debtGdp - 60) * 0.015;
  spread -= (gdpGrowth - 2.0) * 0.14;
  return Math.max(0.5, Math.min(18, Number((worldRate + spread).toFixed(2))));
}

function LineChart({ title, unit, data, dataKey, color, isEn, zeroLine }) {
  if (!data || data.length === 0) return null;
  const pts = data.slice(-30);
  const vals = pts.map((d) => Number(d[dataKey] ?? 0));
  let minV = Math.min(...vals);
  let maxV = Math.max(...vals);
  if (zeroLine) {
    minV = Math.min(minV, 0);
    maxV = Math.max(maxV, 0);
  }
  if (minV === maxV) {
    minV -= 1;
    maxV += 1;
  }
  const pad = (maxV - minV) * 0.15;
  minV -= pad;
  maxV += pad;

  const W = 500;
  const H = 150;
  const toX = (i) => (pts.length === 1 ? W / 2 : 36 + (i / (pts.length - 1)) * (W - 52));
  const toY = (v) => H - 22 - ((v - minV) / (maxV - minV)) * (H - 38);

  const pathD = pts.map((d, i) => (i === 0 ? 'M ' : 'L ') + toX(i).toFixed(1) + ' ' + toY(Number(d[dataKey] ?? 0)).toFixed(1)).join(' ');
  const latest = vals[vals.length - 1];
  const first = vals[0];
  const delta = Number((latest - first).toFixed(2));

  return h('div', { style: { background: '#0f172a', padding: '12px', borderRadius: '8px', border: '1px solid #334155', marginBottom: '12px' } },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' } },
      h('strong', { style: { color } }, title),
      h('span', { style: { fontSize: '13px', color: '#e2e8f0' } },
        (isEn ? 'Current: ' : 'Actuel : '),
        h('strong', null, latest + ' ' + unit),
        ' (',
        h('span', { style: { color: delta >= 0 ? '#4ade80' : '#f87171' } }, (delta >= 0 ? '+' : '') + delta + ' ' + unit),
        ')'
      )
    ),
    h('svg', { viewBox: '0 0 ' + W + ' ' + H, style: { width: '100%', height: '150px', display: 'block', background: '#020617', borderRadius: '6px' } },
      zeroLine && h('line', { x1: 36, y1: toY(0), x2: W - 16, y2: toY(0), stroke: '#475569', strokeDasharray: '4 4', strokeWidth: '1' }),
      h('line', { x1: 36, y1: 14, x2: 36, y2: H - 22, stroke: '#334155', strokeWidth: '1' }),
      h('line', { x1: 36, y1: H - 22, x2: W - 16, y2: H - 22, stroke: '#334155', strokeWidth: '1' }),
      h('text', { x: 4, y: 18, fill: '#94a3b8', fontSize: '10' }, maxV.toFixed(1)),
      h('text', { x: 4, y: H - 22, fill: '#94a3b8', fontSize: '10' }, minV.toFixed(1)),
      h('text', { x: 36, y: H - 6, fill: '#94a3b8', fontSize: '10' }, pts[0].label),
      pts.length > 1 && h('text', { x: W - 75, y: H - 6, fill: '#94a3b8', fontSize: '10' }, pts[pts.length - 1].label),
      h('path', { d: pathD, fill: 'none', stroke: color, strokeWidth: '2.5', strokeLinecap: 'round', strokeLinejoin: 'round' }),
      pts.map((d, i) =>
        h('circle', { key: i, cx: toX(i), cy: toY(Number(d[dataKey] ?? 0)), r: 3.5, fill: color },
          h('title', null, d.label + ' : ' + d[dataKey] + ' ' + unit)
        )
      )
    )
  );
}

export default function EcoNationApp() {
  const ADMIN_CODE = 'codeeconation';
  const [lang, setLang] = useState('fr');
  const isEn = lang === 'en';
  const [tab, setTab] = useState('accueil');
  const [subTab, setSubTab] = useState('reformes');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [realTime, setRealTime] = useState('');
  const [openReqId, setOpenReqId] = useState(null);
  const [gameStartMs, setGameStartMs] = useState(() => Date.now());

  const [dilemmaTimer, setDilemmaTimer] = useState(DILEMMA_INTERVAL_SEC);
  const [activeDilemma, setActiveDilemma] = useState(null);
  const [dailyNotice, setDailyNotice] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tariffTarget, setTariffTarget] = useState('');
  const [tariffRateInput, setTariffRateInput] = useState(5);
  const [warTarget, setWarTarget] = useState('');
  const [annexCount, setAnnexCount] = useState(2);
  const [reparationAmount, setReparationAmount] = useState(10);

  useEffect(() => {
const tick = () => setRealTime(new Date().toLocaleString(isEn ? 'en-US' : 'fr-FR', { dateStyle: 'full', timeStyle: 'short' }));
tick();
const t = setInterval(tick, 30000);
return () => clearInterval(t);
}, [isEn]);
const gameCal = useMemo(() => getGameCalendar(gameStartMs, isEn), [gameStartMs, realTime, isEn]);
const allProvinces = useMemo(() => generateWorldMap24k(), []);
const provByName = useMemo(() => {
const m = {};
allProvinces.forEach((p) => { m[p.name] = p; });
return m;
}, [allProvinces]);
const [mapZoom, setMapZoom] = useState('WORLD');
const [provSearch, setProvSearch] = useState('');
const [selectedProvs, setSelectedProvs] = useState([]);
const [world, setWorld] = useState({
central_bank_rate: 3.5,
disaster_id: 'none',
disaster_label_fr: 'Aucune catastrophe',
disaster_effects_fr: 'Aucun impact négatif.',
disaster_duration: 0,
world_trade_delta: 0,
bubble_active: false,
crisis_active: false
});
const [adminRateInput, setAdminRateInput] = useState(3.5);
const [selDisId, setSelDisId] = useState('none');
const [selDur, setSelDur] = useState(3);
const [pending, setPending] = useState([]);
const [countries, setCountries] = useState([]);
const [deletedCountries, setDeletedCountries] = useState([]);
const [activeIdx, setActiveIdx] = useState(0);
const [refCat, setRefCat] = useState('ALL');
const [refQuery, setRefQuery] = useState('');
const [selRefId, setSelRefId] = useState(REFORMS_200[0]?.id || 'REF-001');
const [sliderVal, setSliderVal] = useState(REFORMS_200[0]?.defaultValue ?? 64);
const [reforms, setReforms] = useState([]);
const [messages, setMessages] = useState([]);
const [msgTo, setMsgTo] = useState('Canal Mondial');
const [msgBody, setMsgBody] = useState('');
const [missions, setMissions] = useState([]);
const [mType, setMType] = useState('Expédition spatiale');
const [mDetails, setMDetails] = useState('');
const [weeklyNews, setWeeklyNews] = useState({});
const [loading, setLoading] = useState(false);
const [form, setForm] = useState({
country_name: '',
capital: '',
regime: '',
requested_gdp: '',
official_language: '',
economy_text: '',
people_and_neighbors_lore: '',
history_text: ''
});
useEffect(() => {
const s = localStorage.getItem('econation_v14') || localStorage.getItem('econation_v13') || localStorage.getItem('econation_v12');
if (s) {
const p = JSON.parse(s);
if (p.gameStartMs) setGameStartMs(p.gameStartMs);
if (p.world) {
setWorld(p.world);
if (typeof p.world.central_bank_rate === 'number') setAdminRateInput(p.world.central_bank_rate);
}
if (p.countries) setCountries(p.countries);
if (p.deletedCountries) setDeletedCountries(p.deletedCountries);
if (p.pending) setPending(p.pending);
if (p.reforms) setReforms(p.reforms);
if (p.messages) setMessages(p.messages);
if (p.missions) setMissions(p.missions);
if (p.weeklyNews) setWeeklyNews(p.weeklyNews);
}
}, []);
useEffect(() => {
localStorage.setItem('econation_v14', JSON.stringify({ gameStartMs, world, countries, deletedCountries, pending, reforms, messages, missions, weeklyNews }));
}, [gameStartMs, world, countries, deletedCountries, pending, reforms, messages, missions, weeklyNews]);
const current = countries[activeIdx] || countries[0];
const ownedProvMap = useMemo(() => {
const map = {};
countries.forEach((c, idx) => {
const col = c.color || COUNTRY_COLORS[idx % COUNTRY_COLORS.length];
(c.provinces || []).forEach((pName) => {
map[pName] = { countryName: c.name, color: col };
});
});
return map;
}, [countries]);
const countryCapitals = useMemo(() => {
return countries.map((c, idx) => {
const coords = (c.provinces || []).map((pName) => provByName[pName]).filter(Boolean);
if (coords.length === 0) return null;
const avgX = coords.reduce((sum, p) => sum + p.x + p.w / 2, 0) / coords.length;
const avgY = coords.reduce((sum, p) => sum + p.y + p.h / 2, 0) / coords.length;
return {
countryName: c.name,
capitalName: c.capital || (c.name + ' City'),
color: c.color || COUNTRY_COLORS[idx % COUNTRY_COLORS.length],
x: Number(avgX.toFixed(2)),
y: Number(avgY.toFixed(2))
};
}).filter(Boolean);
}, [countries, provByName]);
useEffect(() => {
const ref = REFORMS_200.find((r) => r.id === selRefId) || REFORMS_200[0];
if (ref) {
setSliderVal(current?.reform_levels?.[ref.id] ?? ref.defaultValue);
}
}, [activeIdx, current?.name]);
useEffect(() => {
if (!current || activeDilemma) return;
const timer = setInterval(() => {
setDilemmaTimer((prev) => {
if (prev <= 1) {
const pick = MICRO_DILEMMAS[Math.floor(Math.random() * MICRO_DILEMMAS.length)];
setActiveDilemma(pick);
return DILEMMA_INTERVAL_SEC;
}
return prev - 1;
});
}, 1000);
return () => clearInterval(timer);
}, [current?.name, activeDilemma]);
const runDailyTick = (daysPassed = 1, isManualTest = false) => {
if (countries.length === 0) return;
const cal = getGameCalendar(gameStartMs, isEn);
setCountries((prevCountries) => prevCountries.map((c) => {
const rev = c.budget_revenue || 160;
const spend = c.budget_spending || 168;
const gdp = c.gdp_billions || 450;
const debt = c.debt_gdp || 55;
const oldBalance = rev - spend;
const oldDeficitPct = Number(((-oldBalance / gdp) * 100).toFixed(2));
const isRevolting = (c.stability ?? 70) < 15;
const isAuthoritarian = (c.authoritarian_level || 0) > 0;
const revoltFactor = isRevolting ? (isAuthoritarian ? 2 : 1) : 0;
const targetGrowth = (world.crisis_active ? -2.5 : 2.2) - (world.central_bank_rate - 3.5) * 0.22;
const growthReversion = (targetGrowth - c.gdp_growth) * 0.12 * daysPassed;
const newGrowth = Math.max(-15, Math.min(14, Number((c.gdp_growth + growthReversion - revoltFactor * 1.0 * daysPassed + (Math.random() - 0.5) * 0.08).toFixed(2))));
const targetInf = (world.crisis_active ? -0.5 : 2.0) + (newGrowth - 2.0) * 0.25 - (world.central_bank_rate - 3.5) * 0.25;
const infReversion = (targetInf - c.inflation) * 0.14 * daysPassed;
const revoltInfHit = (isRevolting && isAuthoritarian) ? 1.5 * daysPassed : 0;
const newInf = Math.max(-4, Math.min(30, Number((c.inflation + infReversion + revoltInfHit + (Math.random() - 0.5) * 0.08).toFixed(2))));
const targetUnemp = Math.max(2, Math.min(28, 6.2 - (newGrowth - 2.0) * 0.55 + (world.central_bank_rate - 3.5) * 0.18));
const unempReversion = (targetUnemp - c.unemployment) * 0.10 * daysPassed;
const revoltUnempHit = (isRevolting && isAuthoritarian) ? 1.5 * daysPassed : 0;
const newUnemp = Math.max(1.5, Math.min(35, Number((c.unemployment + unempReversion + revoltUnempHit + (Math.random() - 0.5) * 0.06).toFixed(2))));
const newRate = calcRealisticBondRate(world.central_bank_rate, newGrowth, oldDeficitPct, debt);
const debtCostFactor = c.debt_cost_multiplier || 1.0;
const dailyInterestCost = Number(((debt / 100) * gdp * (newRate / 100) * debtCostFactor * (0.0056 * daysPassed)).toFixed(2));
const growthDiff = Number((newGrowth - c.gdp_growth).toFixed(2));
      const growthRevDelta = growthDiff >= 0 ? growthDiff * 4 : growthDiff * 3;
      const newRev = Math.max(10, Number((rev + growthRevDelta).toFixed(1)));
const revoltDeficitHit = (isRevolting && isAuthoritarian) ? 12 * daysPassed : 0;
const newSpend = Number((spend + dailyInterestCost + revoltDeficitHit).toFixed(1));
const newBalance = Number((newRev - newSpend).toFixed(1));
const newDebt = Math.max(0, Math.min(300, Number((debt - (newBalance / gdp) * 8 * daysPassed).toFixed(2))));
  const newGdp = Math.max(10, Number((gdp * (1 + (newGrowth / 100) * (daysPassed / 90))).toFixed(2)));
const curStock = c.stock_index || 1000;
const bubbleGain = c.bubble_gain || 0;
let stockDelta = 0;
if (world.bubble_active) {
stockDelta = Number((curStock * (0.025 + Math.random() * 0.02) * daysPassed).toFixed(1));
} else if (!c.in_crisis) {
stockDelta = Number((curStock * ((newGrowth - 1.5) * 0.004 + (Math.random() - 0.48) * 0.006) * daysPassed).toFixed(1));
}
const newStock = Math.max(100, Number((curStock + stockDelta).toFixed(1)));
const newBubbleGain = world.bubble_active ? Number((bubbleGain + Math.max(0, stockDelta)).toFixed(1)) : bubbleGain;
const isNewWeek = c.chart_week_index !== undefined && c.chart_week_index !== cal.weekIndex;
const baseHistory = (!isNewWeek && Array.isArray(c.macro_history) && c.macro_history.length > 0) ? c.macro_history : [];
const baseStockHistory = (!isNewWeek && Array.isArray(c.stock_history) && c.stock_history.length > 0) ? c.stock_history : [];
const ptLabel = isManualTest ? cal.shortLabel + '+' + baseHistory.length : cal.shortLabel;
const newPoint = {
label: ptLabel,
year: cal.year,
gdp_growth: newGrowth,
inflation: newInf,
unemployment: newUnemp,
deficit: newBalance,
debt_gdp: newDebt
};
const newStockPoint = { label: ptLabel, stock: newStock };
return {
...c,
last_daily_tick: Date.now(),
chart_week_index: cal.weekIndex,
budget_revenue: newRev,
budget_revenue: newRev,
        budget_spending: newSpend,
        gdp_billions: newGdp,
        gdp_growth: newGrowth,
inflation: newInf,
unemployment: newUnemp,
debt_gdp: newDebt,
bond_rate: newRate,
stock_index: newStock,
bubble_gain: newBubbleGain,
macro_history: [...baseHistory, newPoint],
stock_history: [...baseStockHistory, newStockPoint]
};
}));
if (!isManualTest) {
setDailyNotice(isEn
? ('📅 Daily update (+' + daysPassed + ' real day): Charts, sovereign rates and stock markets updated!')
: ('📅 Actualisation quotidienne (+' + daysPassed + ' jour réel) : Graphiques, taux d’emprunt et bourses mis à jour !'));
}
};
useEffect(() => {
if (!current) return;
const cal = getGameCalendar(gameStartMs, isEn);
const lastTick = current.last_daily_tick || 0;
const elapsedDays = Math.floor((Date.now() - lastTick) / ONE_DAY_MS);
const isNewWeek = current.chart_week_index !== undefined && current.chart_week_index !== cal.weekIndex;
if (lastTick === 0 || isNewWeek) {
const rev = current.budget_revenue || 160;
const spend = current.budget_spending || 168;
const stock = current.stock_index || 1000;
setCountries((prev) => prev.map((c, idx) => idx !== activeIdx ? c : {
...c,
last_daily_tick: Date.now(),
chart_week_index: cal.weekIndex,
stock_index: stock,
macro_history: [{
label: cal.shortLabel,
year: cal.year,
gdp_growth: c.gdp_growth,
inflation: c.inflation,
unemployment: c.unemployment,
deficit: Number((rev - spend).toFixed(1)),
debt_gdp: c.debt_gdp || 55
}],
stock_history: [{ label: cal.shortLabel, stock }]
}));
} else if (elapsedDays >= 1) {
runDailyTick(Math.min(elapsedDays, 14), false);
}
}, [current?.name]);
const resolveMicroDilemma = (choiceKey) => {
if (!activeDilemma || !current) return;
const eff = choiceKey === 'A' ? activeDilemma.effA : activeDilemma.effB;
const cal = getGameCalendar(gameStartMs, isEn);
setCountries(countries.map((c, i) => {
if (i !== activeIdx) return c;
const newRev = Math.max(10, Number(((c.budget_revenue || 160) + eff.rev).toFixed(1)));
const newSpend = Math.max(10, Number(((c.budget_spending || 168) + eff.spend).toFixed(1)));
const newGrowth = Number((c.gdp_growth + eff.gdp).toFixed(2));
const newInf = Math.max(-4, Number((c.inflation + eff.inf).toFixed(2)));
const newUnemp = Math.max(0.5, Number((c.unemployment + eff.unemp).toFixed(2)));
const newStab = Math.min(100, Math.max(0, Math.round(c.stability + eff.stab)));
const hist = Array.isArray(c.macro_history) ? [...c.macro_history] : [];
if (hist.length > 0) {
hist[hist.length - 1] = {
...hist[hist.length - 1],
label: cal.shortLabel,
gdp_growth: newGrowth,
inflation: newInf,
unemployment: newUnemp,
deficit: Number((newRev - newSpend).toFixed(1))
};
}
return { ...c, budget_revenue: newRev, budget_spending: newSpend, gdp_growth: newGrowth, inflation: newInf, unemployment: newUnemp, stability: newStab, macro_history: hist };
}));
setActiveDilemma(null);
setDilemmaTimer(DILEMMA_INTERVAL_SEC);
};
useEffect(() => {
if (tab !== 'journal' || !current || loading) return;
const list = Array.isArray(weeklyNews[current.name])
? weeklyNews[current.name]
: (weeklyNews[current.name] ? [weeklyNews[current.name]] : []);
if (list.length === 0 || (Date.now() - list[0].timestamp) >= ONE_WEEK_MS) {
buildNews(false);
}
}, [tab, current?.name]);
const activeReformObj = useMemo(() => REFORMS_200.find((r) => r.id === selRefId) || REFORMS_200[0], [selRefId]);
const selectReformItem = (r) => {
setSelRefId(r.id);
const savedVal = current?.reform_levels?.[r.id] ?? r.defaultValue;
setSliderVal(savedVal);
};
const filteredReforms = useMemo(() => {
const q = refQuery.trim().toLowerCase();
return REFORMS_200.filter((r) => {
const title = isEn ? r.title_en : r.title_fr;
return (refCat === 'ALL' || r.category_fr === refCat) && (!q || title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q));
});
}, [refCat, refQuery, isEn]);
const reformCategories = useMemo(() => {
const map = new Map();
REFORMS_200.forEach((r) => {
if (!map.has(r.category_fr)) {
map.set(r.category_fr, { key: r.category_fr, label: isEn ? r.category_en : r.category_fr });
}
});
return [{ key: 'ALL', label: (isEn ? 'All (' : 'Toutes (') + REFORMS_200.length + ')' }, ...Array.from(map.values())];
}, [isEn]);
const calcBudgetImpact = (ref, val) => {
const prevVal = current?.reform_levels?.[ref.id] ?? ref.defaultValue;
const diff = val - prevVal;
const revDelta = Number((diff * ref.revPerUnit).toFixed(1));
const spendDelta = Number((diff * ref.spendPerUnit).toFixed(1));
const netDelta = Number((revDelta - spendDelta).toFixed(1));
return { revDelta, spendDelta, netDelta, diff, prevVal };
};
const calcStockImpactFromReform = (ref, diff, netBudgetDelta) => {
const titleLow = (ref.title_fr || '').toLowerCase();
let pct = 0;
if (titleLow.includes('sociétés') || titleLow.includes('pme') || titleLow.includes('production') || titleLow.includes('dividendes') || titleLow.includes('transactions financières')) {
pct = -diff * 0.85;
} else if (titleLow.includes('investissement') || titleLow.includes('ia') || titleLow.includes('semi-conducteurs') || titleLow.includes('robotisation') || titleLow.includes('spatiale') || titleLow.includes('tgv')) {
pct = diff * 0.25;
} else if (titleLow.includes('tva') || titleLow.includes('riches') || titleLow.includes('moyennes') || titleLow.includes('fortune')) {
pct = -diff * 0.22;
} else {
pct = netBudgetDelta * 0.05;
}
return Math.max(-18, Math.min(18, Number(pct.toFixed(2))));
};
const toggleProvince = (provName) => {
if (ownedProvMap[provName]) {
alert(isEn
? ('This province already belongs to ' + ownedProvMap[provName].countryName + ' and cannot be claimed!')
: ('Cette province appartient déjà à ' + ownedProvMap[provName].countryName + ' et ne peut pas être récupérée !'));
return;
}
if (selectedProvs.includes(provName)) {
setSelectedProvs(selectedProvs.filter((p) => p !== provName));
} else {
setSelectedProvs([...selectedProvs, provName]);
}
};
const zoomBox = useMemo(() => {
if (mapZoom === 'Ameria Nord') return { x: 1, y: 7, w: 37, h: 42 };
if (mapZoom === 'Ameria Sud') return { x: 14, y: 46, w: 28, h: 45 };
if (mapZoom === 'Europa') return { x: 36, y: 7, w: 28, h: 33 };
if (mapZoom === 'Afriqua') return { x: 36, y: 37, w: 32, h: 47 };
if (mapZoom === 'Asiana') return { x: 58, y: 7, w: 42, h: 50 };
if (mapZoom === 'Oceania') return { x: 67, y: 55, w: 33, h: 34 };
return { x: 0, y: 4, w: 100, h: 90 };
}, [mapZoom]);
const visibleMapProvs = useMemo(() => {
const q = provSearch.trim().toLowerCase();
const inBox = allProvinces.filter((p) => {
const owner = ownedProvMap[p.name]?.countryName || '';
return p.x >= zoomBox.x && p.x <= zoomBox.x + zoomBox.w && p.y >= zoomBox.y && p.y <= zoomBox.y + zoomBox.h &&
(!q || p.name.toLowerCase().includes(q) || p.name_en.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || owner.toLowerCase().includes(q));
});
return inBox.slice(0, 2500);
}, [allProvinces, zoomBox, provSearch, ownedProvMap]);
const applyAdminCentralRate = () => {
const newR = Number(adminRateInput);
const oldR = Number(world.central_bank_rate);
const diff = newR - oldR;
setWorld({ ...world, central_bank_rate: newR });
if (diff !== 0 && countries.length > 0) {
const cal = getGameCalendar(gameStartMs, isEn);
setCountries((prev) => prev.map((c) => {
const newInf = Math.max(-4, Number((c.inflation - diff * 0.45).toFixed(2)));
const newGrowth = Number((c.gdp_growth - diff * 0.35).toFixed(2));
const newUnemp = Math.max(1, Number((c.unemployment + diff * 0.25).toFixed(2)));
const gdp = c.gdp_billions || 450;
const defPct = Number((((c.budget_spending - c.budget_revenue) / gdp) * 100).toFixed(2));
const newBond = calcRealisticBondRate(newR, newGrowth, defPct, c.debt_gdp || 55);
const stockPctChange = -Math.sign(diff) * Math.min(0.12, (Math.pow(Math.abs(diff), 0.78) * 0.01));
        const newStock = Math.max(100, Number(((c.stock_index || 1000) * (1 + stockPctChange)).toFixed(1)));
const hist = Array.isArray(c.macro_history) ? [...c.macro_history] : [];
if (hist.length > 0) {
hist[hist.length - 1] = { ...hist[hist.length - 1], label: cal.shortLabel, gdp_growth: newGrowth, inflation: newInf, unemployment: newUnemp };
}
const sh = Array.isArray(c.stock_history) ? [...c.stock_history] : [];
sh.push({ label: cal.shortLabel, stock: newStock });
return { ...c, inflation: newInf, gdp_growth: newGrowth, unemployment: newUnemp, bond_rate: newBond, stock_index: newStock, macro_history: hist, stock_history: sh };
}));
}
alert(isEn
? ('Central Bank rate set to ' + newR + '%! Global inflation, growth, unemployment and stock markets reacted immediately.')
: ('Taux directeur mondial fixé à ' + newR + '% ! L’inflation, la croissance, le chômage et les bourses de tous les pays ont réagi immédiatement.'));
};
const triggerBubble = () => {
const cal = getGameCalendar(gameStartMs, isEn);
setWorld({ ...world, bubble_active: true, crisis_active: false });
setCountries((prev) => prev.map((c) => {
const curStock = c.stock_index || 1000;
const boost = Number((curStock * 0.18).toFixed(1));
const newStock = Number((curStock + boost).toFixed(1));
const sh = Array.isArray(c.stock_history) ? [...c.stock_history] : [];
sh.push({ label: cal.shortLabel, stock: newStock });
return { ...c, stock_index: newStock, bubble_gain: Number(((c.bubble_gain || 0) + boost).toFixed(1)), stock_history: sh };
}));
alert(isEn
? '🫧 Speculative Bubble triggered! All national stock markets surged (+18%).'
: '🫧 Bulle financière déclenchée ! Toutes les bourses nationales flambent (+18%).');
};
const burstBubbleCrash = () => {
const cal = getGameCalendar(gameStartMs, isEn);
setWorld({
...world,
bubble_active: false,
crisis_active: true,
disaster_id: 'crash',
disaster_label_fr: 'Krach financier mondial (Éclatement de la bulle)',
disaster_effects_fr: 'Croissance -6%, Inflation -4%, Coût de la dette +10%, Bourses effondrées.'
});
setCountries((prev) => prev.map((c) => {
const curStock = c.stock_index || 1000;
const bubbleGain = c.bubble_gain || 0;
const baseWithoutBubble = Math.max(200, curStock - bubbleGain);
const newStock = Math.max(100, Number((baseWithoutBubble * 0.85).toFixed(1)));
const newGrowth = Number((c.gdp_growth - 6.0).toFixed(2));
const newInf = Number((c.inflation - 4.0).toFixed(2));
const newUnemp = Number((c.unemployment + 2.8).toFixed(2));
const newDebtMult = Number(((c.debt_cost_multiplier || 1.0) * 1.10).toFixed(3));
const sh = Array.isArray(c.stock_history) ? [...c.stock_history] : [];
sh.push({ label: cal.shortLabel, stock: newStock });
const hist = Array.isArray(c.macro_history) ? [...c.macro_history] : [];
hist.push({
label: cal.shortLabel,
year: cal.year,
gdp_growth: newGrowth,
inflation: newInf,
unemployment: newUnemp,
deficit: Number(((c.budget_revenue || 160) - (c.budget_spending || 168)).toFixed(1)),
debt_gdp: c.debt_gdp || 55
});
return { ...c, in_crisis: true, stock_index: newStock, bubble_gain: 0, gdp_growth: newGrowth, inflation: newInf, unemployment: newUnemp, debt_cost_multiplier: newDebtMult, stock_history: sh, macro_history: hist };
}));
alert(isEn
? '💥 THE BUBBLE BURST! Stock exchanges lost all bubble gains + 15%, global growth -6%, inflation -4%, debt cost +10%. 6 emergency crisis reforms unlocked!'
: '💥 ÉCLATEMENT DE LA BULLE ! Les bourses perdent tous les gains de la bulle + 15%, croissance -6%, inflation -4%, coût de la dette +10%. Les 6 réformes de crise sont débloquées !');
};
const endGlobalCrisis = () => {
const cal = getGameCalendar(gameStartMs, isEn);
setWorld({
...world,
crisis_active: false,
bubble_active: false,
disaster_id: 'none',
disaster_label_fr: 'Aucune catastrophe',
disaster_effects_fr: 'Reprise économique mondiale.'
});
setCountries((prev) => prev.map((c) => {
const newGrowth = Number((c.gdp_growth + 5.0).toFixed(2));
const newStock = Number(((c.stock_index || 800) * 1.16).toFixed(1));
const sh = Array.isArray(c.stock_history) ? [...c.stock_history] : [];
sh.push({ label: cal.shortLabel, stock: newStock });
const hist = Array.isArray(c.macro_history) ? [...c.macro_history] : [];
hist.push({
label: cal.shortLabel,
year: cal.year,
gdp_growth: newGrowth,
inflation: c.inflation,
unemployment: Math.max(1.5, Number((c.unemployment - 1.5).toFixed(2))),
deficit: Number(((c.budget_revenue || 160) - (c.budget_spending || 168)).toFixed(1)),
debt_gdp: c.debt_gdp || 55
});
return { ...c, in_crisis: false, debt_cost_multiplier: 1.0, gdp_growth: newGrowth, stock_index: newStock, stock_history: sh, macro_history: hist };
}));
alert(isEn
? '🌤️ Global crisis ended by Admins! Growth +5% and stock markets rebounding across all countries.'
: '🌤️ Fin de la crise mondiale décrétée par les Admins ! Croissance +5% et reprise des bourses dans tous les pays.');
};
const triggerDisaster = () => {
const d = DISASTERS.find((x) => x.id === selDisId) || DISASTERS[0];
const dur = d.id === 'none' ? 0 : selDur;
setWorld({ ...world, disaster_id: d.id, disaster_label_fr: d.fr, disaster_effects_fr: d.eff_fr, disaster_duration: dur, world_trade_delta: d.trade });
if (d.id !== 'none') {
setCountries(countries.map((c) => ({ ...c, gdp_growth: Number((c.gdp_growth + d.gdp).toFixed(2)), inflation: Number((c.inflation + d.inf).toFixed(2)) })));
}
alert(isEn ? 'Decision saved and sent to AI.' : 'Décision enregistrée et transmise à l’IA.');
};
const sendCountryReq = (e) => {
e.preventDefault();
const validProvs = selectedProvs.filter((p) => !ownedProvMap[p]);
if (validProvs.length === 0) {
alert(isEn ? 'Click on at least one free province on the World Map before submitting your request!' : 'Cliquez sur au moins une province libre sur la carte du monde avant d’envoyer votre demande !');
return;
}
const item = { id: Date.now(), ...form, requested_provinces: validProvs };
setPending([...pending, item]);
setForm({ country_name: '', capital: '', regime: '', requested_gdp: '', official_language: '', economy_text: '', people_and_neighbors_lore: '', history_text: '' });
setSelectedProvs([]);
alert(isEn ? ('Request sent to Admins with your ' + item.requested_provinces.length + ' province(s)!') : ('Demande envoyée aux Admins avec vos ' + item.requested_provinces.length + ' province(s) !'));
};
const approveCountry = async (item) => {
const freeProvs = (item.requested_provinces || []).filter((p) => !ownedProvMap[p]);
if (freeProvs.length === 0) {
alert(isEn ? 'All provinces in this request have already been claimed by another country!' : 'Toutes les provinces de cette demande ont déjà été prises par un autre pays !');
setPending(pending.filter((r) => r.id !== item.id));
return;
}
setLoading(true);
try {
const payloadItem = { ...item, requested_provinces: freeProvs };
const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'generate_country', payload: payloadItem }) });
const data = await res.json();
if (data.error) throw new Error(data.error);
const cal = getGameCalendar(gameStartMs, isEn);
const rev = data.budget_revenue || 160;
const spend = data.budget_spending || 168;
const gdp = data.gdp_billions || 450;
const defPct = Number((((spend - rev) / gdp) * 100).toFixed(2));
const realisticRate = calcRealisticBondRate(world.central_bank_rate, data.gdp_growth || 2.0, defPct, data.debt_gdp || 55);
const countryColor = COUNTRY_COLORS[countries.length % COUNTRY_COLORS.length];
const newCountry = {
name: item.country_name,
capital: item.capital || (item.country_name + ' City'),
regime: item.regime,
provinces: freeProvs,
language: item.official_language,
color: countryColor,
...data,
bond_rate: realisticRate,
stock_index: 1000,
bubble_gain: 0,
authoritarian_level: 0,
has_majority: true,
last_election_ms: 0,
election_result: null,
in_crisis: world.crisis_active || false,
debt_cost_multiplier: world.crisis_active ? 1.1 : 1.0,
last_daily_tick: Date.now(),
chart_week_index: cal.weekIndex,
macro_history: [{
label: cal.shortLabel,
year: cal.year,
gdp_growth: data.gdp_growth,
inflation: data.inflation,
unemployment: data.unemployment,
deficit: Number((rev - spend).toFixed(1)),
debt_gdp: data.debt_gdp || 55
}],
stock_history: [{ label: cal.shortLabel, stock: 1000 }]
};
setCountries([...countries, newCountry]);
setPending(pending.filter((r) => r.id !== item.id));
setSelectedProvs((prev) => prev.filter((p) => !freeProvs.includes(p)));
setActiveIdx(countries.length);
setTab('pays');
} catch (err) {
alert((isEn ? 'Error: ' : 'Erreur : ') + err.message);
}
setLoading(false);
};
const enactSliderReform = async () => {
 if (!current || !activeReformObj) return;
const impact = calcBudgetImpact(activeReformObj, sliderVal);
if (impact.diff === 0) {
  alert(isEn ? 'This reform is already set to this value! Move the slider first.' : 'Cette réforme est déjà fixée à cette valeur ! Déplacez le curseur avant de valider.');
  return;
}
if (current.has_majority === false) {
  const opp = (current.opposition_leaning || current.election_results?.opposition_leaning || 'DROITE').toUpperCase();
  const isRightLaw = (impact.revDelta < 0 || impact.spendDelta < 0);
  const isLeftLaw = (impact.revDelta > 0 || impact.spendDelta > 0);
  if ((opp === 'GAUCHE' && isRightLaw) || (opp === 'DROITE' && isLeftLaw)) {
    alert(isEn
      ? ('🚫 BLOCKED BY PARLIAMENT (' + opp + ' majority): ' + (current.compromise_rule_en || 'Opposition blocks this law until you win a new election!'))
      : ('🚫 LOI REJETÉE PAR L’ASSEMBLÉE (Majorité ' + opp + ') : ' + (current.compromise_rule_fr || 'L’opposition bloque cette loi tant que vous n’aurez pas regagné une élection !')));
    return;
  }
}
  const labelStr = sliderVal + ' ' + (isEn ? activeReformObj.unit_en : activeReformObj.unit_fr);
const refTitle = isEn ? activeReformObj.title_en : activeReformObj.title_fr;
const cal = getGameCalendar(gameStartMs, isEn);
const stockPctDelta = calcStockImpactFromReform(activeReformObj, impact.diff, impact.netDelta);
setLoading(true);
try {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      action: 'evaluate_reform',
      payload: {
        country: current,
        reform: activeReformObj.title_fr,
        oldVal: impact.prevVal,
newVal: sliderVal,
oldLabel: impact.prevVal + ' ' + activeReformObj.unit_fr,
sliderLabel: sliderVal + ' ' + activeReformObj.unit_fr,
budgetDelta: impact.netDelta,
world
}
})
});
const imp = await res.json();
if (imp.error) throw new Error(imp.error);
setCountries(countries.map((c, i) => {
if (i !== activeIdx) return c;
const newRev = Math.max(10, Number(((c.budget_revenue || 160) + impact.revDelta).toFixed(1)));
const newSpend = Math.max(10, Number(((c.budget_spending || 168) + impact.spendDelta).toFixed(1)));
const isTaxOrCut = (impact.revDelta > 0 || impact.spendDelta < 0);
const isAidOrTaxCut = (impact.revDelta < 0 || impact.spendDelta > 0);
let rawStabDelta = imp.stability_delta || 0;
if (isTaxOrCut && rawStabDelta >= 0) rawStabDelta = -Math.max(3, Math.min(8, Math.round(Math.abs(impact.netDelta) * 0.4) + 2));
if (isAidOrTaxCut && rawStabDelta <= 0) rawStabDelta = Math.max(2, Math.min(7, Math.round(Math.abs(impact.netDelta) * 0.3) + 2));
const newStab = Math.min(100, Math.max(0, Math.round((c.stability ?? 70) + rawStabDelta)));
const revoltJustStarted = newStab < 15 && (c.stability ?? 70) >= 15;
const isAuth = (c.authoritarian_level || 0) > 0;
const mult = isAuth ? 2 : 1;
const newGrowth = Number((c.gdp_growth + (imp.gdp_delta || 0) - (revoltJustStarted ? 1.0 * mult : 0)).toFixed(2));
const newInf = Math.max(-4, Number((c.inflation + (imp.inflation_delta || 0) + (revoltJustStarted && isAuth ? 1.5 : 0)).toFixed(2)));
const newUnemp = Math.max(0.5, Number((c.unemployment + (imp.unemployment_delta || 0) + (revoltJustStarted && isAuth ? 1.5 : 0)).toFixed(2)));
const finalSpend = revoltJustStarted && isAuth ? Number((newSpend + 12).toFixed(1)) : newSpend;
const newDebt = Math.max(0, Number((c.debt_gdp + (imp.debt_delta || 0)).toFixed(2)));
const gdp = c.gdp_billions || 450;
const newDefPct = Number((((finalSpend - newRev) / gdp) * 100).toFixed(2));
const newRate = calcRealisticBondRate(world.central_bank_rate, newGrowth, newDefPct, newDebt);
const curStock = c.stock_index || 1000;
const newStock = Math.max(100, Number((curStock * (1 + stockPctDelta / 100)).toFixed(1)));
const newBubbleGain = world.bubble_active && stockPctDelta > 0
? Number(((c.bubble_gain || 0) + (newStock - curStock)).toFixed(1))
: (c.bubble_gain || 0);
const hist = Array.isArray(c.macro_history) ? [...c.macro_history] : [];
if (hist.length > 0) {
hist[hist.length - 1] = {
...hist[hist.length - 1],
label: cal.shortLabel,
gdp_growth: newGrowth,
inflation: newInf,
unemployment: newUnemp,
deficit: Number((newRev - finalSpend).toFixed(1)),
debt_gdp: newDebt
};
}
const sh = Array.isArray(c.stock_history) ? [...c.stock_history] : [];
sh.push({ label: cal.shortLabel, stock: newStock });
return {
...c,
reform_levels: { ...(c.reform_levels || {}), [activeReformObj.id]: sliderVal },
budget_revenue: newRev,
budget_spending: finalSpend,
gdp_growth: newGrowth,
inflation: newInf,
unemployment: newUnemp,
debt_gdp: newDebt,
bond_rate: newRate,
stability: newStab,
stock_index: newStock,
bubble_gain: newBubbleGain,
macro_history: hist,
stock_history: sh
};
}));
const arrowDir = sliderVal > impact.prevVal ? 'HAUSSE' : 'BAISSE';
setReforms([...reforms, {
country: current.name,
title: refTitle + ' (' + impact.prevVal + ' ➔ ' + labelStr + ')',
title_fr: '[' + arrowDir + '] ' + activeReformObj.title_fr + ' (' + impact.prevVal + ' ➔ ' + sliderVal + ' ' + activeReformObj.unit_fr + ')',
title_en: '[' + (sliderVal > impact.prevVal ? 'INCREASE' : 'DECREASE') + '] ' + activeReformObj.title_en + ' (' + impact.prevVal + ' ➔ ' + sliderVal + ' ' + activeReformObj.unit_en + ')',
netBudget: impact.netDelta,
stockPctDelta,
reaction_fr: imp.citizen_reaction_fr,
reaction_en: imp.citizen_reaction_en
}]);
} catch (err) {
alert((isEn ? 'Error: ' : 'Erreur : ') + err.message);
}
setLoading(false);
};
  const declareWar = (targetName) => {
    if (!current || !targetName || targetName === current.name) return;
    if (current.active_war) {
      alert(isEn ? 'You are already at war!' : 'Vous êtes déjà en guerre !');
      return;
    }
    setCountries(countries.map((c) => {
      if (c.name === current.name) {
        return { ...c, active_war: { enemy: targetName, winner_score: 10, collapse_score: 5, victory_unlocked: false } };
      }
      if (c.name === targetName && !c.active_war) {
        return { ...c, active_war: { enemy: current.name, winner_score: 10, collapse_score: 5, victory_unlocked: false } };
      }
      return c;
    }));
    setSubTab('guerre');
  };

  const enactWarReform = async (wRef) => {
    if (!current || !current.active_war) return;
    const war = current.active_war;
    const enemy = countries.find((c) => c.name === war.enemy);
    const enemyMil = enemy ? (enemy.military_power || 50) : 50;
    const myMil = current.military_power || 50;

    let extraCollapse = 0;
    if (current.gdp_growth < 0.5) extraCollapse += 4;
    if ((current.budget_revenue - current.budget_spending) < -15) extraCollapse += 5;
    if (enemyMil - myMil > 10) extraCollapse += Math.round((enemyMil - myMil) * 0.4);
    if (current.inflation > 5) extraCollapse += 4;
    if ((current.stability ?? 70) < 40) extraCollapse += 5;

    const newRev = Math.max(10, Number(((current.budget_revenue || 160) + wRef.rev_delta).toFixed(1)));
    const newSpend = Math.max(10, Number(((current.budget_spending || 168) + wRef.spend_delta).toFixed(1)));
    const newStab = Math.min(100, Math.max(0, Math.round((current.stability ?? 60) + wRef.stab_delta)));
    const newMil = Math.min(100, Math.max(1, (current.military_power || 50) + wRef.mil_delta));

    let nextWinner = Math.min(100, Math.max(0, (war.winner_score || 0) + wRef.winner_delta));
    let nextCollapse = Math.min(100, Math.max(0, (war.collapse_score || 0) + wRef.collapse_delta + extraCollapse));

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
        active_war: { ...war, winner_score: nextWinner, collapse_score: 0 }
      }));
      alert(isEn
        ? '🔥 COLLAPSE SCORE AT 100%! Popular revolution erupted! Your Winner Score dropped by -35 pts and general elections are triggered immediately!'
        : '🔥 SCORE DE CRAQUAGE À 100% ! Une révolution éclate dans le pays ! Votre Score de Vainqueur chute de -35 pts et de nouvelles élections sont déclenchées immédiatement !');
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
      active_war: { ...war, winner_score: nextWinner, collapse_score: nextCollapse, victory_unlocked: wonNow }
    }));

    if (wonNow) {
      alert(isEn
        ? '🏆 WINNER SCORE AT 100%! You won the war! Impose your peace terms now (annex provinces or war reparations).'
        : '🏆 SCORE DE VAINQUEUR À 100% ! Vous avez remporté la guerre ! Imposez vos conditions de paix maintenant (annexion de provinces ou réparations).');
    }
  };

  const enforcePeaceTreaty = (mode) => {
    if (!current || !current.active_war || !current.active_war.victory_unlocked) return;
    const enemyName = current.active_war.enemy;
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
        return {
          ...c,
          provinces: [...(c.provinces || []), ...takenProvs],
          war_reparations: nextReps,
          active_war: null
        };
      }
      if (c.name === enemyName) {
        const nextReps = repVal > 0
          ? [...(c.war_reparations || []), { payer: enemyName, receiver: current.name, amount: repVal, expiresAt: threeMonthsMs }]
          : (c.war_reparations || []);
        return {
          ...c,
          provinces: (c.provinces || []).filter((p) => !takenProvs.includes(p)),
          war_reparations: nextReps,
          active_war: null
        };
      }
      return c;
    }));

    alert(mode === 'ANNEX'
      ? (isEn ? ('🏳️ Peace signed! You annexed ' + takenProvs.length + ' province(s) from ' + enemyName + '!') : ('🏳️ Paix signée ! Vous avez annexé ' + takenProvs.length + ' province(s) à ' + enemyName + ' !'))
      : (isEn ? ('🏳️ Peace signed! ' + enemyName + ' will pay you ' + repVal + ' B $/month for 3 real months!') : ('🏳️ Paix signée ! ' + enemyName + ' vous versera ' + repVal + ' Mds $/mois pendant 3 vrais mois !'))
    );
    setSubTab('reformes');
  };
const applyPoliticalReform = (pRef) => {
    if (!current) return;
    const enacted = current.enacted_pol_reforms || [];
    if (pRef.id === 'POL-04') {
      if (enacted.length === 0 && (current.authoritarian_level || 0) === 0) {
        alert(isEn ? 'Liberties and free press are already fully active!' : 'Les libertés démocratiques et la presse libre sont déjà totalement en vigueur !');
        return;
      }
    } else if (enacted.includes(pRef.id)) {
      alert(isEn ? 'This political restriction is already active in your country!' : 'Cette restriction politique est déjà en vigueur dans votre pays !');
      return;
    }
    const cal = getGameCalendar(gameStartMs, isEn);
    setCountries(countries.map((c, i) => {
      if (i !== activeIdx) return c;
      const newAuth = pRef.id === 'POL-04' ? 0 : Math.min(100, Math.max(0, (c.authoritarian_level || 0) + pRef.auth_delta));
      const newStab = Math.min(100, Math.max(0, Math.round((c.stability ?? 60) + pRef.stab_delta)));
      return {
        ...c,
        authoritarian_level: newAuth,
        stability: newStab,
        enacted_pol_reforms: pRef.id === 'POL-04' ? [] : [...enacted, pRef.id]
      };
    }));
    setReforms([...reforms, {
      country: current.name,
      title: '[RÉGIME] ' + (isEn ? pRef.title_en : pRef.title_fr),
      title_fr: '[RÉGIME POLITIQUE] ' + pRef.title_fr,
      title_en: '[POLITICAL REGIME] ' + pRef.title_en,
      netBudget: 0,
      reaction_fr: pRef.desc_fr + ' (' + cal.label + ')',
      reaction_en: pRef.desc_en + ' (' + cal.label + ')'
    }]);
  };
  const triggerElections = async () => {
    if (!current || (Date.now() - (current.last_election_ms || 0)) < ONE_WEEK_MS) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'run_election',
          payload: {
            country: current,
            reforms: reforms.filter((r) => r.country === current.name),
            world
          }
        })
      });
      const out = await res.json();
      if (out.error) throw new Error(out.error);
      const lostMajority = out.has_majority === false;
      setCountries(countries.map((c, i) => {
        if (i !== activeIdx) return c;
        return {
          ...c,
          last_election_ms: Date.now(),
          election_results: out,
         has_majority: out.has_majority !== false,
          opposition_leaning: out.opposition_leaning || 'DROITE',
          enacted_pol_reforms: lostMajority ? [] : (c.enacted_pol_reforms || []),
          compromise_rule_fr: out.compromise_rule_fr || '',
          compromise_rule_en: out.compromise_rule_en || '',
          authoritarian_level: lostMajority ? 0 : (c.authoritarian_level || 0)
        };
      }));
      if (lostMajority) {
        alert(isEn
          ? '⚠️ Election Defeat (< 50%)! All authoritarian restrictions have been immediately lifted and Parliament now requires compromises.'
          : '⚠️ Défaite électorale (< 50%) ! Toutes vos restrictions de libertés ont été immédiatement levées et l’Assemblée impose désormais des compromis.');
      }
    } catch (err) {
      alert((isEn ? 'AI Error: ' : 'Erreur IA : ') + err.message);
    }
    setLoading(false);
  };
   const applyBilateralTariff = () => {
    if (!current || countries.length <= 1) return;
    const targetName = tariffTarget || countries.find((c) => c.name !== current.name)?.name;
    if (!targetName) return;
    const oldRate = current.bilateral_tariffs?.[targetName] ?? 5;
    const newRate = Number(tariffRateInput);
    const diff = newRate - oldRate;
    if (diff === 0) {
      alert(isEn ? 'Tariff rate is already set to this value!' : 'Ce taux de douane est déjà fixé à cette valeur !');
      return;
    }
    const cal = getGameCalendar(gameStartMs, isEn);
    setCountries(countries.map((c) => {
      if (c.name === current.name) {
        const newInf = Math.max(-4, Number((c.inflation + diff * 0.04).toFixed(2)));
        const newUnemp = Math.max(0.5, Number((c.unemployment - diff * 0.03).toFixed(2)));
        const newGrowth = Number((c.gdp_growth - diff * 0.025).toFixed(2));
        const newRev = Math.max(10, Number(((c.budget_revenue || 160) + diff * 0.25).toFixed(1)));
        const hist = Array.isArray(c.macro_history) ? [...c.macro_history] : [];
        if (hist.length > 0) {
          hist[hist.length - 1] = { ...hist[hist.length - 1], label: cal.shortLabel, gdp_growth: newGrowth, inflation: newInf, unemployment: newUnemp, deficit: Number((newRev - (c.budget_spending || 168)).toFixed(1)) };
        }
        return {
          ...c,
          bilateral_tariffs: { ...(c.bilateral_tariffs || {}), [targetName]: newRate },
          inflation: newInf,
          unemployment: newUnemp,
          gdp_growth: newGrowth,
          budget_revenue: newRev,
          macro_history: hist
        };
      }
      if (c.name === targetName) {
        const partnerGrowth = Number((c.gdp_growth - diff * 0.02).toFixed(2));
        return { ...c, gdp_growth: partnerGrowth };
      }
      return c;
    }));
    alert(isEn
      ? ('Bilateral customs tariff on ' + targetName + ' set to ' + newRate + '%!')
      : ('Droit de douane bilatéral sur ' + targetName + ' fixé à ' + newRate + '% !'));
  };
  const deleteCurrentCountry = () => {
    if (!current) return;
    const cal = getGameCalendar(gameStartMs, isEn);
    setDeletedCountries([...deletedCountries, {
      id: Date.now(),
      name: current.name,
      date: cal.shortLabel,
      excerpt_fr: 'Le gouvernement de ' + current.name + ' a été dissous.',
      excerpt_en: 'The government of ' + current.name + ' has been dissolved.'
    }]);
    const remaining = countries.filter((_, i) => i !== activeIdx);
    setCountries(remaining);
    setActiveIdx(0);
    setConfirmDelete(false);
    setTab(remaining.length > 0 ? 'pays' : 'accueil');
  };

  const enactCrisisReform = async (cr) => {
    if (!current || !current.in_crisis) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'crisis_reform', payload: { country: current, crisisReform: cr } })
      });
      const imp = await res.json();
      if (imp.error) throw new Error(imp.error);
      setCountries(countries.map((c, i) => {
        if (i !== activeIdx) return c;
        const newSpend = Math.max(10, Number(((c.budget_spending || 168) + (cr.cost_b || 0)).toFixed(1)));
        const newGrowth = Number((c.gdp_growth + (imp.gdp_delta || 0)).toFixed(2));
        const newInf = Math.max(-4, Number((c.inflation + (imp.inflation_delta || 0)).toFixed(2)));
        const newUnemp = Math.max(0.5, Number((c.unemployment + (imp.unemployment_delta || 0)).toFixed(2)));
        const newDebt = Math.max(0, Number((c.debt_gdp + (imp.debt_delta || 0)).toFixed(2)));
        const newStab = Math.min(100, Math.max(0, Math.round((c.stability ?? 60) + (imp.stability_delta || 0))));
        const stockBoost = imp.stock_delta_pct ?? cr.stock_boost ?? 0;
        const newStock = Math.max(100, Number(((c.stock_index || 800) * (1 + stockBoost / 100)).toFixed(1)));
        return {
          ...c,
          budget_spending: newSpend,
          gdp_growth: newGrowth,
          inflation: newInf,
          unemployment: newUnemp,
          debt_gdp: newDebt,
          stability: newStab,
          stock_index: newStock,
          in_crisis: imp.crisis_solved ? false : c.in_crisis
        };
      }));
      alert(isEn ? imp.outcome_en : imp.outcome_fr);
    } catch (err) {
      alert((isEn ? 'Error: ' : 'Erreur : ') + err.message);
    }
    setLoading(false);
  };

  const runMission = async () => {
    if (!current || !mDetails.trim()) {
      alert(isEn ? 'Enter operation details first!' : 'Entrez d’abord les détails de l’opération !');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'special_mission', payload: { country: current, missionType: mType, details: mDetails } })
      });
      const out = await res.json();
      if (out.error) throw new Error(out.error);
      setCountries(countries.map((c, i) => {
        if (i !== activeIdx) return c;
        return {
          ...c,
          gdp_growth: Number((c.gdp_growth + (out.gdp_delta || 0)).toFixed(2)),
          budget_spending: Math.max(10, Number(((c.budget_spending || 168) + (out.spending_delta || 0)).toFixed(1))),
          military_power: Math.min(100, Math.max(1, (c.military_power || 50) + (out.military_delta || 0))),
          stability: Math.min(100, Math.max(0, Math.round((c.stability ?? 60) + (out.stability_delta || 0)))),
          debt_gdp: Math.max(0, Number((c.debt_gdp + (out.debt_delta || 0)).toFixed(2)))
        };
      }));
      setMissions([{ country: current.name, type: mType, details: mDetails, outcome_fr: out.outcome_fr, outcome_en: out.outcome_en }, ...missions]);
      setMDetails('');
    } catch (err) {
      alert((isEn ? 'Error: ' : 'Erreur : ') + err.message);
    }
    setLoading(false);
  };

  const sendMsg = (e) => {
    e.preventDefault();
    if (!current || !msgBody.trim()) return;
    const cal = getGameCalendar(gameStartMs, isEn);
    setMessages([{ id: Date.now(), from: current.name, to: msgTo, date: cal.shortLabel, text: msgBody.trim() }, ...messages]);
    setMsgBody('');
  };

  const buildNews = async (manual = false) => {
    if (!current || loading) return;
    setLoading(true);
    try {
      const cal = getGameCalendar(gameStartMs, isEn);
      const existing = Array.isArray(weeklyNews[current.name]) ? weeklyNews[current.name] : [];
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_newspaper',
          payload: {
            country: current,
            game_month: cal.label,
            past_headlines: existing.map((x) => x.data?.headline_fr).filter(Boolean),
            reforms: reforms.filter((r) => r.country === current.name),
            deleted_countries: deletedCountries
          }
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      const edition = { id: Date.now(), timestamp: Date.now(), dateLabel: cal.label, data };
      setWeeklyNews({ ...weeklyNews, [current.name]: [edition, ...existing] });
    } catch (err) {
      if (manual) alert((isEn ? 'Error: ' : 'Erreur : ') + err.message);
    }
    setLoading(false);
  };

  const prevDis = DISASTERS.find((d) => d.id === selDisId) || DISASTERS[0];
  const box = { background: '#0f172a', padding: '12px', borderRadius: '8px', border: '1px solid #334155', marginBottom: '12px' };
  const inp = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', marginBottom: '10px', boxSizing: 'border-box' };
  const btn = (bg) => ({ padding: '9px 13px', background: bg, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '6px', marginBottom: '6px', fontWeight: 'bold' });

  const currentNewsList = current
    ? (Array.isArray(weeklyNews[current.name]) ? weeklyNews[current.name] : (weeklyNews[current.name] ? [weeklyNews[current.name]] : []))
    : [];
  const curRev = current ? (current.budget_revenue || 160) : 0;
  const curSpend = current ? (current.budget_spending || 168) : 0;
  const curBalance = Number((curRev - curSpend).toFixed(1));
  const curGdp = current ? (current.gdp_billions || 450) : 450;
  const curDebt = current ? (current.debt_gdp || 55) : 55;
  const curBondRate = current ? (current.bond_rate || 3.0) : 3.0;
  const curDebtMult = current ? (current.debt_cost_multiplier || 1.0) : 1.0;
  const annualDebtCost = Number(((curDebt / 100) * curGdp * (curBondRate / 100) * curDebtMult).toFixed(1));
  const curStab = current ? (current.stability ?? 70) : 70;
  const curAuth = current ? (current.authoritarian_level || 0) : 0;
  const previewBudget = calcBudgetImpact(activeReformObj, sliderVal);
  const previewStockPct = calcStockImpactFromReform(activeReformObj, previewBudget.diff, previewBudget.netDelta);
  const minsLeft = Math.floor(dilemmaTimer / 60);
  const secsLeft = String(dilemmaTimer % 60).padStart(2, '0');

  const lastElecMs = current?.last_election_ms || 0;
  const elecWaitMs = Math.max(0, ONE_WEEK_MS - (Date.now() - lastElecMs));
  const canCallElection = elecWaitMs === 0;
  const elecDaysLeft = Math.ceil(elecWaitMs / ONE_DAY_MS);

  const missionLabels = {
    'Expédition spatiale': isEn ? 'Space Expedition' : 'Expédition spatiale',
    'Envahir un pays': isEn ? 'Invade a Country' : 'Envahir un pays',
    'Fusionner avec un pays': isEn ? 'Merge with a Country' : 'Fusionner avec un pays',
  };
  const continentZoomLabels = {
    'WORLD': isEn ? '🌍 World View' : '🌍 Vue Mondiale',
    'Europa': isEn ? '🔍 Zoom Europa' : '🔍 Zoom Europa',
    'Ameria Nord': isEn ? '🔍 Zoom North Ameria' : '🔍 Zoom Ameria Nord',
    'Ameria Sud': isEn ? '🔍 Zoom South Ameria' : '🔍 Zoom Ameria Sud',
    'Afriqua': isEn ? '🔍 Zoom Afriqua' : '🔍 Zoom Afriqua',
    'Asiana': isEn ? '🔍 Zoom Asiana' : '🔍 Zoom Asiana',
    'Oceania': isEn ? '🔍 Zoom Oceania' : '🔍 Zoom Oceania',
  };

  return h('div', { style: { padding: '20px', fontFamily: 'sans-serif', background: '#0f172a', color: '#fff', minHeight: '100vh' } },
    h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' } },
      h('div', null,
        h('h1', { style: { color: '#38bdf8', margin: 0 } }, 'ECONATION'),
        h('div', { style: { color: '#38bdf8', fontWeight: 'bold', fontSize: '14px', marginTop: '2px' } },
          '⏳ ' + gameCal.label + (isEn ? ' (1 real week = 1 game month • Charts reset weekly)' : ' (1 sem. réelle = 1 mois en jeu • Graphiques remis à zéro chaque semaine)')
        ),
        h('small', { style: { color: '#94a3b8' } },
          realTime + ' • ' + allProvinces.length + (isEn ? ' provinces • Central Bank Rate: ' : ' provinces • Taux directeur : ') + world.central_bank_rate + '%'
        )
      ),
      h('div', null,
        h('button', { onClick: () => setLang(isEn ? 'fr' : 'en'), style: btn('#475569') }, isEn ? '🇬🇧 English' : '🇫🇷 Français'),
        isAdmin
          ? h('span', { style: { background: '#dc2626', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold' } }, 'Admin (' + pending.length + ')')
          : h('button', { onClick: () => setShowAdmin(!showAdmin), style: btn('#334155') }, isEn ? 'Become Admin' : 'Devenir Admin')
      )
    ),

    world.bubble_active && h('div', { style: { ...box, borderColor: '#f59e0b', background: '#451a03' } },
      h('strong', { style: { color: '#fbbf24' } }, isEn ? '🫧 SPECULATIVE BUBBLE IN PROGRESS: Stock exchanges are surging rapidly!' : '🫧 BULLE FINANCIÈRE EN COURS : Les bourses flambent sur les marchés mondiaux !')
    ),
    world.crisis_active && h('div', { style: { ...box, borderColor: '#ef4444', background: '#450a0a' } },
      h('strong', { style: { color: '#f87171' } }, isEn ? '💥 GLOBAL FINANCIAL CRASH: Growth -6%, Inflation -4%, Debt cost +10%. Use the 6 Crisis Reforms in your country tab!' : '💥 KRACH FINANCIER MONDIAL : Croissance -6%, Inflation -4%, Coût dette +10%. Utilisez les 6 Réformes de Crise dans votre pays !')
    ),

    dailyNotice && h('div', { style: { ...box, borderColor: '#38bdf8', background: '#0c4a6e', display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
      h('span', null, dailyNotice),
      h('button', { onClick: () => setDailyNotice(''), style: btn('#0284c7') }, 'OK')
    ),

    activeDilemma && current && h('div', { style: { ...box, borderColor: '#f59e0b', background: '#451a03' } },
      h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' } },
        h('strong', { style: { color: '#fbbf24', fontSize: '16px' } }, (isEn ? '⚡ FLASH DILEMMA — ' : '⚡ DILEMME EXPRESS — ') + (isEn ? activeDilemma.title_en : activeDilemma.title_fr)),
        h('span', { style: { fontSize: '12px', color: '#fde68a' } }, current.name)
      ),
      h('p', { style: { margin: '0 0 10px', fontSize: '14px', color: '#fef3c7' } }, isEn ? activeDilemma.desc_en : activeDilemma.desc_fr),
      h('div', null,
        h('button', { onClick: () => resolveMicroDilemma('A'), style: btn('#16a34a') }, isEn ? activeDilemma.a_en : activeDilemma.a_fr),
        h('button', { onClick: () => resolveMicroDilemma('B'), style: btn('#2563eb') }, isEn ? activeDilemma.b_en : activeDilemma.b_fr)
      )
    ),

    showAdmin && !isAdmin && h('div', { style: box },
      h('input', { type: 'password', placeholder: isEn ? 'Admin code...' : 'Code admin...', value: codeInput, onChange: (e) => setCodeInput(e.target.value), style: inp }),
      h('button', { onClick: () => { if (codeInput.trim().toLowerCase() === ADMIN_CODE) { setIsAdmin(true); setShowAdmin(false); } else alert(isEn ? 'Wrong code' : 'Code faux'); }, style: btn('#2563eb') }, isEn ? 'Submit' : 'Valider')
    ),

    h('div', { style: { marginBottom: '18px', display: 'flex', flexWrap: 'wrap', gap: '4px' } },
      h('button', { onClick: () => setTab('accueil'), style: btn(tab === 'accueil' ? '#2563eb' : '#334155') }, (isEn ? 'Country Request (' : 'Demande de Pays (') + selectedProvs.length + ')'),
      h('button', { onClick: () => setTab('carte'), style: btn(tab === 'carte' ? '#0d9488' : '#334155') }, (isEn ? 'World Map (' : 'Carte du Monde (') + allProvinces.length + ')'),
      countries.map((c, idx) =>
        h('button', {
          key: c.name + '_' + idx,
          onClick: () => { setActiveIdx(idx); setTab('pays'); setConfirmDelete(false); },
          style: btn(tab === 'pays' && activeIdx === idx ? '#16a34a' : '#15803d')
        }, '★ ' + c.name)
      ),
      countries.length > 0 && h('button', { onClick: () => setTab('bourse'), style: btn(tab === 'bourse' ? '#d97706' : '#334155') }, isEn ? '🏛️ Stock Exchange' : '🏛️ Bourse'),
      countries.length > 0 && h('button', { onClick: () => setTab('classement'), style: btn(tab === 'classement' ? '#eab308' : '#334155') }, isEn ? '🏆 Leaderboard' : '🏆 Classement'),
      countries.length > 0 && h('button', { onClick: () => setTab('graphiques'), style: btn(tab === 'graphiques' ? '#0284c7' : '#334155') }, isEn ? '📈 Charts' : '📈 Graphiques'),
      h('button', { onClick: () => setTab('journal'), style: btn(tab === 'journal' ? '#9333ea' : '#334155') }, isEn ? 'Newspaper' : 'Journal'),
      isAdmin && h('button', { onClick: () => setTab('admin'), style: btn(tab === 'admin' ? '#dc2626' : '#7f1d1d') }, 'Admin (' + pending.length + ')')
    ),

    h('div', { style: { background: '#1e293b', padding: '20px', borderRadius: '8px' } },
      tab === 'accueil' && h('form', { onSubmit: sendCountryReq },
        h('h2', null, isEn ? 'Country Creation Request' : 'Demande de création de Pays'),
        h('div', { style: { ...box, borderColor: '#0d9488' } },
          h('strong', null, (isEn ? 'Selected provinces on the map (' : 'Provinces sélectionnées sur la carte (') + selectedProvs.length + ') : '),
          selectedProvs.length === 0
            ? h('span', { style: { color: '#fbbf24' } }, isEn ? 'None — go to the World Map tab and click on free provinces.' : 'Aucune — allez dans l’onglet Carte du Monde et cliquez sur des provinces libres.')
            : h('span', { style: { color: '#4ade80' } }, selectedProvs.join(', ')),
          h('div', { style: { marginTop: '8px' } },
            h('button', { type: 'button', onClick: () => setTab('carte'), style: btn('#0d9488') }, isEn ? 'Open Map to choose provinces' : 'Ouvrir la Carte pour choisir mes provinces'),
            selectedProvs.length > 0 && h('button', { type: 'button', onClick: () => setSelectedProvs([]), style: btn('#dc2626') }, isEn ? 'Clear selection' : 'Vider la sélection')
          )
        ),
        h('input', { placeholder: isEn ? '1. Country name' : '1. Nom du pays', value: form.country_name, onChange: (e) => setForm({ ...form, country_name: e.target.value }), style: inp, required: true }),
h('input', { placeholder: isEn ? '2. Capital city (displayed at the center of your country & hosts your Stock Exchange)' : '2. Nom de la capitale (affichée au centre du pays sur la carte & siège de votre Bourse)', value: form.capital, onChange: (e) => setForm({ ...form, capital: e.target.value }), style: inp, required: true }),
h('input', { placeholder: isEn ? '3. Political regime' : '3. Régime politique', value: form.regime, onChange: (e) => setForm({ ...form, regime: e.target.value }), style: inp, required: true }),
h('input', { placeholder: isEn ? '4. Desired GDP (e.g. 450 billion $)' : '4. PIB souhaité (ex: 450 milliards $)', value: form.requested_gdp, onChange: (e) => setForm({ ...form, requested_gdp: e.target.value }), style: inp, required: true }),
h('input', { placeholder: isEn ? '5. Official language' : '5. Langue officielle', value: form.official_language, onChange: (e) => setForm({ ...form, official_language: e.target.value }), style: inp, required: true }),
h('textarea', { placeholder: isEn ? '6. Economy description' : "6. Description de l'économie", value: form.economy_text, onChange: (e) => setForm({ ...form, economy_text: e.target.value }), style: inp, rows: 2, required: true }),
h('textarea', { placeholder: isEn ? '7. Description of people, army, country and traditions' : "7. Description du peuple, de l'armée, du pays et des traditions", value: form.people_and_neighbors_lore, onChange: (e) => setForm({ ...form, people_and_neighbors_lore: e.target.value }), style: inp, rows: 3, required: true }),
h('textarea', { placeholder: isEn ? '8. Short 5-line summary of the country history' : "8. Petit résumé de 5 lignes sur l'histoire du pays", value: form.history_text, onChange: (e) => setForm({ ...form, history_text: e.target.value }), style: inp, rows: 4, required: true }),
h('button', { type: 'submit', style: btn('#38bdf8') }, isEn ? 'Send Request to Admins' : 'Envoyer la demande aux Admins')
),
tab === 'carte' && h('div', null,
h('h2', null, (isEn ? 'Geopolitical Map (' : 'Carte Géopolitique (') + allProvinces.length + (isEn ? ' Provinces, Capitals & Seas)' : ' Provinces, Capitales & Mers)')),
h('div', { style: box },
isEn
? 'Click a continent to zoom in, then click free provinces to add them to your country request. Claimed provinces display their owner country and capital city. '
: 'Cliquez sur un continent pour zoomer, puis cliquez sur des provinces libres pour les ajouter à votre demande. Les pays validés affichent leur capitale en leur centre. ',
h('strong', { style: { color: '#4ade80' } }, (isEn ? 'Current selection: ' : 'Sélection actuelle : ') + selectedProvs.length + ' province(s)')
),
countries.length > 0 && h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' } },
countries.map((c, idx) => {
const col = c.color || COUNTRY_COLORS[idx % COUNTRY_COLORS.length];
return h('span', { key: c.name + 'leg' + idx, style: { background: '#0f172a', border: '1px solid #334155', padding: '4px 10px', borderRadius: '6px', fontSize: '12px', display: 'inline-flex', alignItems: 'center', gap: '6px' } },
h('span', { style: { width: '12px', height: '12px', borderRadius: '3px', background: col, display: 'inline-block' } }),
h('strong', null, c.name),
' (' + (c.capital || 'Capitale') + ' • ' + (c.provinces?.length || 0) + ' prov.)'
);
})
),
h('div', { style: { marginBottom: '10px' } },
['WORLD', 'Europa', 'Ameria Nord', 'Ameria Sud', 'Afriqua', 'Asiana', 'Oceania'].map((z) =>
h('button', { key: z, onClick: () => setMapZoom(z), style: btn(mapZoom === z ? '#0284c7' : '#334155') }, continentZoomLabels[z])
)
),
h('input', { placeholder: isEn ? 'Filter province by name, code or country (e.g. EU-0120)...' : 'Filtrer une province par nom, code ou pays (ex: EU-0120)...', value: provSearch, onChange: (e) => setProvSearch(e.target.value), style: inp }),
h('svg', {
viewBox: zoomBox.x + ' ' + zoomBox.y + ' ' + zoomBox.w + ' ' + zoomBox.h,
style: { width: '100%', height: '420px', background: '#0c4a6e', borderRadius: '8px', border: '2px solid #38bdf8', display: 'block', marginBottom: '12px' }
},
SEAS.map((s) =>
h('text', { key: s.name_fr, x: s.x, y: s.y, fill: '#7dd3fc', fontSize: mapZoom === 'WORLD' ? '2.0' : '1.1', fontStyle: 'italic', opacity: 0.85 }, isEn ? s.name_en : s.name_fr)
),
CONTINENTS.map((c) =>
h('polygon', {
key: c.id,
points: c.poly.map((pt) => pt[0] + ',' + pt[1]).join(' '),
fill: '#1e293b',
stroke: '#38bdf8',
strokeWidth: '0.25',
opacity: 0.55
})
),
visibleMapProvs.map((p) => {
const ownerInfo = ownedProvMap[p.name];
const isSel = !ownerInfo && selectedProvs.includes(p.name);
const dispName = isEn ? p.name_en : p.name;
const fillCol = ownerInfo ? ownerInfo.color : (isSel ? '#f43f5e' : p.color);
const titleTxt = ownerInfo
? (dispName + ' (' + p.id + ') — ' + (isEn ? 'Owned by ' : 'Appartient à ') + ownerInfo.countryName + (isEn ? ' (Locked)' : ' (Verrouillé)'))
: (dispName + ' (' + p.id + ') — ' + (isEn ? 'Click to select' : 'Cliquer pour sélectionner'));
return h('rect', {
key: p.id,
x: p.x,
y: p.y,
width: p.w,
height: p.h,
fill: fillCol,
stroke: ownerInfo ? '#ffffff' : (isSel ? '#ffffff' : '#0f172a'),
strokeWidth: ownerInfo ? '0.12' : (isSel ? '0.16' : '0.07'),
style: { cursor: ownerInfo ? 'not-allowed' : 'pointer' },
onClick: () => toggleProvince(p.name)
}, h('title', null, titleTxt));
}),
countryCapitals.map((cap) =>
h('g', { key: cap.countryName + '_cap', style: { pointerEvents: 'none' } },
h('circle', { cx: cap.x, cy: cap.y, r: mapZoom === 'WORLD' ? '0.65' : '0.35', fill: '#fbbf24', stroke: '#000', strokeWidth: '0.15' }),
h('text', {
x: cap.x,
y: cap.y - (mapZoom === 'WORLD' ? 0.95 : 0.55),
textAnchor: 'middle',
fill: '#fef08a',
stroke: '#020617',
strokeWidth: mapZoom === 'WORLD' ? '0.22' : '0.12',
paintOrder: 'stroke',
fontSize: mapZoom === 'WORLD' ? '1.6' : '0.95',
fontWeight: 'bold'
}, '★ ' + cap.capitalName)
)
)
),
selectedProvs.length > 0 && h('div', { style: { ...box, borderColor: '#f43f5e' } },
h('strong', null, (isEn ? 'Selected provinces (' : 'Provinces choisies (') + selectedProvs.length + ') : '),
selectedProvs.join(', '),
h('div', { style: { marginTop: '8px' } },
h('button', { onClick: () => setTab('accueil'), style: btn('#16a34a') }, isEn ? 'Confirm these provinces in my request ➔' : 'Valider ces provinces dans ma demande ➔')
)
)
),
tab === 'pays' && current && h('div', null,
h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' } },
h('h2', { style: { margin: 0, display: 'flex', alignItems: 'center', gap: '8px' } },
h('span', { style: { width: '14px', height: '14px', borderRadius: '4px', background: current.color || COUNTRY_COLORS[activeIdx % COUNTRY_COLORS.length], display: 'inline-block' } }),
current.name + ' (' + current.regime + ') • ' + (isEn ? 'Capital: ' : 'Capitale : ') + (current.capital || 'Capitale') + ' • ' + (current.provinces?.length || 0) + ' prov.'
),
h('div', { style: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px' } },
h('div', { style: { fontSize: '12px', color: '#fbbf24', background: '#0f172a', padding: '6px 10px', borderRadius: '6px', border: '1px solid #334155' } },
(isEn ? '⏱ Next flash dilemma: ' : '⏱ Prochain dilemme express : ') + minsLeft + ':' + secsLeft,
h('button', {
onClick: () => setActiveDilemma(MICRO_DILEMMAS[Math.floor(Math.random() * MICRO_DILEMMAS.length)]),
style: { marginLeft: '8px', background: '#d97706', color: '#fff', border: 'none', borderRadius: '4px', padding: '2px 6px', cursor: 'pointer', fontSize: '11px' }
}, isEn ? 'Test now' : 'Tester')
),
!confirmDelete
? h('button', {
onClick: () => setConfirmDelete(true),
style: { background: '#dc2626', color: '#fff', border: 'none', borderRadius: '6px', padding: '7px 10px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }
}, isEn ? '🗑️ Delete Country' : '🗑️ Supprimer ce pays')
: h('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', background: '#450a0a', border: '1px solid #ef4444', padding: '4px 8px', borderRadius: '6px' } },
h('button', {
onClick: deleteCurrentCountry,
style: { background: '#dc2626', color: '#fff', border: 'none', borderRadius: '4px', padding: '5px 8px', cursor: 'pointer', fontSize: '11px', fontWeight: 'bold' }
}, isEn ? '⚠️ Are you sure? Irreversible — Click again' : '⚠️ Êtes-vous sûr ? Action irréversible — Réappuyez'),
h('button', {
onClick: () => setConfirmDelete(false),
style: { background: '#475569', color: '#fff', border: 'none', borderRadius: '4px', padding: '5px 8px', cursor: 'pointer', fontSize: '11px' }
}, isEn ? 'Cancel' : 'Annuler')
)
)
),
h('p', null, isEn ? current.summary_en : current.summary_fr),
h('div', { style: { ...box, borderColor: '#38bdf8' } },
h('div', null,
h('strong', null, isEn ? '💰 State Budget: ' : '💰 Budget de l’État : '),
isEn ? 'Revenue: ' : 'Recettes : ', h('strong', { style: { color: '#4ade80' } }, curRev + (isEn ? ' B $' : ' Mds $')),
isEn ? ' | Spending: ' : ' | Dépenses : ', h('strong', { style: { color: '#fbbf24' } }, curSpend + (isEn ? ' B $' : ' Mds $')),
isEn ? ' | Balance: ' : ' | Solde : ', h('strong', { style: { color: curBalance >= 0 ? '#4ade80' : '#f87171' } }, (curBalance >= 0 ? '+' : '') + curBalance + (isEn ? ' B $ (' + (curBalance >= 0 ? 'Surplus' : 'Deficit') + ')' : ' Mds $ (' + (curBalance >= 0 ? 'Excédent' : 'Déficit') + ')'))
),
h('div', { style: { marginTop: '6px', fontSize: '13px', color: '#e2e8f0' } },
h('strong', { style: { color: '#c084fc' } }, isEn ? '🏦 Sovereign Debt & Interest: ' : '🏦 Dette & Taux d’intérêt souverain : '),
(isEn ? 'Your borrowing rate: ' : 'Votre taux d’intérêt : '),
h('strong', { style: { color: curBondRate > world.central_bank_rate + 2 ? '#f87171' : '#4ade80' } }, curBondRate + '%'),
(isEn ? ' (World Central Bank rate: ' : ' (Taux directeur Admin : ') + world.central_bank_rate + '%)',
' | ',
(isEn ? 'Annual interest cost: ' : 'Coût annuel des intérêts : '),
h('strong', { style: { color: '#fbbf24' } }, annualDebtCost + (isEn ? ' B $/yr' : ' Mds $/an')),
' (' + curDebt + '% PIB)'
),
h('div', { style: { marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #1e293b' } },
h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px', flexWrap: 'wrap', gap: '4px' } },
h('strong', { style: { color: curStab < 15 ? '#f87171' : '#38bdf8' } },
(isEn ? '⚖️ Stability Score: ' : '⚖️ Score de Stabilité : ') + curStab + '%' +
(curAuth > 0 ? (isEn ? ' (Authoritarian Control: ' + curAuth + '%)' : ' (Contrôle autoritaire : ' + curAuth + '%)') : '')
),
curStab < 15 && h('span', { style: { background: '#dc2626', color: '#fff', padding: '2px 8px', borderRadius: '4px', fontSize: '12px', fontWeight: 'bold' } },
curAuth > 0
? (isEn ? '🔥 SEVERE AUTHORITARIAN REVOLT (-2% Growth, +1.5% Unemp, +1.5% Inf, +12B Deficit!)' : '🔥 RÉVOLTE MASSIVE ANTI-RÉGIME (-2% Croissance, +1,5% Chômage, +1,5% Inflation, +12 Mds Déficit !)')
: (isEn ? '🔥 POPULAR REVOLT IN PROGRESS (-1% Growth!)' : '🔥 RÉVOLTE POPULAIRE EN COURS (-1% Croissance !)')
)
),
h('div', { style: { width: '100%', height: '8px', background: '#1e293b', borderRadius: '4px', overflow: 'hidden' } },
h('div', { style: { width: curStab + '%', height: '100%', background: curStab < 15 ? '#ef4444' : (curStab < 40 ? '#f59e0b' : '#22c55e') } })
)
)
),
current.has_majority === false && h('div', { style: { ...box, borderColor: '#f59e0b', background: '#451a03' } },
h('strong', { style: { color: '#fbbf24' } }, isEn ? '⚠️ HUNG PARLIAMENT / COHABITATION (Presidential Party < 50%)' : '⚠️ COHABITATION PARLEMENTAIRE (Parti Présidentiel < 50%)'),
h('p', { style: { margin: '4px 0 0', fontSize: '13px', color: '#fef3c7' } },
isEn ? (current.compromise_rule_en || 'Opposition blocks certain reforms until you win a new election.') : (current.compromise_rule_fr || 'L’opposition bloque certaines réformes ou exige un compromis jusqu’à votre prochaine victoire électorale.')
)
),
current.in_crisis && h('div', { style: { ...box, borderColor: '#ef4444', background: '#450a0a' } },
h('h3', { style: { marginTop: 0, color: '#fca5a5' } }, isEn ? '🚨 EMERGENCY CRISIS REFORMS UNLOCKED (6 Special Measures)' : '🚨 RÉFORMES D’URGENCE DÉBLOQUÉES — CRISE FINANCIÈRE (6 Mesures Spéciales)'),
h('p', { style: { fontSize: '13px', color: '#fecaca', marginTop: 0 } },
isEn
? 'Your country is hit by the financial crash. Choose an emergency measure below — the AI will evaluate its real impact based on your country profile:'
: 'Votre pays est frappé par le krach financier. Choisissez une mesure d’urgence ci-dessous — l’IA analysera son efficacité selon le profil économique de votre pays :'
),
h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px' } },
CRISIS_REFORMS.map((cr) =>
h('div', { key: cr.id, style: { background: '#1e1b18', border: '1px solid #f87171', borderRadius: '6px', padding: '10px' } },
h('strong', { style: { color: '#fbbf24', display: 'block', marginBottom: '4px' } }, isEn ? cr.title_en : cr.title_fr),
h('p', { style: { fontSize: '12px', color: '#e2e8f0', margin: '0 0 8px' } }, isEn ? cr.desc_en : cr.desc_fr),
h('div', { style: { fontSize: '11px', color: '#94a3b8', marginBottom: '6px' } },
(isEn ? 'Budget cost: ' : 'Coût budgétaire : ') + cr.cost_b + (isEn ? ' B $' : ' Mds $')
),
h('button', {
onClick: () => enactCrisisReform(cr),
disabled: loading,
style: btn('#dc2626')
}, loading ? (isEn ? 'AI evaluating...' : 'Analyse IA...') : (isEn ? 'Enact Emergency Measure' : 'Appliquer cette mesure'))
)
)
)
),
h('div', { style: { marginBottom: '12px' } },
h('button', { onClick: () => setSubTab('reformes'), style: btn(subTab === 'reformes' ? '#16a34a' : '#334155') }, (isEn ? 'Reforms & Sliders (' : 'Réformes & Curseurs (') + REFORMS_200.length + ')'),
h('button', { onClick: () => setSubTab('politique'), style: btn(subTab === 'politique' ? '#9333ea' : '#334155') }, isEn ? '🗳️ Regime & Elections' : '🗳️ Régime & Élections'),
h('button', { onClick: () => setSubTab('missions'), style: btn(subTab === 'missions' ? '#ea580c' : '#334155') }, isEn ? 'Special Missions' : 'Missions Spéciales'),
h('button', { onClick: () => setSubTab('messages'), style: btn(subTab === 'messages' ? '#2563eb' : '#334155') }, isEn ? 'Diplomacy' : 'Diplomatie'),
  h('button', { onClick: () => setSubTab('guerre'), style: btn(subTab === 'guerre' ? '#dc2626' : '#7f1d1d') },
  current.active_war ? (isEn ? '⚔️ WAR IN PROGRESS!' : '⚔️ GUERRE EN COURS !') : (isEn ? '⚔️ War & Conquests' : '⚔️ Guerre & Conquêtes')
),
),
subTab === 'reformes' && h('div', null,
h('div', { style: { ...box, borderColor: '#16a34a' } },
h('h3', { style: { marginTop: 0, color: '#4ade80' } }, (isEn ? 'Reform Setting: ' : 'Réglage de la réforme : ') + (isEn ? activeReformObj.title_en : activeReformObj.title_fr)),
h('div', { style: { marginBottom: '8px' } },
isEn ? 'Slider: ' : 'Curseur : ', h('strong', { style: { fontSize: '18px', color: '#38bdf8' } }, sliderVal + ' ' + (isEn ? activeReformObj.unit_en : activeReformObj.unit_fr)),
' (Min: ' + activeReformObj.min + ' | Max: ' + activeReformObj.max + ' | ' + (isEn ? 'Current: ' : 'Actuel : ') + previewBudget.prevVal + ')'
),
h('input', {
type: 'range',
min: activeReformObj.min,
max: activeReformObj.max,
step: activeReformObj.step,
value: sliderVal,
onChange: (e) => setSliderVal(parseFloat(e.target.value)),
style: { width: '100%', marginBottom: '10px' }
}),
h('div', { style: { fontSize: '13px', marginBottom: '10px', color: '#cbd5e1' } },
isEn ? 'Immediate budget impact: Revenue ' : 'Impact budgétaire immédiat : Recettes ',
h('strong', { style: { color: previewBudget.revDelta >= 0 ? '#4ade80' : '#f87171' } }, (previewBudget.revDelta >= 0 ? '+' : '') + previewBudget.revDelta + (isEn ? ' B $' : ' Mds $')),
isEn ? ' | Spending ' : ' | Dépenses ',
h('strong', { style: { color: previewBudget.spendDelta <= 0 ? '#4ade80' : '#fbbf24' } }, (previewBudget.spendDelta >= 0 ? '+' : '') + previewBudget.spendDelta + (isEn ? ' B $' : ' Mds $')),
isEn ? ' | Net balance: ' : ' | Solde net : ',
h('strong', { style: { color: previewBudget.netDelta >= 0 ? '#4ade80' : '#f87171' } }, (previewBudget.netDelta >= 0 ? '+' : '') + previewBudget.netDelta + (isEn ? ' B $' : ' Mds $')),
' | ' + (isEn ? 'Stock Exchange: ' : 'Bourse : '),
h('strong', { style: { color: previewStockPct >= 0 ? '#4ade80' : '#f87171' } }, (previewStockPct >= 0 ? '+' : '') + previewStockPct + '%')
),
h('button', {
onClick: enactSliderReform,
disabled: loading || previewBudget.diff === 0,
style: btn(previewBudget.diff === 0 ? '#475569' : '#16a34a')
}, loading ? (isEn ? 'AI computing...' : 'Calcul IA en cours...') : (previewBudget.diff === 0 ? (isEn ? 'Already active' : 'Déjà en vigueur') : (isEn ? 'Enact this Reform' : 'Promulguer cette réforme')))
),
countries.length > 1 && h('div', { style: { ...box, borderColor: '#0ea5e9' } },
h('h3', { style: { marginTop: 0, color: '#38bdf8' } }, isEn ? '🛃 Bilateral Customs Tariffs (Choose Partner Country)' : '🛃 Droits de Douane Bilatéraux (Choisir un pays cible)'),
h('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginBottom: '8px' } },
h('select', {
value: tariffTarget || countries.find((c) => c.name !== current.name)?.name || '',
onChange: (e) => {
const tName = e.target.value;
setTariffTarget(tName);
setTariffRateInput(current.bilateral_tariffs?.[tName] ?? 5);
},
style: { ...inp, width: 'auto', marginBottom: 0, flex: 1 }
},
countries.filter((c) => c.name !== current.name).map((c) =>
h('option', { key: c.name, value: c.name }, c.name + ' (' + (isEn ? 'Current tariff: ' : 'Douane actuelle : ') + (current.bilateral_tariffs?.[c.name] ?? 5) + '%)')
)
),
h('strong', { style: { color: '#fbbf24', minWidth: '65px' } }, tariffRateInput + '%')
),
h('input', {
type: 'range',
min: 0,
max: 50,
step: 1,
value: tariffRateInput,
onChange: (e) => setTariffRateInput(Number(e.target.value)),
style: { width: '100%', marginBottom: '8px' }
}),
h('div', { style: { fontSize: '12px', color: '#94a3b8', marginBottom: '8px' } },
isEn
? 'Higher tariff: +Inflation, -Unemployment, -Growth | Lower tariff: -Inflation, +Slightly Unemployment, +Growth'
: 'Hausse douane : +Inflation, -Chômage, -Croissance | Baisse douane : -Inflation, +Très léger chômage, +Croissance'
),
h('button', { onClick: applyBilateralTariff, style: btn('#0284c7') }, isEn ? 'Apply Bilateral Tariff' : 'Appliquer ce taux de douane')
),
h('div', { style: { marginBottom: '8px' } },
reformCategories.map((cat) =>
h('button', { key: cat.key, onClick: () => setRefCat(cat.key), style: btn(refCat === cat.key ? '#0284c7' : '#334155') }, cat.label)
)
),
h('input', { placeholder: isEn ? 'Search among unique reforms (e.g. retirement, defense, tech, space)...' : 'Rechercher parmi les réformes uniques (ex: retraite, cotisations, défense, spatial, nucléaire)...', value: refQuery, onChange: (e) => setRefQuery(e.target.value), style: inp }),
h('div', { style: { maxHeight: '220px', overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '6px', marginBottom: '14px' } },
filteredReforms.map((r) =>
h('div', {
key: r.id,
onClick: () => selectReformItem(r),
style: {
background: selRefId === r.id ? '#1e3a8a' : '#0f172a',
padding: '8px',
borderRadius: '6px',
border: selRefId === r.id ? '1px solid #38bdf8' : '1px solid #334155',
cursor: 'pointer',
fontSize: '12px'
}
},
h('strong', { style: { color: '#38bdf8' } }, r.id + ' • ' + (isEn ? r.category_en : r.category_fr)),
h('div', null, isEn ? r.title_en : r.title_fr)
)
)
),
h('h4', null, isEn ? 'Reforms already enacted by your government:' : 'Réformes déjà adoptées par votre gouvernement :'),
reforms.filter((r) => r.country === current.name).map((r, i) =>
h('div', { key: i, style: box },
h('strong', null, isEn ? (r.title_en || r.title) : (r.title_fr || r.title)),
' (Budget: ' + (r.netBudget >= 0 ? '+' : '') + r.netBudget + (isEn ? ' B $)' : ' Mds $)'),
h('p', { style: { margin: '4px 0 0', fontSize: '13px', color: '#cbd5e1' } }, isEn ? r.reaction_en : r.reaction_fr)
)
)
),
subTab === 'politique' && h('div', null,
h('div', { style: { ...box, borderColor: '#a855f7' } },
h('h3', { style: { marginTop: 0, color: '#d8b4fe' } }, isEn ? '🗳️ General Elections & Parliament' : '🗳️ Élections Générales & Assemblée'),
h('p', { style: { fontSize: '13px', color: '#cbd5e1', marginTop: 0 } },
isEn
? 'Call elections at any time (at least 1 real week between two elections). AI generates political parties based on your reforms and stability. If you lose the absolute majority (< 50%), all liberty restrictions are immediately lifted and Parliament forces compromises!'
: 'Déclenchez des élections quand vous le souhaitez (espacées d’au moins 1 vraie semaine). L’IA crée les partis selon vos réformes et votre stabilité. En cas de défaite (< 50%), toutes les restrictions de libertés sont immédiatement annulées et l’Assemblée impose des compromis !'
),
h('button', {
onClick: triggerElections,
disabled: loading || !canCallElection,
style: btn(canCallElection ? '#9333ea' : '#475569')
}, loading
? (isEn ? 'Counting ballots...' : 'Dépouillement IA...')
: (canCallElection
? (isEn ? '🗳️ Call General Elections Now' : '🗳️ Lancer des Élections Générales maintenant')
: (isEn ? '⏳ Next election available in ' + elecDaysLeft + ' day(s)' : '⏳ Prochaine élection possible dans ' + elecDaysLeft + ' jour(s)'))
),
current.election_results && h('div', { style: { marginTop: '12px', background: '#1e293b', padding: '10px', borderRadius: '6px' } },
h('p', { style: { margin: '0 0 8px', color: '#fbbf24', fontWeight: 'bold' } },
isEn ? current.election_results.headline_en : current.election_results.headline_fr
),
 (current.election_results.parties || []).map((pt, idx) =>

h('div', { key: idx, style: { display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #334155', color: pt.is_player ? '#4ade80' : '#e2e8f0' } },
h('span', null, h('strong', null, pt.name), ' (' + (isEn ? pt.ideology_en : pt.ideology_fr) + ')'),
h('strong', null, pt.pct + '%')
)
)
)
),
h('h3', { style: { color: '#f472b6' } }, isEn ? '⚖️ Political Regime & Civil Liberties Reforms (4 Laws)' : '⚖️ Réformes de Régime & Libertés Publiques (4 Lois)'),
h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px' } },
POLITICAL_REFORMS.map((pRef) =>
h('div', { key: pRef.id, style: { ...box, borderColor: pRef.auth_delta > 0 ? '#ec4899' : '#22c55e', marginBottom: 0 } },
h('strong', { style: { color: '#f9a8d4', display: 'block', marginBottom: '4px' } }, isEn ? pRef.title_en : pRef.title_fr),
h('p', { style: { fontSize: '12px', color: '#cbd5e1', margin: '0 0 8px' } }, isEn ? pRef.desc_en : pRef.desc_fr),
h('button', {
onClick: () => applyPoliticalReform(pRef),
style: btn(pRef.auth_delta > 0 ? '#db2777' : '#16a34a')
}, isEn ? 'Enact Political Law' : 'Appliquer cette loi politique')
)
)
)
),
subTab === 'missions' && h('div', null,
h('select', { value: mType, onChange: (e) => setMType(e.target.value), style: inp },
h('option', { value: 'Expédition spatiale' }, missionLabels['Expédition spatiale']),
h('option', { value: 'Envahir un pays' }, missionLabels['Envahir un pays']),
h('option', { value: 'Fusionner avec un pays' }, missionLabels['Fusionner avec un pays'])
),
h('textarea', { placeholder: isEn ? 'Target and operation details...' : 'Cible et détails de l’opération...', value: mDetails, onChange: (e) => setMDetails(e.target.value), style: inp, rows: 2 }),
h('button', { onClick: runMission, disabled: loading, style: btn('#ea580c') }, loading ? 'AI...' : (isEn ? 'Launch Mission' : 'Lancer Mission')),
h('div', { style: { marginTop: '12px' } }, missions.filter((m) => m.country === current.name).map((m, i) =>
h('div', { key: i, style: box },
h('strong', null, '[' + (missionLabels[m.type] || m.type) + '] ' + m.details),
h('p', { style: { margin: '6px 0 0' } }, isEn ? m.outcome_en : m.outcome_fr)
)
))
),
subTab === 'messages' && h('div', null,
h('form', { onSubmit: sendMsg },
h('select', { value: msgTo, onChange: (e) => setMsgTo(e.target.value), style: inp },
h('option', { value: 'Canal Mondial' }, isEn ? 'All Countries (World Channel)' : 'Tous les pays'),
countries.filter((c) => c.name !== current.name).map((c, i) => h('option', { key: i, value: c.name }, c.name))
),
h('textarea', { placeholder: isEn ? 'Diplomatic message...' : 'Message diplomatique...', value: msgBody, onChange: (e) => setMsgBody(e.target.value), style: inp, rows: 2, required: true }),
h('button', { type: 'submit', style: btn('#2563eb') }, isEn ? 'Send' : 'Envoyer')
),
h('div', { style: { marginTop: '12px' } }, messages.map((m) =>
h('div', { key: m.id, style: box },
h('strong', null, m.from + ' ➔ ' + (m.to === 'Canal Mondial' && isEn ? 'World Channel' : m.to)),
' (' + m.date + ')',
h('p', { style: { margin: '6px 0 0' } }, m.text)
)
))
)
),
      subTab === 'guerre' && h('div', null,
  !current.active_war
    ? h('div', { style: { ...box, borderColor: '#dc2626' } },
        h('h3', { style: { marginTop: 0, color: '#f87171' } }, isEn ? '⚔️ Declare War & Invade a Country' : '⚔️ Déclarer la Guerre & Envahir un Pays'),
        h('p', { style: { fontSize: '13px', color: '#cbd5e1' } },
          isEn
            ? 'Invading a country unlocks 12 War Reforms and two gauges: Winner Score (reach 100 to annex provinces or demand 3-month war reparations) vs Collapse Score (at 100, a revolution erupts and forces immediate elections!).'
            : 'Envahir un pays débloque 12 Réformes de Guerre et deux jauges : le Score de Vainqueur (atteignez 100 pour annexer des provinces ou exiger des réparations sur 3 vrais mois) et le Score de Craquage (à 100, révolution immédiate et élections forcées !).'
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
      )
    : h('div', null,
        h('div', { style: { ...box, borderColor: '#ef4444', background: '#450a0a' } },
          h('h3', { style: { marginTop: 0, color: '#fca5a5' } },
            (isEn ? '⚔️ WAR AGAINST: ' : '⚔️ GUERRE CONTRE : ') + current.active_war.enemy
          ),
          h('div', { style: { marginBottom: '10px' } },
            h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' } },
              h('strong', { style: { color: '#4ade80' } }, (isEn ? '🏆 Winner Score: ' : '🏆 Score de Vainqueur : ') + (current.active_war.winner_score || 0) + ' / 100'),
              h('span', { style: { color: '#bbf7d0' } }, isEn ? '100 = Victory & Peace Treaty' : '100 = Victoire & Traité de Paix')
            ),
            h('div', { style: { width: '100%', height: '10px', background: '#1e293b', borderRadius: '5px', overflow: 'hidden' } },
              h('div', { style: { width: (current.active_war.winner_score || 0) + '%', height: '100%', background: '#22c55e' } })
            )
          ),
          h('div', null,
            h('div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '4px' } },
              h('strong', { style: { color: '#fbbf24' } }, (isEn ? '💥 Collapse Score: ' : '💥 Score de Craquage : ') + (current.active_war.collapse_score || 0) + ' / 100'),
              h('span', { style: { color: '#fde68a' } }, isEn ? '100 = Revolution & Forced Elections!' : '100 = Révolution & Élections forcées !')
            ),
            h('div', { style: { width: '100%', height: '10px', background: '#1e293b', borderRadius: '5px', overflow: 'hidden' } },
            h('div', { style: { width: '100%', height: '10px', background: '#1e293b', borderRadius: '5px', overflow: 'hidden' } },
              h('div', { style: { width: (current.active_war.collapse_score || 0) + '%', height: '100%', background: '#f59e0b' } })
            )
          )
          )
        ),

        current.active_war.victory_unlocked && h('div', { style: { ...box, borderColor: '#22c55e', background: '#052e16' } },
          h('h3', { style: { marginTop: 0, color: '#4ade80' } }, isEn ? '🏆 TOTAL VICTORY — Impose Your Peace Terms!' : '🏆 VICTOIRE TOTALE — Imposez vos conditions de paix !'),
          (() => {
            const enemyObj = countries.find((c) => c.name === current.active_war.enemy);
            const eProvLen = enemyObj?.provinces?.length || 0;
            const maxAllowed = eProvLen < 6 ? 2 : 4;
            return h('div', null,
              h('div', { style: { marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid #14532d' } },
                h('strong', { style: { display: 'block', marginBottom: '6px' } },
                  (isEn ? 'Option 1 — Annex Provinces (Max ' : 'Option 1 — Annexion de provinces (Max ') + maxAllowed + (eProvLen < 6 ? ' car adversaire < 6 prov.) :' : ' prov.) :')
                ),
                h('input', {
                  type: 'number',
                  min: 1,
                  max: maxAllowed,
                  value: Math.min(annexCount, maxAllowed),
                  onChange: (e) => setAnnexCount(Number(e.target.value)),
                  style: { ...inp, width: '100px', display: 'inline-block', marginRight: '8px' }
                }),
                h('button', { onClick: () => enforcePeaceTreaty('ANNEX'), style: btn('#16a34a') }, isEn ? 'Annex Provinces & End War' : 'Annexer ces provinces & Signer la paix')
              ),
              h('div', null,
                h('strong', { style: { display: 'block', marginBottom: '6px' } },
                  isEn ? 'Option 2 — War Reparations (Max 10 B $/month for 3 real months):' : 'Option 2 — Réparations de guerre (Max 10 Mds $/mois pendant 3 vrais mois) :'
                ),
                h('input', {
                  type: 'number',
                  min: 1,
                  max: 10,
                  value: reparationAmount,
                  onChange: (e) => setReparationAmount(Number(e.target.value)),
                  style: { ...inp, width: '100px', display: 'inline-block', marginRight: '8px' }
                }),
                h('button', { onClick: () => enforcePeaceTreaty('REPARATIONS'), style: btn('#0284c7') }, isEn ? 'Impose Reparations (3 Real Months)' : 'Exiger les réparations (3 vrais mois)')
              )
            );
          })()
        ),

        h('h3', { style: { color: '#f87171' } }, isEn ? '🎖️ War Reforms Panel (12 Measures)' : '🎖️ Panel des Réformes de Guerre (12 Mesures)'),
        h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '8px' } },
          WAR_REFORMS.map((wRef) =>
            h('div', { key: wRef.id, style: { ...box, borderColor: '#dc2626', marginBottom: 0 } },
              h('strong', { style: { color: '#fca5a5', display: 'block', marginBottom: '4px' } }, isEn ? wRef.title_en : wRef.title_fr),
              h('p', { style: { fontSize: '12px', color: '#e2e8f0', margin: '0 0 8px' } }, isEn ? wRef.desc_en : wRef.desc_fr),
              h('button', { onClick: () => enactWarReform(wRef), style: btn('#dc2626') }, isEn ? 'Enact War Measure' : 'Appliquer cette mesure')
            )
          )
        )
      )
),
tab === 'bourse' && current && h('div', null,
h('h2', { style: { color: '#fbbf24', marginTop: 0 } },
(isEn ? '🏛️ ' + (current.capital || current.name) + ' Stock Exchange (' + current.name + ')' : '🏛️ Bourse de ' + (current.capital || current.name) + ' (' + current.name + ')')
),
h('div', { style: { ...box, borderColor: '#d97706' } },
h('div', { style: { fontSize: '18px', marginBottom: '6px' } },
(isEn ? 'Index Value: ' : 'Indice Boursier : '),
h('strong', { style: { color: '#fbbf24' } }, (current.stock_index || 1000) + ' pts'),
world.bubble_active && h('span', { style: { marginLeft: '10px', color: '#4ade80', fontSize: '13px' } }, isEn ? '🫧 Bubble active (+' + (current.bubble_gain || 0) + ' pts at risk!)' : '🫧 Bulle active (+' + (current.bubble_gain || 0) + ' pts exposés au krach !)')
),
h('p', { style: { margin: 0, fontSize: '13px', color: '#cbd5e1' } },
isEn
? 'Your stock market reacts strongly to corporate taxes, moderately to state investments, budget deficit and household taxes (VAT, income tax).'
: 'Votre place boursière réagit fortement aux impôts sur les entreprises (IS, cotisations, dividendes), et plus modérément aux investissements de l’État, au déficit et aux impôts des ménages (TVA, impôt sur le revenu).'
)
),
h(LineChart, {
title: (isEn ? (current.capital || current.name) + ' Stock Index (pts)' : 'Indice de la Bourse de ' + (current.capital || current.name) + ' (pts)'),
unit: 'pts',
data: current.stock_history || [{ label: gameCal.shortLabel, stock: current.stock_index || 1000 }],
dataKey: 'stock',
color: '#fbbf24',
isEn,
zeroLine: false
}),
countries.length > 1 && h('div', { style: box },
h('h4', { style: { marginTop: 0, color: '#38bdf8' } }, isEn ? '🌍 World Stock Exchanges Comparison' : '🌍 Comparatif des Bourses Mondiales'),
countries.map((c, idx) =>
h('div', { key: c.name + 'stk' + idx, style: { display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #1e293b' } },
h('span', null, h('strong', null, (isEn ? (c.capital || c.name) + ' Exchange' : 'Bourse de ' + (c.capital || c.name))), ' (' + c.name + ')'),
h('strong', { style: { color: '#fbbf24' } }, (c.stock_index || 1000) + ' pts')
)
)
)
),
tab === 'classement' && countries.length > 0 && h('div', null,
h('h2', { style: { color: '#facc15', marginTop: 0 } }, isEn ? '🏆 World Nations Leaderboard' : '🏆 Classement Mondial des Nations'),
[
{ title: isEn ? '💰 By GDP (Billions $)' : '💰 Classement par PIB (Mds $)', key: 'gdp_billions', suffix: isEn ? ' B $' : ' Mds $', color: '#4ade80' },
{ title: isEn ? '🏛️ By Stock Exchange (pts)' : '🏛️ Classement Boursier (pts)', key: 'stock_index', suffix: ' pts', color: '#fbbf24' },
{ title: isEn ? '⚖️ By Stability Score (%)' : '⚖️ Classement par Stabilité (%)', key: 'stability', suffix: '%', color: '#38bdf8' },
{ title: isEn ? '🛡️ By Military Power (/100)' : '🛡️ Classement Puissance Militaire (/100)', key: 'military_power', suffix: '/100', color: '#f87171' }
].map((cat) => {
const sorted = [...countries].sort((a, b) => (Number(b[cat.key]) || 0) - (Number(a[cat.key]) || 0));
return h('div', { key: cat.key, style: { ...box, borderColor: cat.color } },
h('h3', { style: { marginTop: 0, color: cat.color } }, cat.title),
sorted.map((c, rank) => {
const medal = rank === 0 ? '🥇' : (rank === 1 ? '🥈' : (rank === 2 ? '🥉' : '#' + (rank + 1)));
return h('div', { key: c.name + cat.key, style: { display: 'flex', justifyContent: 'space-between', padding: '6px 4px', borderBottom: '1px solid #1e293b' } },
h('span', null, medal + ' ', h('strong', null, c.name), ' (' + (c.capital || 'Capitale') + ')'),
h('strong', { style: { color: cat.color } }, (c[cat.key] ?? (cat.key === 'stock_index' ? 1000 : 70)) + cat.suffix)
);
})
);
})
),
tab === 'graphiques' && current && h('div', null,
h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' } },
h('div', null,
h('h2', { style: { margin: 0 } }, (isEn ? '📈 Macroeconomic Charts — ' : '📈 Graphiques Macroéconomiques — ') + current.name),
h('small', { style: { color: '#94a3b8' } },
isEn
? ('Week #' + (gameCal.weekIndex + 1) + ' • Automatically reset every real week')
: ('Semaine #' + (gameCal.weekIndex + 1) + ' • Remis à zéro automatiquement chaque semaine réelle')
)
),
h('button', { onClick: () => runDailyTick(1, true), style: btn('#0284c7') }, isEn ? '⏩ Simulate +1 Day (Test)' : '⏩ Simuler +1 Jour (Test)')
),
h(LineChart, { title: isEn ? '1. GDP Growth (%)' : '1. Croissance du PIB (%)', unit: '%', data: current.macro_history, dataKey: 'gdp_growth', color: '#4ade80', isEn, zeroLine: true }),
h(LineChart, { title: isEn ? '2. Inflation Rate (%)' : '2. Taux d’Inflation (%)', unit: '%', data: current.macro_history, dataKey: 'inflation', color: '#fb923c', isEn, zeroLine: true }),
h(LineChart, { title: isEn ? '3. Unemployment Rate (%)' : '3. Taux de Chômage (%)', unit: '%', data: current.macro_history, dataKey: 'unemployment', color: '#38bdf8', isEn, zeroLine: false }),
h(LineChart, { title: isEn ? '4. Budget Balance / Deficit (B $)' : '4. Solde Budgétaire / Déficit (Mds $)', unit: isEn ? 'B $' : 'Mds $', data: current.macro_history, dataKey: 'deficit', color: '#f43f5e', isEn, zeroLine: true }),
h(LineChart, { title: isEn ? '5. Debt-to-GDP Ratio (%)' : '5. Ratio Dette / PIB (%)', unit: '%', data: current.macro_history, dataKey: 'debt_gdp', color: '#c084fc', isEn, zeroLine: false })
),
tab === 'journal' && h('div', null,
deletedCountries.length > 0 && h('div', { style: { ...box, borderColor: '#ef4444', background: '#450a0a' } },
h('h3', { style: { marginTop: 0, color: '#fca5a5' } }, isEn ? '🕊️ Fallen & Dissolved Nations Chronicle' : '🕊️ Chronique des Nations Disparues'),
deletedCountries.map((dc) =>
h('div', { key: dc.id, style: { borderBottom: '1px solid #7f1d1d', padding: '6px 0', fontSize: '13px' } },
h('strong', { style: { color: '#fbbf24' } }, '[' + dc.date + '] ' + dc.name + ' : '),
h('span', { style: { color: '#fecaca' } }, isEn ? dc.excerpt_en : dc.excerpt_fr)
)
)
),
!current
? h('p', null, isEn ? 'No active country. Create and approve your country to receive your newspaper.' : 'Aucun pays actif. Créez et validez votre pays pour recevoir votre journal.')
: h('div', null,
h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' } },
h('h2', { style: { margin: 0 } }, (isEn ? 'The Economic Daily — ' : 'Le Quotidien Économique — ') + current.name),
h('button', {
onClick: () => buildNews(true),
disabled: loading,
style: btn('#9333ea')
}, loading ? (isEn ? 'Writing edition...' : 'Rédaction en cours...') : (isEn ? '📰 Publish a New Edition Now' : '📰 Publier une nouvelle édition maintenant'))
),
h('div', { style: { ...box, borderColor: '#38bdf8' } },
h('h3', { style: { marginTop: 0, color: '#38bdf8' } }, isEn ? '📊 Live Macroeconomic Report' : '📊 Bilan Macroéconomique en Direct'),
isEn ? 'GDP Growth: ' : 'Croissance PIB : ', h('strong', null, current.gdp_growth + '%'),
isEn ? ' | Inflation: ' : ' | Inflation : ', h('strong', null, current.inflation + '%'),
isEn ? ' | Unemployment: ' : ' | Chômage : ', h('strong', null, current.unemployment + '%'),
isEn ? ' | Balance: ' : ' | Déficit : ', h('strong', { style: { color: curBalance < 0 ? '#f87171' : '#4ade80' } }, (curBalance < 0 ? Math.abs(curBalance) + (isEn ? ' B $ deficit' : ' Mds $ de déficit') : curBalance + (isEn ? ' B $ surplus' : ' Mds $ d’excédent'))),
isEn ? ' | Bond Rate: ' : ' | Taux d’emprunt : ', h('strong', null, curBondRate + '%'),
isEn ? ' | Stability: ' : ' | Stabilité : ', h('strong', null, curStab + '%'),
isEn ? ' | Stock Exchange: ' : ' | Bourse : ', h('strong', { style: { color: '#fbbf24' } }, (current.stock_index || 1000) + ' pts')
),
currentNewsList.map((ed, idx) =>
h('div', { key: ed.id || idx, style: { ...box, borderColor: idx === 0 ? '#fbbf24' : '#334155', marginTop: '14px' } },
h('div', { style: { fontSize: '12px', color: '#94a3b8', marginBottom: '4px' } },
(idx === 0 ? (isEn ? '🔥 LATEST EDITION • ' : '🔥 DERNIÈRE ÉDITION • ') : (isEn ? 'Archive • ' : 'Archive • ')) + ed.dateLabel
),
h('h3', { style: { color: '#fbbf24', marginTop: '4px' } }, isEn ? ed.data.headline_en : ed.data.headline_fr),
h('p', null, isEn ? ed.data.domestic_page_en : ed.data.domestic_page_fr),
h('h4', { style: { color: '#38bdf8', marginBottom: '4px' } }, isEn ? 'Markets & World' : 'Marchés & Monde'),
h('p', { style: { marginTop: 0 } }, isEn ? ed.data.world_page_en : ed.data.world_page_fr)
)
)
)
),
tab === 'admin' && isAdmin && h('div', null,
h('h2', null, isEn ? 'Admin Panel' : 'Panneau Admin'),
h('div', { style: { ...box, borderColor: '#38bdf8' } },
h('label', null, isEn ? 'Global Central Bank Rate (immediate impact on all countries): ' : 'Taux directeur mondial (impact immédiat sur tous les pays) : ', h('strong', { style: { color: '#38bdf8' } }, adminRateInput + '%')),
h('input', { type: 'range', min: '-1', max: '15', step: '0.25', value: adminRateInput, onChange: (e) => setAdminRateInput(parseFloat(e.target.value)), style: { width: '100%', margin: '8px 0' } }),
h('button', { onClick: applyAdminCentralRate, style: btn('#0284c7') }, isEn ? 'Apply Central Bank Rate Now' : 'Appliquer ce taux directeur maintenant')
),
h('div', { style: { ...box, borderColor: '#f59e0b' } },
h('h3', { style: { marginTop: 0, color: '#fbbf24' } }, isEn ? '🏛️ Financial Bubble & Global Crash Control' : '🏛️ Contrôle de la Bulle Financière & Krach Mondial'),
h('p', { style: { fontSize: '13px', color: '#cbd5e1', marginTop: 0 } },
isEn
? '1) Trigger a speculative bubble (stock exchanges surge). 2) Burst it at any time: exchanges lose all bubble gains + 15%, growth -6%, inflation -4%, debt cost +10%, and 6 emergency reforms unlock for players. 3) End crisis: +5% growth and rebound.'
: '1) Déclenchez une bulle financière (les bourses flambent). 2) Faites-la éclater à tout moment : les bourses perdent tous les gains de la bulle + 15%, croissance -6%, inflation -4%, coût de la dette +10%, et 6 réformes d’urgence se débloquent. 3) Arrêtez la crise : +5% de croissance et reprise.'
),
h('div', null,
h('button', { onClick: triggerBubble, disabled: world.bubble_active, style: btn(world.bubble_active ? '#475569' : '#d97706') }, isEn ? '🫧 Trigger Speculative Bubble' : '🫧 Déclencher une Bulle Financière'),
h('button', { onClick: burstBubbleCrash, style: btn('#dc2626') }, isEn ? '💥 Burst Bubble (Trigger Crash!)' : '💥 Faire Éclater la Bulle (Krach !)'),
world.crisis_active && h('button', { onClick: endGlobalCrisis, style: btn('#16a34a') }, isEn ? '🌤️ End Global Crisis (+5% Growth)' : '🌤️ Mettre fin à la Crise Mondiale (+5% Croissance)')
)
),
h('div', { style: box },
h('label', null, isEn ? 'Global Disaster:' : 'Catastrophe mondiale :'),
h('select', { value: selDisId, onChange: (e) => setSelDisId(e.target.value), style: inp },
DISASTERS.map((d) => h('option', { key: d.id, value: d.id }, isEn ? d.en : d.fr))
),
h('select', { value: selDur, onChange: (e) => setSelDur(Number(e.target.value)), style: inp },
h('option', { value: 1 }, isEn ? '1 month' : '1 mois'),
h('option', { value: 3 }, isEn ? '3 months' : '3 mois'),
h('option', { value: 6 }, isEn ? '6 months' : '6 mois'),
h('option', { value: 12 }, isEn ? '12 months' : '12 mois')
),
h('div', { style: { color: '#fbbf24', fontSize: '13px', marginBottom: '8px' } }, (isEn ? 'Effects: ' : 'Effets : ') + (isEn ? prevDis.eff_en : prevDis.eff_fr)),
h('button', { onClick: triggerDisaster, style: btn('#ea580c') }, isEn ? 'Apply & Send to AI' : "Appliquer & Envoyer à l'IA")
),
h('h3', null, (isEn ? 'Country Requests (' : 'Demandes de pays (') + pending.length + ')'),
pending.map((r) =>
h('div', { key: r.id, style: box },
h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
h('strong', null, r.country_name + ' (' + (r.capital || 'Capitale') + ') — ' + r.requested_provinces.length + ' province(s)'),
h('button', { onClick: () => setOpenReqId(openReqId === r.id ? null : r.id), style: btn('#475569') }, openReqId === r.id ? (isEn ? 'Hide' : 'Masquer') : (isEn ? 'View details' : 'Voir détails'))
),
openReqId === r.id && h('div', { style: { background: '#1e293b', padding: '10px', borderRadius: '6px', marginTop: '8px', fontSize: '13px' } },
h('p', null, h('strong', null, 'Provinces: '), r.requested_provinces.join(', ')),
h('p', null, h('strong', null, isEn ? 'Capital: ' : 'Capitale : '), r.capital || '-', ' | ', h('strong', null, isEn ? 'Regime: ' : 'Régime : '), r.regime, ' | ', h('strong', null, isEn ? 'GDP: ' : 'PIB : '), r.requested_gdp, ' | ', h('strong', null, isEn ? 'Language: ' : 'Langue : '), r.official_language),
h('p', null, h('strong', null, isEn ? 'Economy: ' : 'Économie : '), r.economy_text),
h('p', null, h('strong', null, isEn ? 'People, army & traditions: ' : 'Peuple, armée & traditions : '), r.people_and_neighbors_lore),
h('p', null, h('strong', null, isEn ? 'History: ' : 'Histoire : '), r.history_text)
),
h('div', { style: { marginTop: '8px' } },
h('button', { onClick: () => approveCountry(r), disabled: loading, style: btn('#16a34a') }, loading ? 'AI...' : (isEn ? 'Approve' : 'Accepter')),
h('button', { onClick: () => setPending(pending.filter((x) => x.id !== r.id)), style: btn('#dc2626') }, isEn ? 'Reject' : 'Refuser')
)
)
)
)
)
);
}
