// v2
import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

async function askGemini(ai, prompt) {
  const models = ['gemini-3.5-flash-lite', 'gemini-3-flash'];
  let firstErr;
  for (const model of models) {
    try {
      const res = await ai.models.generateContent({ model, contents: prompt });
      const raw = res.text.replace(/```json|```/g, '').trim();
      return JSON.parse(raw);
    } catch (e) {
      if (!firstErr) firstErr = e;
    }
  }
  throw firstErr;
}

export async function POST(req) {
  try {
     const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'Clé API Gemini manquante sur ce projet Vercel (' + (process.env.VERCEL_URL || 'inconnu') + ').' }, { status: 500 });
    const ai = new GoogleGenAI({ apiKey });
    const { action, payload } = await req.json();

    if (action === 'generate_country') {
      const prompt = 'Tu es le moteur IA d EcoNation. Un admin approuve ce pays : ' +
        'Nom : ' + payload.country_name + ' | Régime : ' + payload.regime + ' | PIB demandé : ' + payload.requested_gdp +
        ' | Langue : ' + payload.official_language + ' | Provinces (' + payload.requested_provinces.length + ') : ' + payload.requested_provinces.slice(0, 15).join(', ') +
        ' | Économie : ' + payload.economy_text + ' | Peuple/Armée : ' + payload.people_and_neighbors_lore + ' | Histoire : ' + payload.history_text +
        '. Calcule un PIB réaliste en milliards (gdp_billions), un budget initial (budget_revenue et budget_spending en milliards), et les stats macro cachées. ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_billions": 450, "budget_revenue": 160, "budget_spending": 168, "gdp_growth": 1.8, "inflation": 2.4, "unemployment": 6.2, "debt_gdp": 55.0, "bond_rate": 3.5, "military_power": 52, "stability": 72, "summary_fr": "Résumé en 3 phrases", "summary_en": "Summary in 3 sentences"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    if (action === 'evaluate_reform') {
      const c = payload.country;
      const deficit = Number((c.budget_spending - c.budget_revenue).toFixed(1));
      const deficitPct = Number(((deficit / (c.gdp_billions || 450)) * 100).toFixed(1));
      const prompt = 'Moteur IA EcoNation. Le pays "' + c.name + '" (' + c.regime + ') adopte la réforme : "' + payload.reform + '" (réglage curseur : ' + payload.sliderLabel + ', impact budgétaire direct : ' + payload.budgetDelta + ' Mds $). ' +
        'Contexte mondial : Taux directeur = ' + payload.world.central_bank_rate + '%, Catastrophe = ' + payload.world.disaster_label_fr + '. ' +
        'État actuel : PIB ' + c.gdp_billions + ' Mds, Déficit ' + deficit + ' Mds (' + deficitPct + '% du PIB), Croissance ' + c.gdp_growth + '%, Inflation ' + c.inflation + '%, Chômage ' + c.unemployment + '%, Dette ' + c.debt_gdp + '%, Taux souverain ' + (c.bond_rate || 3.5) + '%, Stabilité ' + c.stability + '. ' +
        'Si le déficit dépasse 5% du PIB ou si la dette explose, augmente bond_rate_delta (+0.5 à +2.5) et baisse stability_delta (manifestations, grèves). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_delta": 0.2, "inflation_delta": 0.1, "unemployment_delta": -0.1, "debt_delta": 0.8, "bond_rate_delta": 0.2, "stability_delta": -3, "citizen_reaction_fr": "Réaction détaillée des citoyens, syndicats et marchés (2 phrases)", "citizen_reaction_en": "Detailed citizen and market reaction (2 sentences)"}';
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
      const deficitPct = Number(((deficit / (c.gdp_billions || 450)) * 100).toFixed(1));
      const prompt = 'Rédaction IA EcoNation (Date : ' + payload.game_month + '). Journal hebdomadaire officiel de "' + c.name + '" (' + c.regime + '). ' +
        'Données révélées au joueur dans le journal : Croissance PIB = ' + c.gdp_growth + '%, Inflation = ' + c.inflation + '%, Chômage = ' + c.unemployment + '%, Déficit public = ' + deficit + ' Mds $ (' + deficitPct + '% du PIB), Dette = ' + c.debt_gdp + '%, Taux d emprunt = ' + (c.bond_rate || 3.5) + '%, Stabilité = ' + c.stability + '/100. ' +
        'Décisions Admin : Taux mondial = ' + payload.world.central_bank_rate + '%, Crise = ' + payload.world.disaster_label_fr + ' (' + payload.world.disaster_effects_fr + '). ' +
        'Dernières réformes et réactions sociales : ' + JSON.stringify(payload.reforms.slice(-8)) + '. Missions : ' + JSON.stringify(payload.missions.slice(-5)) + '. ' +
        'Consigne : Cite explicitement les chiffres de croissance, inflation, chômage et déficit dans l article national, décris les manifestations ou réactions populaires aux réformes, et si le déficit > 5% du PIB ou taux d emprunt > 6%, alerte sur la crise de financement ("notre pays peine à trouver des financements à cause du déficit"). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"headline_fr": "Gros titre de la semaine", "headline_en": "Weekly headline", "domestic_page_fr": "Article national complet (6-8 phrases)", "domestic_page_en": "Full domestic article (6-8 sentences)", "world_page_fr": "Actualité mondiale et marchés (4-5 phrases)", "world_page_en": "World news and markets (4-5 sentences)"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
