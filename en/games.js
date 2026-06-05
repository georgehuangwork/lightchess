/* ==========================================================================
   Master games library — curated famous games.
   Move sequences are SAN (Standard Algebraic Notation), one move per element.
   ========================================================================== */
const MASTER_GAMES = [
  {
    id: "immortal-1851",
    white: "Adolf Anderssen",
    black: "Lionel Kieseritzky",
    event: "London (casual)",
    year: 1851,
    result: "1-0",
    opening: "King's Gambit Accepted",
    note: "“Immortal Game”. Anderssen sacrifices both rooks, a bishop and his queen to mate.",
    moves: ["e4","e5","f4","exf4","Bc4","Qh4+","Kf1","b5","Bxb5","Nf6","Nf3","Qh6","d3","Nh5","Nh4","Qg5","Nf5","c6","g4","Nf6","Rg1","cxb5","h4","Qg6","h5","Qg5","Qf3","Ng8","Bxf4","Qf6","Nc3","Bc5","Nd5","Qxb2","Bd6","Bxg1","e5","Qxa1+","Ke2","Na6","Nxg7+","Kd8","Qf6+","Nxf6","Be7#"]
  },
  {
    id: "evergreen-1852",
    white: "Adolf Anderssen",
    black: "Jean Dufresne",
    event: "Berlin (casual)",
    year: 1852,
    result: "1-0",
    opening: "Evans Gambit",
    note: "“Evergreen Game”. A symphony of two bishops and two knights ending in queen sacrifice.",
    moves: ["e4","e5","Nf3","Nc6","Bc4","Bc5","b4","Bxb4","c3","Ba5","d4","exd4","O-O","d3","Qb3","Qf6","e5","Qg6","Re1","Nge7","Ba3","b5","Qxb5","Rb8","Qa4","Bb6","Nbd2","Bb7","Ne4","Qf5","Bxd3","Qh5","Nf6+","gxf6","exf6","Rg8","Rad1","Qxf3","Rxe7+","Nxe7","Qxd7+","Kxd7","Bf5+","Ke8","Bd7+","Kf8","Bxe7#"]
  },
  {
    id: "opera-1858",
    white: "Paul Morphy",
    black: "Duke Karl / Count Isouard",
    event: "Paris Opera",
    year: 1858,
    result: "1-0",
    opening: "Philidor Defense",
    note: "“The Opera Game”. Morphy gives a clinic in rapid development and quickest possible mate.",
    moves: ["e4","e5","Nf3","d6","d4","Bg4","dxe5","Bxf3","Qxf3","dxe5","Bc4","Nf6","Qb3","Qe7","Nc3","c6","Bg5","b5","Nxb5","cxb5","Bxb5+","Nbd7","O-O-O","Rd8","Rxd7","Rxd7","Rd1","Qe6","Bxd7+","Nxd7","Qb8+","Nxb8","Rd8#"]
  },
  {
    id: "steinitz-bardeleben-1895",
    white: "Wilhelm Steinitz",
    black: "Curt von Bardeleben",
    event: "Hastings",
    year: 1895,
    result: "1-0",
    opening: "Italian Game",
    note: "Classic Steinitz onslaught — Bardeleben walked out of the playing hall before resigning.",
    moves: ["e4","e5","Nf3","Nc6","Bc4","Bc5","c3","Nf6","d4","exd4","cxd4","Bb4+","Nc3","d5","exd5","Nxd5","O-O","Be6","Bg5","Be7","Bxd5","Bxd5","Nxd5","Qxd5","Bxe7","Nxe7","Re1","f6","Qe2","Qd7","Rac1","c6","d5","cxd5","Nd4","Kf7","Ne6","Rhc8","Qg4","g6","Ng5+","Ke8","Rxe7+","Kf8","Rf7+","Kg8","Rg7+","Kh8","Rxh7+"]
  },
  {
    id: "capa-marshall-1918",
    white: "José Capablanca",
    black: "Frank Marshall",
    event: "New York",
    year: 1918,
    result: "1-0",
    opening: "Ruy López, Marshall Attack",
    note: "Marshall unveils his prepared attack; Capablanca refutes it ice-cold.",
    moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","O-O","c3","d5","exd5","Nxd5","Nxe5","Nxe5","Rxe5","Nf6","Re1","Bd6","h3","Ng4","Qf3","Qh4","d4","Nxf2","Re2","Bg4","hxg4","Bh2+","Kf1","Bg3","Rxf2","Qh1+","Ke2","Bxf2","Bd2","Bh4","Qh3","Rae8+","Kd3","Qf1+","Kc2","Bf2","Qf3","Qg1","Bd5","c5","dxc5","Bxc5","b4","Bd6","a4","a5","axb5","Qxg2","Kb3","Qxg4","Qxg4"]
  },
  {
    id: "reti-bogoljubow-1924",
    white: "Richard Réti",
    black: "Efim Bogoljubow",
    event: "New York",
    year: 1924,
    result: "1-0",
    opening: "Réti Opening",
    note: "Modernist masterpiece — pressure on both wings climaxes with a surprise pawn promotion threat.",
    moves: ["Nf3","d5","c4","e6","g3","Nf6","Bg2","Bd6","O-O","O-O","b3","Re8","Bb2","Nbd7","d4","c6","Nbd2","Ne4","Nxe4","dxe4","Ne5","f5","f3","exf3","Bxf3","Qc7","Nxd7","Bxd7","e4","e5","c5","Bf8","Qc2","exd4","exf5","Rad8","Bh5","Re5","Bxd4","Rxf5","Rxf5","Bxf5","Qxf5","Rxd4","Rf1","Rd8","Bf7+","Kh8","Be8"]
  },
  {
    id: "botvinnik-capablanca-1938",
    white: "Mikhail Botvinnik",
    black: "José Capablanca",
    event: "AVRO",
    year: 1938,
    result: "1-0",
    opening: "Nimzo-Indian",
    note: "Botvinnik's famous 30.Ba3! bishop sacrifice — pre-WC study material.",
    moves: ["d4","Nf6","c4","e6","Nc3","Bb4","e3","d5","a3","Bxc3+","bxc3","c5","cxd5","exd5","Bd3","O-O","Ne2","b6","O-O","Ba6","Bxa6","Nxa6","Bb2","Qd7","a4","Rfe8","Qd3","c4","Qc2","Nb8","Rae1","Nc6","Ng3","Na5","f3","Nb3","e4","Qxa4","e5","Nd7","Qf2","g6","f4","f5","exf6","Nxf6","f5","Rxe1","Rxe1","Re8","Re6","Rxe6","fxe6","Kg7","Qf4","Qe8","Be5","Qe7","Ba3","Qxa3","Nh5+","gxh5","Qg5+","Kf8","Qxf6+","Kg8","e7","Qc1+","Kf2","Qc2+","Kg3","Qd3+","Kh4","Qe4+","Kxh5","Qe2+","Kh4","Qe4+","g4","Qe1+","Kh5"]
  },
  {
    id: "byrne-fischer-1956",
    white: "Donald Byrne",
    black: "Robert J. Fischer",
    event: "New York Rosenwald",
    year: 1956,
    result: "0-1",
    opening: "Grünfeld",
    note: "“Game of the Century”. 13-year-old Fischer's queen sacrifice and forced mate.",
    moves: ["Nf3","Nf6","c4","g6","Nc3","Bg7","d4","O-O","Bf4","d5","Qb3","dxc4","Qxc4","c6","e4","Nbd7","Rd1","Nb6","Qc5","Bg4","Bg5","Na4","Qa3","Nxc3","bxc3","Nxe4","Bxe7","Qb6","Bc4","Nxc3","Bc5","Rfe8+","Kf1","Be6","Bxb6","Bxc4+","Kg1","Ne2+","Kf1","Nxd4+","Kg1","Ne2+","Kf1","Nc3+","Kg1","axb6","Qb4","Ra4","Qxb6","Nxd1","h3","Rxa2","Kh2","Nxf2","Re1","Rxe1","Qd8+","Bf8","Nxe1","Bd5","Nf3","Ne4","Qb8","b5","h4","h5","Ne5","Kg7","Kg1","Bc5+","Kf1","Ng3+","Ke1","Bb4+","Kd1","Bb3+","Kc1","Ne2+","Kb1","Nc3+","Kc1","Rc2#"]
  },
  {
    id: "spassky-fischer-1972-g6",
    white: "Boris Spassky",
    black: "Robert J. Fischer",
    event: "World Championship Reykjavík (Game 6)",
    year: 1972,
    result: "1-0",
    opening: "Queen's Gambit Declined",
    note: "Fischer's first Black win of the match — a modern positional masterpiece.",
    moves: ["c4","e6","Nf3","d5","d4","Nf6","Nc3","Be7","Bg5","O-O","e3","h6","Bh4","b6","cxd5","Nxd5","Bxe7","Qxe7","Nxd5","exd5","Rc1","Be6","Qa4","c5","Qa3","Rc8","Bb5","a6","dxc5","bxc5","O-O","Ra7","Be2","Nd7","Nd4","Qf8","Nxe6","fxe6","e4","d4","f4","Qe7","e5","Rb8","Bc4","Kh8","Qh3","Nf8","b3","a5","f5","exf5","Rxf5","Nh7","Rcf1","Qd8","Qg3","Re7","h4","Rbb7","e6","Rbc7","Qe5","Qe8","a4","Qd8","R1f2","Qe8","R2f3","Qd8","Bd3","Qe8","Qe4","Nf6","Rxf6","gxf6","Rxf6","Kg8","Bc4","Kh8","Qf4"]
  },
  {
    id: "karpov-kasparov-1985-g16",
    white: "Anatoly Karpov",
    black: "Garry Kasparov",
    event: "World Championship Moscow (Game 16)",
    year: 1985,
    result: "0-1",
    opening: "Sicilian Najdorf",
    note: "Kasparov's “octopus knight” Nd3 — a classical counter-attacking gem.",
    moves: ["e4","c5","Nf3","e6","d4","cxd4","Nxd4","Nc6","Nb5","d6","c4","Nf6","N1c3","a6","Na3","d5","cxd5","exd5","exd5","Nb4","Be2","Bc5","O-O","O-O","Bf3","Bf5","Bg5","Re8","Qd2","b5","Rad1","Nd3","Nab1","h6","Bh4","b4","Na4","Bd6","Bg3","Rc8","b3","g5","Bxd6","Qxd6","g3","Nd7","Bg2","Qf6","a3","a5","axb4","axb4","Qa2","Bg6","d6","g4","Qd2","Kg7","f3","Qxd6","fxg4","Qd4+","Kh1","Nf6","Rf4","Ne4","Qxd3","Nf2+","Rxf2","Bxd3","Rfd2","Qe3","Rxd3","Rc1","Nb2","Qf2","Nd2","Rxd1+","Nxd1","Re1+"]
  },
  {
    id: "kasparov-topalov-1999",
    white: "Garry Kasparov",
    black: "Veselin Topalov",
    event: "Wijk aan Zee",
    year: 1999,
    result: "1-0",
    opening: "Pirc Defense",
    note: "“Kasparov's Immortal”. The 24.Rxd4! rook sacrifice hunts the Black king to its death.",
    moves: ["e4","d6","d4","Nf6","Nc3","g6","Be3","Bg7","Qd2","c6","f3","b5","Nge2","Nbd7","Bh6","Bxh6","Qxh6","Bb7","a3","e5","O-O-O","Qe7","Kb1","a6","Nc1","O-O-O","Nb3","exd4","Rxd4","c5","Rd1","Nb6","g3","Kb8","Na5","Ba8","Bh3","d5","Qf4+","Ka7","Rhe1","d4","Nd5","Nbxd5","exd5","Qd6","Rxd4","cxd4","Re7+","Kb6","Qxd4+","Kxa5","b4+","Ka4","Qc3","Qxd5","Ra7","Bb7","Rxb7","Qc4","Qxf6","Kxa3","Qxa6+","Kxb4","c3+","Kxc3","Qa1+","Kd2","Qb2+","Kd1","Bf1","Rd2","Rd7","Rxd7","Bxc4","bxc4","Qxh8","Rd3","Qa8","c3","Qa4+","Ke1","f4","f5","Kc1","Rd2","Qa7"]
  },
  {
    id: "polgar-anand-1999",
    white: "Judit Polgár",
    black: "Viswanathan Anand",
    event: "Frankfurt Classic",
    year: 1999,
    result: "1-0",
    opening: "Sicilian Najdorf",
    note: "Judit Polgár's famous rapid win over a World Championship contender.",
    moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6","Be2","e5","Nb3","Be7","O-O","O-O","Be3","Be6","Nd5","Nbd7","Qd3","Bxd5","exd5","Rc8","c4","Nb6","Qc2","Nfd7","Rfd1","Bg5","Bxg5","Qxg5","f3","f5","Nd2","Nf6","Nb1","Qe7","Nc3","Nbxd5","Nxd5","Nxd5","cxd5","Rxc2","Rxc2","Rc8","Rxc8+","Qxc8","Rc1","Qd7","Rc6","b5","Rxa6","Qb7","Ra5","Qxb2","Rxb5","Qa1+","Bf1","Qe1","Rb8+","Kf7","Rb7+","Kg6","d6"]
  },
  {
    id: "carlsen-karjakin-2016-g10",
    white: "Magnus Carlsen",
    black: "Sergey Karjakin",
    event: "World Championship New York (Game 10)",
    year: 2016,
    result: "1-0",
    opening: "Ruy López",
    note: "Carlsen's critical win that equalized the match score.",
    moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","d6","c3","O-O","h3","Bb7","d3","Re8","Nbd2","Bf8","a3","h6","Ba2","Nb8","b4","Nbd7","Bb2","g6","Bb1","Bg7","d4","Nb6","dxe5","Nxe4","Nxe4","Bxe4","Bxe4","Rxe5","Bb1","Re8","Nd4","Qf6","Re3","Rad8","Qa1","Qd6","Rae1","f5","Nb3","Nc4","R3e2","Nxa3","Qxa3","Qxd1","Qa1","Qxa1","Bxa1","Bxa1","Rxe8+","Rxe8","Rxe8+","Kh7","Bxf5","Bf6","Be4","Bxb2","Nxb2","gxf5","Rxa8","Kg6","Nb6","Bd4","Nc8","Bxb6","Nxb6","Kf6","g3","Kf7","Kg2","Ke6","f4","Kf6","Kf3","Kg6","h4","Kh5","Kg2","h5","Ng7+","Kxg7","Bxb6"]
  },
  {
    id: "tal-larsen-1965",
    white: "Mikhail Tal",
    black: "Bent Larsen",
    event: "Candidates Bled (Game 10)",
    year: 1965,
    result: "1-0",
    opening: "Sicilian Defense",
    note: "A masterclass in attack from Tal — the queen sacrifice that decides the game.",
    moves: ["e4","c5","Nf3","Nc6","d4","cxd4","Nxd4","e6","Nc3","d6","Be3","Nf6","f4","Be7","Qf3","O-O","O-O-O","Qc7","Ndb5","Qb8","g4","a6","Nd4","Nxd4","Bxd4","b5","g5","Nd7","Bd3","b4","Nd5","exd5","exd5","f5","Rhe1","Rf7","h4","Bb7","Bxf5","Rxf5","Rxe7","Ne5","Qe4","Qf8","fxe5","Rf4","Qe3","Rf3","Qe2","Qxe7","Qxf3","dxe5","Rxd6","Rc8","Bxe5","Qc5","Rd1","Rd8","Re1","Qc7","Bxc7"]
  }
];
