"use client";

import Link from "next/link";
import { useState } from "react";

const Navbar = ({
	searchTerm = "",
	onSearchChange,
	onVoiceResult,
	showSearch = true,
	showVoiceSearch = true,
}) => {
	const [isListening, setIsListening] = useState(false);
	const [voiceError, setVoiceError] = useState("");

	const startVoiceRecognition = () => {
		if (typeof window === "undefined") {
			return;
		}

		const SpeechRecognition =
			window.SpeechRecognition || window.webkitSpeechRecognition;

		if (!SpeechRecognition) {
			setVoiceError("La reconnaissance vocale n'est pas disponible sur ce navigateur.");
			return;
		}

		setVoiceError("");
		const recognition = new SpeechRecognition();
		recognition.lang = "fr-FR";
		recognition.interimResults = false;
		recognition.maxAlternatives = 1;

		recognition.onstart = () => {
			setIsListening(true);
		};

		recognition.onresult = (event) => {
			const transcript = event.results?.[0]?.[0]?.transcript?.trim() ?? "";
			if (!transcript) {
				return;
			}

			onSearchChange?.(transcript);
			onVoiceResult?.(transcript);
		};

		recognition.onerror = () => {
			setVoiceError("Impossible de reconnaître la commande vocale.");
		};

		recognition.onend = () => {
			setIsListening(false);
		};

		recognition.start();
	};

	return (
		<header className="sticky top-0 z-20 border-b border-red-400 bg-[#ef5350] backdrop-blur">
			<nav className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4">
				<Link href="/" className="text-xl font-extrabold text-white">
					Pokédex
				</Link>

				<div className={`flex-1 justify-center md:flex ${showSearch ? "" : "hidden"}`}>
					<div className="flex w-full max-w-md items-center gap-2 rounded-full bg-white/95 px-4 py-2 shadow-sm">
						<input
							type="text"
							placeholder="Rechercher un Pokémon..."
							className="w-full bg-transparent text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
							value={searchTerm}
							onChange={(e) => onSearchChange?.(e.target.value)}
						/>
						{showVoiceSearch && (
							<button
								type="button"
								onClick={startVoiceRecognition}
								className={`rounded-full px-3 py-1 text-xs font-bold transition ${isListening ? "bg-red-500 text-white" : "bg-slate-200 text-slate-700 hover:bg-slate-300"}`}
							>
								{isListening ? "Écoute..." : "🎙️ Vocal"}
							</button>
						)}
					</div>
					{voiceError && <p className="ml-3 text-xs text-white">{voiceError}</p>}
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
