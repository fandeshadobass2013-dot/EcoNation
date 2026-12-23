javascript
'use client';
import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const T = {
  fr: {
    title: 'ECONATION',
    subtitle: 'Simulation Géopolitique, Économique & Diplomatique Mondiale',
    clockLabel: 'Temps réel (1 sem. réelle = 1 mois en jeu) — Mois en cours :',
    btnJoin: 'Rejoindre son pays',
    btnCreate: 'Créer un pays',
    btnAskAdmin: 'Demander à un admin',
    btnChat: 'Discuter',
    btnMap: 'Carte (60 000 provinces)',
    btnAdmin: 'Panel Administrateur',
    btnBecomeAdmin: 'Devenir Admin',
    loginTitle: 'Connexion / Inscription Joueur',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    username: 'Pseudo dirigeant',
    loginBtn: 'Se connecter',
    signupBtn: 'Créer un compte',
    logoutBtn: 'Déconnexion',
    guideTitle: 'Guide de création de pays (Règles obligatoires)',
    guideText: '1. Consultez l’onglet Carte pour relever les codes exacts des provinces libres (ex: R01-P0001). 2. Limite stricte : 40 provinces maximum par pays. 3. Recopiez manuellement chaque code séparé par une virgule. 4. Rédigez une présentation complète de 5 à 10 lignes.',
    countryName: 'Nom du pays',
    regime: 'Régime politique',
    provincesLabel: 'Codes des provinces revendiquées (max 40, séparés par des virgules)',
    population: 'Population totale',
    language: 'Langue officielle',
    economyText: 'Description détaillée de l’économie (agriculture, industrie, tertiaire, ressources...)',
    loreText: 'Descriptif du peuple, de son caractère, de son armée et de ses relations avec ses voisins (5 à 10 lignes)',
    submitCountry: 'Envoyer la demande aux administrateurs',
    searchPlaceholder: 'Rechercher parmi les 260+ réformes (ex: retraite, religion, lune, impôt, espionnage...)',
    enactBtn: 'Promulguer la loi',
    costLabel: 'Coût déficit :',
    durationLabel: 'Durée :',
    months: 'mois',
    warPanelTitle: 'Commandement de Guerre (25 directives débloquées)',
    newspaperTitle: 'Le Quotidien Hebdomadaire IA (2 Pages)',
    page1: 'Page 1 — Monde & Crises (Commune)',
    page2: 'Page 2 — Vie Nationale & Graphiques',
    diplomacyTitle: 'Accords & Traités rédigés',
    dealTerms: 'Rédigez les clauses exactes de l’accord ou de la paix...',
    sendDeal: 'Envoyer la proposition',
    accept: 'Accepter',
    reject: 'Refuser'
  },
  en: {
    title: 'ECONATION',
    subtitle: 'Global Geopolitical, Economic & Diplomatic Simulation',
    clockLabel: 'Real-time clock (1 real week = 1 in-game month) — Current Month:',
    btnJoin: 'Join My Country',
    btnCreate: 'Create a Country',
    btnAskAdmin: 'Ask an Admin',
    btnChat: 'Chat',
    btnMap: 'Map (60,000 Provinces)',
    btnAdmin: 'Admin Panel',
    btnBecomeAdmin: 'Become Admin',
    loginTitle: 'Player Login / Sign Up',
    email: 'Email address',
    password: 'Password',
    username: 'Leader username',
    loginBtn: 'Log In',
    signupBtn: 'Sign Up',
    logoutBtn: 'Log Out',
    guideTitle: 'Country Creation Guide (Mandatory Rules)',
    guideText: '1. Check the Map tab to find exact codes of free provinces (e.g. R01-P0001). 2. Strict limit: maximum 40 provinces per country. 3. Manually type each code separated by commas. 4. Write a 5 to 10-line lore presentation.',
    countryName: 'Country Name',
    regime: 'Political Regime',
    provincesLabel: 'Claimed province codes (max 40, comma-separated)',
    population: 'Total Population',
    language: 'Official Language',
    economyText: 'Detailed economy description (agriculture, industry, services, resources...)',
    loreText: 'Description of your people, character, military, and neighbor relations (5 to 10 lines)',
    submitCountry: 'Submit Application to Admins',
    searchPlaceholder: 'Search among 260+ reforms (e.g. pension, religion, moon, tax, espionage...)',
    enactBtn: 'Enact Policy',
    costLabel: 'Deficit cost:',
    durationLabel: 'Duration:',
    months: 'months',
    warPanelTitle: 'War Command Panel (25 unlocked directives)',
    newspaperTitle: 'Weekly AI Newspaper (2 Pages)',
    page1: 'Page 1 — World & Crises (Shared)',
    page2: 'Page 2 — Domestic News & Charts',
    diplomacyTitle: 'Written Treaties & Deals',
    dealTerms: 'Write the exact clauses of the treaty or peace deal...',
    sendDeal: 'Send Proposal',
    accept: 'Accept',
    reject: 'Reject'
  }
};

