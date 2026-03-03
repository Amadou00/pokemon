import typeColors from "../constants/type-colors";

const CardPokemon = ({ pokemon }) => {
    if (!pokemon) return null;

    const {
        id,
        name,
        types = [],
        stats = [],
        sprites,
    } = pokemon;

    const hp = stats.find((s) => s.stat?.name === "hp")?.base_stat ?? "--";
    const artwork =
        sprites?.other?.["official-artwork"]?.front_default || sprites?.front_default;

    return (
        <article className="w-full max-w-xs rounded-2xl border border-slate-200 m- bg-white p-4 shadow-md transition hover:-translate-y-1 hover:shadow-xl">
            <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-500">#{String(id).padStart(3, "0")}</p>
                <p className="rounded-full bg-red-500 px-3 py-1 text-xs font-bold text-white">HP {hp}</p>
            </div>

            <div className="mb-4 rounded-xl bg-gradient-to-b from-slate-100 to-slate-200 p-3">
                <img
                    src={artwork}
                    alt={name}
                    className="mx-auto h-36 w-36 object-contain"
                />
            </div>

            <h2 className="mb-2 text-xl font-extrabold capitalize text-slate-800">{name}</h2>

            <div className="flex flex-wrap gap-2">
                {types.map((t) => {
                    const typeName = t.type?.name;
                    return (
                        <span
                            key={typeName}
                            className={`rounded-full px-3 py-1 text-xs font-semibold text-white ${typeColors[typeName] || "bg-slate-500"
                                }`}
                        >
                            {typeName}
                        </span>
                    );
                })}
            </div>
        </article>
    );
};

export default CardPokemon;