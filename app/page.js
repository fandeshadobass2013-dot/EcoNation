'use client';
import React, { useState } from 'react';

export default function EcoNationApp() {
  // Remplace 'MON_CODE_SECRET_ADMIN' par ton vrai code secret
  const ADMIN_SECRET_CODE = 'ECONATION-BOSS-2026';

  const [tab, setTab] = useState('accueil');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [adminInput, setAdminInput] = useState('');
  const [adminError, setAdminError] = useState('');

  // État du monde
  const [world, setWorld] = useState({
    game_month: 'Janvier 2027',
    central_bank_rate: 3.5,
    money_printing_level: 20,
    active_global_disaster_fr: 'Aucune crise majeure',
  });

  // Liste des pays et pays actif
  const [countries, setCountries] = useState([]);
  const [selectedCountryIndex, setSelectedCountryIndex] = useState(0);
  const [reforms, setReforms] = useState([]);
  const [newReform, setNewReform] = useState('');
  const [newspaper, setNewspaper] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  // Formulaire de demande / création de pays
  const [form, setForm] = useState({
    country_name: '',
    regime: 'République Démocratique',
    economy_text: '',
    population: '15 000 000',
    official_language: 'Français',
    requested_provinces: 'Val-Nord, Côte-Sud, Plaine-Est',
    people_and_neighbors_lore: '',
  });

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminInput === ADMIN_SECRET_CODE) {
      setIsAdmin(true);
      setShowAdminModal(false);
      setAdminInput('');
      setAdminError('');
    } else {
      setAdminError('Code administrateur incorrect.');
    }
  };

  const handleCreateCountry = async (e) => {
    e.preventDefault();
    if (!form.country_name) return;
    setLoadingAI(true);
    try {
      const payload = {
        ...form,
        requested_provinces: form.requested_provinces.split(',').map((p) => p.trim()),
      };
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'generate_country', payload }),
      });
      const stats = await res.json();
      if (stats.error) throw new Error(stats.error);

      const created = {
        name: form.country_name,
        regime: form.regime,
        population: form.population,
        language: form.official_language,
        provinces: payload.requested_provinces,
        ...stats,
      };
      setCountries([...countries, created]);
      setSelectedCountryIndex(countries.length);
      setTab('pays');
    } catch (err) {
      alert('Erreur IA : ' + err.message);
    } finally {
      setLoadingAI(false);
    }
  };

  const handleGenerateNewspaper = async () => {
    const country = countries[selectedCountryIndex];
    if (!country) return;
    setLoadingAI(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_newspaper',
          payload: {
            game_month: world.game_month,
            country,
            world,
            reforms,
          },
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setNewspaper(data);
    } catch (err) {
      alert('Erreur Journal IA : ' + err.message);
    } finally {
      setLoadingAI(false);
    }
  };

  const addReform = (e) => {
    e.preventDefault();
    if (!newReform.trim()) return;
    setReforms([...reforms, { title: newReform, date: world.game_month }]);
    setNewReform('');
  };

  const currentCountry = countries[selectedCountryIndex];

  return (
    <div style={{ padding: '24px', fontFamily: 'sans-serif', background: '#0f172a', color: '#f8fafc', minHeight: '100vh' }}>
      {/* En-tête */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid #334155', paddingBottom: '16px' }}>
        <div>
          <h1 style={{ color: '#38bdf8', margin: 0 }}>ECONATION</h1>
          <p style={{ margin: '4px 0 0', color: '#94a3b8' }}>Simulation Géopolitique & Économique Mondiale — {world.game_month}</p>
        </div>

        <div>
          {isAdmin ? (
            <span style={{ background: '#dc2626', padding: '8px 14px', borderRadius: '6px', fontWeight: 'bold', fontSize: '14px' }}>
              ★ Mode Administrateur Actif
            </span>
          ) : (
            <button
              onClick={() => setShowAdminModal(true)}
              style={{ padding: '8px 14px', background: '#334155', color: '#fff', border: '1px solid #475569', borderRadius: '6px', cursor: 'pointer' }}
            >
              Devenir Admin
            </button>
          )}
        </div>
      </div>

      {/* Fenêtre code Admin */}
      {showAdminModal && (
        <div style={{ background: '#1e293b', border: '1px solid #38bdf8', padding: '16px', borderRadius: '8px', marginTop: '16px', maxWidth: '400px' }}>
          <h3 style={{ marginTop: 0 }}>Accès Administrateur</h3>
          <form onSubmit={handleAdminLogin}>
            <input
              type="password"
              placeholder="Entrez votre code secret..."
              value={adminInput}
              onChange={(e) => setAdminInput(e.target.value)}
              style={{ width: '100%', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: 'none' }}
            />
            {adminError && <p style={{ color: '#f87171', fontSize: '13px', margin: '0 0 10px' }}>{adminError}</p>}
            <button type="submit" style={{ padding: '8px 14px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', marginRight: '8px', cursor: 'pointer' }}>
              Valider
            </button>
            <button type="button" onClick={() => setShowAdminModal(false)} style={{ padding: '8px 14px', background: '#475569', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              Annuler
            </button>
          </form>
        </div>
      )}

      {/* Navigation */}
      <div style={{ margin: '20px 0', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        <button onClick={() => setTab('accueil')} style={btnStyle(tab === 'accueil', '#2563eb')}>Accueil & Création</button>
        <button onClick={() => setTab('carte')} style={btnStyle(tab === 'carte', '#0d9488')}>Carte & Monde</button>
        <button onClick={() => setTab('pays')} style={btnStyle(tab === 'pays', '#16a34a')}>Mon Pays</button>
        <button onClick={() => setTab('journal')} style={btnStyle(tab === 'journal', '#9333ea')}>Journal IA</button>
        {isAdmin && (
          <button onClick={() => setTab('admin')} style={btnStyle(tab === 'admin', '#dc2626')}>Panneau Admin</button>
        )}
      </div>

      {/* Contenu des onglets */}
      <div style={{ background: '#1e293b', padding: '24px', borderRadius: '10px' }}>
        {tab === 'accueil' && (
          <div>
            <h2>Fonder une Nation (Génération IA)</h2>
            <p style={{ color: '#94a3b8' }}>Remplissez le dossier de votre pays. Le moteur IA calculera vos statistiques économiques et militaires de départ.</p>
            <form onSubmit={handleCreateCountry} style={{ display: 'grid', gap: '12px', maxWidth: '600px' }}>
              <input placeholder="Nom du pays (ex: République d'Avalon)" value={form.country_name} onChange={(e) => setForm({ ...form, country_name: e.target.value })} style={inputStyle} required />
              <input placeholder="Régime politique" value={form.regime} onChange={(e) => setForm({ ...form, regime: e.target.value })} style={inputStyle} />
              <input placeholder="Population" value={form.population} onChange={(e) => setForm({ ...form, population: e.target.value })} style={inputStyle} />
              <input placeholder="Langue officielle" value={form.official_language} onChange={(e) => setForm({ ...form, official_language: e.target.value })} style={inputStyle} />
              <input placeholder="Provinces (séparées par des virgules)" value={form.requested_provinces} onChange={(e) => setForm({ ...form, requested_provinces: e.target.value })} style={inputStyle} />
              <textarea placeholder="Description de l'économie (ressources, industrie, agriculture...)" value={form.economy_text} onChange={(e) => setForm({ ...form, economy_text: e.target.value })} style={inputStyle} rows={3} required />
              <textarea placeholder="Lore : peuple, pays voisins, doctrine militaire..." value={form.people_and_neighbors_lore} onChange={(e) => setForm({ ...form, people_and_neighbors_lore: e.target.value })} style={inputStyle} rows={3} />
              <button type="submit" disabled={loadingAI} style={{ padding: '12px', background: '#38bdf8', color: '#0f172a', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
                {loadingAI ? 'Génération IA en cours...' : 'Créer le pays avec l’IA'}
              </button>
            </form>
          </div>
        )}

        {tab === 'carte' && (
          <div>
            <h2>Carte Mondiale & Indicateurs Globaux</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '20px' }}>
              <div style={cardStyle}><strong>Taux directeur mondial :</strong> {world.central_bank_rate}%</div>
              <div style={cardStyle}><strong>Impression monétaire :</strong> {world.money_printing_level}/100</div>
              <div style={cardStyle}><strong>Événement mondial :</strong> {world.active_global_disaster_fr}</div>
            </div>
            <h3>Nations enregistrées ({countries.length})</h3>
            {countries.length === 0 ? (
              <p style={{ color: '#94a3b8' }}>Aucun pays créé pour le moment. Allez dans « Accueil & Création » pour fonder le premier !</p>
Utilisez le code avec précaution.
) : (
countries.map((c, idx) => (
<div key={idx} style={{ ...cardStyle, marginBottom: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

<strong style={{ color: '#38bdf8' }}>{c.name} ({c.regime}) — Provinces : {c.provinces.join(', ')}

<button onClick={() => { setSelectedCountryIndex(idx); setTab('pays'); }} style={{ padding: '6px 12px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
Gérer


))
)}

)}
{tab === 'pays' && (

{!currentCountry ? (
Vous n'avez pas encore de pays actif. Créez-en un dans l'onglet Accueil & Création.
) : (

<h2 style={{ color: '#38bdf8' }}>{currentCountry.name} — {currentCountry.regime}
{currentCountry.summary_fr}
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px', margin: '20px 0' }}>
Croissance PIB : {currentCountry.gdp_growth}%
Inflation : {currentCountry.inflation}%
Chômage : {currentCountry.unemployment}%
Déficit / PIB : {currentCountry.deficit_gdp}%
Dette / PIB : {currentCountry.debt_gdp}%
Puissance Militaire : {currentCountry.military_power}/100
Stabilité : {currentCountry.stability}/100
Voter une réforme
<form onSubmit={addReform} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
<input placeholder="Ex: Baisse de la TVA de 2%, construction d'un port..." value={newReform} onChange={(e) => setNewReform(e.target.value)} style={{ ...inputStyle, flex: 1 }} />
<button type="submit" style={{ padding: '10px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Promulguer
{reforms.map((r, i) => [{r.date}] {r.title})}
)}

)}
{tab === 'journal' && (

La Presse Nationale (IA)
{!currentCountry ? (
Créez d'abord un pays pour générer son journal.
) : (

<button onClick={handleGenerateNewspaper} disabled={loadingAI} style={{ padding: '12px 18px', background: '#9333ea', color: '#fff', fontWeight: 'bold', border: 'none', borderRadius: '6px', cursor: 'pointer', marginBottom: '20px' }}>
{loadingAI ? 'Rédaction des articles en cours...' : Publier l'édition de ${world.game_month} pour ${currentCountry.name}}

{newspaper && (
<div style={{ display: 'grid', gap: '16px' }}>

<h3 style={{ color: '#38bdf8', marginTop: 0 }}>Page 1 — Actualités Nationales
{newspaper.domestic_page_fr}
<h3 style={{ color: '#38bdf8', marginTop: 0 }}>Page 2 — Géopolitique Mondiale
{newspaper.world_page_fr}
)}

)}

)}
{tab === 'admin' && isAdmin && (

<h2 style={{ color: '#f87171' }}>Panneau de Contrôle Administrateur
<div style={{ display: 'grid', gap: '12px', maxWidth: '500px' }}>
Mois en jeu :
Taux directeur mondial (%) :
Impression monétaire (0-100) :
Catastrophe / Événement mondial :
)}


);
}
const btnStyle = (active, color) => ({
padding: '10px 16px',
background: active ? color : '#334155',
color: '#fff',
border: 'none',
borderRadius: '6px',
cursor: 'pointer',
fontWeight: active ? 'bold' : 'normal',
});
const inputStyle = {
width: '100%',
padding: '10px',
borderRadius: '6px',
border: '1px solid #475569',
background: '#0f172a',
color: '#fff',
boxSizing: 'border-box',
};
const cardStyle = {
background: '#0f172a',
padding: '14px',
borderRadius: '8px',
border: '1px solid #334155',
};
