// The page owns navigation, input, timing and cleanup. Each experiment owns its renderer.
const asset = path => new URL(path, import.meta.url).href;
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>';
const modes = ['grid', 'list'];
let layout = 'grid';

function focusTitle(root) {
    root.querySelector('h1').focus({preventScroll:true});
}

export function gallery(root, families, route) {
    root.innerHTML = `<div class="section-head">
        <h1 tabindex="-1">Labs<span>.</span></h1>
        <div class="layout" role="group" aria-label="Lab layout">
            ${modes.map(mode => `<button type="button" class="icon" data-mode="${mode}" aria-label="${mode} view">${icon(mode)}</button>`).join('')}
        </div></div>
        <div class="lab-grid">${families.map(f => `<a class="card" href="${route(f)}">
          <span class="art"><img width="960" height="540" loading="lazy" decoding="async" src="${asset(f.id + '/cover.webp')}" alt=""></span>
          <span class="caption"><strong>${f.name}</strong><span class="meta">${f.description}</span></span>
          ${arrow}</a>`).join('')}</div>`;
    function arrange(mode) {
        layout = mode;
        root.querySelector('.lab-grid').classList.toggle('lab-list', mode === 'list');
        for (const b of root.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === mode);
    }
    for (const b of root.querySelectorAll('[data-mode]')) b.onclick = () => arrange(b.dataset.mode);
    arrange(layout);
    focusTitle(root);
}

export const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
export function gpu(canvas) {
    const gl = canvas.getContext('webgl2', {alpha:false, antialias:false, preserveDrawingBuffer:true, powerPreference:'high-performance'});
    const ext = gl?.getExtension('WEBGL_debug_renderer_info');
    const software = ext && /swiftshader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL));
    return {gl, software};
}

