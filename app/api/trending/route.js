import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Grab your existing RAWG key from your environment variables
    const rawgKey = process.env.NEXT_PUBLIC_RAWG_API_KEY;
    
    if (!rawgKey) {
      return NextResponse.json({ error: "Missing RAWG API Key" }, { status: 500 });
    }

    // Fetch the most popular/trending games from RAWG
    const res = await fetch(`https://api.rawg.io/api/games?key=${rawgKey}&ordering=-added&page_size=12`);
    const data = await res.json();

    // The frontend was built expecting IGDB data formatting.
    // We translate RAWG's data structure to match it perfectly here so you don't have to rewrite your frontend!
    const translatedGames = data.results.map(game => {
      let safeUrl = null;
      if (game.background_image) {
        // Strip the https: so the frontend can safely reconstruct it
        safeUrl = game.background_image.replace('https:', ''); 
      }
      
      return {
        id: game.id,
        name: game.name,
        // Convert RAWG's YYYY-MM-DD to IGDB's Unix timestamp
        first_release_date: game.released ? new Date(game.released).getTime() / 1000 : null,
        cover: safeUrl ? { url: safeUrl } : null
      };
    });

    return NextResponse.json(translatedGames);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}