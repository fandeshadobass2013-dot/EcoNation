'use client';
import React, { useState, useEffect } from 'react';

export default function EcoNationApp() {
  const ADMIN_CODE = 'codeeconation';
  const [lang, setLang] = useState('fr');
  const [tab, setTab] = useState('accueil');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [codeInput, setCodeInput] = useState('');

  const getOfficialDate = () => {
    const start = new Date('2026-12-23T00:00:00Z').getTime();
    const weeks = Math.max(0, Math.floor((Date.now() - start) / 604800000));
    const mFr = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const mEn = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const y = 2027 + Math.floor(weeks / 12);
    return lang === 'fr' ? `${mFr[weeks % 12]} ${y}` : `${mEn[weeks % 12]} ${y}`;
  };

  const [world, setWorld] = useState({ central_bank_rate: 3.5, active_global_disaster_fr: 'Aucune catastrophe' });
  const [pending, setPending] = useState([]);
  const [countries, setCountries] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [reforms, setReforms] = useState([]);
  const [newReform, setNewReform] = useState('');
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ country_name: '', regime: 'République', economy_text: '', population: '15 000 000', official_language: 'Français', requested_provinces: 'Nord, Sud', people_and_neighbors_lore: '' });

  useEffect(() => {
    const s = localStorage.getItem('econation_v3');
    if (s) {
      const p = JSON.parse(s);
      if (p.world) setWorld(p.world);
      if (p.countries) setCountries(p.countries);
      if (p.pending) setPending(p.pending);
      if (p.reforms) setReforms(p.reforms);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('econation_v3', JSON.stringify({ world, countries, pending, reforms }));
  }, [world, countries, pending, reforms]);

  const disasters = [
    { fr: 'Aucune catastrophe', en: 'No disaster' },
    { fr: 'Séisme majeur (8.5)', en: 'Major Earthquake (8.5)' },
    { fr: 'Tsunami dévastateur', en: 'Devastating Tsunami' },
    { fr: 'Éruption volcanique majeure', en: 'Major Volcanic Eruption' },
    { fr: 'Méga-sécheresse mondiale', en: 'Global Mega-drought' },
    { fr: 'Ouragan catégorie 5', en: 'Category 5 Hurricane' },
    { fr: 'Krach boursier mondial', en: 'Global Market Crash' },
    { fr: 'Pandémie mondiale', en: 'Global Pandemic' },
  ];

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
      alert(lang === 'fr' ? 'Pays accepté et généré !' : 'Country approved!');
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
    setLoading(false);
  };

  const makeNews = async () => {
    if (!countries[activeIdx]) return;
    setLoading(true);
    try {
      const payload = { game_month: getOfficialDate(), country: countries[activeIdx], world: { ...world, money_printing_level: 0 }, reforms };
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'generate_newspaper', payload }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setNews(data);
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
    setLoading(false);
  };

  const current = countries[activeIdx];
  const box = { background: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155', marginBottom: '10px' };
  const inp = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', marginBottom: '10px', boxSizing: 'border-box' };
  const btn = (bg) => ({ padding: '10px 14px', background: bg, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '8px', fontWeight: 'bold' });
return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif', background: '#0f172a', color: '#fff', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h1 style={{ color: '#38bdf8', margin: 0 }}>ECONATION</h1>
          <small style={{ color: '#94a3b8' }}>{lang === 'fr' ? 'Date officielle :' : 'Official Date:'} <strong>{getOfficialDate()}</strong></small>
        </div>
        <div>
          <button onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')} style={btn('#475569')}>{lang === 'fr' ? '🇬🇧 EN' : '🇫🇷 FR'}</button>
          {isAdmin ? <span style={{ background: '#dc2626', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold' }}>Admin ({pending.length})</span> : <button onClick={() => setShowAdmin(!showAdmin)} style={btn('#334155')}>Devenir Admin</button>}
        </div>
      </div>

      {showAdmin && !isAdmin && (
        <div style={box}>
          <input type="password" placeholder="Code admin..." value={codeInput} onChange={(e) => setCodeInput(e.target.value)} style={inp} />
          <button onClick={() => { if (codeInput.trim().toLowerCase() === ADMIN_CODE) { setIsAdmin(true); setShowAdmin(false); } else alert('Code faux'); }} style={btn('#2563eb')}>Valider</button>
        </div>
      )}

      <div style={{ marginBottom: '20px' }}>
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
            <input placeholder="Nom du pays" value={form.country_name} onChange={(e) => setForm({ ...form, country_name: e.target.value })} style={inp} required />
            <input placeholder="Régime" value={form.regime} onChange={(e) => setForm({ ...form, regime: e.target.value })} style={inp} />
            <input placeholder="Population" value={form.population} onChange={(e) => setForm({ ...form, population: e.target.value })} style={inp} />
            <input placeholder="Langue" value={form.official_language} onChange={(e) => setForm({ ...form, official_language: e.target.value })} style={inp} />
            <input placeholder="Provinces (séparées par virgule)" value={form.requested_provinces} onChange={(e) => setForm({ ...form, requested_provinces: e.target.value })} style={inp} required />
            <textarea placeholder="Économie" value={form.economy_text} onChange={(e) => setForm({ ...form, economy_text: e.target.value })} style={inp} required />
            <textarea placeholder="Peuple, voisins, armée" value={form.people_and_neighbors_lore} onChange={(e) => setForm({ ...form, people_and_neighbors_lore: e.target.value })} style={inp} />
            <button type="submit" style={btn('#38bdf8')}>{lang === 'fr' ? 'Envoyer aux Admins' : 'Send to Admins'}</button>
          </form>
        )}

        {tab === 'carte' && (
          <div>
            <h2>{lang === 'fr' ? `Monde (${countries.length} pays)` : `World (${countries.length} countries)`}</h2>
            <p>Taux : <strong>{world.central_bank_rate}%</strong> | Catastrophe : <strong>{world.active_global_disaster_fr}</strong></p>
            {countries.map((c, i) => (
              <div key={i} style={box}>
                <strong>{c.name}</strong> ({c.regime}) — Provinces : {c.provinces?.join(', ')}
                <button onClick={() => { setActiveIdx(i); setTab('pays'); }} style={{ ...btn('#2563eb'), marginLeft: '10px' }}>Voir</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'pays' && (!current ? <p>Aucun pays actif.</p> : (
          <div>
            <h2>{current.name} ({current.regime})</h2>
            <p>{lang === 'fr' ? current.summary_fr : current.summary_en}</p>
            <div style={box}>Provinces : {current.provinces?.join(', ')}<br />PIB : {current.gdp_growth}% | Inflation : {current.inflation}% | Chômage : {current.unemployment}% | Dette : {current.debt_gdp}% | Militaire : {current.military_power}/100 | Stabilité : {current.stability}/100</div>
            <input placeholder="Nouvelle réforme..." value={newReform} onChange={(e) => setNewReform(e.target.value)} style={inp} />
            <button onClick={() => { if (newReform) { setReforms([...reforms, newReform]); setNewReform(''); } }} style={btn('#16a34a')}>Voter</button>
            <ul>{reforms.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </div>
        ))}

        {tab === 'journal' && (!current ? <p>Créez un pays d'abord.</p> : (
          <div>
            <h2>Journal de {current.name}</h2>
            <button onClick={makeNews} disabled={loading} style={btn('#9333ea')}>{loading ? 'Rédaction...' : 'Générer Journal IA'}</button>
            {news && <div style={{ marginTop: '15px' }}><div style={box}><h3>National</h3><p>{lang === 'fr' ? news.domestic_page_fr : news.domestic_page_en}</p></div><div style={box}><h3>Monde</h3><p>{lang === 'fr' ? news.world_page_fr : news.world_page_en}</p></div></div>}
          </div>
        ))}

        {tab === 'admin' && isAdmin && (
          <div>
            <h2>Panneau Admin</h2>
            <div style={box}>
              <label>Taux directeur : <strong>{world.central_bank_rate}%</strong></label>
              <input type="range" min="-1" max="15" step="0.25" value={world.central_bank_rate} onChange={(e) => setWorld({ ...world, central_bank_rate: parseFloat(e.target.value) })} style={{ width: '100%' }} />
            </div>
            <div style={box}>
              <label>Catastrophe mondiale :</label>
              <select value={world.active_global_disaster_fr} onChange={(e) => setWorld({ ...world, active_global_disaster_fr: e.target.value })} style={inp}>
                {disasters.map((d, i) => <option key={i} value={d.fr}>{lang === 'fr' ? d.fr : d.en}</option>)}
              </select>
            </div>
            <h3>Demandes ({pending.length})</h3>
            {pending.map((r) => (
              <div key={r.id} style={box}>
                <strong>{r.country_name}</strong> ({r.regime}) — {r.requested_provinces.join(', ')}
                <div style={{ marginTop: '8px' }}>
                  <button onClick={() => approveCountry(r)} disabled={loading} style={btn('#16a34a')}>{loading ? 'IA...' : 'Accepter'}</button>
                  <button onClick={() => setPending(pending.filter((x) => x.id !== r.id))} style={btn('#dc2626')}>Refuser</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