export async function open({root, family, experiment, params, route, watch, signal}) {
    const find = sel => root.querySelector(sel);
    const path = route(family, experiment);
    const prefix = family.id + '/' + experiment.id;
    const time = params.get('at');
    const elapsed = clamp(Number(params.get('elapsed')) || 0, 0, 86400);
    const at = time && Number(time) >= experiment.times?.[0] && Number(time) < experiment.times?.[1] ? Number(time) : null;
    document.title = experiment.title + ' · ' + family.name + ' · Drawn by Code';
    root.innerHTML = `<div class="lab-tools">
        <a class="text-btn" href="#labs">${arrow}All labs</a>
        <button class="text-btn" id="lab-watch">${icon('play')}Watch film</button>
        <button class="text-btn" id="lab-share" aria-live="polite">Copy link</button>
      </div>
      <div class="bench">
        <div class="instrument">
          <div class="lab-stage">
            <img class="lab-poster" src="${asset(family.id + '/cover.webp')}" alt="">
            <canvas hidden role="img" aria-label="${experiment.title}"></canvas>
            <span class="loading" role="status">Loading ${family.name}…</span>
          </div>
          <div class="lab-hint"></div>
        </div>
        <div class="lab-panel">
          <div class="lab-name">${family.name}</div>
          <h1 tabindex="-1">${experiment.title}</h1>
          ${family.experiments.length > 1 ? `<div class="lab-switch">${family.experiments.filter(e=>e!==experiment).map(e => `<a href="${route(family,e)}">${e.title}${arrow}</a>`).join('')}</div>` : ''}
          <div class="lab-inputs" hidden>
            <div class="presets" role="group" aria-label="View"></div>
            <div class="lab-basic"></div>
            <details class="lab-more" hidden><summary>Fine-tune</summary></details>
            <div class="row lab-actions">
              <button class="text-btn" id="lab-play"></button>
              <button class="text-btn" id="lab-reset">Reset view</button>
            </div>
          </div>
        </div>
      </div>
      <div class="lab-end"><p></p><a class="text-btn" href="https://github.com/illodev/drawn-by-code/tree/main/labs/${family.id}">${icon('code')}Source</a></div>`;
    focusTitle(root);
    const share = find('#lab-share'), play = find('#lab-play'), canvas = find('canvas');
    const stage = find('.lab-stage'), poster = find('.lab-poster'), hint = find('.lab-hint');
    const more = find('.lab-more'), loader = find('.loading');
    find('#lab-watch').onclick = () => {
        if (scene && !share.disabled) updateUrl();
        watch(family.film);
    };
    share.disabled = true;

    let raf, last, visible = true, scene, debounce, message;
    const observer = new MutationObserver(sync);
    const resize = new ResizeObserver(sync);
    const inView = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    signal.addEventListener('abort', () => {
        cancelAnimationFrame(raf);
        clearTimeout(debounce);
        clearTimeout(message);
        observer.disconnect();
        resize.disconnect();
        inView.disconnect();
        scene?.dispose?.();
    }, {once:true});

    const module = await import('./' + prefix + '.js');
    if (signal.aborted) return;
    scene = await module.create({canvas, poster, at, elapsed, signal});
    if (signal.aborted) { scene?.dispose?.(); return; }
    const {ranges = [], views = [], still = false} = scene;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const initial = {view:views[0]?.[0], motion:!still && !reduced.matches && at === null};
    for (const field of ranges) initial[field.key] = field.value;
    const state = {...initial};
    if (views.some(([key]) => params.get('view') === key)) state.view = params.get('view');
    scene.select?.(state, params);
    if (!still && params.has('motion')) state.motion = params.get('motion') === '1' && !reduced.matches;
    for (const f of ranges) {
        const val = params.get(f.key);
        if (val && Number.isFinite(+val)) state[f.key] = clamp(Math.round(+val), f.min, f.max);
    }
    scene.normalize?.(state);
    find('.lab-end p').innerHTML = scene.credit;
    hint.textContent = scene.hint;
    find('.lab-inputs').hidden = false;
    loader.hidden = true;
    share.disabled = false;
    canvas.hidden = still;
    poster.hidden = !still;
    play.hidden = still;
    stage.classList.toggle('movable', !!scene.drag);
    if (at !== null && !still) stage.classList.add('from-film');

    const choices = views.map(([key, title]) => {
        const btn = document.createElement('button');
        btn.textContent = title;
        btn.onclick = () => {
            state.view = key;
            scene.select?.(state);
            refresh();
        };
        find('.presets').append(btn);
        return btn;
    });
    const sliders = ranges.map(f => {
        const label = document.createElement('label');
        label.htmlFor = 'lab-' + f.key;
        label.innerHTML = `<span>${f.label}</span><output for="lab-${f.key}"></output>
            <input id="lab-${f.key}" type="range" min="${f.min}" max="${f.max}" step="1">`;
        const input = label.querySelector('input'), output = label.querySelector('output');
        input.setAttribute('aria-label', f.label);
        output.setAttribute('aria-live', 'off');
        input.oninput = () => {
            state[f.key] = input.valueAsNumber;
            scene.change?.(state, f.key);
            refresh();
        };
        (f.fine ? more : find('.lab-basic')).append(label);
        return () => {
            label.hidden = !!f.when && !f.when(state);
            if (input.valueAsNumber !== Math.round(state[f.key])) input.value = Math.round(state[f.key]);
            const text = f.format ? f.format(state[f.key]) : Math.round(state[f.key]) + f.unit;
            output.textContent = text;
            input.setAttribute('aria-valuetext', text);
            return f.fine && !label.hidden;
        };
    });
    const timeline = ranges.findIndex(f => f.key === scene.timeline);
    function updateUrl() {
        if (signal.aborted || location.hash.split('?')[0] !== path) return;
        const query = new URLSearchParams();
        if (at !== null) query.set('at', at);
        if (!state.motion && scene.clock?.()) query.set('elapsed', +scene.clock().toFixed(4));
        if (state.view) query.set('view', state.view);
        for (const f of ranges) query.set(f.key, Math.round(state[f.key]));
        if (!still) query.set('motion', Number(state.motion));
        history.replaceState(history.state, '', path + '?' + query);
    }
    function refresh(save = true) {
        choices.forEach((b,i) => b.setAttribute('aria-pressed', views[i][0] === state.view));
        more.hidden = !sliders.map(set => set()).some(Boolean);
        play.innerHTML = icon(state.motion ? 'pause' : 'play') + (state.motion ? 'Pause ' : 'Play ') + scene.action;
        if (save) {
            clearTimeout(debounce);
            debounce = setTimeout(updateUrl, 120);
        }
        sync();
    }
    function tick(now) {
        if (signal.aborted || !visible || document.hidden || document.querySelector('dialog[open]')) return;
        if (!last || !state.motion || now - last >= 32) {
            scene.draw(state, state.motion && last ? Math.min(.2, (now - last) / 1000) : 0);
            if (timeline >= 0 && state.motion) sliders[timeline]();
            last = now;
        }
        if (state.motion) raf = requestAnimationFrame(tick);
    }
    function sync() {
        cancelAnimationFrame(raf);
        last = 0;
        if (!signal.aborted && visible) raf = requestAnimationFrame(tick);
    }
    play.onclick = () => { state.motion = !state.motion; refresh(); };
    find('#lab-reset').onclick = () => {
        Object.assign(state, initial);
        scene.reset?.();
        scene.select?.(state);
        refresh();
    };
    share.onclick = async () => {
        updateUrl();
        try {
            await navigator.clipboard.writeText(location.href);
            share.textContent = 'Copied';
            clearTimeout(message);
            message = setTimeout(() => { share.textContent = 'Copy link'; }, 1800);
        } catch { window.prompt('Copy this link', location.href); }
    };
    if (scene.drag) {
        let start;
        canvas.onpointerdown = e => {
            if (!e.isPrimary || e.button !== 0) return;
            canvas.setPointerCapture(e.pointerId);
            start = {x:e.clientX, y:e.clientY, state:{...state}};
        };
        canvas.onpointermove = e => {
            if (!canvas.hasPointerCapture(e.pointerId) || !start) return;
            const size = canvas.clientHeight;
            scene.drag(state, start.state, (e.clientX-start.x)/size, (e.clientY-start.y)/size);
            refresh();
        };
        canvas.onlostpointercapture = () => { start = null; updateUrl(); };
    }
    if (!still) canvas.addEventListener('webglcontextlost', () => {
        visible = false;
        hint.textContent = 'Graphics paused. Reload to reconnect to the graphics processor.';
    }, {signal});
    for (const dialog of document.querySelectorAll('dialog')) observer.observe(dialog, {attributes:true, attributeFilter:['open']});
    resize.observe(stage);
    inView.observe(stage);
    document.addEventListener('visibilitychange', sync, {signal});
    reduced.addEventListener('change', () => { if (reduced.matches) { state.motion = false; refresh(); } }, {signal});
    refresh(false);
}
