import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'Clé API Gemini manquante.' }, { status: 500 });

    const ai = new GoogleGenAI({ apiKey });
    const { action, payload } = await req.json();

    if (action === 'generate_country') {
      const prompt = `Tu es le moteur IA du jeu géopolitique EcoNation. Un administrateur approuve ce pays :
- Nom : ${payload.country_name}
- Régime : ${payload.regime}
- PIB demandé : ${payload.requested_gdp}
- Langue : ${payload.official_language}
- Provinces : ${payload.requested_provinces.join(', ')}
- Économie : ${payload.economy_text}
- Peuple/Armée/Traditions : ${payload.people_and_neighbors_lore}
- Histoire (5 lignes) : ${payload.history_text}

Réponds UNIQUEMENT en JSON valide (sans markdown) :
{"gdp_billions": 450, "gdp_growth": 1.8, "inflation": 2.4, "unemployment": 6.2, "debt_gdp": 55.0, "military_power": 52, "stability": 72, "summary_fr": "Résumé officiel en 3 phrases", "summary_en": "Official summary in 3 sentences"}`;

      const res = await ai.models.generateContent({ model: 'gemini-3.5-flash-lite', contents: prompt });
      return NextResponse.json(JSON.parse(res.text.replace(/```json|```/g, '').trim()));
    }

    if (action === 'evaluate_reform') {
      const prompt = `Tu es le moteur IA d'EcoNation. Le pays "${payload.country.name}" (${payload.country.regime}) vote la réforme : "${payload.reform}".
Contexte mondial : Taux directeur = ${payload.world.central_bank_rate}%, Catastrophe = ${payload.world.disaster_label_fr} (${payload.world.disaster_effects_fr}).
Stats actuelles : Croissance ${payload.country.gdp_growth}%, Inflation ${payload.country.inflation}%, Chômage ${payload.country.unemployment}%, Dette ${payload.country.debt_gdp}%, Stabilité ${payload.country.stability}.
Réponds UNIQUEMENT en JSON valide :
{"gdp_delta": 0.2, "inflation_delta": 0.1, "unemployment_delta": -0.1, "debt_delta": 0.5, "stability_delta": -2, "reaction_fr": "Explication courte", "reaction_en": "Short explanation"}`;

      const res = await ai.models.generateContent({ model: 'gemini-3.5-flash-lite', contents: prompt });
      return NextResponse.json(JSON.parse(res.text.replace(/```json|```/g, '').trim()));
    }

    if (action === 'special_mission') {
      const prompt = `Tu es le moteur géopolitique IA d'EcoNation. Le pays "${payload.country.name}" (Puissance militaire ${payload.country.military_power}/100, PIB ${payload.country.gdp_billions} Mds) lance une mission spéciale de type "${payload.missionType}" avec ces détails : "${payload.details}".
Contexte mondial : Catastrophe = ${payload.world.disaster_label_fr}.
Réponds UNIQUEMENT en JSON valide :
{"success": true, "gdp_delta": 0.5, "military_delta": 4, "stability_delta": -3, "debt_delta": 4.0, "outcome_fr": "Récit détaillé des conséquences en 3 phrases", "outcome_en": "Detailed outcome in 3 sentences"}`;

      const res = await ai.models.generateContent({ model: 'gemini-3.5-flash-lite', contents: prompt });
      return NextResponse.json(JSON.parse(res.text.replace(/```json|```/g, '').trim()));
    }

    if (action === 'generate_newspaper') {
      const prompt = `Tu es la rédaction IA d'EcoNation (Date : ${payload.game_month}). Rédige un journal complet en 2 pages pour "${payload.country.name}" (${payload.country.regime}).
Décisions Admin : Taux directeur = ${payload.world.central_bank_rate}%, Catastrophe = ${payload.world.disaster_label_fr} (Durée : ${payload.world.disaster_duration} mois, Effets : ${payload.world.disaster_effects_fr}).
Réformes : ${JSON.stringify(payload.reforms)}. Missions spéciales : ${JSON.stringify(payload.missions)}.
Indicateurs : Croissance ${payload.country.gdp_growth}%, Inflation ${payload.country.inflation}%, Stabilité ${payload.country.stability}/100.
Réponds UNIQUEMENT en JSON valide :
{"world_page_fr": "...", "world_page_en": "...", "domestic_page_fr": "...", "domestic_page_en": "..."}`;

      const res = await ai.models.generateContent({ model: 'gemini-3.5-flash-lite', contents: prompt });
      return NextResponse.json(JSON.parse(res.text.replace(/```json|```/g, '').trim()));
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
