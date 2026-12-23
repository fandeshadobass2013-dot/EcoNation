import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Clé API Gemini manquante sur Vercel.' }, { status: 500 });
    }

    const ai = new GoogleGenAI({ apiKey });
    const body = await req.json();
    const { action, payload } = body;

    if (action === 'generate_country') {
      const prompt = `Tu es le moteur IA du jeu géopolitique EcoNation. Un administrateur vient d'approuver la création d'un nouveau pays.
Données soumises :
- Nom : ${payload.country_name}
- Régime : ${payload.regime}
- Économie décrite : ${payload.economy_text}
- Population : ${payload.population}
- Langue : ${payload.official_language}
- Provinces : ${payload.requested_provinces.join(', ')}
- Lore peuple/voisins/armée : ${payload.people_and_neighbors_lore}

Génère uniquement un JSON valide (sans markdown) avec des statistiques initiales réalistes :
{"gdp_growth": 1.8, "inflation": 2.4, "unemployment": 6.2, "deficit_gdp": -2.9, "debt_gdp": 55.0, "military_power": 52, "stability": 72, "summary_fr": "Résumé officiel en 3 phrases", "summary_en": "Official summary in 3 sentences"}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      const clean = response.text.replace(/```json|```/g, '').trim();
      return NextResponse.json(JSON.parse(clean));
    }

    if (action === 'generate_newspaper') {
      const prompt = `Tu es la rédaction journalistique IA du jeu EcoNation (1 semaine réelle = 1 mois en jeu, mois actuel : ${payload.game_month}).
Rédige un vrai journal complet et immersif en 2 pages pour le pays "${payload.country.name}" (${payload.country.regime}).
Contexte mondial (commun) : Taux directeur mondial = ${payload.world.central_bank_rate}%, Impression monétaire = ${payload.world.money_printing_level}/100, Catastrophe/Événement mondial = ${payload.world.active_global_disaster_fr}.
Réformes récentes votées par ce pays : ${JSON.stringify(payload.reforms)}.
Indicateurs actuels : Croissance ${payload.country.gdp_growth}%, Inflation ${payload.country.inflation}%, Chômage ${payload.country.unemployment}%, Déficit ${payload.country.deficit_gdp}%, Dette ${payload.country.debt_gdp}%.

Fais un vrai effort rédactionnel (plusieurs paragraphes détaillés avec titres d'articles, réactions sociales concrètes aux réformes comme manifestations, embouteillages, débats parlementaires ou succès spatiaux).
Réponds uniquement en JSON valide :
{"world_page_fr": "...", "world_page_en": "...", "domestic_page_fr": "...", "domestic_page_en": "..."}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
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
