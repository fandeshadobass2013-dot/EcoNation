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
