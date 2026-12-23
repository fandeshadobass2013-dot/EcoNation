'use client';
import React, { useState, useEffect, useMemo } from 'react';

export default function EcoNationApp() {
  const ADMIN_CODE = 'codeeconation';
  const [lang, setLang] = useState('fr');
  const [tab, setTab] = useState('accueil');
  const [subTab, setSubTab] = useState('reformes');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [realTime, setRealTime] = useState('');
  const [expandedReqId, setExpandedReqId] = useState(null);

  useEffect(() => {
    const tick = () => setRealTime(new Date().toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'full', timeStyle: 'short' }));
    tick();
    const t = setInterval(tick, 30000);
    return () => clearInterval(t);
  }, [lang]);

  const allProvinces = useMemo(() => {
    const regions = [
      { c: 'Europa', p: 'EU', n: 6500, x0: 44, x1: 58, y0: 18, y1: 36, col: '#22c55e' },
      { c: 'Ameria Nord', p: 'NA', n: 6000, x0: 10, x1: 32, y0: 16, y1: 42, col: '#16a34a' },
      { c: 'Ameria Sud', p: 'SA', n: 4500, x0: 24, x1: 38, y0: 52, y1: 84, col: '#15803d' },
      { c: 'Afriqua', p: 'AF', n: 7000, x0: 44, x1: 62, y0: 42, y1: 78, col: '#eab308' },
      { c: 'Asiana', p: 'AS', n: 8500, x0: 60, x1: 88, y0: 16, y1: 54, col: '#10b981' },
      { c: 'Oceania', p: 'OC', n: 2500, x0: 76, x1: 92, y0: 62, y1: 84, col: '#14b8a6' },
    ];
    const list = [];
    regions.forEach((r) => {
      for (let i = 1; i <= r.n; i++) {
        const x = Number((r.x0 + (((i * 37) % 100) / 100) * (r.x1 - r.x0)).toFixed(1));
        const y = Number((r.y0 + (((i * 53) % 100) / 100) * (r.y1 - r.y0)).toFixed(1));
        list.push({ code: `${r.p}-${String(i).padStart(4, '0')}`, name: `${r.c} Prov. ${i}`, continent: r.c, x, y, col: r.col });
      }
    });
    return list;
  }, []);

  const [mapCont, setMapCont] = useState('Europa');
  const [provQuery, setProvQuery] = useState('');
  const [pickedProv, setPickedProv] = useState(null);

  const disastersList = [
    { id: 'none', fr: 'Aucune catastrophe', en: 'No disaster', eff_fr: 'Aucun impact négatif.', eff_en: 'No negative impact.', gdp: 0, inf: 0, trade: 0 },
    { id: 'quake', fr: 'Séisme majeur (8.5)', en: 'Major Earthquake (8.5)', eff_fr: 'Baisse de 2% du commerce mondial, baisse de 0,25% de la croissance.', eff_en: '-2% world trade, -0.25% GDP growth.', gdp: -0.25, inf: 0.2, trade: -2 },
    { id: 'strait', fr: 'Blocage d’un détroit stratégique', en: 'Strait Blockade', eff_fr: 'Hausse inflation +2,5%, baisse commerce -6%, baisse croissance -1%.', eff_en: '+2.5% inflation, -6% trade, -1% GDP.', gdp: -1.0, inf: 2.5, trade: -6 },
    { id: 'tsunami', fr: 'Tsunami dévastateur', en: 'Devastating Tsunami', eff_fr: 'Baisse commerce -4%, inflation +1,2%, croissance -0,6%.', eff_en: '-4% trade, +1.2% inflation, -0.6% GDP.', gdp: -0.6, inf: 1.2, trade: -4 },
    { id: 'volcano', fr: 'Éruption volcanique majeure', en: 'Volcanic Eruption', eff_fr: 'Baisse commerce -3%, inflation +1,8%, croissance -0,8%.', eff_en: '-3% trade, +1.8% inflation, -0.8% GDP.', gdp: -0.8, inf: 1.8, trade: -3 },
    { id: 'drought', fr: 'Méga-sécheresse mondiale', en: 'Global Mega-drought', eff_fr: 'Inflation alimentaire +3,0%, croissance -0,7%.', eff_en: '+3.0% food inflation, -0.7% GDP.', gdp: -0.7, inf: 3.0, trade: -1.5 },
    { id: 'crash', fr: 'Krach financier mondial', en: 'Financial Crash', eff_fr: 'Commerce -5%, croissance -1,5%, inflation -0,5%.', eff_en: '-5% trade, -1.5% GDP, -0.5% inflation.', gdp: -1.5, inf: -0.5, trade: -5 },
  ];

  const [world, setWorld] = useState({ central_bank_rate: 3.5, disaster_id: 'none', disaster_label_fr: 'Aucune catastrophe', disaster_effects_fr: 'Aucun impact négatif.', disaster_duration: 0, world_trade_delta: 0 });
  const [selDisId, setSelDisId] = useState('none');
  const [selDur, setSelDur] = useState(3);
  const [pending, setPending] = useState([]);
  const [countries, setCountries] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [reforms, setReforms] = useState([]);
  const [newReform, setNewReform] = useState('');
  const [messages, setMessages] = useState([]);
  const [msgTo, setMsgTo] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [missions, setMissions] = useState([]);
  const [mType, setMType] = useState('Expédition spatiale');
  const [mDetails, setMDetails] = useState('');
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ country_name: '', regime: '', requested_gdp: '', official_language: '', requested_provinces: '', economy_text: '', people_and_neighbors_lore: '', history_text: '' });

  useEffect(() => {
    const s = localStorage.getItem('econation_v7');
    if (s) {
      const p = JSON.parse(s);
      if (p.world) setWorld(p.world);
      if (p.countries) setCountries(p.countries);
      if (p.pending) setPending(p.pending);
      if (p.reforms) setReforms(p.reforms);
      if (p.messages) setMessages(p.messages);
      if (p.missions) setMissions(p.missions);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('econation_v7', JSON.stringify({ world, countries, pending, reforms, messages, missions }));
  }, [world, countries, pending, reforms, messages, missions]);

  const shownProvs = useMemo(() => {
    const q = provQuery.trim().toLowerCase();
    return allProvinces.filter((p) => (mapCont === 'ALL' || p.continent === mapCont) && (!q || p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q))).slice(0, 80);
  }, [allProvinces, mapCont, provQuery]);

  const pickProvinceForForm = (pName) => {
    const arr = form.requested_provinces ? form.requested_provinces.split(',').map((s) => s.trim()).filter(Boolean) : [];
    if (!arr.includes(pName)) setForm({ ...form, requested_provinces: [...arr, pName].join(', ') });
    alert(lang === 'fr' ? `Province "${pName}" ajoutée au formulaire !` : `Province "${pName}" added!`);
  };

  const triggerDisaster = () => {
    const d = disastersList.find((x) => x.id === selDisId) || disastersList[0];
    const dur = d.id === 'none' ? 0 : selDur;
    setWorld({ ...world, disaster_id: d.id, disaster_label_fr: d.fr, disaster_effects_fr: d.eff_fr, disaster_duration: dur, world_trade_delta: d.trade });
    if (d.id !== 'none') {
      setCountries(countries.map((c) => ({ ...c, gdp_growth: Number((c.gdp_growth + d.gdp).toFixed(2)), inflation: Number((c.inflation + d.inf).toFixed(2)) })));
    }
    alert(lang === 'fr' ? `Décision appliquée et envoyée à l'IA.` : 'Applied & sent to AI.');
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
    if (!newReform.trim() || !countries[activeIdx]) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'evaluate_reform', payload: { country: countries[activeIdx], reform: newReform, world } }) });
      const imp = await res.json();
      if (imp.error) throw new Error(imp.error);
      setCountries(countries.map((c, i) => i !== activeIdx ? c : { ...c, gdp_growth: Number((c.gdp_growth + (imp.gdp_delta || 0)).toFixed(2)), inflation: Number((c.inflation + (imp.inflation_delta || 0)).toFixed(2)), unemployment: Number((c.unemployment + (imp.unemployment_delta || 0)).toFixed(2)), debt_gdp: Number((c.debt_gdp + (imp.debt_delta || 0)).toFixed(2)), stability: Math.min(100, Math.max(0, Math.round(c.stability + (imp.stability_delta || 0)))) }));
      setReforms([...reforms, { country: countries[activeIdx].name, title: newReform, reaction_fr: imp.reaction_fr, reaction_en: imp.reaction_en }]);
      setNewReform('');
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
    setLoading(false);
  };

  const runMission = async () => {
    if (!mDetails.trim() || !countries[activeIdx]) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'special_mission', payload: { country: countries[activeIdx], missionType: mType, details: mDetails, world } }) });
      const out = await res.json();
      if (out.error) throw new Error(out.error);
      setCountries(countries.map((c, i) => i !== activeIdx ? c : { ...c, gdp_growth: Number((c.gdp_growth + (out.gdp_delta || 0)).toFixed(2)), military_power: Math.min(100, Math.max(0, Math.round(c.military_power + (out.military_delta || 0)))), stability: Math.min(100, Math.max(0, Math.round(c.stability + (out.stability_delta || 0)))), debt_gdp: Number((c.debt_gdp + (out.debt_delta || 0)).toFixed(2)) }));
