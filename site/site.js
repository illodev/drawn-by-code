// The film and style catalogues are shared by both views and the players.
(() => {
    const ROOT = document.documentElement.dataset.root;
    const GH = 'https://github.com/illodev/drawn-by-code';
    const $ = (s, el = document) => el.querySelector(s);
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

    // --- data -----------------------------------------------------------------------------
    // [id, sandbox folder, title, style, seconds, sound, description]   (site/build.mjs reads the
    // first two fields of every line to copy the film: keep them first, in this form)
    const FEATURE = ['runnin-down-a-dream', '2026-11-11-runnin-down-a-dream', 'Runnin’ Down a Dream', '’90s cereal ad', 264, 'silent', 'A band on Route 66 gets chased through Hell, Heaven and all the way to the moon. A devil on the VHS tape wants a signature. He gets an autograph. Shown without the Tom Petty soundtrack.'];
    const FILMS = [
        ['twelve-triangles', '2026-12-22-twelve-triangles', 'Twelve Triangles', 'early CG', 281, 'silent',
            'A street musician made of twelve triangles sees herself round in a golden ball. She plays, the town pays her in triangles, and she turns to chrome while everybody else goes coarse. Then she notices that the people applauding her have no hands left. A music video of 1985 that never was, played on a tube television. Shown without the song it was cut to. A film by illodev × Claude.'],
        ['i-ran', '2026-12-19-i-ran', 'The Levant Post', 'Painted Fantasy', 265.667, 'silent',
            'Vera delivers the mail in a seaside town. The one letter she has never dared to send sprouts wings and heads for a lighthouse in the sky. A film by illodev × Codex, cut to “I Ran (So Far Away)” by A Flock of Seagulls and presented here in silence.'],
        ['soma', '2026-12-19-soma', 'SOMA · The Beating Heart', 'SOMA', 25, 'with sound',
            'A beating heart opens to reveal its chambers. The camera approaches a valve and the scale shifts to red blood cells inside a vessel. An artistic study by illodev × Codex.'],
        ['herencia', '2026-12-19-herencia', 'Herencia', 'Lightfield', 84, 'with sound',
            'The camera turns to look back as it falls into a spinning black hole. The last stars stretch into threads and go dark. Then two fields begin to trade light. What if a new universe could inherit the spin? A film by illodev × Codex.'],
        ['angio', '2026-12-19-angio', 'Angio', 'Angio', 34, 'with sound',
            'A pulse of light traces the vessels of the retina. The camera pulls back until the iris becomes the O in Angio. A film by illodev × Codex.'],
        ['the-first-breeze', '2026-12-12-the-first-breeze', 'The First Breeze', 'Painted Fantasy', 22.5, 'with sound',
            'Brizna chases a golden seed through a meadow in bloom. When the seed slips over the edge, a great amber eye opens beneath the grass. One continuous shot follows the seed from the cherry tree to the open sky.'],
        ['still-water', '2026-12-12-still-water', 'Still Water', 'goldwork', 16, 'with sound',
            'A coil of gold wire rims the eye of a silk koi. As the camera pulls back, a second fish answers from the other side of the pool. Their wakes meet on a single chord, and a lotus opens around a pearl. Both the embroidery and the music are made with code.'],
        ['souvenir-test', '2026-11-19-souvenir-test', 'Recuerdo de Andalucía', 'souvenir', 16.75, 'with sound',
            'A memory of Andalusia told by its painted things. From a candle in the dark the camera dives ever faster, turning as it goes, through clouds of relics, papers and flowers of the peoples who passed, through the mouth of a guitar into a lemon tree, and through seven worlds (Lorca’s green, a tenebrist still life, the dark night of St John of the Cross, a dome of gold, a patio at dawn, a guitar in planes, a forge) to the full moon. Every thing is painted in code and floats loose at its own depth.'],
        ['the-plan', '2026-11-17-the-plan', 'The Plan', 'blueprint', 56, 'with sound',
            'A heist drawn on one sheet. In white, the architect’s print of a bank: three plans, a section, an axonometric, and cameras and a guard that move by themselves. In red pencil, the crew’s plan and three numbered marks that carry it out, until the building revises a line. Every gap they slip through is true: the timing is a model checked frame by frame.'],
        ['micrograph-test', '2026-11-17-micrograph-test', 'Micrograph', 'micrograph', 37.5, 'with sound',
            'One session at an electron microscope, from the largest thing to the smallest: an amoeba closes round a bacterium, one of its mitochondria goes by slice by slice, a phage lands on a bacterium and empties itself into it, virions bud from the edge of a cell. Nothing is drawn: each scene is a grey signal seen by an instrument made of code, and tinted afterwards.'],
        ['lightfield-test', '2026-11-16-lightfield-test', 'Lightfield', 'lightfield', 30.5, 'with sound',
            'Five lights, from the sky to the bench: the Sun comes up over the edge of the Earth, the Moon covers it, a prism opens a white beam into its colours, red light goes through two slits one photon at a time, and a filament lights the title. Nothing is drawn: every scene is light, photographed by a camera made of code.'],
        ['pier-pressure', '2026-11-14-pier-pressure', 'Pier Pressure', 'skate toon', 32, 'with sound',
            'The opening of a cartoon that never existed, in the look of a late-’90s extreme-sports TV show: four kids chase a one-eyed gull down the pier and off its end. Nobody is seen until their name card; every character is a model sheet turned into drawings in code, moving on twos.'],
        ['red-thread', '2026-11-04-red-thread', 'The Red Thread', 'sumi-e', 68, 'with sound',
            'A river village splits in two when a black sleeve drops broadsheets into every pair of hands; two children’s kite string becomes a new bridge. Japanese ink on washi, every brushstroke drawn in code.'],
        ['physics-history', '2026-09-25-physics-history', 'A Brief History of Physics', 'risograph', 67, 'with sound',
            'Galileo’s eye at the telescope pulls back to a rooftop in Padua; Jupiter becomes the apple a cat pushes onto Newton’s head, and on through Faraday, Curie, Einstein and a box where the cat is alive and dead. One chain of objects, one cat.'],
        ['pyramid-engraving', '2026-09-26-pyramid-engraving', 'The pyramid that makes skies', 'engraving', 64, 'with sound',
            'A plate of the «Description de l’Égypte» comes alive: the pyramid opens into thousands of floating blocks and the camera flies, without a cut, through a temple’s rooms to a seed that holds a sky of its own.'],
    ];
    // [id, sandbox folder, title, style, seconds]
    const STUDIES = [
        ['opus5-riso', '2026-09-24-opus5-riso', 'opus5-riso', 'risograph', 28],
        ['what-do-you-love', '2026-09-24-what-do-you-love', 'what do you love?', 'paper cutout', 28],
    ];

    // [folder, name, look, shape of its template ('square' | 'wide'), heavy (WebGL raymarching: a smaller canvas)]
    const STYLES = [
        ['cereal-ad', '’90s cereal ad', 'A Saturday-morning TV spot on VHS: cel boxes, spinning sunbursts, extruded letters that hop, tape noise on a CRT.', 'square', 0],
        ['early-cg', 'Early CG', 'A mid-’80s graphics workstation: triangle meshes with their facets on show, flat light that turns to chrome, a counter that never lies.', 'wide', 1],
        ['skate-toon', 'Skate toon', 'A late-’90s extreme-sports TV cartoon: a thin hand-held line, flat colour under a yellow sky, a cast drawn from model sheets and moved on twos.', 'wide', 0],
        ['sumi-e', 'Sumi-e', 'Japanese ink on washi: one black in many greys, dry-brush streaks, mist, vermilion as the only colour.', 'wide', 0],
        ['risograph', 'Risograph', 'Four spot inks, halftone plates, overprints that make the other colours, misregistration.', 'square', 0],
        ['engraving', 'Engraving', 'A plate of the «Description de l’Égypte»: charcoal tone on toothed paper, masonry stone by stone.', 'wide', 1],
        ['paper-cutout', 'Paper cutout', 'Torn paper, marker fill, grain and handwriting; real hands that hold things the right way round.', 'wide', 0],
        ['clay3d', 'Clay 3D', 'Plasticine puppets raymarched in WebGL: lumpy pressed-on pieces, fingerprints, studio light.', 'wide', 1],
        ['felt3d', 'Felt 3D', 'Needle-felted wool: a halo of stray fibres on every silhouette, glass-bead eyes, stitched mouths.', 'wide', 1],
        ['tabletop3d', 'Tabletop 3D', 'An office in miniature: a paper clip, an eraser, a stapler, photographed like stop motion.', 'wide', 1],
        ['lightfield', 'Lightfield', 'Light photographed, not drawn: radiance through a lens and film, with bloom, halation, rays and grain.', 'wide', 1],
        ['soma', 'SOMA', 'A beating heart with individually modelled vessels, chambers and valves. The animation uses an illustrative pulse.', 'wide', 1],
        ['angio', 'Angio', 'Light travels along a branching network. The same vessels glow amber, then silver as the exposure changes.', 'wide', 1],
        ['micrograph', 'Micrograph', 'An instrument’s image, tinted afterwards: one grey signal, sharp grain on soft structures, a few inks laid over it.', 'wide', 1],
        ['blueprint', 'Blueprint', 'A drawing office’s cyanotype: white line work drafted on a folded sheet of Prussian blue, views that agree, lettering last.', 'wide', 0],
        ['souvenir', 'Souvenir', 'Painted things floating loose at their own depths, a camera diving through them ever faster: pieces with a dark contour and airbrushed shade, brush with no line, gold and lettering.', 'wide', 1],
        ['painted-fantasy', 'Painted Fantasy', 'A golden seed dips towards a leaf-eared creature. Blades of grass bend in waves while waterfalls spill from islands in the distance.', 'wide', 0],
        ['goldwork', 'Goldwork', 'Raised silk embroidery on midnight twill. A lotus opens under a moving light, one row of gold-edged petals at a time.', 'wide', 1],
        ['comic', 'Comic', 'Brush-ink outlines with tapered ends, flat print colours on newsprint, Ben-Day dots, balloons.', 'wide', 0],
        ['70s-poster', '70s poster', 'Flat acid colours, thick outlines, concentric echoes, sunbursts and melting letters.', 'wide', 0],
        ['liquid-light', 'Liquid light', 'The oil-and-ink projections of 60s concerts: blobs that flow, merge and shift colour.', 'wide', 0],
        ['pixel-art', 'Pixel art', 'Crisp pixels on a low-res grid, sprites as string maps, tiny lives in ten-frame loops.', 'wide', 0],
        ['clay', 'Clay', 'Plasticine in 2D: pieces lit from the top left, fingerprints, tool marks and a waxy sheen.', 'wide', 0],
        ['kaleidoscope', 'Kaleidoscope', 'Radial mirror symmetry; pieces born at the centre, rotation and colour cycling.', 'wide', 0],
        ['line', 'Line', 'A black line on white paper that wobbles on purpose, at twelve drawings a second.', 'wide', 0],
    ];
    // [where it was said, what the person said (in English: the feedback is given in Spanish and
    // written down translated), what it became, the file it was written into]
    const NOTES = [
        ['runnin-down-a-dream · round 11', 'Almost all the errors are layering faults',
            'Layers got a review pass of their own, by reviewers who had not drawn the film: every shot at full size, every overlap cropped. Twenty-nine drawing-order faults found, twenty-five fixed before the final render.',
            '.claude/skills/review/SKILL.md'],
        ['saas-promo · round 2', 'Her hands hold the coffee the wrong way round',
            'A skill of its own for hands: a photo reference for every grip, the hand drawn by side and view, one skin, and a hand check sheet a person approves before any render.',
            '.claude/skills/hands/SKILL.md'],
        ['red-thread · round 12', 'I don’t understand at what point it all turns bad',
            'An allegorical cause shown whole from the start explains nothing. It is revealed in steps, each a readable close-up, and the whole figure only when the camera pulls back.',
            '.claude/skills/animate/SKILL.md'],
    ];

    const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
    const pad = n => String(n).padStart(2, '0');
    const duration = n => `${pad(Math.floor(Math.ceil(n) / 60))}:${pad(Math.ceil(n) % 60)}`;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const folder = dir => `${GH}/tree/main/sandbox/${dir}`;
    const catalogue = [...FILMS, FEATURE];
    let films;
    const player = $('#player'), live = $('#live'), video = $('#player-video');
    const setToggle = (button, playing, subject) => {
        button.innerHTML = icon(playing ? 'pause' : 'play');
        button.title = (playing ? 'Pause ' : 'Play ') + subject;
        button.setAttribute('aria-label', button.title);
    };

    // Archive and studies. The sort order doubles as the playback queue.
    function filmCard([id, , title, style, seconds, , text]) {
        return `<button class="card" data-film="${id}" aria-label="Watch ${esc(title)}, ${seconds} seconds">
            <span class="art">
              <img src="media/${id}.jpg" alt="" loading="lazy" decoding="async">
              <span class="duration">${icon('play')}${duration(seconds)}</span>
              <span class="play">${icon('play')}</span>
            </span>
            <span class="caption"><strong>${esc(title)}</strong><span class="meta">${esc(style)}</span></span>
            ${text ? `<span class="summary">${esc(text)}</span>` : ''}
        </button>`;
    }
    const orders = {
        recent: (a,b) => b[1].slice(0,10).localeCompare(a[1].slice(0,10)),
        short: (a,b) => a[4]-b[4],
        long: (a,b) => b[4]-a[4],
        title: (a,b) => a[2].localeCompare(b[2], 'en'),
    };
    function renderFilms() {
        films = [...catalogue].sort(orders[$('#order').value]);
        $('#film-list').innerHTML = films.map(filmCard).join('');
    }
    $('#order').addEventListener('change', renderFilms);
    $('#film-count').textContent = catalogue.length;
    renderFilms();
    $('#study-list').innerHTML = STUDIES.map(filmCard).join('');
    const layouts = document.querySelectorAll('[data-layout]');
    layouts.forEach(btn => btn.onclick = () => {
        layouts.forEach(other => other.setAttribute('aria-pressed', btn === other));
        $('#film-list').classList.toggle('list', btn.dataset.layout === 'list');
    });
    $('#style-count').textContent = STYLES.length;
    $('#style-grid').innerHTML = STYLES.map(([dir,name],i) => `
        <button class="card" data-style="${i}" aria-label="Run ${esc(name)} live">
          <span class="art">
            <img src="media/styles/${dir}.jpg" alt="" loading="lazy" decoding="async">
            <span class="play">${icon('play')}</span>
          </span>
          <span class="caption"><strong>${esc(name)}</strong>${icon('code')}</span>
        </button>`).join('');
    $('#note-list').innerHTML = NOTES.map(([where,said,became,file]) => `
        <details>
          <summary><span class="meta">${esc(where)}</span><q>${esc(said)}</q></summary>
          <p>${esc(became)}</p>
          <a class="text-btn" href="${GH}/blob/main/${file}">${icon('code')}Read the review rule</a>
        </details>`).join('');

    // A README thumbnail can deep-link to any film or kit. Replacing the
    // fragment keeps stepping through the collection out of Back history.
    let returnHash = '';
    function markViewer(hash) {
        if (!/^#(film|style)\//.test(location.hash)) returnHash = location.hash;
        history.replaceState(history.state, '', hash);
    }
    function clearViewer() {
        if (!player.open && !live.open && /^#(film|style)\//.test(location.hash)) {
            history.replaceState(history.state, '', returnHash || location.pathname + location.search);
        }
    }
    // Reset the reference credits when stepping to another film or kit.
    function describe(element, id, text) {
        element.textContent = text;
        if (id === 'soma') {
            element.insertAdjacentHTML('beforeend', ' Anatomy adapted from the Human Reference Atlas <a href="https://doi.org/10.48539/HBM449.SHRV.225">heart</a> and <a href="https://doi.org/10.48539/HBM322.KKFC.394">vasculature</a> by K. Browne and H. Schlehlein · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.');
            return;
        }
        if (id !== 'angio') return;
        const source = document.createElement('a');
        source.href = 'https://commons.wikimedia.org/wiki/File:Fluorescein_angiography.jpg';
        source.textContent = 'L. Bacud’s Fluorescein angiography (2007)';
        const licence = document.createElement('a');
        licence.href = 'https://creativecommons.org/licenses/by-sa/3.0/';
        licence.textContent = 'CC BY-SA 3.0';
        element.append(' Retinal map adapted from ', source, ' · ', licence, '.');
    }
    const filmLab = $('#film-lab'), styleLab = $('#style-lab');
    let currentId, queue;
    function offerLab(anchor, id, time) {
        const href = Labs.link(id, time);
        anchor.hidden = !href;
        if (!href) return anchor.removeAttribute('href');
        anchor.href = href;
        const label = href.includes('?at=') ? 'Explore this scene' : 'Open lab';
        if (anchor.textContent !== label) anchor.innerHTML = icon('tune') + label;
    }
    const matchScene = () => offerLab(filmLab, currentId, video.currentTime);
    for (const event of ['timeupdate', 'pause', 'seeked']) video.addEventListener(event, matchScene);
    filmLab.addEventListener('click', matchScene);
    function openFilm(id) {
        queue = STUDIES.some(f => f[0] === id) ? STUDIES : films;
        const [,dir,title,style,seconds,sound,text] = queue.find(f => f[0] === id);
        currentId = id;
        offerLab(filmLab, id, 0);
        markViewer('#film/' + id);
        const movie = `sandbox/${dir}/render/${id}.mp4`;
        $('#player-title').textContent = title;
        describe($('#film-text'), id, text || 'A study of the original design and animation by Kevin Ngo.');
        $('#film-meta').textContent = [style, duration(seconds), sound].filter(Boolean).join(' · ');
        $('#film-code').href = folder(dir);
        $('#notes-link').href = `${GH}/blob/main/sandbox/${dir}/review.md`;
        $('#direct-link').href = `https://illodev.github.io/drawn-by-code/${movie}`;
        $('#video-error').hidden = true;
        video.poster = `media/${id}.jpg`;
        video.src = (document.documentElement.dataset.films || ROOT) + movie;
        if (!player.open) player.showModal();
        video.play().catch(() => {}); // Native controls stay available if autoplay is denied.
    }
    $('#watch').onclick = () => openFilm(films[0][0]);
    video.onerror = () => { if (player.open && video.hasAttribute('src')) $('#video-error').hidden = false; };
    player.onclose = () => {
        clearViewer();
        video.pause();
        video.removeAttribute('src');
        video.load();
    };

    // Live canvases use the engine and drawing kits, one iframe at a time.
    const stage = $('#live-stage'), slider = $('#live-frame'), read = $('#live-read'), toggle = $('#live-toggle');
    let active;
    const send = (cmd, t) => active.frame.contentWindow.postMessage({cmd, t}, location.origin);
    function runStyle(on) {
        active.playing = on;
        send(on ? 'play' : 'pause');
        setToggle(toggle, on, 'style');
    }
    toggle.onclick = () => runStyle(!active.playing);
    slider.oninput = () => {
        if (active.playing) runStyle(false);
        send('seek', Number(slider.value) / active.fps);
    };
    // The WebGL kits also ship contact sheets with 12 px gutters. Give
    // browsers without a suitable GPU a frame picker using those renders.
    const strips = {clay3d:4, felt3d:6, tabletop3d:4, lightfield:5, micrograph:7, soma:5, angio:5, engraving:5, goldwork:5};
    const strip = $('#frame-strip'), related = $('#related');
    async function failedStyle() {
        const failed = active;
        if (!failed) return;
        const [dir] = STYLES[failed.index];
        const count = strips[dir];
        slider.hidden = toggle.hidden = true;
        read.textContent = 'Still image · live rendering unavailable';
        stage.classList.remove('on');
        failed.frame.remove();
        if (!count) return;
        const source = new Image();
        source.src = `${ROOT}styles/${dir}/strip.jpg`;
        try { await source.decode(); } catch { return; }
        if (failed !== active) return;
        const h = source.height - 24, w = (source.width - (count+1)*12) / count;
        const main = document.createElement('canvas');
        main.width = w;
        main.height = h;
        stage.replaceChildren(main);
        stage.className = 'stills' + (w < h ? ' portrait' : '');
        strip.hidden = false;
        for (let i=0; i<count; i++) {
            const thumb = main.cloneNode();
            thumb.getContext('2d').drawImage(source,12+i*(w+12),12,w,h,0,0,w,h);
            const button = document.createElement('button');
            button.setAttribute('aria-label',`View still ${i+1}`);
            button.append(thumb);
            button.onclick = () => {
                main.getContext('2d').drawImage(thumb,0,0);
                read.textContent = `Still ${i+1} of ${count} · live view needs WebGL 2`;
                for (const item of strip.children) item.setAttribute('aria-pressed', item === button);
            };
            strip.append(button);
        }
        strip.firstElementChild.click();
    }
    addEventListener('message', e => {
        const m = e.data;
        if (!active?.frame.isConnected || e.origin !== location.origin || e.source !== active.frame.contentWindow || m?.src !== 'dbc') return;
        if (m.type === 'ready') {
            active.fps = m.fps;
            slider.max = m.total - 1;
            slider.disabled = toggle.disabled = false;
            runStyle(!reduced.matches);
        } else if (m.type === 'frame') {
            stage.classList.add('on');
            slider.value = m.frame;
            read.textContent = `${m.t.toFixed(2)} s · frame ${m.frame} · ${m.ms.toFixed(1)} ms`;
        } else if (m.type === 'error') failedStyle();
    });
    function openStyle(index) {
        const [dir,name,look,shape,heavy] = STYLES[index];
        markViewer('#style/' + dir);
        offerLab(styleLab, dir);
        const max = heavy ? (innerWidth < 700 ? 420 : 640) : (innerWidth < 700 ? 640 : 960);
        $('#live-name').textContent = name;
        describe($('#live-look'), dir, look);
        $('#live-code').href = `${GH}/tree/main/styles/${dir}`;
        const film = catalogue.find(f => f[3].toLowerCase() === name.toLowerCase());
        related.hidden = !film;
        if (film) {
            related.innerHTML = icon('play') + 'Watch film';
            related.title = film[2];
            related.onclick = () => { live.close(); openFilm(film[0]); };
        }
        strip.replaceChildren();
        strip.hidden = true;
        slider.hidden = toggle.hidden = false;
        stage.className = shape === 'square' ? 'square' : '';
        stage.innerHTML = `<img src="media/styles/${dir}.jpg" alt="">`;
        read.textContent = heavy ? 'Compiling shaders…' : 'Loading the kit…';
        slider.value = 0;
        slider.disabled = toggle.disabled = true;
        const frame = document.createElement('iframe');
        active = {frame, index};
        frame.title = `${name} running live`;
        frame.src = `embed.html?scene=styles/${dir}/template.js&id=${dir}&max=${max}&after=loop`;
        frame.onerror = () => { if (frame === active?.frame) failedStyle(); };
        if (!live.open) live.showModal();
        stage.append(frame);
    }
    live.onclose = () => {
        clearViewer();
        active = null;
        stage.replaceChildren();
        strip.replaceChildren();
    };
    function step(dialog,direction) {
        if (dialog === live) openStyle((active.index + direction + STYLES.length) % STYLES.length);
        else {
            const i = queue.findIndex(f => f[0] === currentId);
            openFilm(queue[(i + direction + queue.length) % queue.length][0]);
        }
    }
    for (const dialog of [player, live]) {
        $('[data-close]',dialog).onclick = () => dialog.close();
        $('[data-prev]',dialog).onclick = () => step(dialog,-1);
        $('[data-next]',dialog).onclick = () => step(dialog,1);
        dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
    }
    const labPage = $('#lab-page'), defaultTitle = document.title;
    function visitFragment() {
        const isLab = /^#(labs$|lab\/)/.test(location.hash);
        const leavingLab = !labPage.hidden && !isLab;
        labPage.hidden = !isLab;
        $('#showcase').hidden = $('footer').hidden = isLab;
        $('.skip').onclick = isLab ? event => {
            event.preventDefault();
            labPage.querySelector('h1')?.focus();
        } : null;
        $('.skip').textContent = isLab ? 'Skip to lab' : 'Skip to films';
        const tab = $('#nav a[href="#labs"]');
        if (isLab) tab.setAttribute('aria-current', 'page');
        else tab.removeAttribute('aria-current');
        document.title = isLab ? 'Labs · Drawn by Code' : defaultTitle;
        Labs.visit(labPage, location.hash, openFilm);
        if (isLab) window.scrollTo({top: 0, behavior:'instant'});
        if (leavingLab) document.getElementById(location.hash.slice(1) || 'top')?.scrollIntoView({behavior:'instant'});
        const [kind, id] = location.hash.slice(1).split('/');
        if (kind === 'film' && [...catalogue, ...STUDIES].some(f => f[0] === id)) {
            if (live.open) live.close();
            openFilm(id);
        } else if (kind === 'style' && STYLES.some(s => s[0] === id)) {
            if (player.open) player.close();
            openStyle(STYLES.findIndex(s => s[0] === id));
        } else {
            if (live.open) live.close();
            if (player.open) player.close();
        }
    }
    addEventListener('hashchange', visitFragment);
    visitFragment();

    const menu = $('#menu'), nav = $('#nav');
    function showMenu(on) {
        nav.classList.toggle('open', on);
        menu.setAttribute('aria-expanded',on);
        menu.innerHTML = on ? icon('close') : '<svg><path d="M2 8h20M2 16h20"/></svg>';
    }
    document.addEventListener('click', e => {
        if (e.target.closest('#menu')) showMenu(!nav.classList.contains('open'));
        else if (nav.classList.contains('open')) showMenu(false);
        const card = e.target.closest('.card');
        if (card?.dataset.film) openFilm(card.dataset.film);
        if (card?.dataset.style) openStyle(Number(card.dataset.style));
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && nav.classList.contains('open')) {
            showMenu(false);
            menu.focus();
        }
    });
    $('#copy').onclick = async e => {
        const button = e.currentTarget;
        try {
            await navigator.clipboard.writeText($('#commands').textContent);
            button.textContent = 'Copied';
        } catch {
            const range = document.createRange();
            range.selectNodeContents($('#commands'));
            getSelection().removeAllRanges();
            getSelection().addRange(range);
            button.textContent = 'Text selected';
        }
        setTimeout(() => {button.textContent = 'Copy commands';},2200);
    };

    // A twelve-second loop. Stop the clock off screen, in background tabs
    // and during playback. Scrubbing always leaves the chosen frame paused.
    const sky = $('#sky'), swim = $('#swim'), clock = $('#clock');
    const controls = $('#controls'), speed = $('#speed'), orbits = $('#orbits');
    const palette = {Vermilion:'#ff5739', Marigold:'#f2b34f', Azure:'#508ada', Mint:'#78ceae'};
    const settings = {sun:palette.Vermilion, orbits:true};
    const fps = 24, frames = 12 * fps;
    let playing = !reduced.matches, inView = true, elapsed = 0, last = 0, request;
    let x = 0, y = 0, dx = 0, dy = 0;
    // Limit the backing store on small screens. All plates share the same scale.
    if (innerWidth <= 760) {
        sky.width = 1000;
        sky.height = 720;
    }
    const draw = pelagic(sky);
    function paint() {
        const frame = Math.floor(elapsed * fps);
        clock.value = frame;
        clock.parentElement.style.setProperty('--pos', 100 * frame / (frames - 1) + '%');
        $('#time').textContent = `00:${pad(Math.floor(elapsed))}:${pad(frame % fps)}`;
        draw(frame / fps,x,y,settings);
    }
    function tick(now) {
        const previousFrame = Math.floor(elapsed * fps);
        if (last) elapsed = (elapsed + (now - last) / 1000 * Number(speed.value)) % 12;
        last = now;
        if (previousFrame !== Math.floor(elapsed * fps)) {
            x += (dx-x) * .1;
            y += (dy-y) * .1;
            paint();
        }
        request = requestAnimationFrame(tick);
    }
    function sync() {
        cancelAnimationFrame(request);
        last = 0;
        if (playing && inView && labPage.hidden && !document.hidden && !player.open && !live.open) request = requestAnimationFrame(tick);
        setToggle(swim,playing,'animation');
    }
    new IntersectionObserver(([entry]) => {inView=entry.isIntersecting;sync();}).observe(sky);
    const observer = new MutationObserver(sync);
    observer.observe(labPage,{attributes:true,attributeFilter:['hidden']});
    for (const dialog of [player, live]) observer.observe(dialog,{attributes:true,attributeFilter:['open']});
    document.addEventListener('visibilitychange',sync);
    reduced.onchange = () => { playing = !reduced.matches; sync(); };
    swim.onclick = () => { playing = !playing; sync(); };
    clock.oninput = () => {
        playing = false;
        elapsed = Number(clock.value) / fps;
        sync();
        paint();
    };
    sky.onpointermove = e => {
        if (e.pointerType === 'touch' || reduced.matches) return;
        dx = e.offsetX / sky.clientWidth * 2 - 1;
        dy = e.offsetY / sky.clientHeight * 2 - 1;
    };
    sky.onpointerleave = () => { dx = dy = 0; };
    function placeControls() {
        const rect = $('#tune-btn').getBoundingClientRect();
        controls.style.left = Math.max(12, Math.min(rect.right - controls.offsetWidth, innerWidth - controls.offsetWidth - 12)) + 'px';
        controls.style.top = Math.max(12,Math.min(innerHeight - controls.offsetHeight - 12,rect.top - controls.offsetHeight - 8)) + 'px';
    }
    controls.ontoggle = () => {
        if (controls.matches(':popover-open')) {
            placeControls();
            addEventListener('resize',placeControls);
            addEventListener('scroll',placeControls);
        } else {
            removeEventListener('resize',placeControls);
            removeEventListener('scroll',placeControls);
        }
    };
    function changeSun(color) {
        settings.sun = color;
        for (const b of $('#colors').children) b.setAttribute('aria-pressed', b.dataset.color === color);
        paint();
    }
    for (const [name,color] of Object.entries(palette)) {
        const b = document.createElement('button');
        b.style.setProperty('--swatch',color);
        b.dataset.color = color;
        b.title = name;
        b.setAttribute('aria-label',name+' sun');
        b.onclick = () => changeSun(color);
        $('#colors').append(b);
    }
    speed.oninput = () => {$('#rate').value = speed.value+'×';};
    orbits.onchange = () => {settings.orbits = orbits.checked;paint();};
    $('#reset').onclick = () => {
        speed.value = 1;
        speed.oninput();
        orbits.checked = settings.orbits = true;
        changeSun(palette.Vermilion);
    };
    changeSun(settings.sun);
    sync();
})();
