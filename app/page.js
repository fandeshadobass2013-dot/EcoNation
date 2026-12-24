'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { DISASTERS, CONTINENTS, SEAS, generateWorldMap24k, REFORMS_200 } from './worldData';

const h = React.createElement;
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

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

  useEffect(() => {
    const tick = () => setRealTime(new Date().toLocaleString(isEn ? 'en-US' : 'fr-FR', { dateStyle: 'full', timeStyle: 'short' }));
    tick();
    const t = setInterval(tick, 30000);
    return () => clearInterval(t);
  }, [isEn]);

  const allProvinces = useMemo(() => generateWorldMap24k(), []);
  const [mapZoom, setMapZoom] = useState('WORLD');
  const [provSearch, setProvSearch] = useState('');
  const [selectedProvs, setSelectedProvs] = useState([]);

  const [world, setWorld] = useState({ central_bank_rate: 3.5, disaster_id: 'none', disaster_label_fr: 'Aucune catastrophe', disaster_effects_fr: 'Aucun impact négatif.', disaster_duration: 0, world_trade_delta: 0 });
  const [selDisId, setSelDisId] = useState('none');
  const [selDur, setSelDur] = useState(3);
  const [pending, setPending] = useState([]);
  const [countries, setCountries] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);

  const [refCat, setRefCat] = useState('ALL');
  const [refQuery, setRefQuery] = useState('');
  const [selRefId, setSelRefId] = useState('REF-001');
  const [sliderVal, setSliderVal] = useState(64);
  const [reforms, setReforms] = useState([]);

  const [messages, setMessages] = useState([]);
  const [msgTo, setMsgTo] = useState('Canal Mondial');
  const [msgBody, setMsgBody] = useState('');
  const [missions, setMissions] = useState([]);
  const [mType, setMType] = useState('Expédition spatiale');
  const [mDetails, setMDetails] = useState('');
  const [weeklyNews, setWeeklyNews] = useState({});
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ country_name: '', regime: '', requested_gdp: '', official_language: '', economy_text: '', people_and_neighbors_lore: '', history_text: '' });

  useEffect(() => {
    const s = localStorage.getItem('econation_v10');
    if (s) {
      const p = JSON.parse(s);
      if (p.world) setWorld(p.world);
      if (p.countries) setCountries(p.countries);
      if (p.pending) setPending(p.pending);
      if (p.reforms) setReforms(p.reforms);
      if (p.messages) setMessages(p.messages);
      if (p.missions) setMissions(p.missions);
      if (p.weeklyNews) setWeeklyNews(p.weeklyNews);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('econation_v10', JSON.stringify({ world, countries, pending, reforms, messages, missions, weeklyNews }));
  }, [world, countries, pending, reforms, messages, missions, weeklyNews]);

  const current = countries[activeIdx];

  useEffect(() => {
    if (tab !== 'journal' || !current || loading) return;
    const saved = weeklyNews[current.name];
    if (!saved || (Date.now() - saved.timestamp) >= ONE_WEEK_MS) {
      buildNews();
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
    return [{ key: 'ALL', label: isEn ? 'All (200)' : 'Toutes (200)' }, ...Array.from(map.values())];
  }, [isEn]);

  const calcBudgetImpact = (ref, val) => {
    const prevVal = current?.reform_levels?.[ref.id] ?? ref.defaultValue;
    const diff = val - prevVal;
    const revDelta = Number((diff * ref.revPerUnit).toFixed(1));
    const spendDelta = Number((diff * ref.spendPerUnit).toFixed(1));
    const netDelta = Number((revDelta - spendDelta).toFixed(1));
    return { revDelta, spendDelta, netDelta, diff, prevVal };
  };

  const toggleProvince = (provName) => {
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
    const inBox = allProvinces.filter((p) => p.x >= zoomBox.x && p.x <= zoomBox.x + zoomBox.w && p.y >= zoomBox.y && p.y <= zoomBox.y + zoomBox.h && (!q || p.name.toLowerCase().includes(q) || p.name_en.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)));
    return inBox.slice(0, 2500);
  }, [allProvinces, zoomBox, provSearch]);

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
    if (selectedProvs.length === 0) {
      alert(isEn ? 'Click on at least one province on the World Map before submitting your request!' : 'Cliquez sur au moins une province sur la carte du monde avant d’envoyer votre demande !');
      return;
    }
    const item = { id: Date.now(), ...form, requested_provinces: selectedProvs };
    setPending([...pending, item]);
    setForm({ country_name: '', regime: '', requested_gdp: '', official_language: '', economy_text: '', people_and_neighbors_lore: '', history_text: '' });
    setSelectedProvs([]);
    alert(isEn ? ('Request sent to Admins with your ' + item.requested_provinces.length + ' province(s)!') : ('Demande envoyée aux Admins avec vos ' + item.requested_provinces.length + ' province(s) !'));
  };

  const approveCountry = async (item) => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'generate_country', payload: item }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setCountries([...countries, { name: item.country_name, regime: item.regime, provinces: item.requested_provinces, language: item.official_language, ...data }]);
      setPending(pending.filter((r) => r.id !== item.id));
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
    const labelStr = sliderVal + ' ' + (isEn ? activeReformObj.unit_en : activeReformObj.unit_fr);
    const refTitle = isEn ? activeReformObj.title_en : activeReformObj.title_fr;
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
            oldLabel: impact.prevVal + ' ' + activeReformObj.unit_fr,
            sliderLabel: sliderVal + ' ' + activeReformObj.unit_fr,
            budgetDelta: impact.netDelta,
            world
          }
        })
      });
      const imp = await res.json();
      if (imp.error) throw new Error(imp.error);
      setCountries(countries.map((c, i) => i !== activeIdx ? c : {
        ...c,
        reform_levels: { ...(c.reform_levels || {}), [activeReformObj.id]: sliderVal },
        budget_revenue: Math.max(10, Number(((c.budget_revenue || 160) + impact.revDelta).toFixed(1))),
        budget_spending: Math.max(10, Number(((c.budget_spending || 168) + impact.spendDelta).toFixed(1))),
        gdp_growth: Number((c.gdp_growth + (imp.gdp_delta || 0)).toFixed(2)),
inflation: Math.max(-2, Number((c.inflation + (imp.inflation_delta || 0)).toFixed(2))),
unemployment: Math.max(0.5, Number((c.unemployment + (imp.unemployment_delta || 0)).toFixed(2))),
debt_gdp: Math.max(0, Number((c.debt_gdp + (imp.debt_delta || 0)).toFixed(2))),
bond_rate: Math.max(0.5, Number(((c.bond_rate || 3.5) + (imp.bond_rate_delta || 0)).toFixed(2))),
stability: Math.min(100, Math.max(0, Math.round(c.stability + (imp.stability_delta || 0))))
}));
setReforms([...reforms, {
country: current.name,
title: refTitle + ' (' + impact.prevVal + ' ➔ ' + labelStr + ')',
title_fr: activeReformObj.title_fr + ' (' + impact.prevVal + ' ➔ ' + sliderVal + ' ' + activeReformObj.unit_fr + ')',
title_en: activeReformObj.title_en + ' (' + impact.prevVal + ' ➔ ' + sliderVal + ' ' + activeReformObj.unit_en + ')',
netBudget: impact.netDelta,
reaction_fr: imp.citizen_reaction_fr,
reaction_en: imp.citizen_reaction_en
}]);
} catch (err) {
alert((isEn ? 'Error: ' : 'Erreur : ') + err.message);
}
setLoading(false);
};
const runMission = async () => {
if (!mDetails.trim() || !current) return;
setLoading(true);
try {
const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'special_mission', payload: { country: current, missionType: mType, details: mDetails, world } }) });
const out = await res.json();
if (out.error) throw new Error(out.error);
setCountries(countries.map((c, i) => i !== activeIdx ? c : {
...c,
budget_spending: Number(((c.budget_spending || 168) + (out.spending_delta || 10)).toFixed(1)),
gdp_growth: Number((c.gdp_growth + (out.gdp_delta || 0)).toFixed(2)),
military_power: Math.min(100, Math.max(0, Math.round(c.military_power + (out.military_delta || 0)))),
stability: Math.min(100, Math.max(0, Math.round(c.stability + (out.stability_delta || 0)))),
debt_gdp: Number((c.debt_gdp + (out.debt_delta || 0)).toFixed(2))
}));
setMissions([...missions, { country: current.name, type: mType, details: mDetails, outcome_fr: out.outcome_fr, outcome_en: out.outcome_en }]);
setMDetails('');
} catch (err) {
alert((isEn ? 'Error: ' : 'Erreur : ') + err.message);
}
setLoading(false);
};
const sendMsg = (e) => {
e.preventDefault();
if (!msgBody.trim() || !current) return;
setMessages([...messages, { id: Date.now(), from: current.name, to: msgTo, text: msgBody, date: realTime }]);
setMsgBody('');
};
const buildNews = async () => {
if (!current) return;
const saved = weeklyNews[current.name];
if (saved && (Date.now() - saved.timestamp) < ONE_WEEK_MS) return;
setLoading(true);
try {
const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'generate_newspaper', payload: { game_month: realTime, country: current, world, reforms, missions } }) });
const data = await res.json();
if (data.error) throw new Error(data.error);
setWeeklyNews((prev) => ({ ...prev, [current.name]: { data, timestamp: Date.now(), dateLabel: realTime } }));
} catch (err) {
alert((isEn ? 'AI Error: ' : 'Erreur IA : ') + err.message);
}
setLoading(false);
};
const prevDis = DISASTERS.find((d) => d.id === selDisId) || DISASTERS[0];
const box = { background: '#0f172a', padding: '12px', borderRadius: '8px', border: '1px solid #334155', marginBottom: '12px' };
const inp = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', marginBottom: '10px', boxSizing: 'border-box' };
const btn = (bg) => ({ padding: '9px 13px', background: bg, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '6px', marginBottom: '6px', fontWeight: 'bold' });
const currentNewsEntry = current ? weeklyNews[current.name] : null;
const daysLeft = currentNewsEntry ? Math.max(0, Math.ceil((ONE_WEEK_MS - (Date.now() - currentNewsEntry.timestamp)) / (24 * 60 * 60 * 1000))) : 0;
const curRev = current ? (current.budget_revenue || 160) : 0;
const curSpend = current ? (current.budget_spending || 168) : 0;
const curBalance = Number((curRev - curSpend).toFixed(1));
const previewBudget = calcBudgetImpact(activeReformObj, sliderVal);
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
h('small', { style: { color: '#94a3b8' } }, realTime + ' • ' + allProvinces.length + (isEn ? ' world provinces' : ' provinces mondiales'))
),
h('div', null,
h('button', { onClick: () => setLang(isEn ? 'fr' : 'en'), style: btn('#475569') }, isEn ? '🇬🇧 English' : '🇫🇷 Français'),
isAdmin
? h('span', { style: { background: '#dc2626', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold' } }, 'Admin (' + pending.length + ')')
: h('button', { onClick: () => setShowAdmin(!showAdmin), style: btn('#334155') }, isEn ? 'Become Admin' : 'Devenir Admin')
)
),
showAdmin && !isAdmin && h('div', { style: box },
h('input', { type: 'password', placeholder: isEn ? 'Admin code...' : 'Code admin...', value: codeInput, onChange: (e) => setCodeInput(e.target.value), style: inp }),
h('button', { onClick: () => { if (codeInput.trim().toLowerCase() === ADMIN_CODE) { setIsAdmin(true); setShowAdmin(false); } else alert(isEn ? 'Wrong code' : 'Code faux'); }, style: btn('#2563eb') }, isEn ? 'Submit' : 'Valider')
),
h('div', { style: { marginBottom: '18px', display: 'flex', flexWrap: 'wrap', gap: '4px' } },
h('button', { onClick: () => setTab('accueil'), style: btn(tab === 'accueil' ? '#2563eb' : '#334155') }, (isEn ? 'Country Request (' : 'Demande de Pays (') + selectedProvs.length + ')'),
h('button', { onClick: () => setTab('carte'), style: btn(tab === 'carte' ? '#0d9488' : '#334155') }, (isEn ? 'World Map (' : 'Carte du Monde (') + allProvinces.length + ')'),
countries.length > 0 && h('button', { onClick: () => setTab('pays'), style: btn(tab === 'pays' ? '#16a34a' : '#15803d') }, (isEn ? '★ My Country (' : '★ Mon Pays (') + current?.name + ')'),
h('button', { onClick: () => setTab('journal'), style: btn(tab === 'journal' ? '#9333ea' : '#334155') }, isEn ? 'Weekly Newspaper' : 'Journal Hebdo'),
isAdmin && h('button', { onClick: () => setTab('admin'), style: btn(tab === 'admin' ? '#dc2626' : '#7f1d1d') }, 'Admin (' + pending.length + ')')
),
h('div', { style: { background: '#1e293b', padding: '20px', borderRadius: '8px' } },
tab === 'accueil' && h('form', { onSubmit: sendCountryReq },
h('h2', null, isEn ? 'Country Creation Request' : 'Demande de création de Pays'),
h('div', { style: { ...box, borderColor: '#0d9488' } },
h('strong', null, (isEn ? 'Selected provinces on the map (' : 'Provinces sélectionnées sur la carte (') + selectedProvs.length + ') : '),
selectedProvs.length === 0
? h('span', { style: { color: '#fbbf24' } }, isEn ? 'None — go to the World Map tab and click on your provinces.' : 'Aucune — allez dans l’onglet Carte du Monde et cliquez sur vos provinces.')
: h('span', { style: { color: '#4ade80' } }, selectedProvs.join(', ')),
h('div', { style: { marginTop: '8px' } },
h('button', { type: 'button', onClick: () => setTab('carte'), style: btn('#0d9488') }, isEn ? 'Open Map to choose provinces' : 'Ouvrir la Carte pour choisir mes provinces'),
selectedProvs.length > 0 && h('button', { type: 'button', onClick: () => setSelectedProvs([]), style: btn('#dc2626') }, isEn ? 'Clear selection' : 'Vider la sélection')
)
),
h('input', { placeholder: isEn ? '1. Country name' : '1. Nom du pays', value: form.country_name, onChange: (e) => setForm({ ...form, country_name: e.target.value }), style: inp, required: true }),
h('input', { placeholder: isEn ? '2. Political regime' : '2. Régime politique', value: form.regime, onChange: (e) => setForm({ ...form, regime: e.target.value }), style: inp, required: true }),
h('input', { placeholder: isEn ? '3. Desired GDP (e.g. 450 billion $)' : '3. PIB souhaité (ex: 450 milliards $)', value: form.requested_gdp, onChange: (e) => setForm({ ...form, requested_gdp: e.target.value }), style: inp, required: true }),
h('input', { placeholder: isEn ? '4. Official language' : '4. Langue officielle', value: form.official_language, onChange: (e) => setForm({ ...form, official_language: e.target.value }), style: inp, required: true }),
h('textarea', { placeholder: isEn ? '5. Economy description' : "5. Description de l'économie", value: form.economy_text, onChange: (e) => setForm({ ...form, economy_text: e.target.value }), style: inp, rows: 2, required: true }),
h('textarea', { placeholder: isEn ? '6. Description of people, army, country and traditions' : "6. Description du peuple, de l'armée, du pays et des traditions", value: form.people_and_neighbors_lore, onChange: (e) => setForm({ ...form, people_and_neighbors_lore: e.target.value }), style: inp, rows: 3, required: true }),
h('textarea', { placeholder: isEn ? '7. Short 5-line summary of the country history' : "7. Petit résumé de 5 lignes sur l'histoire du pays", value: form.history_text, onChange: (e) => setForm({ ...form, history_text: e.target.value }), style: inp, rows: 4, required: true }),
h('button', { type: 'submit', style: btn('#38bdf8') }, isEn ? 'Send Request to Admins' : 'Envoyer la demande aux Admins')
),
tab === 'carte' && h('div', null,
h('h2', null, (isEn ? 'Geopolitical Map (' : 'Carte Géopolitique (') + allProvinces.length + (isEn ? ' Provinces & Seas)' : ' Provinces & Mers)')),
h('div', { style: box },
isEn
? 'Click a continent to zoom in, then click directly on provinces to add them to your country request. '
: 'Cliquez sur un continent pour zoomer, puis cliquez directement sur les provinces pour les ajouter à votre demande de pays. ',
h('strong', { style: { color: '#4ade80' } }, (isEn ? 'Current selection: ' : 'Sélection actuelle : ') + selectedProvs.length + ' province(s)')
),
h('div', { style: { marginBottom: '10px' } },
['WORLD', 'Europa', 'Ameria Nord', 'Ameria Sud', 'Afriqua', 'Asiana', 'Oceania'].map((z) =>
h('button', { key: z, onClick: () => setMapZoom(z), style: btn(mapZoom === z ? '#0284c7' : '#334155') }, continentZoomLabels[z])
)
),
h('input', { placeholder: isEn ? 'Filter province by name or code (e.g. EU-0120)...' : 'Filtrer une province par nom ou code (ex: EU-0120)...', value: provSearch, onChange: (e) => setProvSearch(e.target.value), style: inp }),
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
const isSel = selectedProvs.includes(p.name);
const dispName = isEn ? p.name_en : p.name;
return h('rect', {
key: p.id,
x: p.x,
y: p.y,
width: p.w,
height: p.h,
fill: isSel ? '#f43f5e' : p.color,
stroke: isSel ? '#ffffff' : '#0f172a',
strokeWidth: isSel ? '0.16' : '0.07',
style: { cursor: 'pointer' },
onClick: () => toggleProvince(p.name)
}, h('title', null, dispName + ' (' + p.id + ') — ' + (isEn ? 'Click to select' : 'Cliquer pour sélectionner')));
})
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
h('h2', null, current.name + ' (' + current.regime + ')'),
h('p', null, isEn ? current.summary_en : current.summary_fr),
h('div', { style: { ...box, borderColor: '#38bdf8' } },
h('strong', null, isEn ? '💰 State Budget (real-time): ' : '💰 Budget de l’État (en temps réel) : '),
isEn ? 'Revenue: ' : 'Recettes : ', h('strong', { style: { color: '#4ade80' } }, curRev + (isEn ? ' B $' : ' Mds $')),
isEn ? ' | Spending: ' : ' | Dépenses : ', h('strong', { style: { color: '#fbbf24' } }, curSpend + (isEn ? ' B $' : ' Mds $')),
isEn ? ' | Balance: ' : ' | Solde : ', h('strong', { style: { color: curBalance >= 0 ? '#4ade80' : '#f87171' } }, (curBalance >= 0 ? '+' : '') + curBalance + (isEn ? ' B $ (' + (curBalance >= 0 ? 'Surplus' : 'Deficit') + ')' : ' Mds $ (' + (curBalance >= 0 ? 'Excédent' : 'Déficit') + ')')),
h('div', { style: { fontSize: '12px', color: '#94a3b8', marginTop: '6px' } },
isEn
? '🔒 GDP growth, inflation, unemployment, bond rates and public reaction are computed by AI and revealed every week in the Weekly Newspaper.'
: '🔒 Croissance, inflation, chômage, taux d’intérêt et réaction de la population sont calculés par l’IA et révélés chaque semaine dans le Journal Hebdo.'
)
),
h('div', { style: { marginBottom: '12px' } },
h('button', { onClick: () => setSubTab('reformes'), style: btn(subTab === 'reformes' ? '#16a34a' : '#334155') }, isEn ? '200 Reforms & Sliders' : '200 Réformes & Curseurs'),
h('button', { onClick: () => setSubTab('missions'), style: btn(subTab === 'missions' ? '#ea580c' : '#334155') }, isEn ? 'Special Missions' : 'Missions Spéciales'),
h('button', { onClick: () => setSubTab('messages'), style: btn(subTab === 'messages' ? '#2563eb' : '#334155') }, isEn ? 'Diplomacy' : 'Diplomatie')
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
h('strong', { style: { color: previewBudget.netDelta >= 0 ? '#4ade80' : '#f87171' } }, (previewBudget.netDelta >= 0 ? '+' : '') + previewBudget.netDelta + (isEn ? ' B $' : ' Mds $'))
),
h('button', {
onClick: enactSliderReform,
disabled: loading || previewBudget.diff === 0,
style: btn(previewBudget.diff === 0 ? '#475569' : '#16a34a')
}, loading ? (isEn ? 'AI computing...' : 'Calcul IA en cours...') : (previewBudget.diff === 0 ? (isEn ? 'Already active' : 'Déjà en vigueur') : (isEn ? 'Enact this Reform' : 'Promulguer cette réforme')))
),
h('div', { style: { marginBottom: '8px' } },
reformCategories.map((cat) =>
h('button', { key: cat.key, onClick: () => setRefCat(cat.key), style: btn(refCat === cat.key ? '#0284c7' : '#334155') }, cat.label)
)
),
h('input', { placeholder: isEn ? 'Search among 200 reforms (e.g. retirement, defense, tech, nuclear)...' : 'Rechercher parmi les 200 réformes (ex: retraite, capitalisation, défense, tech, nucléaire)...', value: refQuery, onChange: (e) => setRefQuery(e.target.value), style: inp }),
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
tab === 'journal' && (!current
? h('p', null, isEn ? 'No active country. Create and approve your country to receive your weekly edition.' : 'Aucun pays actif. Créez et validez votre pays pour recevoir votre édition hebdomadaire.')
: h('div', null,
h('h2', null, (isEn ? 'The Economic Daily — ' : 'Le Quotidien Économique — ') + current.name),
h('div', { style: { ...box, borderColor: '#9333ea', color: '#e9d5ff' } },
daysLeft > 0
? (isEn
? '📰 Edition published on ' + currentNewsEntry.dateLabel + '. Next automatic edition in ' + daysLeft + ' day(s).'
: '📰 Édition publiée le ' + currentNewsEntry.dateLabel + '. Prochaine édition automatique dans ' + daysLeft + ' jour(s).')
: (isEn
? '📰 Automatically drafting your weekly edition...'
: '📰 Rédaction automatique de votre édition hebdomadaire en cours...')
),
loading && h('p', { style: { color: '#38bdf8' } }, isEn ? 'Analyzing your economy and writing article via AI...' : 'Analyse de votre économie et rédaction par l’IA...'),
currentNewsEntry && h('div', { style: { marginTop: '12px' } },
h('div', { style: { ...box, borderColor: '#38bdf8' } },
h('h3', { style: { marginTop: 0, color: '#38bdf8' } }, isEn ? '📊 Revealed Macroeconomic Report' : '📊 Bilan Macroéconomique Révélé'),
isEn ? 'GDP Growth: ' : 'Croissance PIB : ', h('strong', null, current.gdp_growth + '%'),
isEn ? ' | Inflation: ' : ' | Inflation : ', h('strong', null, current.inflation + '%'),
isEn ? ' | Unemployment: ' : ' | Chômage : ', h('strong', null, current.unemployment + '%'),
isEn ? ' | Balance: ' : ' | Déficit : ', h('strong', { style: { color: curBalance < 0 ? '#f87171' : '#4ade80' } }, (curBalance < 0 ? Math.abs(curBalance) + (isEn ? ' B $ deficit' : ' Mds $ de déficit') : curBalance + (isEn ? ' B $ surplus' : ' Mds $ d’excédent'))),
isEn ? ' | Bond Rate: ' : ' | Taux d’emprunt : ', h('strong', null, (current.bond_rate || 3.5) + '%')
),
h('div', { style: box },
h('h3', { style: { color: '#fbbf24' } }, isEn ? currentNewsEntry.data.headline_en : currentNewsEntry.data.headline_fr),
h('p', null, isEn ? currentNewsEntry.data.domestic_page_en : currentNewsEntry.data.domestic_page_fr)
),
h('div', { style: box },
h('h3', null, isEn ? 'Markets & World' : 'Marchés & Monde'),
h('p', null, isEn ? currentNewsEntry.data.world_page_en : currentNewsEntry.data.world_page_fr)
)
)
)
),
tab === 'admin' && isAdmin && h('div', null,
h('h2', null, isEn ? 'Admin Panel' : 'Panneau Admin'),
h('div', { style: box },
h('label', null, isEn ? 'Global Central Bank Rate: ' : 'Taux directeur mondial : ', h('strong', null, world.central_bank_rate + '%')),
h('input', { type: 'range', min: '-1', max: '15', step: '0.25', value: world.central_bank_rate, onChange: (e) => setWorld({ ...world, central_bank_rate: parseFloat(e.target.value) }), style: { width: '100%' } })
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
h('strong', null, r.country_name + ' — ' + r.requested_provinces.length + ' province(s)'),
h('button', { onClick: () => setOpenReqId(openReqId === r.id ? null : r.id), style: btn('#475569') }, openReqId === r.id ? (isEn ? 'Hide' : 'Masquer') : (isEn ? 'View details' : 'Voir détails'))
),
openReqId === r.id && h('div', { style: { background: '#1e293b', padding: '10px', borderRadius: '6px', marginTop: '8px', fontSize: '13px' } },
h('p', null, h('strong', null, 'Provinces: '), r.requested_provinces.join(', ')),
h('p', null, h('strong', null, isEn ? 'Regime: ' : 'Régime : '), r.regime, ' | ', h('strong', null, isEn ? 'GDP: ' : 'PIB : '), r.requested_gdp, ' | ', h('strong', null, isEn ? 'Language: ' : 'Langue : '), r.official_language),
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
