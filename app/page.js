'use client';
import React, { useState, useEffect, useMemo } from 'react';
import { DISASTERS, generate35kProvinces } from './worldData';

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

  const allProvinces = useMemo(() => generate35kProvinces(), []);
  const [mapCont, setMapCont] = useState('Europa');
  const [provQuery, setProvQuery] = useState('');
  const [pickedProv, setPickedProv] = useState(null);

  const [world, setWorld] = useState({ central_bank_rate: 3.5, disaster_id: 'none', disaster_label_fr: 'Aucune catastrophe', disaster_effects_fr: 'Aucun impact négatif.', disaster_duration: 0, world_trade_delta: 0 });
  const [selDisId, setSelDisId] = useState('none');
  const [selDur, setSelDur] = useState(3);
  const [pending, setPending] = useState([]);
  const [countries, setCountries] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [reforms, setReforms] = useState([]);
  const [newReform, setNewReform] = useState('');
  const [messages, setMessages] = useState([]);
  const [msgTo, setMsgTo] = useState('Canal Mondial');
  const [msgBody, setMsgBody] = useState('');
  const [missions, setMissions] = useState([]);
  const [mType, setMType] = useState('Expédition spatiale');
  const [mDetails, setMDetails] = useState('');
  const [weeklyNews, setWeeklyNews] = useState({});
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ country_name: '', regime: '', requested_gdp: '', official_language: '', requested_provinces: '', economy_text: '', people_and_neighbors_lore: '', history_text: '' });

  useEffect(() => {
    const s = localStorage.getItem('econation_v9');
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
    localStorage.setItem('econation_v9', JSON.stringify({ world, countries, pending, reforms, messages, missions, weeklyNews }));
  }, [world, countries, pending, reforms, messages, missions, weeklyNews]);

  const current = countries[activeIdx];

  useEffect(() => {
    if (tab !== 'journal' || !current || loading) return;
    const saved = weeklyNews[current.name];
    const now = Date.now();
    if (!saved || (now - saved.timestamp) >= ONE_WEEK_MS) {
      buildNews();
    }
  }, [tab, current?.name]);

  const shownProvs = useMemo(() => {
    const q = provQuery.trim().toLowerCase();
    return allProvinces.filter((p) => (mapCont === 'ALL' || p.continent === mapCont) && (!q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q))).slice(0, 80);
  }, [allProvinces, mapCont, provQuery]);

  const pickProvince = (pName) => {
    const arr = form.requested_provinces ? form.requested_provinces.split(',').map((s) => s.trim()).filter(Boolean) : [];
    if (!arr.includes(pName)) setForm({ ...form, requested_provinces: [...arr, pName].join(', ') });
    alert(lang === 'fr' ? 'Province "' + pName + '" ajoutée !' : 'Province "' + pName + '" added!');
  };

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
    const item = { id: Date.now(), ...form, requested_provinces: form.requested_provinces.split(',').map((s) => s.trim()).filter(Boolean) };
    setPending([...pending, item]);
    setForm({ country_name: '', regime: '', requested_gdp: '', official_language: '', requested_provinces: '', economy_text: '', people_and_neighbors_lore: '', history_text: '' });
    alert(lang === 'fr' ? 'Demande envoyée aux Admins !' : 'Request sent to Admins!');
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

  const enactReform = async () => {
    if (!newReform.trim() || !current) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'evaluate_reform', payload: { country: current, reform: newReform, world } }) });
      const imp = await res.json();
      if (imp.error) throw new Error(imp.error);
      setCountries(countries.map((c, i) => i !== activeIdx ? c : { ...c, gdp_growth: Number((c.gdp_growth + (imp.gdp_delta || 0)).toFixed(2)), inflation: Number((c.inflation + (imp.inflation_delta || 0)).toFixed(2)), unemployment: Number((c.unemployment + (imp.unemployment_delta || 0)).toFixed(2)), debt_gdp: Number((c.debt_gdp + (imp.debt_delta || 0)).toFixed(2)), stability: Math.min(100, Math.max(0, Math.round(c.stability + (imp.stability_delta || 0)))) }));
      setReforms([...reforms, { country: current.name, title: newReform, reaction_fr: imp.reaction_fr, reaction_en: imp.reaction_en }]);
      setNewReform('');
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
      setCountries(countries.map((c, i) => i !== activeIdx ? c : { ...c, gdp_growth: Number((c.gdp_growth + (out.gdp_delta || 0)).toFixed(2)), military_power: Math.min(100, Math.max(0, Math.round(c.military_power + (out.military_delta || 0)))), stability: Math.min(100, Math.max(0, Math.round(c.stability + (out.stability_delta || 0)))), debt_gdp: Number((c.debt_gdp + (out.debt_delta || 0)).toFixed(2)) }));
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
      alert('Erreur IA (serveur occupé, réessayez dans 1 minute) : ' + err.message);
    }
    setLoading(false);
  };

  const activeDis = DISASTERS.find((d) => d.id === world.disaster_id) || DISASTERS[0];
  const prevDis = DISASTERS.find((d) => d.id === selDisId) || DISASTERS[0];
  const box = { background: '#0f172a', padding: '12px', borderRadius: '8px', border: '1px solid #334155', marginBottom: '12px' };
  const inp = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', marginBottom: '10px', boxSizing: 'border-box' };
  const btn = (bg) => ({ padding: '10px 14px', background: bg, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '8px', fontWeight: 'bold' });

  const currentNewsEntry = current ? weeklyNews[current.name] : null;
