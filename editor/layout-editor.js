/* Layout editor for the landing page banner.
   Every photo and text block inside #banner (not the starfield background) can be dragged,
   resized and rotated; photos can be duplicated; text blocks can get a border.
   Positions are stored as percentages of the banner so they can be coded into index.html. */
window.addEventListener('load', function () { setTimeout(init, 300); });
function init() {
	var STORAGE_KEY = 'tatum-layout-editor-v1';
	var SAVED_LINK = { leftPct: 40.1, topPct: 74.81, widthPct: 19.81, fontSizePx: 14.4 };
	var banner = document.getElementById('banner');
	if (!banner) return;

	var imgs = Array.prototype.slice.call(banner.querySelectorAll('img'));
	var texts = Array.prototype.slice.call(banner.querySelectorAll('.content header h2, .content header p, .constellation-link'));
	var names = { 'maile-top': 'Maile (top)', 'maile-bottom': 'Maile (bottom)', 'bio-pic': 'bio_pic2' };
	function nameFor(el) {
		if (el.classList.contains('constellation-link')) return 'Constellation link';
		if (el.tagName === 'H2') return 'Name';
		if (el.tagName === 'P') return 'Bio text';
		for (var k in names) if (el.classList.contains(k)) return names[k];
		return el.getAttribute('src').split('/').pop();
	}
	var els = imgs.concat(texts);
	// Text leaves its original CSS context when moved, so freeze how it looks now.
	var TEXT_PROPS = ['fontSize', 'fontFamily', 'fontWeight', 'lineHeight', 'letterSpacing', 'color', 'textTransform', 'textAlign'];
	var textStyles = texts.map(function (t) {
		var cs = getComputedStyle(t), o = {};
		TEXT_PROPS.forEach(function (k) { o[k] = cs[k]; });
		return o;
	});

	function bw() { return banner.clientWidth; }
	function bh() { return banner.clientHeight; }

	// 1. Measure where everything renders now, before taking anything out of the flow.
	var bRect = banner.getBoundingClientRect();
	var measured = els.map(function (el) {
		var r = el.getBoundingClientRect();
		return { left: r.left - bRect.left, top: r.top - bRect.top, width: r.width, height: r.height };
	});

	// 2. Wrap each element in an editable box attached directly to #banner.
	var items = [];
	var defaultBorder = { on: false, width: 2, color: '#ffffff', radius: 8, padding: 16 };

	function makeItem(el, key, geom, z, extra) {
		var isText = el.tagName !== 'IMG';
		var box = document.createElement('div');
		box.className = 'le-item' + (isText ? ' le-text' : '');
		box.dataset.key = key;
		el.removeAttribute('style');
		el.style.margin = '0';
		el.style.width = '100%';
		if (isText) {
			TEXT_PROPS.forEach(function (k) { el.style[k] = extra.textStyle[k]; });
			el.style.maxWidth = 'none';
			el.style.boxSizing = 'border-box';
		}
		box.appendChild(el);
		['nw', 'ne', 'sw', 'se'].forEach(function (c) {
			var h = document.createElement('div');
			h.className = 'le-handle ' + c;
			h.dataset.corner = c;
			box.appendChild(h);
		});
		var rot = document.createElement('div');
		rot.className = 'le-rot';
		rot.dataset.rotate = '1';
		rot.title = 'Drag to rotate (Shift snaps to 15°)';
		box.appendChild(rot);
		var label = document.createElement('div');
		label.className = 'le-label';
		label.textContent = key;
		box.appendChild(label);
		banner.appendChild(box);
		var it = {
			box: box, img: el, isText: isText, key: key,
			x: geom.x, y: geom.y, w: geom.w, h: geom.h, rot: extra.rot || 0, z: z,
			ratio: (!isText && el.naturalWidth && el.naturalHeight) ? el.naturalWidth / el.naturalHeight : geom.w / (geom.h || 1),
			font: isText ? (extra.font || parseFloat(extra.textStyle.fontSize)) : null,
			border: isText ? Object.assign({}, defaultBorder, extra.border || {}) : null,
			duplicateOf: extra.duplicateOf || null,
			circle: !!extra.circle,
			textStyle: extra.textStyle || null
		};
		it.initial = { x: it.x, y: it.y, w: it.w, h: it.h, z: it.z, font: it.font, rot: it.rot, circle: it.circle,
			border: it.border && Object.assign({}, it.border) };
		bindEvents(it);
		items.push(it);
		return it;
	}

	function apply(it) {
		it.box.style.left = it.x + 'px';
		it.box.style.top = it.y + 'px';
		it.box.style.width = it.w + 'px';
		it.box.style.zIndex = it.z;
		it.box.style.transform = it.rot ? 'rotate(' + it.rot + 'deg)' : '';
		if (it.isText) {
			var b = it.border;
			it.img.style.fontSize = it.font + 'px';
			it.img.style.border = b.on ? b.width + 'px solid ' + b.color : 'none';
			it.img.style.borderRadius = b.on ? b.radius + 'px' : '0';
			it.img.style.padding = b.on ? b.padding + 'px' : '0';
			it.box.style.height = 'auto';
			it.h = it.box.offsetHeight;
		} else {
			if (it.circle) it.h = it.w;
			it.box.style.height = it.h + 'px';
			it.box.classList.toggle('le-circle', it.circle);
			it.img.style.objectFit = it.circle ? 'cover' : '';
			it.img.style.borderRadius = it.circle ? '50%' : '';
		}
	}

	// 3. Selection, drag, resize and rotate.
	var selected = null;
	var action = null;
	function select(it) {
		items.forEach(function (o) { o.box.classList.toggle('le-selected', o === it); });
		selected = it;
		readout();
	}

	function bindEvents(it) {
		it.box.addEventListener('pointerdown', function (e) {
			if (e.button !== 0) return;
			e.preventDefault();
			e.stopPropagation();
			select(it);
			it.box.setPointerCapture(e.pointerId);
			var r = it.box.getBoundingClientRect();
			action = { it: it, corner: e.target.dataset.corner || null, rotate: !!e.target.dataset.rotate,
				sx: e.clientX, sy: e.clientY, x: it.x, y: it.y, w: it.w, h: it.h,
				cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
			it.box.classList.add('le-dragging');
		});
		it.box.addEventListener('pointermove', function (e) {
			if (!action || action.it !== it) return;
			var dx = e.clientX - action.sx, dy = e.clientY - action.sy;
			if (action.rotate) {
				var deg = Math.atan2(e.clientY - action.cy, e.clientX - action.cx) * 180 / Math.PI + 90;
				if (e.shiftKey) deg = Math.round(deg / 15) * 15;
				deg = Math.round(deg);
				if (deg > 180) deg -= 360;
				it.rot = deg;
			} else if (!action.corner) {
				it.x = action.x + dx; it.y = action.y + dy;
			} else {
				var c = action.corner, free = e.shiftKey;
				var w = action.w + (c.indexOf('e') >= 0 ? dx : -dx);
				var h = action.h + (c.indexOf('s') >= 0 ? dy : -dy);
				w = Math.max(30, w); h = Math.max(20, h);
				if (it.isText) h = action.h;
				else if (!free) h = w / (action.w / action.h);
				it.w = w; it.h = h;
				it.x = c.indexOf('w') >= 0 ? action.x + (action.w - w) : action.x;
				it.y = (c.indexOf('n') >= 0 && !it.isText) ? action.y + (action.h - h) : action.y;
			}
			apply(it); readout();
		});
		function end() {
			if (!action || action.it !== it) return;
			action = null;
			it.box.classList.remove('le-dragging');
			save();
		}
		it.box.addEventListener('pointerup', end);
		it.box.addEventListener('pointercancel', end);
	}

	els.forEach(function (el, i) {
		var isText = el.tagName !== 'IMG';
		var m = measured[i];
		makeItem(el, nameFor(el), { x: m.left, y: m.top, w: m.width, h: m.height }, 30 + i,
			{ textStyle: isText ? textStyles[i - imgs.length] : null });
	});

	// Once photos leave the flow the banner shrinks; pull anything left below it back into view.
	items.forEach(function (it) {
		if (it.key === 'Constellation link') {
			// Saved position for the constellation link (Reset keeps it here).
			it.x = SAVED_LINK.leftPct / 100 * bw(); it.y = SAVED_LINK.topPct / 100 * bh();
			it.w = SAVED_LINK.widthPct / 100 * bw(); it.font = SAVED_LINK.fontSizePx;
			it.initial.x = it.x; it.initial.y = it.y; it.initial.w = it.w; it.initial.font = it.font;
		} else if (!it.isText && it.y > bh() - 60) {
			it.y = Math.max(0, (bh() - it.h) / 2);
			it.x = Math.max(16, bw() * 0.04);
			it.initial.x = it.x; it.initial.y = it.y;
		}
	});
	var originals = items.slice();

	function findItem(key) { for (var i = 0; i < items.length; i++) if (items[i].key === key) return items[i]; return null; }
	function uniqueKey(base) {
		var n = 1, k;
		do { k = base + ' copy ' + n++; } while (findItem(k));
		return k;
	}
	function duplicate(src, key, geom) {
		var el = src.img.cloneNode(true);
		var it = makeItem(el, key || uniqueKey(src.key),
			geom || { x: src.x + 24, y: src.y + 24, w: src.w, h: src.h },
			Math.max.apply(null, items.map(function (o) { return o.z; })) + 1,
			{ duplicateOf: src.key, circle: src.circle, rot: src.rot, textStyle: src.textStyle, font: src.font, border: src.border });
		it.ratio = src.ratio;
		return it;
	}
	var deletedOriginals = [];   // originals the user deleted (copies just disappear)
	var undoStack = [];
	function removeItem(it, remember) {
		it.box.remove();
		items.splice(items.indexOf(it), 1);
		if (originals.indexOf(it) >= 0 && deletedOriginals.indexOf(it) < 0) deletedOriginals.push(it);
		if (remember) undoStack.push(it);
		if (selected === it) select(null);
	}
	function restoreItem(it) {
		banner.appendChild(it.box);
		if (items.indexOf(it) < 0) items.push(it);
		var i = deletedOriginals.indexOf(it);
		if (i >= 0) deletedOriginals.splice(i, 1);
		apply(it);
	}

	// Restore a saved layout (stored as % of the banner so it survives window resizes).
	try {
		var saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
		if (saved) Object.keys(saved).forEach(function (key) {
			var s = saved[key];
			var it = findItem(key);
			if (s.deleted) { if (it) removeItem(it); return; }
			if (!it && s.duplicateOf && findItem(s.duplicateOf)) it = duplicate(findItem(s.duplicateOf), key);
			if (!it) return;
			it.x = s.leftPct / 100 * bw(); it.y = s.topPct / 100 * bh();
			it.w = s.widthPct / 100 * bw(); it.h = s.heightPct / 100 * bh();
			it.z = s.z;
			it.rot = s.rotateDeg || 0;
			if (!it.isText) it.circle = !!s.circle;
			if (it.isText && s.fontSizePx) it.font = s.fontSizePx;
			if (it.isText && s.border) it.border = Object.assign({}, defaultBorder, s.border);
		});
	} catch (e) {}
	items.forEach(apply);

	function snapshot() {
		var out = {};
		deletedOriginals.forEach(function (it) { out[it.key] = { deleted: true }; });
		items.forEach(function (it) {
			out[it.key] = {
				src: it.isText ? undefined : it.img.getAttribute('src'),
				text: it.isText ? it.img.tagName.toLowerCase() : undefined,
				duplicateOf: it.duplicateOf || undefined,
				flipped: it.img.classList.contains('maile-bottom') || undefined,
				fontSizePx: it.isText ? +it.font.toFixed(1) : undefined,
				border: it.isText ? Object.assign({}, it.border) : undefined,
				leftPct: +(it.x / bw() * 100).toFixed(2),
				topPct: +(it.y / bh() * 100).toFixed(2),
				widthPct: +(it.w / bw() * 100).toFixed(2),
				heightPct: +(it.h / bh() * 100).toFixed(2),
				rotateDeg: it.rot,
				circle: it.isText ? undefined : it.circle,
				px: { left: Math.round(it.x), top: Math.round(it.y), width: Math.round(it.w), height: Math.round(it.h) },
				aspectLocked: it.isText ? undefined : Math.abs(it.w / it.h - it.ratio) < 0.02,
				z: it.z
			};
		});
		return out;
	}
	function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot())); }

	// Keep percentages stable when the window is resized.
	var lastW = bw(), lastH = bh();
	window.addEventListener('resize', function () {
		var sx = bw() / lastW, sy = bh() / lastH;
		items.forEach(function (it) { it.x *= sx; it.y *= sy; it.w *= sx; it.h *= sy; apply(it); });
		lastW = bw(); lastH = bh();
	});

	document.addEventListener('pointerdown', function (e) {
		if (!e.target.closest('.le-item') && !e.target.closest('#le-panel')) select(null);
	});

	// Keyboard: arrows nudge (Shift = 10px), Cmd/Ctrl+D duplicates, Delete removes a copy, Esc deselects.
	document.addEventListener('keydown', function (e) {
		if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === 'z' && undoStack.length &&
			!e.target.isContentEditable && !(e.target.closest && e.target.closest('input'))) { e.preventDefault(); doUndo(); return; }
		if (!selected || e.target.isContentEditable || (e.target.closest && e.target.closest('#le-panel input'))) return;
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'd') { e.preventDefault(); doDuplicate(); return; }
		if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); doDelete(); return; }
		var step = e.shiftKey ? 10 : 1, d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
		if (!d) { if (e.key === 'Escape') select(null); return; }
		e.preventDefault();
		selected.x += d[0]; selected.y += d[1];
		apply(selected); readout(); save();
	});

	// Stop the theme's banner link / scroll behaviours from hijacking drags.
	banner.addEventListener('dragstart', function (e) { e.preventDefault(); });

	// 4. Control panel.
	var panel = document.createElement('div');
	panel.id = 'le-panel';
	panel.innerHTML =
		'<h3>Layout editor ▾</h3>' +
		'<p>Drag to move. Tick Circle to crop a photo round. Delete removes the selected item (⌘Z undoes). Corner dots resize (Shift stretches photos freely; on text they set line width). ' +
		'The top dot rotates (Shift snaps to 15°). Arrow keys nudge, ⌘D duplicates.</p>' +
		'<div id="le-readout">Click a photo or text to select it.</div>' +
		'<div class="le-row le-sel">' +
			'<button id="le-front">Bring forward</button>' +
			'<button id="le-back">Send back</button>' +
			'<button id="le-dup">Duplicate</button>' +
			'<button id="le-del">Delete</button>' +
		'</div>' +
		'<div class="le-row le-sel">' +
			'<label class="le-field">Rotate <input id="le-rot" type="number" step="1" min="-180" max="180">°</label>' +
			'<button id="le-rot0">Straighten</button>' +
			'<button id="le-ratio" class="le-img-only">Fix proportions</button>' +
			'<label class="le-field le-img-only"><input id="le-circle" type="checkbox"> Circle</label>' +
		'</div>' +
		'<div class="le-row le-sel le-text-only">' +
			'<button id="le-smaller">A−</button>' +
			'<button id="le-bigger">A+</button>' +
			'<label class="le-field"><input id="le-b-on" type="checkbox"> Border</label>' +
		'</div>' +
		'<div class="le-row le-sel le-link-only">' +
			'<button id="le-blurb">Edit blurb</button>' +
		'</div>' +
		'<div class="le-row le-sel le-text-only le-border-only">' +
			'<label class="le-field">Width <input id="le-b-w" type="number" min="1" max="20" step="1"></label>' +
			'<label class="le-field">Color <input id="le-b-c" type="color"></label>' +
			'<label class="le-field">Corners <input id="le-b-r" type="number" min="0" max="80" step="1"></label>' +
			'<label class="le-field">Padding <input id="le-b-p" type="number" min="0" max="80" step="1"></label>' +
		'</div>' +
		'<div class="le-row">' +
			'<button id="le-copy" class="le-primary">Copy layout</button>' +
			'<button id="le-undo" disabled>Undo delete</button>' +
			'<button id="le-reset">Reset</button>' +
		'</div>';
	document.body.appendChild(panel);
	var toast = document.createElement('div');
	toast.id = 'le-toast';
	document.body.appendChild(toast);
	function flash(msg) {
		toast.textContent = msg; toast.classList.add('show');
		clearTimeout(flash.t); flash.t = setTimeout(function () { toast.classList.remove('show'); }, 1800);
	}
	function $(id) { return document.getElementById(id); }

	function readout() {
		panel.classList.toggle('le-has-sel', !!selected);
		$('le-undo').disabled = !undoStack.length;
		panel.classList.toggle('le-sel-text', !!(selected && selected.isText));
		panel.classList.toggle('le-sel-link', !!(selected && selected.img.classList.contains('constellation-link')));
		panel.classList.toggle('le-sel-border', !!(selected && selected.isText && selected.border.on));
		var el = $('le-readout');
		if (!el) return;
		if (!selected) { el.textContent = 'Click a photo or text to select it.'; return; }
		var s = selected;
		if (document.activeElement !== $('le-rot')) $('le-rot').value = s.rot;
		$('le-circle').checked = !s.isText && s.circle;
		$('le-ratio').disabled = !s.isText && s.circle;
		if (s.isText) {
			$('le-b-on').checked = s.border.on;
			$('le-b-w').value = s.border.width;
			$('le-b-c').value = s.border.color;
			$('le-b-r').value = s.border.radius;
			$('le-b-p').value = s.border.padding;
		}
		el.innerHTML = '<b>' + s.key + '</b><br>x ' + Math.round(s.x) + ', y ' + Math.round(s.y) +
			' · ' + Math.round(s.w) + ' × ' + Math.round(s.h) + ' px · ' + s.rot + '°' +
			(s.isText ? ' · font ' + s.font.toFixed(1) + 'px' : '');
	}
	readout();

	function doDuplicate() {
		if (!selected) return;
		var it = duplicate(selected);
		apply(it); select(it); save();
		flash('Duplicated ' + selected.duplicateOf);
	}
	function doDelete() {
		if (!selected) return;
		var key = selected.key;
		removeItem(selected, true); save(); readout();
		flash('Deleted ' + key + ' — ⌘Z or Undo delete brings it back');
	}
	function doUndo() {
		var it = undoStack.pop();
		if (!it) return;
		restoreItem(it); select(it); save();
	}

	panel.querySelector('h3').addEventListener('click', function () {
		panel.classList.toggle('le-min');
		this.textContent = panel.classList.contains('le-min') ? 'Layout editor ▸' : 'Layout editor ▾';
	});
	$('le-front').onclick = function () {
		var max = Math.max.apply(null, items.map(function (o) { return o.z; }));
		selected.z = max + 1; apply(selected); save();
	};
	$('le-back').onclick = function () {
		var min = Math.min.apply(null, items.map(function (o) { return o.z; }));
		selected.z = Math.max(2, min - 1); apply(selected); save();
	};
	$('le-dup').onclick = doDuplicate;
	$('le-del').onclick = doDelete;
	$('le-undo').onclick = doUndo;
	$('le-rot').oninput = function () {
		var v = parseFloat(this.value);
		if (isNaN(v)) return;
		selected.rot = Math.max(-180, Math.min(180, v)); apply(selected); readout(); save();
	};
	$('le-circle').addEventListener('input', function () {
		if (!selected || selected.isText) return;
		selected.circle = this.checked;
		if (!selected.circle) selected.h = selected.w / selected.ratio;
		apply(selected); readout(); save();
	});
	$('le-rot0').onclick = function () { selected.rot = 0; apply(selected); readout(); save(); };
	$('le-ratio').onclick = function () {
		if (selected.circle) return;
		selected.h = selected.w / selected.ratio; apply(selected); readout(); save();
	};
	function resizeFont(f) { selected.font = Math.max(8, Math.round(selected.font * f * 10) / 10); apply(selected); readout(); save(); }
	$('le-smaller').onclick = function () { resizeFont(1 / 1.08); };
	$('le-bigger').onclick = function () { resizeFont(1.08); };
	function borderInput(id, prop, parse) {
		$(id).addEventListener('input', function () {
			if (!selected || !selected.isText) return;
			var v = parse(this);
			if (v === null) return;
			selected.border[prop] = v; apply(selected); readout(); save();
		});
	}
	borderInput('le-b-on', 'on', function (el) { return el.checked; });
	borderInput('le-b-w', 'width', function (el) { var v = parseFloat(el.value); return isNaN(v) ? null : v; });
	borderInput('le-b-c', 'color', function (el) { return el.value; });
	borderInput('le-b-r', 'radius', function (el) { var v = parseFloat(el.value); return isNaN(v) ? null : v; });
	borderInput('le-b-p', 'padding', function (el) { var v = parseFloat(el.value); return isNaN(v) ? null : v; });

	// Two-click confirm inside the panel (native confirm() pop-ups don't show in every browser view).
	var resetArmed = null;
	$('le-reset').title = 'Puts everything back where it started, brings back deleted items and removes copies. The constellation link and blurb keep their saved versions.';
	$('le-reset').onclick = function () {
		var btn = this;
		if (!resetArmed) {
			btn.textContent = 'Click again to reset';
			btn.classList.add('le-danger');
			resetArmed = setTimeout(function () { resetArmed = null; btn.textContent = 'Reset'; btn.classList.remove('le-danger'); }, 4000);
			return;
		}
		clearTimeout(resetArmed); resetArmed = null;
		btn.textContent = 'Reset'; btn.classList.remove('le-danger');
		flash('Layout reset');
		items.slice().forEach(function (it) { if (originals.indexOf(it) < 0) removeItem(it); });
		deletedOriginals.slice().forEach(restoreItem);
		deletedOriginals = []; undoStack = [];
		items.forEach(function (it) {
			var i0 = it.initial;
			it.x = i0.x; it.y = i0.y; it.w = i0.w; it.h = i0.h; it.z = i0.z; it.font = i0.font; it.rot = i0.rot; it.circle = i0.circle;
			if (it.isText) it.border = Object.assign({}, i0.border);
			apply(it);
		});
		localStorage.removeItem(STORAGE_KEY); readout();
	};
	function layout() {
		return { viewport: { width: window.innerWidth, height: window.innerHeight }, banner: { width: bw(), height: bh() },
			background: getComputedStyle(document.getElementById('hero-background')).backgroundImage.replace(/^.*\/(images\/[^"')]+).*$/, '$1'),
			constellationBlurb: blurb(), items: snapshot() };
	}
	$('le-copy').onclick = function () {
		var text = JSON.stringify(layout(), null, 2);
		function done() { flash('Layout copied — paste it to Claude'); }
		if (navigator.clipboard && navigator.clipboard.writeText) {
			navigator.clipboard.writeText(text).then(done, function () { fallback(text); });
		} else fallback(text);
		function fallback(t) {
			var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta);
			ta.select(); try { document.execCommand('copy'); done(); } catch (e) { prompt('Copy this layout:', t); }
			ta.remove();
		}
	};
	// 5. "About this constellation" popup: editable title and blurb, saved with the layout.
	var BLURB_KEY = 'tatum-layout-editor-blurb-v1';
	var popup = document.getElementById('constellation-popup');
	var pTitle = document.getElementById('constellation-title');
	var pText = document.getElementById('constellation-text');
	function blurb() { return popup ? { title: pTitle.innerText.trim(), text: pText.innerText.trim() } : null; }
	if (popup) {
		try {
			var sb = JSON.parse(localStorage.getItem(BLURB_KEY) || 'null');
			if (sb) { pTitle.textContent = sb.title; pText.textContent = sb.text; }
		} catch (e) {}
		[pTitle, pText].forEach(function (el) {
			el.contentEditable = 'true';
			el.spellcheck = true;
			el.classList.add('le-editable');
			el.addEventListener('input', function () { localStorage.setItem(BLURB_KEY, JSON.stringify(blurb())); });
			el.addEventListener('paste', function (e) {
				e.preventDefault();
				document.execCommand('insertText', false, (e.clipboardData || window.clipboardData).getData('text/plain'));
			});
		});
		var hint = document.createElement('div');
		hint.className = 'le-blurb-hint';
		hint.textContent = 'Click the title or text to edit it. Changes save automatically.';
		popup.querySelector('.constellation-card').appendChild(hint);
		function openPopup() { popup.hidden = false; pText.focus(); }
		function closePopup() { popup.hidden = true; }
		$('le-blurb').onclick = openPopup;
		popup.querySelector('.constellation-close').onclick = closePopup;
		popup.addEventListener('pointerdown', function (e) { if (e.target === popup) closePopup(); });
		document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !popup.hidden) closePopup(); });
		// Double-clicking the link also opens it (single clicks select it for dragging).
		var linkBox = document.querySelector('.le-item[data-key="Constellation link"]');
		if (linkBox) linkBox.addEventListener('dblclick', openPopup);
	}

	// Expose for debugging / reading the layout without the clipboard.
	window.leLayout = layout;
}