export default function EcoNationApp() {
  const [lang, setLang] = useState('fr');
  const t = T[lang];
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [country, setCountry] = useState(null);
  const [worldState, setWorldState] = useState(null);
  const [tab, setTab] = useState('home');
  const [statusMsg, setStatusMsg] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');

  const [sector, setSector] = useState(1);
  const [provinces, setProvinces] = useState([]);
  const [allCountries, setAllCountries] = useState([]);

  const [appForm, setAppForm] = useState({
    country_name: '',
    regime: 'République parlementaire',
    requested_provinces: '',
    population: 12000000,
    official_language: 'Français',
    economy_text: '',
    people_and_neighbors_lore: ''
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [reforms, setReforms] = useState([]);
  const [customParams, setCustomParams] = useState({});
  const [enacted, setEnacted] = useState([]);

  const [wars, setWars] = useState([]);
  const [deals, setDeals] = useState([]);
  const [dealForm, setDealForm] = useState({ receiver_id: '', deal_type: 'treaty', terms_text: '' });
  const [messages, setMessages] = useState([]);
  const [msgForm, setMsgForm] = useState({ receiver_id: '', is_admin: false, subject: '', body: '' });
  const [newspapers, setNewspapers] = useState([]);

  const [applications, setApplications] = useState([]);
  const [rejectReason, setRejectReason] = useState('');
  const [adminRate, setAdminRate] = useState(3.0);
  const [adminPrint, setAdminPrint] = useState(0);
  const [adminDisasterFr, setAdminDisasterFr] = useState('');
  const [adminDisasterEn, setAdminDisasterEn] = useState('');

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    loadSectorProvinces(sector);
  }, [sector]);

  async function loadInitialData() {
    const { data: world } = await supabase.from('global_world_state').select('*').eq('id', 1).single();
    if (world) {
      setWorldState(world);
      setAdminRate(world.central_bank_rate);
      setAdminPrint(world.money_printing_level);
      setAdminDisasterFr(world.active_global_disaster_fr);
      setAdminDisasterEn(world.active_global_disaster_en);
    }
    const { data: countriesList } = await supabase.from('countries').select('id, name, regime, population, owner_id');
    if (countriesList) setAllCountries(countriesList);

    const { data: authData } = await supabase.auth.getUser();
    if (authData?.user) {
      setUser(authData.user);
      await loadUserContext(authData.user.id);
    }
  }

  async function loadUserContext(uid) {
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', uid).single();
    if (prof) setProfile(prof);

    const { data: ctry } = await supabase.from('countries').select('*').eq('owner_id', uid).single();
    if (ctry) {
      setCountry(ctry);
      await supabase.from('countries').update({ last_active_at: new Date().toISOString() }).eq('id', ctry.id);
      const { data: en } = await supabase.from('enacted_reforms').select('*').eq('country_id', ctry.id).order('created_at', { ascending: false });
      if (en) setEnacted(en);
      const { data: w } = await supabase.from('wars').select('*').or(`attacker_id.eq.${ctry.id},defender_id.eq.${ctry.id}`).eq('status', 'active');
      if (w) setWars(w);
      const { data: d } = await supabase.from('diplomatic_deals').select('*').or(`sender_country_id.eq.${ctry.id},receiver_country_id.eq.${ctry.id}`).order('created_at', { ascending: false });
      if (d) setDeals(d);
      const { data: news } = await supabase.from('newspapers').select('*').eq('country_id', ctry.id).order('game_month', { ascending: false });
      if (news) setNewspapers(news);
    }

    const { data: msgs } = await supabase.from('messages').select('*').order('created_at', { ascending: false }).limit(40);
    if (msgs) setMessages(msgs);

    if (prof?.role === 'admin') {
      const { data: apps } = await supabase.from('country_applications').select('*').eq('status', 'pending').order('created_at', { ascending: true });
      if (apps) setApplications(apps);
    }
  }

  async function loadSectorProvinces(sec) {
    const prefix = `R${String(sec).padStart(2, '0')}-`;
    const { data } = await supabase.from('provinces').select('*').like('code', `${prefix}%`).order('code', { ascending: true }).limit(200);
    if (data) setProvinces(data);
  }

  async function handleSignUp() {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return setStatusMsg(error.message);
    if (data.user) {
      await supabase.from('profiles').insert({ id: data.user.id, username: username || email.split('@')[0], language: lang });
      setUser(data.user);
      await loadUserContext(data.user.id);
      setStatusMsg(lang === 'fr' ? 'Compte créé !' : 'Account created!');
    }
  }

  async function handleLogin() {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setStatusMsg(error.message);
    setUser(data.user);
    await loadUserContext(data.user.id);
  }

  async function handleBecomeAdmin() {
    const code = prompt(lang === 'fr' ? 'Entrez le code secret Administrateur :' : 'Enter Admin secret code:');
    if (!code) return;

const { data, error } = await supabase.rpc('claim_admin_role', { secret_code: code });
if (error || !data) {
alert(lang === 'fr' ? 'Code incorrect.' : 'Invalid secret code.');
} else {
alert(lang === 'fr' ? 'Vous êtes maintenant Administrateur !' : 'You are now an Admin!');
if (user) await loadUserContext(user.id);
}
}
async function submitCountryApplication(e) {
e.preventDefault();
if (!user) return alert('Connectez-vous d’abord.');
const codes = appForm.requested_provinces.split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
if (codes.length === 0 || codes.length > 40) {
return alert(lang === 'fr' ? 'Vous devez inscrire entre 1 et 40 provinces.' : 'You must enter between 1 and 40 provinces.');
}
const { data: check } = await supabase.from('provinces').select('code, owner_country_id').in('code', codes);
if (!check || check.length !== codes.length || check.some(p => p.owner_country_id !== null)) {
return alert(lang === 'fr' ? 'Certaines provinces sont invalides ou déjà occupées !' : 'Some provinces are invalid or already occupied!');
}
const { error } = await supabase.from('country_applications').insert({
applicant_id: user.id,
country_name: appForm.country_name,
regime: appForm.regime,
economy_text: appForm.economy_text,
requested_provinces: codes,
population: Number(appForm.population),
official_language: appForm.official_language,
people_and_neighbors_lore: appForm.people_and_neighbors_lore
});
if (error) return alert(error.message);
setStatusMsg(lang === 'fr' ? 'Dossier envoyé aux administrateurs pour examen !' : 'Application sent to admins for review!');
setTab('home');
}
async function approveApplicationWithAI(appItem) {
setStatusMsg(lang === 'fr' ? 'L’IA génère le pays et attribue les provinces...' : 'AI is generating the country and assigning provinces...');
const res = await fetch('/api/ai', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ action: 'generate_country', payload: appItem })
});
const aiStats = await res.json();
const { data: newCountry, error } = await supabase.from('countries').insert({
owner_id: appItem.applicant_id,
name: appItem.country_name,
regime: appItem.regime,
language_official: appItem.official_language,
population: appItem.population,
economy_summary: appItem.economy_text,
lore_description: appItem.people_and_neighbors_lore,
gdp_growth: aiStats.gdp_growth || 1.8,
inflation: aiStats.inflation || 2.2,
unemployment: aiStats.unemployment || 6.5,
deficit_gdp: aiStats.deficit_gdp || -2.8,
debt_gdp: aiStats.debt_gdp || 58.0,
military_power: aiStats.military_power || 50,
stability: aiStats.stability || 70
}).select().single();
if (error) return alert(error.message);
await supabase.from('provinces').update({ owner_country_id: newCountry.id }).in('code', appItem.requested_provinces);
await supabase.from('country_applications').update({ status: 'approved' }).eq('id', appItem.id);           
  setStatusMsg(lang === 'fr' ? `Pays ${appItem.country_name} créé par l’IA !` : `Country ${appItem.country_name} created by AI!`);