const daysLeft = currentNewsEntry ? Math.max(0, Math.ceil((ONE_WEEK_MS - (Date.now() - currentNewsEntry.timestamp)) / (24 * 60 * 60 * 1000))) : 0;
return h('div', { style: { padding: '20px', fontFamily: 'sans-serif', background: '#0f172a', color: '#fff', minHeight: '100vh' } },
h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' } },
h('div', null,
h('h1', { style: { color: '#38bdf8', margin: 0 } }, 'ECONATION'),
h('small', { style: { color: '#94a3b8' } }, realTime)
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
h('div', { style: { marginBottom: '18px', display: 'flex', flexWrap: 'wrap', gap: '6px' } },
h('button', { onClick: () => setTab('accueil'), style: btn(tab === 'accueil' ? '#2563eb' : '#334155') }, lang === 'fr' ? 'Demande de Pays' : 'Country Request'),
h('button', { onClick: () => setTab('carte'), style: btn(tab === 'carte' ? '#0d9488' : '#334155') }, lang === 'fr' ? 'Carte (35 000 Provinces)' : 'Map (35k)'),
countries.length > 0 && h('button', { onClick: () => setTab('pays'), style: btn(tab === 'pays' ? '#16a34a' : '#15803d') }, '★ ' + (lang === 'fr' ? 'Accès au Pays (' + current?.name + ')' : 'Country Access (' + current?.name + ')')),
h('button', { onClick: () => setTab('journal'), style: btn(tab === 'journal' ? '#9333ea' : '#334155') }, lang === 'fr' ? 'Journal Hebdo' : 'Weekly News'),
isAdmin && h('button', { onClick: () => setTab('admin'), style: btn(tab === 'admin' ? '#dc2626' : '#7f1d1d') }, 'Admin (' + pending.length + ')')
),
h('div', { style: { background: '#1e293b', padding: '20px', borderRadius: '8px' } },
tab === 'accueil' && h('form', { onSubmit: sendCountryReq },
h('h2', null, lang === 'fr' ? 'Demande de création de Pays' : 'Country Request'),
h('input', { placeholder: '1. Nom du pays', value: form.country_name, onChange: (e) => setForm({ ...form, country_name: e.target.value }), style: inp, required: true }),
h('input', { placeholder: '2. Régime politique', value: form.regime, onChange: (e) => setForm({ ...form, regime: e.target.value }), style: inp, required: true }),
h('input', { placeholder: '3. PIB (ex: 450 milliards $)', value: form.requested_gdp, onChange: (e) => setForm({ ...form, requested_gdp: e.target.value }), style: inp, required: true }),
h('input', { placeholder: '4. Langue officielle', value: form.official_language, onChange: (e) => setForm({ ...form, official_language: e.target.value }), style: inp, required: true }),
h('input', { placeholder: '5. Provinces choisies sur la carte', value: form.requested_provinces, onChange: (e) => setForm({ ...form, requested_provinces: e.target.value }), style: inp, required: true }),
h('textarea', { placeholder: "6. Description de l'économie", value: form.economy_text, onChange: (e) => setForm({ ...form, economy_text: e.target.value }), style: inp, rows: 2, required: true }),
h('textarea', { placeholder: "7. Description du peuple, de l'armée, du pays et des traditions", value: form.people_and_neighbors_lore, onChange: (e) => setForm({ ...form, people_and_neighbors_lore: e.target.value }), style: inp, rows: 3, required: true }),
h('textarea', { placeholder: "8. Petit résumé de 5 lignes sur l'histoire du pays", value: form.history_text, onChange: (e) => setForm({ ...form, history_text: e.target.value }), style: inp, rows: 4, required: true }),
h('button', { type: 'submit', style: btn('#38bdf8') }, lang === 'fr' ? 'Envoyer la demande' : 'Submit')
),
tab === 'carte' && h('div', null,
h('h2', null, lang === 'fr' ? 'Carte des 35 000 Provinces & Mers' : 'Map of 35,000 Provinces & Seas'),
h('div', { style: box }, 'Taux : ' + world.central_bank_rate + '% | Commerce : ' + world.world_trade_delta + '% | Crise : ' + (lang === 'fr' ? activeDis.fr : activeDis.en)),
h('div', { style: { display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' } },
['Europa', 'Ameria Nord', 'Ameria Sud', 'Afriqua', 'Asiana', 'Oceania', 'ALL'].map((c) =>
h('button', { key: c, onClick: () => setMapCont(c), style: btn(mapCont === c ? '#0284c7' : '#334155') }, c === 'ALL' ? 'Toutes (35k)' : c)
)
),
h('input', { placeholder: 'Rechercher province (ex: Europa Prov. 42)...', value: provQuery, onChange: (e) => setProvQuery(e.target.value), style: inp }),
h('div', { style: { position: 'relative', width: '100%', height: '240px', background: '#0369a1', borderRadius: '8px', border: '2px solid #38bdf8', marginBottom: '12px' } },
h('span', { style: { position: 'absolute', top: '6px', left: '8px', fontSize: '12px', color: '#bae6fd' } }, 'Océans Atlantia / Pacifia / Méridia'),
shownProvs.map((p) =>
h('div', { key: p.code, title: p.name, onClick: () => setPickedProv(p), style: { position: 'absolute', left: p.x + '%', top: p.y + '%', width: '9px', height: '9px', borderRadius: '50%', background: pickedProv?.code === p.code ? '#f43f5e' : p.col, border: '1px solid #fff', cursor: 'pointer' } })
)
),
pickedProv && h('div', { style: { ...box, borderColor: '#38bdf8' } },
h('strong', null, pickedProv.name),
' (' + pickedProv.code + ') ',
h('button', { onClick: () => pickProvince(pickedProv.name), style: { ...btn('#16a34a'), marginLeft: '10px' } }, '+ Ajouter à ma demande')
),
h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '6px', maxHeight: '160px', overflowY: 'auto' } },
shownProvs.map((p) =>
h('div', { key: p.code, onClick: () => setPickedProv(p), style: { background: '#0f172a', padding: '6px', borderRadius: '4px', border: '1px solid #334155', cursor: 'pointer', fontSize: '12px' } },
h('strong', null, p.name)
)
)
)
),
tab === 'pays' && current && h('div', null,
h('h2', null, current.name + ' (' + current.regime + ')'),
h('p', null, lang === 'fr' ? current.summary_fr : current.summary_en),
h('div', { style: box }, 'Provinces : ' + (current.provinces ? current.provinces.join(', ') : '') + ' | PIB : ' + (current.gdp_billions || 450) + ' Mds $ (' + current.gdp_growth + '%) | Inflation : ' + current.inflation + '% | Chômage : ' + current.unemployment + '% | Dette : ' + current.debt_gdp + '% | Militaire : ' + current.military_power + '/100 | Stabilité : ' + current.stability + '/100'),
h('div', { style: { marginBottom: '12px' } },
h('button', { onClick: () => setSubTab('reformes'), style: btn(subTab === 'reformes' ? '#16a34a' : '#334155') }, 'Réformes'),
h('button', { onClick: () => setSubTab('missions'), style: btn(subTab === 'missions' ? '#ea580c' : '#334155') }, 'Missions Spéciales'),
h('button', { onClick: () => setSubTab('messages'), style: btn(subTab === 'messages' ? '#2563eb' : '#334155') }, 'Messages')
),
subTab === 'reformes' && h('div', null,
h('input', { placeholder: 'Votre réforme...', value: newReform, onChange: (e) => setNewReform(e.target.value), style: inp }),
h('button', { onClick: enactReform, disabled: loading, style: btn('#16a34a') }, loading ? 'IA...' : 'Promulguer'),
h('ul', null, reforms.filter((r) => r.country === current.name).map((r, i) =>
h('li', { key: i }, h('strong', null, r.title), ' : ' + (lang === 'fr' ? r.reaction_fr : r.reaction_en))
))
),
subTab === 'missions' && h('div', null,
h('select', { value: mType, onChange: (e) => setMType(e.target.value), style: inp },
h('option', { value: 'Expédition spatiale' }, 'Expédition spatiale'),
h('option', { value: 'Envahir un pays' }, 'Envahir un pays'),
h('option', { value: 'Fusionner avec un pays' }, 'Fusionner avec un pays')
),
h('textarea', { placeholder: 'Cible et détails...', value: mDetails, onChange: (e) => setMDetails(e.target.value), style: inp, rows: 2 }),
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
h('textarea', { placeholder: 'Message aux joueurs...', value: msgBody, onChange: (e) => setMsgBody(e.target.value), style: inp, rows: 2, required: true }),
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
h('h2', null, 'Édition Hebdomadaire — ' + current.name),
h('div', { style: { ...box, borderColor: '#9333ea', color: '#e9d5ff' } },
daysLeft > 0
? '📰 Édition de la semaine publiée le ' + currentNewsEntry.dateLabel + '. Prochaine édition automatique dans ' + daysLeft + ' jour(s).'
: '📰 Génération automatique de votre édition de la semaine...'
),
loading && h('p', { style: { color: '#38bdf8' } }, 'Rédaction du journal en cours par l’IA...'),
currentNewsEntry && h('div', { style: { marginTop: '12px' } },
h('div', { style: box }, h('h3', null, 'National'), h('p', null, lang === 'fr' ? currentNewsEntry.data.domestic_page_fr : currentNewsEntry.data.domestic_page_en)),
h('div', { style: box }, h('h3', null, 'Monde'), h('p', null, lang === 'fr' ? currentNewsEntry.data.world_page_fr : currentNewsEntry.data.world_page_en))
)
)
),
tab === 'admin' && isAdmin && h('div', null,
h('h2', null, 'Panneau Admin'),
h('div', { style: box },
h('label', null, 'Taux directeur : ', h('strong', null, world.central_bank_rate + '%')),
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
h('h3', null, 'Demandes (' + pending.length + ')'),
pending.map((r) =>
h('div', { key: r.id, style: box },
h('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } },
h('strong', null, r.country_name + ' — ' + r.requested_provinces.join(', ')),
h('button', { onClick: () => setOpenReqId(openReqId === r.id ? null : r.id), style: btn('#475569') }, openReqId === r.id ? 'Masquer' : 'Voir détails')
),
openReqId === r.id && h('div', { style: { background: '#1e293b', padding: '10px', borderRadius: '6px', marginTop: '8px', fontSize: '13px' } },
h('p', null, h('strong', null, 'Régime : '), r.regime, ' | ', h('strong', null, 'PIB : '), r.requested_gdp, ' | ', h('strong', null, 'Langue : '), r.official_language),
h('p', null, h('strong', null, 'Économie : '), r.economy_text),
h('p', null, h('strong', null, 'Peuple, armée & traditions : '), r.people_and_neighbors_lore),
h('p', null, h('strong', null, 'Histoire (5 lignes) : '), r.history_text)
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
