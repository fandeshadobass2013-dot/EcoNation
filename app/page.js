'use client';
import React, { useState } from 'react';

export default function EcoNationApp() {
  const ADMIN_CODE = 'codeeconation';
  const [tab, setTab] = useState('accueil');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [world, setWorld] = useState({ game_month: 'Janvier 2027', central_bank_rate: 3.5, money_printing_level: 20, active_global_disaster_fr: 'Aucune' });
  const [countries, setCountries] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [reforms, setReforms] = useState([]);
  const [newReform, setNewReform] = useState('');
  const [news, setNews] = useState(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ country_name: '', regime: 'République', economy_text: '', population: '15 000 000', official_language: 'Français', requested_provinces: 'Nord, Sud', people_and_neighbors_lore: '' });

  const box = { background: '#0f172a', padding: '12px', borderRadius: '6px', border: '1px solid #334155', marginBottom: '10px' };
  const inp = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', marginBottom: '10px', boxSizing: 'border-box' };
  const btn = (bg) => ({ padding: '10px 14px', background: bg, color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginRight: '8px' });

  const createCountry = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = { ...form, requested_provinces: form.requested_provinces.split(',').map((s) => s.trim()) };
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'generate_country', payload }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setCountries([...countries, { name: form.country_name, regime: form.regime, ...data }]);
      setActiveIdx(countries.length);
      setTab('pays');
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
    setLoading(false);
  };

  const makeNews = async () => {
    if (!countries[activeIdx]) return;
    setLoading(true);
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'generate_newspaper', payload: { game_month: world.game_month, country: countries[activeIdx], world, reforms } }) });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setNews(data);
    } catch (err) {
      alert('Erreur : ' + err.message);
    }
    setLoading(false);
  };

  const current = countries[activeIdx];

  return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif', background: '#0f172a', color: '#fff', minHeight: '100vh' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ color: '#38bdf8', margin: 0 }}>ECONATION</h1>
          <small style={{ color: '#94a3b8' }}>Mois : {world.game_month}</small>
        </div>
        {isAdmin ? (
          <span style={{ background: '#dc2626', padding: '8px 12px', borderRadius: '6px', fontWeight: 'bold' }}>Mode Admin</span>
        ) : (
          <button onClick={() => setShowAdmin(!showAdmin)} style={btn('#334155')}>Devenir Admin</button>
        )}
      </div>

      {showAdmin && !isAdmin && (
        <div style={box}>
          <input type="password" placeholder="Code admin..." value={codeInput} onChange={(e) => setCodeInput(e.target.value)} style={inp} />
        <button onClick={() => { if (codeInput.trim().toLowerCase() === ADMIN_CODE.toLowerCase()) { setIsAdmin(true); setShowAdmin(false); } else alert('Code faux'); }} style={btn('#2563eb')}>Valider</button>
        </div>
      )}

      <div style={{ marginBottom: '20px' }}>
        <button onClick={() => setTab('accueil')} style={btn(tab === 'accueil' ? '#2563eb' : '#334155')}>Créer un Pays</button>
        <button onClick={() => setTab('carte')} style={btn(tab === 'carte' ? '#0d9488' : '#334155')}>Monde</button>
        <button onClick={() => setTab('pays')} style={btn(tab === 'pays' ? '#16a34a' : '#334155')}>Mon Pays</button>
        <button onClick={() => setTab('journal')} style={btn(tab === 'journal' ? '#9333ea' : '#334155')}>Journal IA</button>
        {isAdmin && <button onClick={() => setTab('admin')} style={btn(tab === 'admin' ? '#dc2626' : '#334155')}>Admin</button>}
      </div>

      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px' }}>
        {tab === 'accueil' && (
          <form onSubmit={createCountry}>
            <h2>Fonder une Nation</h2>
            <input placeholder="Nom du pays" value={form.country_name} onChange={(e) => setForm({ ...form, country_name: e.target.value })} style={inp} required />
            <input placeholder="Régime" value={form.regime} onChange={(e) => setForm({ ...form, regime: e.target.value })} style={inp} />
            <input placeholder="Population" value={form.population} onChange={(e) => setForm({ ...form, population: e.target.value })} style={inp} />
            <input placeholder="Langue" value={form.official_language} onChange={(e) => setForm({ ...form, official_language: e.target.value })} style={inp} />
            <input placeholder="Provinces (séparées par virgule)" value={form.requested_provinces} onChange={(e) => setForm({ ...form, requested_provinces: e.target.value })} style={inp} />
            <textarea placeholder="Économie" value={form.economy_text} onChange={(e) => setForm({ ...form, economy_text: e.target.value })} style={inp} required />
            <textarea placeholder="Peuple, voisins, armée" value={form.people_and_neighbors_lore} onChange={(e) => setForm({ ...form, people_and_neighbors_lore: e.target.value })} style={inp} />
            <button type="submit" disabled={loading} style={btn('#38bdf8')}>{loading ? 'IA en cours...' : 'Créer avec IA'}</button>
          </form>
        )}

        {tab === 'carte' && (
          <div>
            <h2>Monde ({countries.length} pays)</h2>
            <p>Taux : {world.central_bank_rate}% | Impression : {world.money_printing_level}/100 | Crise : {world.active_global_disaster_fr}</p>
            {countries.map((c, i) => (
              <div key={i} style={box}>
                <strong>{c.name}</strong> ({c.regime})
                <button onClick={() => { setActiveIdx(i); setTab('pays'); }} style={{ ...btn('#2563eb'), marginLeft: '10px' }}>Voir</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'pays' && (!current ? <p>Aucun pays créé.</p> : (
          <div>
            <h2>{current.name} ({current.regime})</h2>
            <p>{current.summary_fr}</p>
            <div style={box}>PIB : {current.gdp_growth}% | Inflation : {current.inflation}% | Chômage : {current.unemployment}% | Dette : {current.debt_gdp}% | Militaire : {current.military_power}/100 | Stabilité : {current.stability}/100</div>
            <h3>Réformes</h3>
            <input placeholder="Nouvelle réforme..." value={newReform} onChange={(e) => setNewReform(e.target.value)} style={inp} />
            <button onClick={() => { if (newReform) { setReforms([...reforms, newReform]); setNewReform(''); } }} style={btn('#16a34a')}>Voter</button>
            <ul>{reforms.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </div>
        ))}

        {tab === 'journal' && (!current ? <p>Créez un pays d'abord.</p> : (
          <div>
            <h2>Journal de {current.name}</h2>
            <button onClick={makeNews} disabled={loading} style={btn('#9333ea')}>{loading ? 'Rédaction...' : 'Générer Journal IA'}</button>
            {news && <div style={{ marginTop: '15px' }}><div style={box}><h3>National</h3><p>{news.domestic_page_fr}</p></div><div style={box}><h3>Monde</h3><p>{news.world_page_fr}</p></div></div>}
          </div>
        ))}

        {tab === 'admin' && isAdmin && (
          <div>
            <h2>Panneau Admin</h2>
            <input value={world.game_month} onChange={(e) => setWorld({ ...world, game_month: e.target.value })} style={inp} />
            <input type="number" step="0.1" value={world.central_bank_rate} onChange={(e) => setWorld({ ...world, central_bank_rate: Number(e.target.value) })} style={inp} />
            <input type="number" value={world.money_printing_level} onChange={(e) => setWorld({ ...world, money_printing_level: Number(e.target.value) })} style={inp} />
            <input value={world.active_global_disaster_fr} onChange={(e) => setWorld({ ...world, active_global_disaster_fr: e.target.value })} style={inp} />
          </div>
        )}
      </div>
    </div>
  );
}
