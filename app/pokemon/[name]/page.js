import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "../../components/Navbar";
import typeColors from "../../constants/type-colors";

const POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/pokemon";
const POKEAPI_SPECIES_BASE_URL = "https://pokeapi.co/api/v2/pokemon-species";

async function getPokemonByName(name) {
  const response = await fetch(`${POKEAPI_BASE_URL}/${name.toLowerCase()}`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

async function getPokemonStory(name) {
  const response = await fetch(`${POKEAPI_SPECIES_BASE_URL}/${name.toLowerCase()}`, {
    next: { revalidate: 60 },
  });

  if (!response.ok) {
    return "Description non disponible pour ce Pokémon.";
  }

  const species = await response.json();
  const frenchEntry = species.flavor_text_entries?.find(
    (entry) => entry.language?.name === "fr"
  );
  const englishEntry = species.flavor_text_entries?.find(
    (entry) => entry.language?.name === "en"
  );
  const selectedEntry = frenchEntry || englishEntry;

  if (!selectedEntry?.flavor_text) {
    return "Description non disponible pour ce Pokémon.";
  }

  return selectedEntry.flavor_text.replace(/\f|\n|\r/g, " ");
}

export default async function PokemonDetailPage({ params }) {
  const { name } = await params;
  const [pokemon, story] = await Promise.all([
    getPokemonByName(name),
    getPokemonStory(name),
  ]);

  if (!pokemon) {
    notFound();
  }

  const artwork =
    pokemon.sprites?.other?.["official-artwork"]?.front_default ||
    pokemon.sprites?.front_default;
  const heightInMeter = pokemon.height / 10;
  const weightInKg = pokemon.weight / 10;
  const types = pokemon.types ?? [];
  const abilities = pokemon.abilities ?? [];
  const stats = pokemon.stats ?? [];
  const moves = (pokemon.moves ?? []).slice(0, 8);

  return (
    <div>
      <Navbar showSearch={false} />

      <main className="mx-auto max-w-6xl p-6">
        <div className="mb-6">
          <Link href="/" className="font-semibold text-red-500 hover:text-red-600">
            ← Retour à la liste
          </Link>
        </div>

        <section className="grid gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-md md:grid-cols-2">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-500">
                #{String(pokemon.id).padStart(3, "0")}
              </p>
              <p className="text-sm font-semibold text-slate-500">
                Exp: {pokemon.base_experience ?? "--"}
              </p>
            </div>

            <h1 className="mb-3 text-4xl font-extrabold capitalize text-slate-800">
              {pokemon.name}
            </h1>

            <div className="mb-6 flex flex-wrap gap-2">
              {types.map((typeItem) => {
                const typeName = typeItem.type?.name;
                return (
                  <span
                    key={typeName}
                    className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${typeColors[typeName] || "bg-slate-500"}`}
                  >
                    {typeName}
                  </span>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-slate-100 p-3">
                <p className="text-slate-500">Taille</p>
                <p className="font-bold text-slate-800">{heightInMeter} m</p>
              </div>
              <div className="rounded-xl bg-slate-100 p-3">
                <p className="text-slate-500">Poids</p>
                <p className="font-bold text-slate-800">{weightInKg} kg</p>
              </div>
            </div>

            <div className="mt-6">
              <h2 className="mb-2 text-lg font-bold text-slate-800">Talents</h2>
              <div className="flex flex-wrap gap-2">
                {abilities.map((abilityItem) => (
                  <span
                    key={abilityItem.ability?.name}
                    className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
                  >
                    {abilityItem.ability?.name?.replace("-", " ")}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-slate-100 p-4">
              <h2 className="mb-2 text-lg font-bold text-slate-800">Infos</h2>
              <p className="text-sm leading-relaxed text-slate-700">{story}</p>
            </div>
          </div>

          <div>
            <div className="mb-6 rounded-xl bg-gradient-to-b from-slate-100 to-slate-200 p-4">
              <img
                src={artwork}
                alt={pokemon.name}
                className="mx-auto h-64 w-64 object-contain"
              />
            </div>

            <div className="mb-6">
              <h2 className="mb-3 text-lg font-bold text-slate-800">Stats</h2>
              <div className="space-y-2">
                {stats.map((statItem) => (
                  <div key={statItem.stat?.name} className="rounded-lg bg-slate-100 p-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="capitalize text-slate-600">{statItem.stat?.name}</span>
                      <span className="font-bold text-slate-800">{statItem.base_stat}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="mb-3 text-lg font-bold text-slate-800">Attaques (aperçu)</h2>
              <div className="flex flex-wrap gap-2">
                {moves.map((moveItem) => (
                  <span
                    key={moveItem.move?.name}
                    className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
                  >
                    {moveItem.move?.name?.replace("-", " ")}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
