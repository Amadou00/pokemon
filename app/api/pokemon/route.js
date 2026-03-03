import { NextResponse } from "next/server";

const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/pokemon";

async function getAllPokemon(limit, offset) {
  const response = await fetch(`${POKEAPI_BASE_URL}?limit=${limit}&offset=${offset}`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    throw new Error("Erreur lors de la récupération de la liste Pokémon");
  }

  return response.json();
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get("limit") ?? "20";
    const offset = searchParams.get("offset") ?? "0";

    const list = await getAllPokemon(limit, offset);

    return NextResponse.json(list, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Erreur serveur interne" },
      { status: 500 }
    );
  }
}