if (user) await loadUserContext(user.id);
}
async function rejectApplication(appItem) {
if (!rejectReason) return alert('Indiquez un motif de refus.');
await supabase.from('country_applications').update({ status: 'rejected', admin_reason: rejectReason }).eq('id', appItem.id);
setRejectReason('');
if (user) await loadUserContext(user.id);
}
async function searchReforms(q) {
setSearchQuery(q);
const isAtWar = wars.length > 0;
let query = supabase.from('reforms_catalog').select('*').eq('approved', true).limit(40);
if (!isAtWar) query = query.eq('is_wartime_only', false);
if (q.trim()) {
query = query.or(`title_fr.ilike.%${q}%,title_en.ilike.%${q}%,category.ilike.%${q}%`);
}
const { data } = await query;
if (data) setReforms(data);
}
async function enactReform(ref) {
if (!country) return;
const paramVal = customParams[ref.id] || 'Standard';
await supabase.from('enacted_reforms').insert({
country_id: country.id,
reform_id: ref.id,
custom_title: lang === 'fr' ? ref.title_fr : ref.title_en,
custom_parameter_value: paramVal,
months_remaining: ref.duration_months
});
const newDeficit = Number(country.deficit_gdp) - Number(ref.deficit_cost_pct);
const newDebt = Number(country.debt_gdp) + Number(ref.deficit_cost_pct);
await supabase.from('countries').update({
deficit_gdp: newDeficit.toFixed(2),
debt_gdp: newDebt.toFixed(2),
last_active_at: new Date().toISOString()
  }).eq('id', country.id);
  setStatusMsg(lang === 'fr' ? `Réforme promulguée (coût: ${ref.deficit_cost_pct}% déficit, délai: ${ref.duration_months} mois).` : 'Policy enacted.');
if (user) await loadUserContext(user.id);
async function generateMyNewspaper() {
if (!country || !worldState) return;
setStatusMsg(lang === 'fr' ? 'Rédaction du journal hebdomadaire par l’IA...' : 'AI is writing your weekly newspaper...');
const res = await fetch('/api/ai', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({
action: 'generate_newspaper',
payload: { country, world: worldState, reforms: enacted.slice(0, 8), game_month: worldState.current_game_month }
})
});
const paper = await res.json();
await supabase.from('newspapers').insert({
country_id: country.id,
game_month: worldState.current_game_month,
world_page_fr: paper.world_page_fr,
world_page_en: paper.world_page_en,
domestic_page_fr: paper.domestic_page_fr,
domestic_page_en: paper.domestic_page_en,
metrics_snapshot: {
gdp_growth: country.gdp_growth,
inflation: country.inflation,
unemployment: country.unemployment,
deficit_gdp: country.deficit_gdp,
debt_gdp: country.debt_gdp
}
});
if (user) await loadUserContext(user.id);
setStatusMsg('');
}
async function sendDeal() {
if (!country || !dealForm.receiver_id || !dealForm.terms_text) return;
await supabase.from('diplomatic_deals').insert({
sender_country_id: country.id,
receiver_country_id: dealForm.receiver_id,
deal_type: dealForm.deal_type,
terms_text: dealForm.terms_text
});
setDealForm({ receiver_id: '', deal_type: 'treaty', terms_text: '' });
if (user) await loadUserContext(user.id);
}
async function respondDeal(dealId, status) {
await supabase.from('diplomatic_deals').update({ status }).eq('id', dealId);
if (user) await loadUserContext(user.id);
}
async function sendMessage() {
if (!user || !msgForm.body) return;
await supabase.from('messages').insert({
sender_id: user.id,
receiver_id: msgForm.is_admin ? null : (msgForm.receiver_id || null),
is_admin_ticket: msgForm.is_admin,
subject: msgForm.subject || 'Message',
body: msgForm.body
});
setMsgForm({ receiver_id: '', is_admin: false, subject: '', body: '' });
if (user) await loadUserContext(user.id);
}
async function saveGlobalAdminSettings() {
await supabase.from('global_world_state').update({
central_bank_rate: Number(adminRate),
money_printing_level: Number(adminPrint),
active_global_disaster_fr: adminDisasterFr,
active_global_disaster_en: adminDisasterEn,
updated_at: new Date().toISOString()
}).eq('id', 1);
setStatusMsg(lang === 'fr' ? 'Paramètres mondiaux mis à jour pour tous les pays !' : 'Global world settings updated!');
await loadInitialData();
}
const cardStyle = { background: '#1e293b', padding: '18px', borderRadius: '10px', border: '1px solid #334155', marginBottom: '16px' };
const btnStyle = { background: '#2563eb', color: '#fff', border: 'none', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', marginRight: '8px', marginBottom: '8px' };
const inputStyle = { width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #475569', background: '#0f172a', color: '#fff', marginBottom: '10px', boxSizing: 'border-box' };
return (
Deployment Details
Build Failed
Command "npm run build" exited with 1
Created
github/fandeshadobass2013-dot
fandeshadobass2013-dot
2m ago
Status
Error
Latest
Duration
24s
2m ago
Environment
Production
Domains
econationjeu-git-main-eco-nation1.vercel.app
econationjeu-kb0p6upup-eco-nation1.vercel.app
Source
main
fc30ebe
Update page.js

Deployment Settings
2 Recommendations
Build Logs
24s

3

3
Find in logs
Ctrl
F
Build
7s
iad1
2 vCPUs
8GB Memory
12:45:55.506 
 422 | {statusMsg && <div style={{ background: '#065f46', padding: '12px', borderRadius: '8px', marginBottom: '16px' }}>{statusMsg}}
12:45:55.506 
     :                                                                                                                             ^
12:45:55.506 
 423 | <nav style={{ marginBottom: '20px' }}>
12:45:55.506 
 424 | <button onClick={() => setTab('home')} style={btnStyle}>Accueil
12:45:55.506 
 425 | <button onClick={() => setTab('map')} style={{ ...btnStyle, background: '#0d9488' }}>{t.btnMap}
12:45:55.506 
     `----
12:45:55.506 
  x Unexpected token. Did you mean `{'}'}` or `&rbrace;`?
12:45:55.506 
     ,-[/vercel/build/app/page.js:432:1]
12:45:55.506 
 429 | <button onClick={() => { setTab('chat'); setMsgForm({ ...msgForm, is_admin: false }); }} style={{ ...btnStyle, background: '#0284c7' }}>{t.btnChat}
12:45:55.506 
 430 | {profile?.role === 'admin' && (
12:45:55.507 
 431 | <button onClick={() => setTab('admin')} style={{ ...btnStyle, background: '#be123c' }}>{t.btnAdmin}
12:45:55.507 
 432 | )}
12:45:55.507 
     :  ^
12:45:55.507 
 433 | {!user && (
12:45:55.507 
 434 | 
12:45:55.507 
 435 | {t.loginTitle}
12:45:55.507 
     `----
12:45:55.508 
  x Unexpected token `.`. Expected ... , *,  (, [, :, , ?, = or an identifier
12:45:55.508 
     ,-[/vercel/build/app/page.js:435:1]
12:45:55.508 
 432 | )}
12:45:55.508 
 433 | {!user && (
12:45:55.508 
 434 | 
12:45:55.508 
 435 | {t.loginTitle}
12:45:55.508 
     :   ^
12:45:55.508 
 436 | <input style={inputStyle} placeholder={t.username} value={username} onChange={e => setUsername(e.target.value)} />
12:45:55.508 
 437 | <input style={inputStyle} placeholder={t.email} value={email} onChange={e => setEmail(e.target.value)} />
12:45:55.508 
 438 | <input style={inputStyle} type="password" placeholder={t.password} value={password} onChange={e => setPassword(e.target.value)} />
12:45:55.509 
     `----
12:45:55.509 
12:45:55.509 
Caused by:
12:45:55.509 
    Syntax Error
12:45:55.509 
12:45:55.509 
Import trace for requested module:
12:45:55.509 
./app/page.js
12:45:55.509 
12:45:55.514 
12:45:55.514 
> Build failed because of webpack errors
12:45:55.565 
Error: [BUILD_UTILS_SPAWN_1] Command "npm run build" exited with 1
116 lines
Deployment Summary
Deployment Checks
Assigning Custom Domains
Runtime Logs

View and debug runtime logs & errors

Observability

Monitor app health & performance

Speed Insights

Not Enabled
Performance metrics from real users

Web Analytics

Not Enabled
Analyze visitors & traffic in real-time
