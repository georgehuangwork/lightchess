/* ==========================================================================
   Openings database — SAN move sequences -> opening name (ECO).
   Lookup key is the space-joined SAN history (e.g. "e4 e5 Nf3 Nc6 Bb5").
   The longest prefix match wins.
   ========================================================================== */
const OPENINGS = [
  // King's pawn
  ["e4", "B00 King's Pawn"],
  ["e4 e5", "C20 Open Game"],
  ["e4 e5 Nf3", "C40 King's Knight Opening"],
  ["e4 e5 Nf3 Nc6", "C44 Open Game"],
  ["e4 e5 Nf3 Nc6 Bb5", "C60 Ruy López (Spanish)"],
  ["e4 e5 Nf3 Nc6 Bb5 a6", "C68 Ruy López: Morphy Defense"],
  ["e4 e5 Nf3 Nc6 Bb5 a6 Ba4", "C70 Ruy López: Morphy, Anti-Marshall"],
  ["e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6", "C78 Ruy López: Closed"],
  ["e4 e5 Nf3 Nc6 Bb5 Nf6", "C65 Ruy López: Berlin Defense"],
  ["e4 e5 Nf3 Nc6 Bc4", "C50 Italian Game"],
  ["e4 e5 Nf3 Nc6 Bc4 Bc5", "C53 Italian: Giuoco Piano"],
  ["e4 e5 Nf3 Nc6 Bc4 Nf6", "C55 Italian: Two Knights"],
  ["e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5", "C57 Two Knights: Fried Liver / Fegatello"],
  ["e4 e5 Nf3 Nc6 d4", "C44 Scotch Game"],
  ["e4 e5 Nf3 Nf6", "C42 Petrov's Defense"],
  ["e4 e5 Nf3 d6", "C41 Philidor Defense"],
  ["e4 e5 Nc3", "C25 Vienna Game"],
  ["e4 e5 f4", "C30 King's Gambit"],
  ["e4 e5 Bc4", "C23 Bishop's Opening"],

  // Sicilian
  ["e4 c5", "B20 Sicilian Defense"],
  ["e4 c5 Nf3", "B27 Sicilian: Open"],
  ["e4 c5 Nf3 d6", "B50 Sicilian: Old"],
  ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6", "B90 Sicilian: Najdorf"],
  ["e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6", "B70 Sicilian: Dragon"],
  ["e4 c5 Nf3 Nc6", "B30 Sicilian: Old Italian / Sveshnikov route"],
  ["e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5", "B33 Sicilian: Sveshnikov"],
  ["e4 c5 Nf3 e6", "B40 Sicilian: French Variation"],
  ["e4 c5 Nc3", "B23 Sicilian: Closed"],
  ["e4 c5 c3", "B22 Sicilian: Alapin"],
  ["e4 c5 Nf3 d6 Bb5+", "B51 Sicilian: Moscow / Rossolimo route"],

  // French / Caro-Kann / others e4
  ["e4 e6", "C00 French Defense"],
  ["e4 e6 d4 d5", "C01 French Defense"],
  ["e4 e6 d4 d5 Nc3", "C10 French: Paulsen"],
  ["e4 e6 d4 d5 exd5", "C01 French: Exchange"],
  ["e4 e6 d4 d5 e5", "C02 French: Advance"],
  ["e4 c6", "B10 Caro-Kann Defense"],
  ["e4 c6 d4 d5", "B12 Caro-Kann: Main"],
  ["e4 c6 d4 d5 Nc3 dxe4 Nxe4", "B15 Caro-Kann: Classical"],
  ["e4 d6", "B07 Pirc Defense"],
  ["e4 d5", "B01 Scandinavian Defense"],
  ["e4 Nf6", "B02 Alekhine's Defense"],
  ["e4 g6", "B06 Modern Defense"],

  // Queen's pawn
  ["d4", "A40 Queen's Pawn"],
  ["d4 d5", "D00 Closed Game"],
  ["d4 d5 c4", "D06 Queen's Gambit"],
  ["d4 d5 c4 dxc4", "D20 Queen's Gambit Accepted"],
  ["d4 d5 c4 e6", "D30 Queen's Gambit Declined"],
  ["d4 d5 c4 c6", "D10 Slav Defense"],
  ["d4 d5 c4 c6 Nf3 Nf6 Nc3 e6", "D43 Semi-Slav Defense"],
  ["d4 d5 Bf4", "D00 London System"],
  ["d4 d5 Nf3 Nf6 Bf4", "D02 London System"],
  ["d4 Nf6", "A45 Indian Defense"],
  ["d4 Nf6 c4", "E00 Indian Game"],
  ["d4 Nf6 c4 g6", "E60 King's Indian Defense"],
  ["d4 Nf6 c4 g6 Nc3 Bg7 e4", "E70 King's Indian: Classical"],
  ["d4 Nf6 c4 e6 Nc3 Bb4", "E20 Nimzo-Indian Defense"],
  ["d4 Nf6 c4 e6 Nf3 b6", "E12 Queen's Indian Defense"],
  ["d4 Nf6 c4 g6 Nc3 d5", "D80 Grünfeld Defense"],
  ["d4 Nf6 c4 e6 g3", "E00 Catalan Opening"],
  ["d4 f5", "A80 Dutch Defense"],
  ["d4 Nf6 Bg5", "A45 Trompowsky Attack"],

  // Flank
  ["c4", "A10 English Opening"],
  ["c4 e5", "A20 English: King's"],
  ["c4 c5", "A30 English: Symmetrical"],
  ["Nf3", "A04 Réti Opening"],
  ["Nf3 d5 c4", "A09 Réti: Advance"],
  ["b3", "A01 Larsen's Opening"],
  ["f4", "A02 Bird's Opening"],
  ["g3", "A00 Benko / King's Fianchetto"],
];

// Sort longest first to enable longest-prefix match
OPENINGS.sort((a, b) => b[0].split(" ").length - a[0].split(" ").length);

function detectOpening(history /* SAN array */) {
  const key = history.join(" ");
  for (const [moves, name] of OPENINGS) {
    if (key === moves || key.startsWith(moves + " ")) return name;
  }
  return null;
}
