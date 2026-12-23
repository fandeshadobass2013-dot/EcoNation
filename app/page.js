'use client';
import React, { useState } from 'react';

export default function EcoNationApp() {
  const [tab, setTab] = useState('accueil');

  return (
    <div style={{ padding: '30px', fontFamily: 'sans-serif', background: '#0f172a', color: '#fff', minHeight: '100vh' }}>
      <h1 style={{ color: '#38bdf8' }}>ECONATION</h1>
      <p>Simulation Géopolitique & Économique Mondiale</p>
      <div style={{ margin: '20px 0' }}>
        <button onClick={() => setTab('accueil')} style={{ padding: '10px 16px', marginRight: '8px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '6px' }}>Accueil</button>
        <button onClick={() => setTab('carte')} style={{ padding: '10px 16px', marginRight: '8px', background: '#0d9488', color: '#fff', border: 'none', borderRadius: '6px' }}>Carte</button>
        <button onClick={() => setTab('pays')} style={{ padding: '10px 16px', background: '#16a34a', color: '#fff', border: 'none', borderRadius: '6px' }}>Mon Pays</button>
      </div>
      <div style={{ background: '#1e293b', padding: '20px', borderRadius: '8px' }}>
        {tab === 'accueil' && <p>Bienvenue sur EcoNation ! Le jeu est en ligne.</p>}
        {tab === 'carte' && <p>Carte mondiale des 60 000 provinces.</p>}
        {tab === 'pays' && <p>Gestion de votre nation et des réformes.</p>}
      </div>
    </div>
  );
}
