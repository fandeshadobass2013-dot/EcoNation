import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Clé API Gemini manquante.' }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });
    const { action, payload } = await req.json();

    if (action === 'generate_country') {
      const prompt = `Tu es le moteur IA du jeu géopolitique EcoNation. Un administrateur vient d'approuver la création d'un nouveau pays :
- Nom : ${payload.country_name}
- Régime : ${payload.regime}
- Économie : ${payload.economy_text}
- Population : ${payload.population}
- Langue : ${payload.official_language}
- Provinces : ${payload.requested_provinces.join(', ')}
- Lore peuple/voisins/armée : ${payload.people_and_neighbors_lore}

Réponds UNIQUEMENT en JSON valide (sans markdown) avec des stats initiales réalistes :
{"gdp_growth": 1.8, "inflation": 2.4, "unemployment": 6.2, "deficit_gdp": -2.9, "debt_gdp": 55.0, "military_power": 52, "stability": 72, "summary_fr": "Résumé officiel en 3 phrases", "summary_en": "Official summary in 3 sentences"}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
      });
      const clean = response.text.replace(/```json|```/g, '').trim();
      return NextResponse.json(JSON.parse(clean));
    }

    if (action === 'evaluate_reform') {
      const prompt = `Tu es le moteur économique IA d'EcoNation. Le pays "${payload.country.name}" (${payload.country.regime}) vote la réforme suivante : "${payload.reform}".
Contexte mondial actuel : Taux directeur = ${payload.world.central_bank_rate}%, Catastrophe active = ${payload.world.disaster_label_fr} (${payload.world.disaster_effects_fr}, durée : ${payload.world.disaster_duration} mois).
Stats actuelles du pays : Croissance PIB ${payload.country.gdp_growth}%, Inflation ${payload.country.inflation}%, Chômage ${payload.country.unemployment}%, Dette ${payload.country.debt_gdp}%, Stabilité ${payload.country.stability}.

Calcule l'impact réaliste de cette réforme en tenant compte du taux directeur et de la catastrophe active.
Réponds UNIQUEMENT en JSON valide :
{"gdp_delta": 0.2, "inflation_delta": 0.1, "unemployment_delta": -0.1, "debt_delta": 0.5, "stability_delta": -2, "reaction_fr": "Explication courte des effets", "reaction_en": "Short explanation of effects"}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
      });
      const clean = response.text.replace(/```json|```/g, '').trim();
      return NextResponse.json(JSON.parse(clean));
    }

    if (action === 'generate_newspaper') {
      const prompt = `Tu es la rédaction journalistique IA du jeu EcoNation (Date réelle : ${payload.game_month}).
Rédige un journal complet en 2 pages pour le pays "${payload.country.name}" (${payload.country.regime}).
Décisions Admin mondiales actives : Taux directeur mondial = ${payload.world.central_bank_rate}%, Catastrophe/Crise active = ${payload.world.disaster_label_fr} (Durée : ${payload.world.disaster_duration} mois, Effets annoncés : ${payload.world.disaster_effects_fr}).
Réformes récentes votées par ce pays : ${JSON.stringify(payload.reforms)}.
Indicateurs du pays : Croissance ${payload.country.gdp_growth}%, Inflation ${payload.country.inflation}%, Chômage ${payload.country.unemployment}%, Dette ${payload.country.debt_gdp}%, Stabilité ${payload.country.stability}/100.

Intègre obligatoirement les décisions Admin (taux directeur, catastrophe et ses effets chiffrés) et les réactions concrètes aux réformes.
Réponds UNIQUEMENT en JSON valide :
{"world_page_fr": "...", "world_page_en": "...", "domestic_page_fr": "...", "domestic_page_en": "..."}`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: prompt,
      });
      const clean = response.text.replace(/```json|```/g, '').trim();
      return NextResponse.json(JSON.parse(clean));
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
