"use client";

import Link from "next/link";

const Navbar = ({ searchTerm = "", onSearchChange, showSearch = true }) => {
	return (
		<header className="sticky top-0 z-20 border-b border-red-400 bg-[#ef5350] backdrop-blur">
			<nav className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4">
				<Link href="/" className="text-xl font-extrabold text-white">
					Pokédex
				</Link>

				<div className={`flex-1 justify-center md:flex ${showSearch ? "" : "hidden"}`}>
					<div className="w-full max-w-md rounded-full bg-white/95 px-4 py-2 shadow-sm">
						<input
							type="text"
							placeholder="Rechercher un Pokémon..."
							className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
							value={searchTerm}
							onChange={(e) => onSearchChange?.(e.target.value)}
						/>
					</div>
				</div>

				<ul className="flex items-center gap-6 text-sm font-semibold text-white/90">
					<li>
						<Link href="/" className="transition hover:text-white">
							Accueil
						</Link>
					</li>
					<li>
						<Link href="/" className="transition hover:text-white">
							Pokémon
						</Link>
					</li>
					<li>
						<Link href="/" className="transition hover:text-white">
							Favoris
						</Link>
					</li>
				</ul>
			</nav>
		</header>
	);
};

export default Navbar;
