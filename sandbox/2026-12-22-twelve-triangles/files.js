// The film's files, in loading order: the only list. The film, the page of each section and the
// tools all read it, so a section cannot be in one place and missing in another.
// A page puts this file first in `uses`; it adds the rest by itself (Motion.def.only: ids).
const FILM_DIR = 'sandbox/2026-12-22-twelve-triangles/';
const FILM_BASE = ['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'cast/moves.js', 'cast/gang.js', 'cast/splice.js', 'cast/purl.js', 'cast/chip.js', 'set/plaza.js', 'set/props.js', 'set/ball.js', 'score.js', 'look.js', 'film.js', 'marks.js', 'haul.js'];
const FILM_SEGMENTS = ['s01', 's02', 's03', 's04', 's05', 's06', 's07', 's08', 's09', 's10', 's11', 's12', 's13', 's14', 's15', 's16', 's17'];
if (typeof Motion !== 'undefined' && Motion.def) Motion.def.uses.push('styles/early-cg/early-cg.js', ...[...FILM_BASE, ...(Motion.def.only?.map((o) => `segments/${o}.js`) ?? FILM_SEGMENTS)].map((f) => FILM_DIR + f));
