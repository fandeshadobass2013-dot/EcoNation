'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { DISASTERS, CONTINENTS, SEAS, generateWorldMap24k, REFORMS_200 } from './worldData';

const h = React.createElement;
const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export default function EcoNationApp() {
  const ADMIN_CODE = 'codeeconation';
  const [lang, setLang] = useState('fr');
  const [tab, setTab] = useState('accueil');
  const [subTab, setSubTab] = useState('reformes');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [realTime, setRealTime] = useState('');
  const [openReqId, setOpenReqId] = useState(null);

  useEffect(() => {
    const tick = () => setRealTime(new Date().toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'full', timeStyle: 'short' }));
    tick();
    const t = setInterval(tick, 30000);
    return () => clearInterval(t);
  }, [lang]);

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
    setSliderVal(r.defaultValue);
  };

  const filteredReforms = useMemo(() => {
    const q = refQuery.trim().toLowerCase();
    return REFORMS_200.filter((r) => (refCat === 'ALL' || r.category === refCat) && (!q || r.title.toLowerCase().includes(q) || r.id.toLowerCase().includes(q)));
  }, [refCat, refQuery]);

  const reformCategories = useMemo(() => {
    const s = new Set(REFORMS_200.map((r) => r.category));
    return ['ALL', ...Array.from(s)];
  }, []);

  const calcBudgetImpact = (ref, val) => {
    const diff = val - ref.defaultValue;
    const revDelta = Number((diff * ref.revPerUnit).toFixed(1));
    const spendDelta = Number((diff * ref.spendPerUnit).toFixed(1));
    const netDelta = Number((revDelta - spendDelta).toFixed(1));
    return { revDelta, spendDelta, netDelta };
  };

  const toggleProvince = (provName) => {
    if (selectedProvs.includes(provName)) {
      setSelectedProvs(selectedProvs.filter((p) => p !== provName));
    } else {
      setSelectedProvs([...selectedProvs, provName]);
    }
  };

  const zoomBox = useMemo(() => {
    if (mapZoom === 'Ameria Nord') return { x: 4, y: 10, w: 32, h: 38 };
    if (mapZoom === 'Ameria Sud') return { x: 18, y: 47, w: 24, h: 42 };
    if (mapZoom === 'Europa') return { x: 39, y: 11, w: 24, h: 28 };
    if (mapZoom === 'Afriqua') return { x: 39, y: 38, w: 28, h: 43 };
    if (mapZoom === 'Asiana') return { x: 58, y: 11, w: 38, h: 45 };
    if (mapZoom === 'Oceania') return { x: 71, y: 58, w: 26, h: 28 };
    return { x: 0, y: 5, w: 100, h: 88 };
  }, [mapZoom]);

  const visibleMapProvs = useMemo(() => {
    const q = provSearch.trim().toLowerCase();
    const inBox = allProvinces.filter((p) => p.x >= zoomBox.x && p.x <= zoomBox.x + zoomBox.w && p.y >= zoomBox.y && p.y <= zoomBox.y + zoomBox.h && (!q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q)));
    if (mapZoom === 'WORLD' && !q) {
      return inBox.filter((_, idx) => idx % 10 === 0);
    }
    return inBox.slice(0, 1200);
  }, [allProvinces, zoomBox, mapZoom, provSearch]);

  const triggerDisaster = () => {
    const d = DISASTERS.find((x) => x.id === selDisId) || DISASTERS[0];
    const dur = d.id === 'none' ? 0 : selDur;
    setWorld({ ...world, disaster_id: d.id, disaster_label_fr: d.fr, disaster_effects_fr: d.eff_fr, disaster_duration: dur, world_trade_delta: d.trade });
    if (d.id !== 'none') {
      setCountries(countries.map((c) => ({ ...c, gdp_growth: Number((c.gdp_growth + d.gdp).toFixed(2)), inflation: Number((c.inflation + d.inf).toFixed(2)) })));
    }
    alert(lang === 'fr' ? 'Décision enregistrée et transmise à l’IA.' : 'Saved & sent to AI.');
  };

  const sendCountryReq = (e) => {
    e.preventDefault();
    if (selectedProvs.length === 0) {
      alert('Cliquez sur au moins une province sur la carte du monde avant d’envoyer votre demande !');
      return;
    }
    const item = { id: Date.now(), ...form, requested_provinces: selectedProvs };
    setPending([...pending, item]);
    setForm({ country_name: '', regime: '', requested_gdp: '', official_language: '', economy_text: '', people_and_neighbors_lore: '', history_text: '' });
    setSelectedProvs([]);
    alert('Demande envoyée aux Admins avec vos ' + item.requested_provinces.length + ' province(s) !');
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
      alert('Erreur : ' + err.message);
    }
    setLoading(false);
  };

  const enactSliderReform = async () => {
    if (!current || !activeReformObj) return;
    const impact = calcBudgetImpact(activeReformObj, sliderVal);
    const labelStr = sliderVal + ' ' + activeReformObj.unit;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'evaluate_reform',
          payload: { country: current, reform: activeReformObj.title, sliderLabel: labelStr, budgetDelta: impact.netDelta, world }
        })
      });
      const imp = await res.json();
      if (imp.error) throw new Error(imp.error);
      setCountries(countries.map((c, i) => i !== activeIdx ? c : {
        ...c,
        budget_revenue: Math.max(10, Number(((c.budget_revenue || 160) + impact.revDelta).toFixed(1))),
        budget_spending: Math.max(10, Number(((c.budget_spending || 168) + impact.spendDelta).toFixed(1))),
        gdp_growth: Number((c.gdp_growth + (imp.gdp_delta || 0)).toFixed(2)),
        inflation: Number((c.inflation + (imp.inflation_delta || 0)).toFixed(2)),
        unemployment: Math.max(0.5, Number((c.unemployment + (imp.unemployment_delta || 0)).toFixed(2))),
        debt_gdp: Math.max(0, Number((c.debt_gdp + (imp.debt_delta || 0)).toFixed(2))),
        bond_rate: Math.max(0.5, Number(((c.bond_rate || 3.5) + (imp.bond_rate_delta || 0)).toFixed(2))),
        stability: Math.min(100, Math.max(0, Math.round(c.stability + (imp.stability_delta || 0))))
      }));
      setReforms([...reforms, {
        country: current.name,
        title: activeReformObj.title + ' (' + labelStr + ')',
        netBudget: impact.netDelta,
        reaction_fr: imp.citizen_reaction_fr,
        reaction_en: imp.citizen_reaction_en
      }]);
    } catch (err) {
      alert('Erreur : ' + err.message);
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
alert('Erreur : ' + err.message);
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
alert('Erreur IA : ' + err.message);
}
setLoading(false);
};
const activeDis = DISASTERS.find((d) => d.id === world.disaster_id) || DISASTERS[0];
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
return h('div', { style: { padding: '20px', fontFamily: 'sans-serif', background: '#0f172a', color: '#fff', minHeight: '100vh' } },
h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' } },
h('div', null,
h('h1', { style: { color: '#38bdf8', margin: 0 } }, 'ECONATION'),
h('small', { style: { color: '#94a3b8' } }, realTime + ' • ' + allProvinces.length + ' provinces mondiales')
),
h('div', null,
h('button', { onClick: () => setLang(lang === 'fr' ? 'en' : 'fr'), style: btn('#475569') }, lang === 'fr' ? '🇫🇷 Français' : '🇬🇧 English'),
isAdmin
? h('span', { style: { background: '#dc2626', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold' } }, 'Admin (' + pending.length + ')')
: h('button', { onClick: () => setShowAdmin(!showAdmin), style: btn('#334155') }, lang === 'fr' ? 'Devenir Admin' : 'Become Admin')
)
),
showAdmin && !isAdmin && h('div', { style: box },
h('input', { type: 'password', placeholder: 'Code admin...', value: codeInput, onChange: (e) => setCodeInput(e.target.value), style: inp }),
h('button', { onClick: () => { if (codeInput.trim().toLowerCase() === ADMIN_CODE) { setIsAdmin(true); setShowAdmin(false); } else alert('Code faux'); }, style: btn('#2563eb') }, 'Valider')
),
h('div', { style: { marginBottom: '18px', display: 'flex', flexWrap: 'wrap', gap: '4px' } },
h('button', { onClick: () => setTab('accueil'), style: btn(tab === 'accueil' ? '#2563eb' : '#334155') }, 'Demande de Pays (' + selectedProvs.length + ')'),
h('button', { onClick: () => setTab('carte'), style: btn(tab === 'carte' ? '#0d9488' : '#334155') }, 'Carte du Monde (' + allProvinces.length + ')'),
countries.length > 0 && h('button', { onClick: () => setTab('pays'), style: btn(tab === 'pays' ? '#16a34a' : '#15803d') }, '★ Mon Pays (' + current?.name + ')'),
h('button', { onClick: () => setTab('journal'), style: btn(tab === 'journal' ? '#9333ea' : '#334155') }, 'Journal Hebdo'),
isAdmin && h('button', { onClick: () => setTab('admin'), style: btn(tab === 'admin' ? '#dc2626' : '#7f1d1d') }, 'Admin (' + pending.length + ')')
),
h('div', { style: { background: '#1e293b', padding: '20px', borderRadius: '8px' } },
tab === 'accueil' && h('form', { onSubmit: sendCountryReq },
h('h2', null, 'Demande de création de Pays'),
h('div', { style: { ...box, borderColor: '#0d9488' } },
h('strong', null, 'Provinces sélectionnées sur la carte (' + selectedProvs.length + ') : '),
selectedProvs.length === 0
? h('span', { style: { color: '#fbbf24' } }, 'Aucune — allez dans l’onglet Carte du Monde et cliquez sur vos provinces.')
: h('span', { style: { color: '#4ade80' } }, selectedProvs.join(', ')),
h('div', { style: { marginTop: '8px' } },
h('button', { type: 'button', onClick: () => setTab('carte'), style: btn('#0d9488') }, 'Ouvrir la Carte pour choisir mes provinces'),
selectedProvs.length > 0 && h('button', { type: 'button', onClick: () => setSelectedProvs([]), style: btn('#dc2626') }, 'Vider la sélection')
)
),
h('input', { placeholder: '1. Nom du pays', value: form.country_name, onChange: (e) => setForm({ ...form, country_name: e.target.value }), style: inp, required: true }),
h('input', { placeholder: '2. Régime politique', value: form.regime, onChange: (e) => setForm({ ...form, regime: e.target.value }), style: inp, required: true }),
h('input', { placeholder: '3. PIB souhaité (ex: 450 milliards $)', value: form.requested_gdp, onChange: (e) => setForm({ ...form, requested_gdp: e.target.value }), style: inp, required: true }),
h('input', { placeholder: '4. Langue officielle', value: form.official_language, onChange: (e) => setForm({ ...form, official_language: e.target.value }), style: inp, required: true }),
h('textarea', { placeholder: "5. Description de l'économie", value: form.economy_text, onChange: (e) => setForm({ ...form, economy_text: e.target.value }), style: inp, rows: 2, required: true }),
h('textarea', { placeholder: "6. Description du peuple, de l'armée, du pays et des traditions", value: form.people_and_neighbors_lore, onChange: (e) => setForm({ ...form, people_and_neighbors_lore: e.target.value }), style: inp, rows: 3, required: true }),
h('textarea', { placeholder: "7. Petit résumé de 5 lignes sur l'histoire du pays", value: form.history_text, onChange: (e) => setForm({ ...form, history_text: e.target.value }), style: inp, rows: 4, required: true }),
h('button', { type: 'submit', style: btn('#38bdf8') }, 'Envoyer la demande aux Admins')
),
tab === 'carte' && h('div', null,
h('h2', null, 'Carte Géopolitique (' + allProvinces.length + ' Provinces & Mers)'),
h('div', { style: box },
'Cliquez sur un continent pour zoomer, puis cliquez directement sur les provinces pour les ajouter à votre demande de pays. ',
h('strong', { style: { color: '#4ade80' } }, 'Sélection actuelle : ' + selectedProvs.length + ' province(s)')
),
h('div', { style: { marginBottom: '10px' } },
['WORLD', 'Europa', 'Ameria Nord', 'Ameria Sud', 'Afriqua', 'Asiana', 'Oceania'].map((z) =>
h('button', { key: z, onClick: () => setMapZoom(z), style: btn(mapZoom === z ? '#0284c7' : '#334155') }, z === 'WORLD' ? '🌍 Vue Mondiale' : '🔍 Zoom ' + z)
)
),
h('input', { placeholder: 'Filtrer une province par nom ou code (ex: EU-0120)...', value: provSearch, onChange: (e) => setProvSearch(e.target.value), style: inp }),
h('svg', {
viewBox: zoomBox.x + ' ' + zoomBox.y + ' ' + zoomBox.w + ' ' + zoomBox.h,
style: { width: '100%', height: '380px', background: '#0c4a6e', borderRadius: '8px', border: '2px solid #38bdf8', display: 'block', marginBottom: '12px' }
},
SEAS.map((s) =>
h('text', { key: s.name, x: s.x, y: s.y, fill: '#7dd3fc', fontSize: mapZoom === 'WORLD' ? '2.1' : '1.1', fontStyle: 'italic', opacity: 0.85 }, s.name)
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
return h('rect', {
key: p.id,
x: p.x,
y: p.y,
width: mapZoom === 'WORLD' ? '0.9' : p.w,
height: mapZoom === 'WORLD' ? '0.9' : p.h,
fill: isSel ? '#f43f5e' : p.color,
stroke: isSel ? '#ffffff' : '#0f172a',
strokeWidth: isSel ? '0.12' : '0.04',
style: { cursor: 'pointer' },
onClick: () => toggleProvince(p.name)
}, h('title', null, p.name + ' (' + p.id + ') — Cliquer pour sélectionner'));
})
),
selectedProvs.length > 0 && h('div', { style: { ...box, borderColor: '#f43f5e' } },
h('strong', null, 'Provinces choisies (' + selectedProvs.length + ') : '),
selectedProvs.join(', '),
h('div', { style: { marginTop: '8px' } },
h('button', { onClick: () => setTab('accueil'), style: btn('#16a34a') }, 'Valider ces provinces dans ma demande ➔')
)
)
),
tab === 'pays' && current && h('div', null,
h('h2', null, current.name + ' (' + current.regime + ')'),
h('p', null, lang === 'fr' ? current.summary_fr : current.summary_en),
h('div', { style: { ...box, borderColor: '#38bdf8' } },
h('strong', null, '💰 Budget de l’État (en temps réel) : '),
'Recettes : ', h('strong', { style: { color: '#4ade80' } }, curRev + ' Mds $'),
' | Dépenses : ', h('strong', { style: { color: '#fbbf24' } }, curSpend + ' Mds $'),
' | Solde : ', h('strong', { style: { color: curBalance >= 0 ? '#4ade80' : '#f87171' } }, (curBalance >= 0 ? '+' : '') + curBalance + ' Mds $ (' + (curBalance >= 0 ? 'Excédent' : 'Déficit') + ')'),
h('div', { style: { fontSize: '12px', color: '#94a3b8', marginTop: '6px' } },
'🔒 Croissance, inflation, chômage, taux d’intérêt et réaction de la population sont calculés par l’IA et révélés chaque semaine dans le Journal Hebdo.'
)
),
h('div', { style: { marginBottom: '12px' } },
h('button', { onClick: () => setSubTab('reformes'), style: btn(subTab === 'reformes' ? '#16a34a' : '#334155') }, '200 Réformes & Curseurs'),
h('button', { onClick: () => setSubTab('missions'), style: btn(subTab === 'missions' ? '#ea580c' : '#334155') }, 'Missions Spéciales'),
h('button', { onClick: () => setSubTab('messages'), style: btn(subTab === 'messages' ? '#2563eb' : '#334155') }, 'Diplomatie')
),
subTab === 'reformes' && h('div', null,
h('div', { style: { ...box, borderColor: '#16a34a' } },
h('h3', { style: { marginTop: 0, color: '#4ade80' } }, 'Réglage de la réforme : ' + activeReformObj.title),
h('div', { style: { marginBottom: '8px' } },
'Curseur : ', h('strong', { style: { fontSize: '18px', color: '#38bdf8' } }, sliderVal + ' ' + activeReformObj.unit),
' (Min : ' + activeReformObj.min + ' | Max : ' + activeReformObj.max + ')'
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
'Impact budgétaire immédiat : Recettes ',
h('strong', { style: { color: previewBudget.revDelta >= 0 ? '#4ade80' : '#f87171' } }, (previewBudget.revDelta >= 0 ? '+' : '') + previewBudget.revDelta + ' Mds $'),
' | Dépenses ',
h('strong', { style: { color: previewBudget.spendDelta <= 0 ? '#4ade80' : '#fbbf24' } }, (previewBudget.spendDelta >= 0 ? '+' : '') + previewBudget.spendDelta + ' Mds $'),
' | Solde net : ',
h('strong', { style: { color: previewBudget.netDelta >= 0 ? '#4ade80' : '#f87171' } }, (previewBudget.netDelta >= 0 ? '+' : '') + previewBudget.netDelta + ' Mds $')
),
h('button', { onClick: enactSliderReform, disabled: loading, style: btn('#16a34a') }, loading ? 'Calcul IA en cours...' : 'Promulguer cette réforme')
),
h('div', { style: { marginBottom: '8px' } },
reformCategories.map((cat) =>
h('button', { key: cat, onClick: () => setRefCat(cat), style: btn(refCat === cat ? '#0284c7' : '#334155') }, cat === 'ALL' ? 'Toutes (200)' : cat)
)
),
h('input', { placeholder: 'Rechercher parmi les 200 réformes (ex: retraite, capitalisation, défense, tech, nucléaire)...', value: refQuery, onChange: (e) => setRefQuery(e.target.value), style: inp }),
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
h('strong', { style: { color: '#38bdf8' } }, r.id + ' • ' + r.category),
h('div', null, r.title)
)
)
),
h('h4', null, 'Réformes déjà adoptées par votre gouvernement :'),
reforms.filter((r) => r.country === current.name).map((r, i) =>
h('div', { key: i, style: box },
h('strong', null, r.title),
' (Budget : ' + (r.netBudget >= 0 ? '+' : '') + r.netBudget + ' Mds $)',
h('p', { style: { margin: '4px 0 0', fontSize: '13px', color: '#cbd5e1' } }, lang === 'fr' ? r.reaction_fr : r.reaction_en)
)
)
),
subTab === 'missions' && h('div', null,
h('select', { value: mType, onChange: (e) => setMType(e.target.value), style: inp },
h('option', { value: 'Expédition spatiale' }, 'Expédition spatiale'),
h('option', { value: 'Envahir un pays' }, 'Envahir un pays'),
h('option', { value: 'Fusionner avec un pays' }, 'Fusionner avec un pays')
),
h('textarea', { placeholder: 'Cible et détails de l’opération...', value: mDetails, onChange: (e) => setMDetails(e.target.value), style: inp, rows: 2 }),
h('button', { onClick: runMission, disabled: loading, style: btn('#ea580c') }, loading ? 'IA...' : 'Lancer Mission'),
h('div', { style: { marginTop: '12px' } }, missions.filter((m) => m.country === current.name).map((m, i) =>
h('div', { key: i, style: box },
h('strong', null, '[' + m.type + '] ' + m.details),
h('p', { style: { margin: '6px 0 0' } }, lang === 'fr' ? m.outcome_fr : m.outcome_en)
)
))
),
subTab === 'messages' && h('div', null,
h('form', { onSubmit: sendMsg },
h('select', { value: msgTo, onChange: (e) => setMsgTo(e.target.value), style: inp },
h('option', { value: 'Canal Mondial' }, 'Tous les pays'),
countries.filter((c) => c.name !== current.name).map((c, i) => h('option', { key: i, value: c.name }, c.name))
),
h('textarea', { placeholder: 'Message diplomatique...', value: msgBody, onChange: (e) => setMsgBody(e.target.value), style: inp, rows: 2, required: true }),
h('button', { type: 'submit', style: btn('#2563eb') }, 'Envoyer')
),
h('div', { style: { marginTop: '12px' } }, messages.map((m) =>
h('div', { key: m.id, style: box },
h('strong', null, m.from + ' ➔ ' + m.to),
' (' + m.date + ')',
h('p', { style: { margin: '6px 0 0' } }, m.text)
)
))
)
),
tab === 'journal' && (!current
? h('p', null, 'Aucun pays actif. Créez et validez votre pays pour recevoir votre édition hebdomadaire.')
: h('div', null,
h('h2', null, 'Le Quotidien Économique — ' + current.name),
h('div', { style: { ...box, borderColor: '#9333ea', color: '#e9d5ff' } },
daysLeft > 0
? '📰 Édition publiée le ' + currentNewsEntry.dateLabel + '. Prochaine édition automatique dans ' + daysLeft + ' jour(s).'
: '📰 Rédaction automatique de votre édition hebdomadaire en cours...'
),
loading && h('p', { style: { color: '#38bdf8' } }, 'Analyse de votre économie et rédaction par l’IA...'),
currentNewsEntry && h('div', { style: { marginTop: '12px' } },
h('div', { style: { ...box, borderColor: '#38bdf8' } },
h('h3', { style: { marginTop: 0, color: '#38bdf8' } }, '📊 Bilan Macroéconomique Révélé'),
'Croissance PIB : ', h('strong', null, current.gdp_growth + '%'),
' | Inflation : ', h('strong', null, current.inflation + '%'),
' | Chômage : ', h('strong', null, current.unemployment + '%'),
' | Déficit : ', h('strong', { style: { color: curBalance < 0 ? '#f87171' : '#4ade80' } }, (curBalance < 0 ? Math.abs(curBalance) + ' Mds $ de déficit' : curBalance + ' Mds $ d’excédent')),
' | Taux d’emprunt : ', h('strong', null, (current.bond_rate || 3.5) + '%')
),
h('div', { style: box },
h('h3', { style: { color: '#fbbf24' } }, lang === 'fr' ? currentNewsEntry.data.headline_fr : currentNewsEntry.data.headline_en),
h('p', null, lang === 'fr' ? currentNewsEntry.data.domestic_page_fr : currentNewsEntry.data.domestic_page_en)
),
h('div', { style: box },
h('h3', null, 'Marchés & Monde'),
h('p', null, lang === 'fr' ? currentNewsEntry.data.world_page_fr : currentNewsEntry.data.world_page_en)
)
)
)
),
tab === 'admin' && isAdmin && h('div', null,
h('h2', null, 'Panneau Admin'),
h('div', { style: box },
h('label', null, 'Taux directeur mondial : ', h('strong', null, world.central_bank_rate + '%')),
h('input', { type: 'range', min: '-1', max: '15', step: '0.25', value: world.central_bank_rate, onChange: (e) => setWorld({ ...world, central_bank_rate: parseFloat(e.target.value) }), style: { width: '100%' } })
),
h('div', { style: box },
h('label', null, 'Catastrophe mondiale :'),
h('select', { value: selDisId, onChange: (e) => setSelDisId(e.target.value), style: inp },
DISASTERS.map((d) => h('option', { key: d.id, value: d.id }, lang === 'fr' ? d.fr : d.en))
),
h('select', { value: selDur, onChange: (e) => setSelDur(Number(e.target.value)), style: inp },
h('option', { value: 1 }, '1 mois'),
h('option', { value: 3 }, '3 mois'),
h('option', { value: 6 }, '6 mois'),
h('option', { value: 12 }, '12 mois')
),
h('div', { style: { color: '#fbbf24', fontSize: '13px', marginBottom: '8px' } }, 'Effets : ' + (lang === 'fr' ? prevDis.eff_fr : prevDis.eff_en)),
h('button', { onClick: triggerDisaster, style: btn('#ea580c') }, "Appliquer & Envoyer à l'IA")
),
h('h3', null, 'Demandes de pays (' + pending.length + ')'),
pending.map((r) =>
h('div', { key: r.id, style: box },
h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
h('strong', null, r.country_name + ' — ' + r.requested_provinces.length + ' province(s)'),
h('button', { onClick: () => setOpenReqId(openReqId === r.id ? null : r.id), style: btn('#475569') }, openReqId === r.id ? 'Masquer' : 'Voir détails')
),
openReqId === r.id && h('div', { style: { background: '#1e293b', padding: '10px', borderRadius: '6px', marginTop: '8px', fontSize: '13px' } },
h('p', null, h('strong', null, 'Provinces : '), r.requested_provinces.join(', ')),
h('p', null, h('strong', null, 'Régime : '), r.regime, ' | ', h('strong', null, 'PIB : '), r.requested_gdp, ' | ', h('strong', null, 'Langue : '), r.official_language),
h('p', null, h('strong', null, 'Économie : '), r.economy_text),
h('p', null, h('strong', null, 'Peuple, armée & traditions : '), r.people_and_neighbors_lore),
h('p', null, h('strong', null, 'Histoire : '), r.history_text)
),
h('div', { style: { marginTop: '8px' } },
h('button', { onClick: () => approveCountry(r), disabled: loading, style: btn('#16a34a') }, loading ? 'IA...' : 'Accepter'),
h('button', { onClick: () => setPending(pending.filter((x) => x.id !== r.id)), style: btn('#dc2626') }, 'Refuser')
)
)
)
)
)
);
}
