"use client";

import { useEffect, useState } from "react";
import CardPokemon from "../components/card-pokemon";
import Navbar from "../components/Navbar";
import Link from "next/link";

const POKEMON_CACHE_KEY = "pokemon:list:v1";
const POKEMON_CACHE_TTL_MS = 1000 * 60 * 15;
let inMemoryPokemonCache = null;

const isValidCacheShape = (cache) => {
  return (
    cache &&
    Date.now() - cache.savedAt < POKEMON_CACHE_TTL_MS &&
    Array.isArray(cache.data) &&
    cache.data.length > 0
  );
};

const getCachedPokemons = () => {
  if (isValidCacheShape(inMemoryPokemonCache)) {
    return inMemoryPokemonCache.data;
  }

  if (typeof window === "undefined") {
    return [];
  }

  try {
    const cachedValue = localStorage.getItem(POKEMON_CACHE_KEY);

    if (!cachedValue) {
      return [];
    }

    const parsedCache = JSON.parse(cachedValue);

    if (!isValidCacheShape(parsedCache)) {
      return [];
    }

    inMemoryPokemonCache = parsedCache;
    return parsedCache.data;
  } catch {
    return [];
  }
};

const savePokemonCache = (pokemons) => {
  const payload = {
    savedAt: Date.now(),
    data: pokemons,
  };

  inMemoryPokemonCache = payload;

  try {
    localStorage.setItem(POKEMON_CACHE_KEY, JSON.stringify(payload));
  } catch {}
};

const AllPokemonPage = () => {
  const [pokemons, setPokemons] = useState(() => getCachedPokemons());
  const [isLoading, setIsLoading] = useState(() => getCachedPokemons().length === 0);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");

  const filteredPokemons = pokemons.filter((pokemon) =>
    pokemon.name.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  useEffect(() => {
    if (pokemons.length > 0) {
      return;
    }

    const fetchPokemonList = async () => {
      try {
        const listResponse = await fetch("/api/pokemon?limit=75&offset=0");

        if (!listResponse.ok) {
          throw new Error("Impossible de récupérer la liste Pokémon");
        }

        const listData = await listResponse.json();
        const detailPromises = listData.results.map(async (pokemon) => {
          const detailResponse = await fetch(`/api/pokemon/${pokemon.name}`);

          if (!detailResponse.ok) {
            return null;
          }

          return detailResponse.json();
        });

        const detailedPokemons = await Promise.all(detailPromises);
        const cleanedPokemons = detailedPokemons.filter(Boolean);
        setPokemons(cleanedPokemons);
        savePokemonCache(cleanedPokemons);
      } catch {
        setError("Erreur lors de la récupération des Pokémon");
      } finally {
        setIsLoading(false);
      }
    };

    fetchPokemonList();
  }, [pokemons.length]);

  return (
    <div>
      <Navbar searchTerm={searchTerm} onSearchChange={setSearchTerm} />

      <main className="mx-auto max-w-6xl p-6 text-center">
        <h1 className="mb-6 text-3xl font-bold">Welcome to the Pokemon App!</h1>

        {isLoading && <p>Chargement des Pokémon...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {!isLoading && !error && filteredPokemons.length === 0 && (
          <p>Aucun Pokémon trouvé.</p>
        )}

        <div className="flex flex-wrap justify-center">
          {filteredPokemons.map((pokemon) => (
            <div key={pokemon.id} className="m-4 w-full max-w-xs">
              <Link href={"/pokemon/" + pokemon.name} className="block text-inherit no-underline">
                <CardPokemon pokemon={pokemon} />
              </Link>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default AllPokemonPage;