Utilisez le code avec précaution.
setMissions([...missions, { country: countries[activeIdx].name, type: mType, details: mDetails, outcome_fr: out.outcome_fr, outcome_en: out.outcome_en }]);
setMDetails('');
} catch (err) {
alert('Erreur : ' + err.message);
}
setLoading(false);
};
const sendMsg = (e) => {
e.preventDefault();
if (!msgBody.trim() || !countries[activeIdx]) return;
const to = msgTo || countries.find((_, i) => i !== activeIdx)?.name || 'Canal Mondial';
setMessages([...messages, { id: Date.now(), from: countries[activeIdx].name, to, text: msgBody, date: realTime }]);
setMsgBody('');
};
const buildNews = async () => {
if (!countries[activeIdx]) return;
setLoading(true);
try {
const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'generate_newspaper', payload: { game_month: realTime, country: countries[activeIdx], world, reforms, missions } }) });
const data = await res.json();
if (data.error) throw new Error(data.error);
setNews(data);
} catch (err) {
alert('Erreur : ' + err.message);
}
setLoading(false);
};
  const current = countries[activeIdx];
  const activeDis = disastersList.find((d) => d.id === world.disaster_id) || disastersList[0];
  const prevDis = disastersList.find((d) => d.id === selDisId) || disastersList[0];
  const box = { background: '#0f172a', padding: '12px', borderRadius: '8px', border: '1px solid #334155', marginBottom: '12px' };
  const inp = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', marginBottom: '10px', boxSizing: 'border-box' };
  const btn = (bg) => ({ padding: '10px 14px', background: bg, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '8px', fontWeight: 'bold' });

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', background: '#0f172a', color: '#fff', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h1 style={{ color: '#38bdf8', margin: 0 }}>ECONATION</h1>
          <small style={{ color: '#94a3b8' }}>{realTime}</small>
        </div>
        <div>
          <button onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} style={btn('#475569')}>
            {lang === 'fr' ? '🇫🇷 Français' : '🇬🇧 English'}
          </button>
          {isAdmin ? (
            <span style={{ background: '#dc2626', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold' }}>Admin ({pending.length})</span>
          ) : (
            <button onClick={() => setShowAdmin(!showAdmin)} style={btn('#334155')}>{lang === 'fr' ? 'Devenir Admin' : 'Become Admin'}</button>
          )}
        </div>
      </div>

      {showAdmin && !isAdmin && (
        <div style={box}>
          <input type="password" placeholder="Code admin..." value={codeInput} onChange={(e) => setCodeInput(e.target.value)} style={inp} />
          <button onClick={() => { if (codeInput.trim().toLowerCase() === ADMIN_CODE) { setIsAdmin(true); setShowAdmin(false); } else alert('Code faux'); }} style={btn('#2563eb')}>Valider</button>
        </div>
      )}

      <div style={{ marginBottom: '18px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        <button onClick={() => setTab('accueil')} style={btn(tab === 'accueil' ? '#2563eb' : '#334155')}>{lang === 'fr' ? 'Demande de Pays' : 'Country Request'}</button>
        <button onClick={() => setTab('carte')} style={btn(tab === 'carte' ? '#0d9488' : '#334155')}>{lang === 'fr' ? 'Carte (35 000 Provinces)' : 'Map (35k Provinces)'}</button>
        {countries.length > 0 && (
          <button onClick={() => setTab('pays')} style={btn(tab === 'pays' ? '#16a34a' : '#15803d')}>
            ★ {lang === 'fr' ? `Accès au Pays (${current?.name})` : `Country Access (${current?.name})`}
          </button>
        )}
        <button onClick={() => setTab('journal')} style={btn(tab === 'journal' ? '#9333ea' : '#334155')}>{lang === 'fr' ? 'Journal IA' : 'AI News'}</button>
        {isAdmin && <button onClick={() => setTab('admin')} style={btn(tab === 'admin' ? '#dc2626' : '#7f1d1d')}>Admin ({pending.length})</button>}
      </div>

      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px' }}>
        {tab === 'accueil' && (
          <form onSubmit={sendCountryReq}>
            <h2>{lang === 'fr' ? 'Demande de création de Pays' : 'Country Creation Request'}</h2>
            <input placeholder="1. Nom du pays" value={form.country_name} onChange={(e) => setForm({ ...form, country_name: e.target.value })} style={inp} required />
            <input placeholder="2. Régime politique" value={form.regime} onChange={(e) => setForm({ ...form, regime: e.target.value })} style={inp} required />
            <input placeholder="3. PIB (ex: 450 milliards $)" value={form.requested_gdp} onChange={(e) => setForm({ ...form, requested_gdp: e.target.value })} style={inp} required />
            <input placeholder="4. Langue officielle" value={form.official_language} onChange={(e) => setForm({ ...form, official_language: e.target.value })} style={inp} required />
            <input placeholder="5. Provinces choisies sur la carte (séparées par virgule)" value={form.requested_provinces} onChange={(e) => setForm({ ...form, requested_provinces: e.target.value })} style={inp} required />
            <textarea placeholder="6. Description de l'économie" value={form.economy_text} onChange={(e) => setForm({ ...form, economy_text: e.target.value })} style={inp} rows={2} required />
            <textarea placeholder="7. Description du peuple, de l'armée, du pays et des traditions" value={form.people_and_neighbors_lore} onChange={(e) => setForm({ ...form, people_and_neighbors_lore: e.target.value })} style={inp} rows={3} required />
            <textarea placeholder="8. Petit résumé de 5 lignes sur l'histoire du pays" value={form.history_text} onChange={(e) => setForm({ ...form, history_text: e.target.value })} style={inp} rows={4} required />
            <button type="submit" style={btn('#38bdf8')}>{lang === 'fr' ? 'Envoyer la demande' : 'Submit Request'}</button>
          </form>
        )}

        {tab === 'carte' && (
          <div>
            <h2>{lang === 'fr' ? 'Carte Mondiale des 35 000 Provinces & Mers' : 'World Map of 35,000 Provinces & Seas'}</h2>
            <div style={box}>Taux : <strong>{world.central_bank_rate}%</strong> | Commerce : <strong>{world.world_trade_delta}%</strong> | Crise : <strong>{lang === 'fr' ? activeDis.fr : activeDis.en}</strong></div>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '10px' }}>
              {['Europa', 'Ameria Nord', 'Ameria Sud', 'Afriqua', 'Asiana', 'Oceania', 'ALL'].map((c) => (
                <button key={c} onClick={() => setMapCont(c)} style={btn(mapCont === c ? '#0284c7' : '#334155')}>{c === 'ALL' ? 'Toutes (35k)' : c}</button>
              ))}
            </div>
            <input placeholder="Rechercher province (ex: Europa Prov. 42)..." value={provQuery} onChange={(e) => setProvQuery(e.target.value)} style={inp} />
            <div style={{ position: 'relative', width: '100%', height: '260px', background: '#0369a1', borderRadius: '8px', border: '2px solid #38bdf8', marginBottom: '12px' }}>
              <span style={{ position: 'absolute', top: '6px', left: '8px', fontSize: '12px', color: '#bae6fd' }}>Océans Atlantia / Pacifia / Méridia</span>
              {shownProvs.map((p) => (
                <div key={p.code} title={p.name} onClick={() => setPickedProv(p)} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, width: '9px', height: '9px', borderRadius: '50%', background: pickedProv?.code === p.code ? '#f43f5e' : p.col, border: '1px solid #fff', cursor: 'pointer' }} />
              ))}
            </div>
            {pickedProv && (
              <div style={{ ...box, borderColor: '#38bdf8' }}>
                <strong>{pickedProv.name}</strong> ({pickedProv.code})
                <button onClick={() => pickProvinceForForm(pickedProv.name)} style={{ ...btn('#16a34a'), marginLeft: '10px' }}>+ Ajouter à ma demande</button>
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '6px', maxHeight: '180px', overflowY: 'auto' }}>
              {shownProvs.map((p) => (
                <div key={p.code} onClick={() => setPickedProv(p)} style={{ background: '#0f172a', padding: '6px', borderRadius: '4px', border: '1px solid #334155', cursor: 'pointer', fontSize: '12px' }}>
                  <strong>{p.name}</strong> ({p.code})
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'pays' && current && (
          <div>
            <h2>{current.name} ({current.regime})</h2>
            <p>{lang === 'fr' ? current.summary_fr : current.summary_en}</p>
            <div style={box}>Provinces : {current.provinces?.join(', ')}<br />PIB : {current.gdp_billions || 450} Mds $ ({current.gdp_growth}%) | Inflation : {current.inflation}% | Chômage : {current.unemployment}% | Dette : {current.debt_gdp}% | Militaire : {current.military_power}/100 | Stabilité : {current.stability}/100</div>
            <div style={{ marginBottom: '14px' }}>
              <button onClick={() => setSubTab('reformes')} style={btn(subTab === 'reformes' ? '#16a34a' : '#334155')}>Réformes</button>
              <button onClick={() => setSubTab('missions')} style={btn(subTab === 'missions' ? '#ea580c' : '#334155')}>Missions Spéciales</button>
              <button onClick={() => setSubTab('messages')} style={btn(subTab === 'messages' ? '#2563eb' : '#334155')}>Messages</button>
            </div>
            {subTab === 'reformes' && (
              <div>
                <input placeholder="Décrivez votre réforme..." value={newReform} onChange={(e) => setNewReform(e.target.value)} style={inp} />
                <button onClick={enactReform} disabled={loading} style={btn('#16a34a')}>{loading ? 'IA...' : 'Promulguer'}</button>
                <ul>{reforms.filter((r) => r.country === current.name).map((r, i) => <li key={i}><strong>{r.title}</strong> : {lang === 'fr' ? r.reaction_fr : r.reaction_en}</li>)}</ul>
              </div>
            )}
            {subTab === 'missions' && (
              <div>
                <select value={mType} onChange={(e) => setMType(e.target.value)} style={inp}>
                  <option value="Expédition spatiale">Expédition spatiale</option>
                  <option value="Envahir un pays">Envahir un pays</option>
                  <option value="Fusionner avec un pays">Fusionner avec un pays</option>
                </select>
                <textarea placeholder="Cible et détails de la mission..." value={mDetails} onChange={(e) => setMDetails(e.target.value)} style={inp} rows={2} />
<button onClick={runMission} disabled={loading} style={btn('#ea580c')}>{loading ? 'IA...' : 'Lancer Mission'}
{missions.filter((m) => m.country === current.name).map((m, i) => [{m.type}] {m.details}
{lang === 'fr' ? m.outcome_fr : m.outcome_en})}

)}
{subTab === 'messages' && (


<select value={msgTo} onChange={(e) => setMsgTo(e.target.value)} style={inp}>
Tous les pays (Canal Mondial)
{countries.filter((c) => c.name !== current.name).map((c, i) => {c.name})}

<textarea placeholder="Message aux autres joueurs..." value={msgBody} onChange={(e) => setMsgBody(e.target.value)} style={inp} rows={2} required />
<button type="submit" style={btn('#2563eb')}>Envoyer

{messages.map((m) => {m.from} ➔ {m.to} ({m.date})<p style={{ margin: '4px 0 0' }}>{m.text})}

)}

)}
{tab === 'journal' && (!current ? Aucun pays actif. : (

Journal de {current.name}
<button onClick={buildNews} disabled={loading} style={btn('#9333ea')}>{loading ? 'Rédaction...' : 'Générer Journal IA'}
{news && <div style={{ marginTop: '12px' }}>National{lang === 'fr' ? news.domestic_page_fr : news.domestic_page_en}Monde{lang === 'fr' ? news.world_page_fr : news.world_page_en}}

))}
{tab === 'admin' && isAdmin && (

Panneau Admin
Taux directeur : {world.central_bank_rate}%
<input type="range" min="-1" max="15" step="0.25" value={world.central_bank_rate} onChange={(e) => setWorld({ ...world, central_bank_rate: parseFloat(e.target.value) })} style={{ width: '100%' }} />

Catastrophe mondiale :
<select value={selDisId} onChange={(e) => setSelDisId(e.target.value)} style={inp}>
{disastersList.map((d) => {lang === 'fr' ? d.fr : d.en})}

<select value={selDur} onChange={(e) => setSelDur(Number(e.target.value))} style={inp}>
1 mois3 mois6 mois12 mois

<div style={{ color: '#fbbf24', fontSize: '13px', marginBottom: '8px' }}>Effets : {lang === 'fr' ? prevDis.eff_fr : prevDis.eff_en}
<button onClick={triggerDisaster} style={btn('#ea580c')}>Appliquer & Envoyer à l’IA

Demandes ({pending.length})
{pending.map((r) => (

<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
{r.country_name} — Provinces : {r.requested_provinces.join(', ')}
<button onClick={() => setExpandedReqId(expandedReqId === r.id ? null : r.id)} style={btn('#475569')}>
{expandedReqId === r.id ? 'Masquer détails' : 'Voir tous les détails'}


{expandedReqId === r.id && (
<div style={{ background: '#1e293b', padding: '10px', borderRadius: '6px', marginTop: '8px', fontSize: '13px', lineHeight: '1.5' }}>
Régime : {r.regime}

PIB demandé : {r.requested_gdp}

Langue : {r.official_language}

Économie : {r.economy_text}

Peuple, armée & traditions : {r.people_and_neighbors_lore}

Histoire (5 lignes) : {r.history_text}

)}
<div style={{ marginTop: '8px' }}>
<button onClick={() => approveCountry(r)} disabled={loading} style={btn('#16a34a')}>{loading ? 'IA...' : 'Accepter'}
<button onClick={() => setPending(pending.filter((x) => x.id !== r.id))} style={btn('#dc2626')}>Refuser


))}

)}


);
}
