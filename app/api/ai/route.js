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
    if (!apiKey) {
      return NextResponse.json({
        error: 'Clé API Gemini manquante sur ce projet Vercel (' + (process.env.VERCEL_URL || 'inconnu') + ').'
      }, { status: 500 });
    }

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
      const prompt = 'Moteur macroéconomique réaliste d EcoNation. Le pays "' + c.name + '" (' + c.regime + ') modifie la loi "' + payload.reform + '" : passage de ' + (payload.oldLabel || 'défaut') + ' à ' + payload.sliderLabel + ' (variation budgétaire nette : ' + payload.budgetDelta + ' Mds $). ' +
        'Contexte mondial : Taux directeur = ' + payload.world.central_bank_rate + '%, Catastrophe = ' + payload.world.disaster_label_fr + '. ' +
        'Stats actuelles : PIB ' + c.gdp_billions + ' Mds, Déficit ' + deficit + ' Mds (' + deficitPct + '% du PIB), Croissance ' + c.gdp_growth + '%, Inflation ' + c.inflation + '%, Chômage ' + c.unemployment + '%, Dette ' + c.debt_gdp + '%, Taux souverain ' + (c.bond_rate || 3.5) + '%, Stabilité ' + c.stability + '/100. ' +
        'RÈGLES MACRO OBLIGATOIRES (ne mets JAMAIS tous les deltas à 0) : ' +
        '- Hausse de l âge de la retraite ou hausse du temps de travail : gdp_delta (+0.15 à +0.5), unemployment_delta (+0.2 à +0.6 à court terme), inflation_delta (+0.1 à +0.3), stability_delta (-4 à -12, grèves). ' +
        '- Baisse des allocations / aides sociales / dépenses publiques : inflation_delta (-0.2 à -0.7), gdp_delta (-0.15 à -0.5), stability_delta (-3 à -10). ' +
        '- Hausse des aides sociales / subventions / salaires : inflation_delta (+0.2 à +0.8), gdp_delta (+0.1 à +0.4), debt_delta (+0.5 à +2.0). ' +
        '- Hausse d impôts / TVA / IS : inflation_delta (+0.2 à +0.6 si TVA), gdp_delta (-0.2 à -0.6), debt_delta (-0.5 à -2.0). ' +
        '- Si déficit > 5% du PIB : bond_rate_delta (+0.4 à +1.8). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_delta": 0.25, "inflation_delta": 0.15, "unemployment_delta": 0.2, "debt_delta": -0.6, "bond_rate_delta": 0.1, "stability_delta": -5, "citizen_reaction_fr": "Réaction vive des citoyens, syndicats et marchés (2 phrases)", "citizen_reaction_en": "Lively reaction from citizens, unions and markets (2 sentences)"}';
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
      const pastNews = Array.isArray(payload.past_headlines) && payload.past_headlines.length > 0
        ? payload.past_headlines.join(' | ')
        : 'Aucune édition précédente.';
      const prompt = 'Rédaction IA EcoNation (Date : ' + payload.game_month + '). Édition spéciale du journal officiel de "' + c.name + '" (' + c.regime + '). ' +
        'Données actuelles : Croissance PIB = ' + c.gdp_growth + '%, Inflation = ' + c.inflation + '%, Chômage = ' + c.unemployment + '%, Déficit public = ' + deficit + ' Mds $ (' + deficitPct + '% du PIB), Dette = ' + c.debt_gdp + '%, Taux d emprunt = ' + (c.bond_rate || 3.5) + '%, Stabilité = ' + c.stability + '/100. ' +
        'Décisions Admin : Taux mondial = ' + payload.world.central_bank_rate + '%, Crise = ' + payload.world.disaster_label_fr + '. ' +
        'Réformes et événements récents de la journée : ' + JSON.stringify(payload.reforms.slice(-10)) + '. Missions : ' + JSON.stringify(payload.missions.slice(-5)) + '. ' +
        'Gros titres des éditions précédentes du journal (pour assurer la continuité et le suivi des grosses affaires) : ' + pastNews + '. ' +
        'Consigne : Rédige une nouvelle édition complète basée sur les dernières réformes du jour. Si les éditions précédentes annonçaient une crise, une guerre ou une grosse réforme, fais-y référence pour montrer les suites aujourd hui ! Cite aussi la croissance, l inflation, le chômage et le déficit. ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"headline_fr": "Gros titre inédit du jour", "headline_en": "New daily headline", "domestic_page_fr": "Article national complet (6-8 phrases)", "domestic_page_en": "Full domestic article (6-8 sentences)", "world_page_fr": "Actualité mondiale et marchés (4-5 phrases)", "world_page_en": "World news and markets (4-5 sentences)"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
