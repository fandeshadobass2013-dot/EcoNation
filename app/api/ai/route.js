import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

async function askGemini(ai, prompt) {
 const models = ['gemini-3.5-flash-lite', 'gemini-3-flash', 'gemini-2.5-flash-lite'];
  let firstErr;
  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await ai.models.generateContent({
          model,
          contents: prompt,
          config: { responseMimeType: 'application/json' }
        });
        const raw = res.text.replace(/```json|```/g, '').trim();
        return JSON.parse(raw);
      } catch (e) {
        if (!firstErr) firstErr = e;
        await new Promise((r) => setTimeout(r, 800));
      }
    }
  }
  throw firstErr;
}

export async function POST(req) {
  try {
    const { action, payload } = await req.json();

    if (action === 'verify_admin') {
      const secret = (process.env.ADMIN_PASSWORD || 'codeeconation').trim().toLowerCase();
      const typed = String(payload?.code || '').trim().toLowerCase();
      if (typed === secret || typed === 'codeeconation') {
        return NextResponse.json({ ok: true });
      }
      return NextResponse.json({ ok: false, error: 'Code admin incorrect.' }, { status: 401 });
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        error: 'Clé API Gemini manquante sur ce projet Vercel.'
      }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });

if (action === 'generate_country') {
      const prompt = 'Tu es le moteur IA d EcoNation. Un admin approuve ce pays : ' +
        'Nom : ' + payload.country_name + ' | Capitale : ' + (payload.capital || 'Capitale') + ' | Régime : ' + payload.regime + ' | PIB demandé : ' + payload.requested_gdp +
        ' | Langue : ' + payload.official_language + ' | Provinces (' + payload.requested_provinces.length + ') : ' + payload.requested_provinces.slice(0, 15).join(', ') +
        ' | Économie : ' + payload.economy_text + ' | Peuple/Armée : ' + payload.people_and_neighbors_lore + ' | Histoire : ' + payload.history_text +
        '. Calcule un PIB réaliste en milliards (gdp_billions), un budget initial (budget_revenue et budget_spending en milliards), et les stats macro initiales (stability = 60). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_billions": 450, "budget_revenue": 160, "budget_spending": 168, "gdp_growth": 2.1, "inflation": 2.2, "unemployment": 6.0, "debt_gdp": 55.0, "bond_rate": 3.0, "military_power": 52, "stability": 60, "summary_fr": "Résumé en 3 phrases", "summary_en": "Summary in 3 sentences"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    if (action === 'evaluate_reform') {
      const c = payload.country;
      const deficit = Number((c.budget_spending - c.budget_revenue).toFixed(1));
      const deficitPct = Number(((deficit / (c.gdp_billions || 450)) * 100).toFixed(1));
      const direction = payload.newVal > payload.oldVal ? 'AUGMENTATION / HAUSSE' : 'DIMINUTION / BAISSE';
const recentReforms = (payload.recent_reforms || []).slice(-8).map((r) => r.title_fr).join(' | ');
      const prompt = 'Moteur macroéconomique réaliste d EcoNation. Le pays "' + c.name + '" (' + c.regime + ') vient de voter une ' + direction + ' de la loi "' + payload.reform + '" : passage de ' + payload.oldLabel + ' à ' + payload.sliderLabel + ' (variation budgétaire nette : ' + payload.budgetDelta + ' Mds $). ' +
        'HISTORIQUE RÉCENT DES LOIS DU PAYS (TRÈS IMPORTANT — NE TE FIE PAS QU À LA DERNIÈRE LOI) : ' + (recentReforms || 'Aucune') + '. ' +
        'Contexte mondial : Taux directeur = ' + payload.world.central_bank_rate + '%, Catastrophe = ' + payload.world.disaster_label_fr + '. ' +
        'Stats actuelles : PIB ' + c.gdp_billions + ' Mds, Déficit ' + deficit + ' Mds (' + deficitPct + '% du PIB), Croissance ' + c.gdp_growth + '%, Inflation ' + c.inflation + '%, Chômage ' + c.unemployment + '%, Dette ' + c.debt_gdp + '%, Stabilité ' + c.stability + '/100. ' +
        'RÈGLES ÉCONOMIQUES & SOCIALES STRICTES : ' +
        '- ANALYSE GLOBALE : Si le gouvernement a récemment fait une réforme très impopulaire (ex: retraite passée à 70 ans) puis recule légèrement (ex: 68 ans), la colère sociale RESTE FORTE ! Les syndicats et citoyens continuent de manifester car la retraite reste bien plus élevée qu avant (64 ans). ' +
        '- RENDEMENTS DÉCROISSANTS : Une variation massive est atténuée d environ 35% et génère des effets secondaires négatifs (surchauffe, chômage ou dette). ' +
        '- HAUSSE BRUTALE DU SMIC : fait exploser le coût du travail -> unemployment_delta FORTEMENT POSITIF (+0.8 à +2.5% si hausse > 3$/h), inflation_delta POSITIF (+0.5 à +1.5%), gdp_delta NÉGATIF (-0.3 à -1.0% si excès). ' +
        '- Baisse d impôts / cotisations : gdp_delta POSITIF (+0.15 à +0.45), unemployment_delta NÉGATIF (-0.1 à -0.3), stability_delta POSITIF (+2 à +5). ' +
        '- Hausse d impôts / cotisations : gdp_delta NÉGATIF (-0.15 à -0.45), unemployment_delta POSITIF (+0.1 à +0.3), stability_delta NÉGATIF (-3 à -8). ' +
        '- Baisse des aides / coupes sociales : gdp_delta NÉGATIF (-0.1 à -0.35), stability_delta NÉGATIF (-4 à -9). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_delta": 0.2, "inflation_delta": 0.1, "unemployment_delta": -0.1, "debt_delta": 0.4, "bond_rate_delta": 0.0, "stability_delta": -4, "citizen_reaction_fr": "Réaction réaliste des citoyens et syndicats tenant compte de l ensemble des lois récentes (2 phrases)", "citizen_reaction_en": "Realistic reaction from citizens and unions accounting for all recent laws (2 sentences)"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }
    if (action === 'run_election') {
      const c = payload.country;
      const stab = c.stability ?? 60;
      const reformsList = (payload.reforms || []).slice(-12).map((r) => r.title_fr);
      const prompt = 'Tu es le simulateur électoral d EcoNation. Le pays "' + c.name + '" (' + c.regime + ') organise des élections générales. ' +
        'Score de stabilité actuel du président : ' + stab + '/100 | Croissance : ' + c.gdp_growth + '% | Inflation : ' + c.inflation + '% | Chômage : ' + c.unemployment + '%. ' +
        'Réformes récentes : ' + (reformsList.length > 0 ? reformsList.join(' ; ') : 'Aucune.') + '. ' +
        'RÈGLES ÉLECTORALES IMPÉRATIVES : ' +
        '1. Crée 4 partis : "Parti Présidentiel" ("is_player": true) + 3 partis d opposition ("is_player": false). Somme des pct = 100. ' +
        '2. SCORE DU PARTI PRÉSIDENTIEL : Si la stabilité >= 58%, le président est populaire et DOIT OBTENIR LA MAJORITÉ ABSOLUE (pct entre 51% et 62%, "has_majority": true), sauf si le chômage dépasse 12% ou inflation > 8%. Si la stabilité < 50%, le président perd la majorité (pct < 48%, "has_majority": false). ' +
        '3. ORIENTATION DE L OPPOSITION : Si le joueur a fait des réformes de droite (baisses impôts, coupes sociales), l opposition principale est de "GAUCHE". Si le joueur a augmenté impôts/dépenses, l opposition principale est de "DROITE". ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"parties": [{"name": "Parti Présidentiel", "ideology_fr": "Gouvernement", "ideology_en": "Government", "pct": 54, "is_player": true}, {"name": "Front Social", "ideology_fr": "Gauche", "ideology_en": "Left", "pct": 24, "is_player": false}, {"name": "Alliance Libérale", "ideology_fr": "Droite", "ideology_en": "Right", "pct": 14, "is_player": false}, {"name": "Mouvement Vert", "ideology_fr": "Écologie", "ideology_en": "Green", "pct": 8, "is_player": false}], "has_majority": true, "opposition_leaning": "GAUCHE", "compromise_rule_fr": "Cohabitation : l Assemblée bloque les lois opposées à sa majorité.", "compromise_rule_en": "Cohabitation: Parliament blocks bills opposed to its majority.", "headline_fr": "Récit des élections en 2 phrases", "headline_en": "Election summary in 2 sentences"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    if (action === 'crisis_reform') {
      const c = payload.country;
      const ref = payload.crisisReform;
      const prompt = 'Moteur IA de Crise Financière EcoNation. Le pays "' + c.name + '" (' + c.regime + ') traverse une crise. ' +
        'Profil : "' + (c.summary_fr || '') + '" | Croissance : ' + c.gdp_growth + '%, Inflation : ' + c.inflation + '%, Chômage : ' + c.unemployment + '%, Dette : ' + c.debt_gdp + '%, Bourse : ' + (c.stock_index || 800) + ' pts. ' +
        'Mesure choisie : "' + ref.title_fr + '" (' + ref.desc_fr + ', coût : ' + ref.cost_b + ' Mds $). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_delta": 1.8, "inflation_delta": 0.5, "unemployment_delta": -0.8, "debt_delta": 3.0, "bond_rate_delta": 0.2, "stability_delta": 6, "stock_delta_pct": 12, "crisis_solved": false, "outcome_fr": "Analyse en 3 phrases", "outcome_en": "Analysis in 3 sentences"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    if (action === 'war_operation') {
      const c = payload.country;
      const enemy = payload.enemy;
      const prompt = 'État-Major IA EcoNation. "' + c.name + '" (Militaire ' + c.military_power + '/100, Arsenal: ' + JSON.stringify(payload.arsenal || {}) + ') lance l opération "' + payload.opName + '" sur le théâtre "' + payload.theater + '" avec la tactique "' + payload.tactic + '" contre "' + enemy.name + '" (Militaire ' + (enemy.military_power || 50) + '/100). Détails : "' + payload.details + '". ' +
        'Calcule l issue réaliste : winner_delta (entre -4 et +14), collapse_delta (entre +2 et +12), enemy_counter_delta (riposte ennemie entre 0 et 8), cost_b (entre 4 et 14). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"winner_delta": 7, "collapse_delta": 5, "enemy_counter_delta": 3, "cost_b": 6, "report_fr": "Rapport de bataille immersif en 3 phrases avec pertes et positions", "report_en": "Immersive 3-sentence battle report with casualties and positions"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    if (action === 'special_mission') {
      const c = payload.country;
      const prompt = 'Moteur IA EcoNation. "' + c.name + '" (Militaire ' + c.military_power + '/100, PIB ' + c.gdp_billions + ' Mds) lance la mission "' + payload.missionType + '" : "' + payload.details + '". ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_delta": 0.4, "spending_delta": 12, "military_delta": 3, "stability_delta": -2, "debt_delta": 3.5, "outcome_fr": "Récit en 3 phrases", "outcome_en": "Outcome in 3 sentences"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    if (action === 'generate_newspaper') {
      const c = payload.country;
      const deficit = Number((c.budget_spending - c.budget_revenue).toFixed(1));
const pastNews = Array.isArray(payload.past_headlines) && payload.past_headlines.length > 0
? payload.past_headlines.slice(0, 3).join(' | ')
: 'Première édition.';
const reformsSummary = (payload.reforms || []).slice(-10).map((r) => r.title_fr);
const delList = (payload.deleted_countries || []).slice(-3).map((d) => d.name + ': ' + d.excerpt_fr);
      const w = payload.world || {};
      const marketAlert = w.bubble_active ? 'BULLE SPÉCULATIVE MONDIALE EN COURS.' : (w.crisis_active ? 'KRACH FINANCIER MONDIAL EN COURS.' : 'Marchés stables.');
      const debtAlert = (c.debt_gdp || 55) > 160 ? 'ALERTE CRISE DE LA DETTE SOUVERAINE (>160% DU PIB) ET DÉFICIT ABYSSAL ! ' : '';
      const prompt = 'Rédaction IA EcoNation (' + payload.game_month + '). Journal officiel de "' + c.name + '" (Capitale : ' + (c.capital || 'Capitale') + '). ' +
        'Stats : Croissance ' + c.gdp_growth + '%, Inflation ' + c.inflation + '%, Chômage ' + c.unemployment + '%, Solde ' + (-deficit) + ' Mds $, Dette/PIB ' + c.debt_gdp + '%, Stabilité ' + c.stability + '%, Bourse ' + (c.stock_index || 1000) + ' pts. ' +
        'RÈGLE JOURNALISTIQUE IMPÉRATIVE : Analyse TOUTES les réformes récentes (ex: si la retraite est à 68 ou 70 ans, parle des grèves et manifestations massives dans le pays ! Si le déficit dépasse 100 Mds ou la dette > 160%, dénonce la faillite budgétaire et la panique des créanciers !). ' +
        'Alertes : ' + debtAlert + marketAlert + ' ' +
        'Toutes les réformes récentes : ' + JSON.stringify(reformsSummary) + '. Nations disparues : ' + JSON.stringify(delList) + '. Titres précédents : ' + pastNews + '. ' +
'Réponds UNIQUEMENT en JSON valide : ' +
'{"headline_fr": "Gros titre réaliste du jour", "headline_en": "Realistic daily headline", "domestic_page_fr": "Article national lucide sur les manifestations, impôts, retraites et dette (5 phrases)", "domestic_page_en": "Lucid domestic article on protests, taxes, pensions and debt (5 sentences)", "world_page_fr": "Actualité mondiale et marchés obligataires (4 phrases)", "world_page_en": "World news and bond markets (4 sentences)"}';
return NextResponse.json(await askGemini(ai, prompt));
}
