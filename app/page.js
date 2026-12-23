'use client';
import React, { useState, useEffect } from 'react';

export default function EcoNationApp() {
  const ADMIN_CODE = 'codeeconation';
  const [lang, setLang] = useState('fr');
  const [tab, setTab] = useState('accueil');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [realTime, setRealTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setRealTime(now.toLocaleString(lang === 'fr' ? 'fr-FR' : 'en-US', { dateStyle: 'full', timeStyle: 'short' }));
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, [lang]);

  const disastersList = [
    { id: 'none', fr: 'Aucune catastrophe', en: 'No disaster', effects_fr: 'Aucun impact négatif sur le commerce mondial.', effects_en: 'No negative impact on world trade.', gdp: 0, inf: 0, trade: 0 },
    { id: 'quake', fr: 'Séisme majeur (Magnitude 8.5)', en: 'Major Earthquake (8.5)', effects_fr: 'Baisse de 2% du commerce mondial, baisse de 0,25% de la croissance PIB.', effects_en: '-2% world trade, -0.25% GDP growth.', gdp: -0.25, inf: 0.2, trade: -2 },
    { id: 'strait', fr: 'Blocage d’un détroit stratégique', en: 'Strategic Strait Blockade', effects_fr: 'Hausse de l’inflation de 2,5%, baisse du commerce mondial de 6% et baisse de la croissance de 1%.', effects_en: '+2.5% inflation, -6% world trade, -1% GDP growth.', gdp: -1.0, inf: 2.5, trade: -6 },
    { id: 'tsunami', fr: 'Tsunami dévastateur sur les ports', en: 'Devastating Port Tsunami', effects_fr: 'Baisse de 4% du commerce mondial, hausse de l’inflation de 1,2%, baisse de la croissance de 0,6%.', effects_en: '-4% world trade, +1.2% inflation, -0.6% GDP growth.', gdp: -0.6, inf: 1.2, trade: -4 },
    { id: 'volcano', fr: 'Éruption volcanique majeure', en: 'Major Volcanic Eruption', effects_fr: 'Baisse de 3% du commerce mondial, hausse de l’inflation de 1,8%, baisse de la croissance de 0,8%.', effects_en: '-3% world trade, +1.8% inflation, -0.8% GDP growth.', gdp: -0.8, inf: 1.8, trade: -3 },
    { id: 'drought', fr: 'Méga-sécheresse mondiale', en: 'Global Mega-drought', effects_fr: 'Hausse de l’inflation alimentaire de 3,0%, baisse de la croissance de 0,7%.', effects_en: '+3.0% food inflation, -0.7% GDP growth.', gdp: -0.7, inf: 3.0, trade: -1.5 },
    { id: 'crash', fr: 'Krach financier mondial', en: 'Global Financial Crash', effects_fr: 'Baisse du commerce mondial de 5%, baisse de la croissance de 1,5%, baisse de l’inflation de 0,5%.', effects_en: '-5% world trade, -1.5% GDP growth, -0.5% inflation.', gdp: -1.5, inf: -0.5, trade: -5 },
  ];

  const [world, setWorld] = useState({
    central_bank_rate: 3.5,
    disaster_id: 'none',
    disaster_label_fr: 'Aucune catastrophe',
    disaster_effects_fr: 'Aucun impact négatif sur le commerce mondial.',
    disaster_duration: 0,
    world_trade_delta: 0,
  });

  const [selectedDisasterId, setSelectedDisasterId] = useState('none');
  const [selectedDuration, setSelectedDuration] = useState(3);
  const [pending, setPending] = useState([]);
  const [countries, setCountries] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [reforms, setReforms] = useState([]);
  const [newReform, setNewReform] = useState('');
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ country_name: '', regime: 'République', economy_text: '', population: '15 000 000', official_language: 'Français', requested_provinces: 'Nord, Sud', people_and_neighbors_lore: '' });

  useEffect(() => {
    const s = localStorage.getItem('econation_v4');
    if (s) {
      const p = JSON.parse(s);
      if (p.world) setWorld(p.world);
      if (p.countries) setCountries(p.countries);
      if (p.pending) setPending(p.pending);
      if (p.reforms) setReforms(p.reforms);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('econation_v4', JSON.stringify({ world, countries, pending, reforms }));
  }, [world, countries, pending, reforms]);

  const applyDisaster = () => {
    const d = disastersList.find((x) => x.id === selectedDisasterId) || disastersList[0];
    const dur = d.id === 'none' ? 0 : selectedDuration;
    setWorld({
      ...world,
      disaster_id: d.id,
      disaster_label_fr: d.fr,
      disaster_effects_fr: d.effects_fr,
      disaster_duration: dur,
      world_trade_delta: d.trade,
    });
    if (d.id !== 'none') {
      setCountries(countries.map((c) => ({
        ...c,
        gdp_growth: Number((c.gdp_growth + d.gdp).toFixed(2)),
        inflation: Number((c.inflation + d.inf).toFixed(2)),
      })));
    }
    alert(lang === 'fr' ? `Décision enregistrée et envoyée aux moteurs IA (${d.fr} - ${dur} mois).` : `Decision saved & sent to AI engines.`);
  };

  const submitRequest = (e) => {
    e.preventDefault();
    const item = { id: Date.now(), ...form, requested_provinces: form.requested_provinces.split(',').map((s) => s.trim()) };
    setPending([...pending, item]);
    setForm({ ...form, country_name: '', economy_text: '', people_and_neighbors_lore: '' });
    alert(lang === 'fr' ? 'Demande envoyée aux Admins !' : 'Request sent to Admins!');
  };

  const approveCountry = async (item) => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'generate_country', payload: item }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setCountries([...countries, { name: item.country_name, regime: item.regime, provinces: item.requested_provinces, ...data }]);
      setPending(pending.filter((r) => r.id !== item.id));
      setActiveIdx(countries.length);
      alert(lang === 'fr' ? 'Pays accepté et généré par Gemini 3.5 !' : 'Country approved!');
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
    setLoading(false);
  };

  const voteReform = async () => {
    if (!newReform.trim() || !countries[activeIdx]) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'evaluate_reform', payload: { country: countries[activeIdx], reform: newReform, world } }),
      });
      const impact = await res.json();
      if (impact.error) throw new Error(impact.error);

      const updated = countries.map((c, idx) => idx !== activeIdx ? c : {
        ...c,
        gdp_growth: Number((c.gdp_growth + (impact.gdp_delta || 0)).toFixed(2)),
        inflation: Number((c.inflation + (impact.inflation_delta || 0)).toFixed(2)),
        unemployment: Number((c.unemployment + (impact.unemployment_delta || 0)).toFixed(2)),
        debt_gdp: Number((c.debt_gdp + (impact.debt_delta || 0)).toFixed(2)),
        stability: Math.min(100, Math.max(0, Math.round(c.stability + (impact.stability_delta || 0)))),
      });
      setCountries(updated);
      setReforms([...reforms, { title: newReform, date: realTime, reaction_fr: impact.reaction_fr, reaction_en: impact.reaction_en }]);
      setNewReform('');
    } catch (err) {
      alert('Erreur Réforme IA : ' + err.message);
    }
    setLoading(false);
  };

  const makeNews = async () => {
    if (!countries[activeIdx]) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate_newspaper', payload: { game_month: realTime, country: countries[activeIdx], world, reforms } }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setNews(data);
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
    setLoading(false);
  };
  const current = countries[activeIdx];
  const activeDisObj = disastersList.find((d) => d.id === world.disaster_id) || disastersList[0];
  const previewDisObj = disastersList.find((d) => d.id === selectedDisasterId) || disastersList[0];

  const box = { background: '#0f172a', padding: '14px', borderRadius: '8px', border: '1px solid #334155', marginBottom: '12px' };
  const inp = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', marginBottom: '10px', boxSizing: 'border-box' };
  const btn = (bg) => ({ padding: '10px 14px', background: bg, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '8px', fontWeight: 'bold' });

  return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif', background: '#0f172a', color: '#fff', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h1 style={{ color: '#38bdf8', margin: 0 }}>ECONATION</h1>
          <small style={{ color: '#94a3b8' }}>{lang === 'fr' ? 'Heure & Date officielles :' : 'Official Real Time:'} <strong>{realTime}</strong></small>
        </div>
        <div>
          <button onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} style={btn('#475569')}>{lang === 'fr' ? '🇬🇧 EN' : '🇫🇷 FR'}</button>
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
          <button onClick={() => { if (codeInput.trim().toLowerCase() === ADMIN_CODE) { setIsAdmin(true); setShowAdmin(false); } else alert(lang === 'fr' ? 'Code faux' : 'Wrong code'); }} style={btn('#2563eb')}>
            {lang === 'fr' ? 'Valider' : 'Submit'}
          </button>
        </div>
      )}

      <div style={{ marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        <button onClick={() => setTab('accueil')} style={btn(tab === 'accueil' ? '#2563eb' : '#334155')}>{lang === 'fr' ? 'Demander Pays' : 'Request Country'}</button>
        <button onClick={() => setTab('carte')} style={btn(tab === 'carte' ? '#0d9488' : '#334155')}>{lang === 'fr' ? 'Monde' : 'World'}</button>
        <button onClick={() => setTab('pays')} style={btn(tab === 'pays' ? '#16a34a' : '#334155')}>{lang === 'fr' ? 'Mon Pays' : 'My Country'}</button>
        <button onClick={() => setTab('journal')} style={btn(tab === 'journal' ? '#9333ea' : '#334155')}>{lang === 'fr' ? 'Journal IA' : 'AI News'}</button>
        {isAdmin && <button onClick={() => setTab('admin')} style={btn(tab === 'admin' ? '#dc2626' : '#7f1d1d')}>Admin ({pending.length})</button>}
      </div>

      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px' }}>
        {tab === 'accueil' && (
          <form onSubmit={submitRequest}>
            <h2>{lang === 'fr' ? 'Demander la création d’un Pays' : 'Request a Country'}</h2>
            <input placeholder={lang === 'fr' ? 'Nom du pays' : 'Country name'} value={form.country_name} onChange={(e) => setForm({ ...form, country_name: e.target.value })} style={inp} required />
            <input placeholder={lang === 'fr' ? 'Régime politique' : 'Regime'} value={form.regime} onChange={(e) => setForm({ ...form, regime: e.target.value })} style={inp} />
            <input placeholder="Population" value={form.population} onChange={(e) => setForm({ ...form, population: e.target.value })} style={inp} />
            <input placeholder={lang === 'fr' ? 'Langue officielle' : 'Official language'} value={form.official_language} onChange={(e) => setForm({ ...form, official_language: e.target.value })} style={inp} />
            <input placeholder={lang === 'fr' ? 'Provinces (séparées par virgule)' : 'Provinces (comma separated)'} value={form.requested_provinces} onChange={(e) => setForm({ ...form, requested_provinces: e.target.value })} style={inp} required />
            <textarea placeholder={lang === 'fr' ? 'Économie et ressources' : 'Economy'} value={form.economy_text} onChange={(e) => setForm({ ...form, economy_text: e.target.value })} style={inp} required />
            <textarea placeholder={lang === 'fr' ? 'Peuple, voisins, armée' : 'People, neighbors, military'} value={form.people_and_neighbors_lore} onChange={(e) => setForm({ ...form, people_and_neighbors_lore: e.target.value })} style={inp} />
            <button type="submit" style={btn('#38bdf8')}>{lang === 'fr' ? 'Envoyer aux Admins' : 'Send to Admins'}</button>
          </form>
        )}

        {tab === 'carte' && (
          <div>
            <h2>{lang === 'fr' ? `Monde (${countries.length} pays)` : `World (${countries.length} countries)`}</h2>
            <div style={box}>
              <strong>{lang === 'fr' ? 'Taux directeur mondial :' : 'Central Bank Rate:'}</strong> {world.central_bank_rate}%<br />
              <strong>{lang === 'fr' ? 'Commerce mondial :' : 'World Trade:'}</strong> {world.world_trade_delta > 0 ? `+${world.world_trade_delta}%` : `${world.world_trade_delta}%`}<br />
              <strong>{lang === 'fr' ? 'Événement actif :' : 'Active Event:'}</strong> {lang === 'fr' ? activeDisObj.fr : activeDisObj.en} {world.disaster_duration > 0 ? `(${world.disaster_duration} mois)` : ''}<br />
              <small style={{ color: '#fbbf24' }}>{lang === 'fr' ? activeDisObj.effects_fr : activeDisObj.effects_en}</small>
            </div>
            {countries.map((c, i) => (
              <div key={i} style={box}>
                <strong>{c.name}</strong> ({c.regime}) — Provinces : {c.provinces?.join(', ')}
                <button onClick={() => { setActiveIdx(i); setTab('pays'); }} style={{ ...btn('#2563eb'), marginLeft: '10px' }}>{lang === 'fr' ? 'Gérer' : 'Manage'}</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'pays' && (!current ? <p>{lang === 'fr' ? 'Aucun pays actif.' : 'No active country.'}</p> : (
          <div>
            <h2>{current.name} ({current.regime})</h2>
            <p>{lang === 'fr' ? current.summary_fr : current.summary_en}</p>
            <div style={box}>
              <strong>Provinces :</strong> {current.provinces?.join(', ')}<br /><br />
              PIB : <strong>{current.gdp_growth}%</strong> | Inflation : <strong>{current.inflation}%</strong> | Chômage : <strong>{current.unemployment}%</strong> | Dette : <strong>{current.debt_gdp}%</strong> | Militaire : <strong>{current.military_power}/100</strong> | Stabilité : <strong>{current.stability}/100</strong>
            </div>
            <h3>{lang === 'fr' ? 'Voter une réforme (Calculée par IA)' : 'Vote a Reform (AI Evaluated)'}</h3>
            <input placeholder={lang === 'fr' ? 'Ex: Baisse des impôts, construction d’un port...' : 'Ex: Tax cut, build a port...'} value={newReform} onChange={(e) => setNewReform(e.target.value)} style={inp} />
            <button onClick={voteReform} disabled={loading} style={btn('#16a34a')}>{loading ? (lang === 'fr' ? 'Calcul IA...' : 'AI Calculating...') : (lang === 'fr' ? 'Promulguer (IA)' : 'Enact (AI)')}</button>
            <ul style={{ marginTop: '14px' }}>
              {reforms.map((r, i) => (
                <li key={i} style={{ marginBottom: '8px' }}>
                  <strong>{r.title}</strong> — <em style={{ color: '#38bdf8' }}>{lang === 'fr' ? r.reaction_fr : r.reaction_en}</em>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {tab === 'journal' && (!current ? <p>{lang === 'fr' ? 'Créez un pays d’abord.' : 'Create a country first.'}</p> : (
          <div>
            <h2>{lang === 'fr' ? `Journal de ${current.name}` : `${current.name} Newspaper`}</h2>
            <button onClick={makeNews} disabled={loading} style={btn('#9333ea')}>{loading ? (lang === 'fr' ? 'Rédaction IA...' : 'AI Writing...') : (lang === 'fr' ? 'Générer Journal IA' : 'Generate AI News')}</button>
            {news && (
              <div style={{ marginTop: '15px' }}>
                <div style={box}><h3>{lang === 'fr' ? 'Actualités Nationales' : 'Domestic News'}</h3><p style={{ whiteSpace: 'pre-line' }}>{lang === 'fr' ? news.domestic_page_fr : news.domestic_page_en}</p></div>
                <div style={box}><h3>{lang === 'fr' ? 'Géopolitique Mondiale' : 'World Geopolitics'}</h3><p style={{ whiteSpace: 'pre-line' }}>{lang === 'fr' ? news.world_page_fr : news.world_page_en}</p></div>
              </div>
            )}
          </div>
        ))}

        {tab === 'admin' && isAdmin && (
          <div>
            <h2>{lang === 'fr' ? 'Panneau Admin' : 'Admin Panel'}</h2>
            <div style={box}>
              <label>{lang === 'fr' ? 'Taux directeur mondial :' : 'Central Bank Rate:'} <strong>{world.central_bank_rate}%</strong></label>
              <input type="range" min="-1" max="15" step="0.25" value={world.central_bank_rate} onChange={(e) => setWorld({ ...world, central_bank_rate: parseFloat(e.target.value) })} style={{ width: '100%', cursor: 'pointer' }} />
            </div>

            <div style={box}>
              <label><strong>{lang === 'fr' ? 'Catastrophe / Événement mondial :' : 'Disaster / Global Event:'}</strong></label>
              <select value={selectedDisasterId} onChange={(e) => setSelectedDisasterId(e.target.value)} style={inp}>
                {disastersList.map((d) => <option key={d.id} value={d.id}>{lang === 'fr' ? d.fr : d.en}</option>)}
              </select>

Utilisez le code avec précaution.
{lang === 'fr' ? 'Durée (en mois) :' : 'Duration (months):'}
<select value={selectedDuration} onChange={(e) => setSelectedDuration(Number(e.target.value))} style={inp}>
1 {lang === 'fr' ? 'mois' : 'month'}
3 {lang === 'fr' ? 'mois' : 'months'}
6 {lang === 'fr' ? 'mois' : 'months'}
12 {lang === 'fr' ? 'mois' : 'months'}
<div style={{ background: '#1e293b', padding: '10px', borderRadius: '6px', marginBottom: '10px', color: '#fbbf24', fontSize: '13px' }}>
{lang === 'fr' ? 'Effets annoncés :' : 'Announced effects:'} {lang === 'fr' ? previewDisObj.effects_fr : previewDisObj.effects_en}
<button onClick={applyDisaster} style={btn('#ea580c')}>
{lang === 'fr' ? 'Déclencher & Envoyer aux IA' : 'Trigger & Send to AI'}

{lang === 'fr' ? Demandes en attente (${pending.length}) : Pending Requests (${pending.length})}
{pending.map((r) => (

{r.country_name} ({r.regime}) — Provinces : {r.requested_provinces.join(', ')}

<small style={{ color: '#cbd5e1' }}>{r.economy_text}
<div style={{ marginTop: '8px' }}>
<button onClick={() => approveCountry(r)} disabled={loading} style={btn('#16a34a')}>{loading ? 'Gemini 3.5...' : (lang === 'fr' ? 'Accepter (IA)' : 'Approve (AI)')}
<button onClick={() => setPending(pending.filter((x) => x.id !== r.id))} style={btn('#dc2626')}>{lang === 'fr' ? 'Refuser' : 'Reject'}


))}

)}


);
}
