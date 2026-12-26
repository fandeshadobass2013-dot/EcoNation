import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

async function askGemini(ai, prompt) {
  const models = ['gemini-2.5-flash-lite', 'gemini-2.5-flash', 'gemini-3.5-flash-lite', 'gemini-3-flash'];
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
        await new Promise((r) => setTimeout(r, 1200));
      }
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
        'Nom : ' + payload.country_name + ' | Capitale : ' + (payload.capital || 'Capitale') + ' | Régime : ' + payload.regime + ' | PIB demandé : ' + payload.requested_gdp +
        ' | Langue : ' + payload.official_language + ' | Provinces (' + payload.requested_provinces.length + ') : ' + payload.requested_provinces.slice(0, 15).join(', ') +
        ' | Économie : ' + payload.economy_text + ' | Peuple/Armée : ' + payload.people_and_neighbors_lore + ' | Histoire : ' + payload.history_text +
        '. Calcule un PIB réaliste en milliards (gdp_billions), un budget initial (budget_revenue et budget_spending en milliards), et les stats macro initiales (bond_rate proche de 2.5 à 4.0). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_billions": 450, "budget_revenue": 160, "budget_spending": 168, "gdp_growth": 2.1, "inflation": 2.2, "unemployment": 6.0, "debt_gdp": 55.0, "bond_rate": 3.0, "military_power": 52, "stability": 72, "summary_fr": "Résumé en 3 phrases", "summary_en": "Summary in 3 sentences"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    if (action === 'evaluate_reform') {
      const c = payload.country;
      const deficit = Number((c.budget_spending - c.budget_revenue).toFixed(1));
      const deficitPct = Number(((deficit / (c.gdp_billions || 450)) * 100).toFixed(1));
      const direction = payload.newVal > payload.oldVal ? 'AUGMENTATION / HAUSSE' : 'DIMINUTION / BAISSE';
      const prompt = 'Moteur macroéconomique réaliste d EcoNation. Le pays "' + c.name + '" (' + c.regime + ') vient de voter une ' + direction + ' de la loi "' + payload.reform + '" : passage de ' + payload.oldLabel + ' à ' + payload.sliderLabel + ' (variation budgétaire nette : ' + payload.budgetDelta + ' Mds $). ' +
        'ATTENTION : Respecte STRICTEMENT le sens de la réforme (' + direction + ' de ' + payload.oldLabel + ' vers ' + payload.sliderLabel + '). ' +
        'Contexte mondial : Taux directeur = ' + payload.world.central_bank_rate + '%, Catastrophe = ' + payload.world.disaster_label_fr + '. ' +
        'Stats actuelles : PIB ' + c.gdp_billions + ' Mds, Déficit ' + deficit + ' Mds (' + deficitPct + '% du PIB), Croissance ' + c.gdp_growth + '%, Inflation ' + c.inflation + '%, Chômage ' + c.unemployment + '%, Dette ' + c.debt_gdp + '%, Taux souverain ' + (c.bond_rate || 3.0) + '%, Stabilité ' + c.stability + '/100. ' +
       'RÈGLES ÉCONOMIQUES : ' +
        '- RENDEMENTS DÉCROISSANTS & ÉCONOMIES D ÉCHELLE : Les effets ne sont jamais strictement proportionnels. Une petite variation a un impact normal, mais une variation massive (ex: baisser un impôt de 10 points ou injecter 50 Mds $) subit des rendements décroissants (l impact réel sur le PIB ou l emploi est atténué d environ 35 à 40% par rapport à une règle de trois linéaire). ' +
        '- Baisse d impôts / cotisations : gdp_delta POSITIF (+0.15 à +0.5), unemployment_delta NÉGATIF (-0.1 à -0.35), stability_delta POSITIF (+2 à +6). ' +
        '- Hausse d impôts / cotisations : gdp_delta NÉGATIF (-0.15 à -0.5), unemployment_delta POSITIF (+0.1 à +0.35), stability_delta NÉGATIF (-3 à -8). ' +
        '- Hausse des aides / budgets publics / spatial / santé : gdp_delta POSITIF (+0.1 à +0.4), stability_delta POSITIF (+2 à +7). ' +
        '- Baisse des aides / budgets publics / coupes sociales : gdp_delta NÉGATIF (-0.1 à -0.4), stability_delta NÉGATIF (-4 à -9). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_delta": 0.25, "inflation_delta": 0.1, "unemployment_delta": -0.15, "debt_delta": 0.4, "bond_rate_delta": 0.0, "stability_delta": 3, "citizen_reaction_fr": "Réaction exacte mentionnant la ' + direction + ' (2 phrases)", "citizen_reaction_en": "Exact reaction mentioning the change (2 sentences)"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    if (action === 'run_election') {
      const c = payload.country;
      const reformsList = (payload.reforms || []).slice(-15).map((r) => r.title_fr);
      const prompt = 'Tu es le simulateur électoral et parlementaire d EcoNation. Le pays "' + c.name + '" (' + c.regime + ') organise des élections générales. ' +
        'Score de stabilité actuel du président : ' + (c.stability ?? 70) + '/100 | Niveau autoritaire : ' + (c.authoritarian_level || 0) + '/100 | Croissance : ' + c.gdp_growth + '% | Inflation : ' + c.inflation + '% | Chômage : ' + c.unemployment + '%. ' +
        'Historique des réformes votées par le joueur : ' + (reformsList.length > 0 ? reformsList.join(' ; ') : 'Aucune réforme majeure encore.') + '. ' +
        'RÈGLES ÉLECTORALES STRICTES : ' +
        '1. Crée 4 partis politiques réalistes adaptés au pays : le "Parti Présidentiel" (parti du joueur, "is_player": true) + 3 partis d opposition ("is_player": false). ' +
        '2. Calcule les scores en % (somme = 100%). Analyse les réformes : si le joueur a surtout fait des réformes de droite (baisse impôts riches/entreprises, coupes sociales), la Gauche monte fortement et bat le Parti Présidentiel. Si le joueur a surtout augmenté les impôts et dépenses, la Droite/Libéraux gagnent. Si la stabilité < 50%, le Parti Présidentiel perd la majorité absolue (< 50%). ' +
        '3. Si le Parti Présidentiel obtient < 50% ("has_majority": false), indique l orientation de l opposition majoritaire ("opposition_leaning": "GAUCHE" ou "DROITE") et la condition de compromis exigée par l Assemblée pour voter les prochaines lois. ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"parties": [{"name": "Parti Présidentiel", "ideology_fr": "Gouvernement", "ideology_en": "Government", "pct": 41, "is_player": true}, {"name": "Front Social", "ideology_fr": "Gauche", "ideology_en": "Left", "pct": 35, "is_player": false}, {"name": "Union Libérale", "ideology_fr": "Droite", "ideology_en": "Right", "pct": 16, "is_player": false}, {"name": "Mouvement Écologiste", "ideology_fr": "Écologie", "ideology_en": "Green", "pct": 8, "is_player": false}], "has_majority": false, "opposition_leaning": "GAUCHE", "compromise_rule_fr": "L Assemblée bloque les baisses d impôts des plus riches et coupes sociales, et exige une hausse des aides ou impôts sur les sociétés en compromis.", "compromise_rule_en": "Parliament blocks top tax cuts and social cuts, demanding higher welfare or corporate taxes as compromise.", "headline_fr": "Récit des résultats électoraux en 2 phrases", "headline_en": "Election results summary in 2 sentences"}';
      return NextResponse.json(await askGemini(ai, prompt));
    }

    if (action === 'crisis_reform') {
      const c = payload.country;
      const ref = payload.crisisReform;
      const prompt = 'Moteur IA de Crise Financière EcoNation. Le pays "' + c.name + '" (' + c.regime + ') traverse une grave crise boursière et économique. ' +
        'Profil économique du pays : "' + (c.summary_fr || '') + '" | Croissance : ' + c.gdp_growth + '%, Inflation : ' + c.inflation + '%, Chômage : ' + c.unemployment + '%, Dette/PIB : ' + c.debt_gdp + '%, Indice Bourse de ' + (c.capital || 'la Capitale') + ' : ' + (c.stock_index || 800) + ' pts. ' +
        'Le gouvernement adopte la mesure d urgence : "' + ref.title_fr + '" (' + ref.desc_fr + ', coût budgétaire : ' + ref.cost_b + ' Mds $). ' +
        'Analyse l efficacité selon le profil réel de "' + c.name + '" et détermine si cette mesure suffit à sortir le pays de sa crise nationale ("crisis_solved": true ou false). ' +
        'Réponds UNIQUEMENT en JSON valide : ' +
        '{"gdp_delta": 1.8, "inflation_delta": 0.5, "unemployment_delta": -0.8, "debt_delta": 3.0, "bond_rate_delta": 0.2, "stability_delta": 6, "stock_delta_pct": 12, "crisis_solved": false, "outcome_fr": "Analyse détaillée de l impact de cette mesure sur ce pays précis (3 phrases)", "outcome_en": "Detailed analysis of the measure impact on this specific country (3 sentences)"}';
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
const reformsSummary = payload.reforms.slice(-10).map((r) => r.title_fr + ' (Effet : ' + (r.reaction_fr || '') + ')');
const prompt = 'Rédaction IA EcoNation (Date : ' + payload.game_month + '). Édition spéciale du journal officiel de "' + c.name + '" (Capitale : ' + (c.capital || 'Capitale') + ', Régime : ' + c.regime + '). ' +
'Données actuelles : Croissance PIB = ' + c.gdp_growth + '%, Inflation = ' + c.inflation + '%, Chômage = ' + c.unemployment + '%, Déficit public = ' + deficit + ' Mds $ (' + deficitPct + '% du PIB), Dette = ' + c.debt_gdp + '%, Taux d emprunt souverain = ' + (c.bond_rate || 3.0) + '%, Stabilité = ' + c.stability + '/100, Bourse de ' + (c.capital || 'la Capitale') + ' = ' + (c.stock_index || 1000) + ' pts. ' +
'Contexte mondial Admin : Taux directeur = ' + payload.world.central_bank_rate + '%, Crise boursière mondiale = ' + (payload.world.crisis_active ? 'OUI (KRACH EN COURS)' : (payload.world.bubble_active ? 'BULLE SPÉCULATIVE' : 'Non')) + ', Catastrophe = ' + payload.world.disaster_label_fr + '. ' +
'Réformes récentes EXACTES : ' + JSON.stringify(reformsSummary) + '. Missions : ' + JSON.stringify(payload.missions.slice(-5)) + '. ' +
'Pays récemment dissous / disparus de la carte mondiale (à mentionner obligatoirement dans la rubrique Monde avec un court extrait sur leur chute) : ' + JSON.stringify(payload.deleted_countries || []) + '. ' +
'Gros titres précédents : ' + pastNews + '. ' +
'Réponds UNIQUEMENT en JSON valide : ' +
'{"headline_fr": "Gros titre inédit du jour", "headline_en": "New daily headline", "domestic_page_fr": "Article national complet (6-8 phrases)", "domestic_page_en": "Full domestic article (6-8 sentences)", "world_page_fr": "Actualité mondiale, bourses et pays dissous (4-5 phrases)", "world_page_en": "World news, stock markets and dissolved countries (4-5 sentences)"}';
return NextResponse.json(await askGemini(ai, prompt));
}
return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
} catch (err) {
return NextResponse.json({ error: err.message }, { status: 500 });
}
}
