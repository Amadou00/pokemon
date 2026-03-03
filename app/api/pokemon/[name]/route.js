import { NextResponse } from "next/server";

const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/pokemon";

async function getPokemonByName(name) {
  const response = await fetch(`${POKEAPI_BASE_URL}/${name.toLowerCase()}`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export async function GET(_request, { params }) {
  try {
    const { name } = await params;

    if (!name) {
      return NextResponse.json(
        { error: "Le paramètre 'name' est requis" },
        { status: 400 }
      );
    }

    const pokemon = await getPokemonByName(name);

    if (!pokemon) {
      return NextResponse.json(
        { error: `Pokemon '${name}' introuvable` },
        { status: 404 }
      );
    }

    return NextResponse.json(pokemon, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Erreur serveur interne" },
      { status: 500 }
    );
  }
}
