/* Alien visit. Home page: see below. About page: the same saucer hovers, the alien fishes the
   page up with a makau (see runAbout). Mentors page: see runMentors. Mentors page: see runMentors.
   Home page banner:
   A white line-art flying saucer flies in from the top left, growing as it comes toward the viewer,
   and lands just above the photo + bio. The alien hops out, throws a shaka, hops back in,
   and the saucer flies off toward the top right. Plays once per page load; skipped for visitors
   who ask their system for reduced motion. */
(function () {
	// No flying for visitors who ask for reduced motion (the mentors' aliens still stand by their photos).
	var CALM = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) ||
		!Element.prototype.animate;

	var DARK = '#050505';

	// Line look for all the drawings: thin, solid ink lines with only the slightest hand waver.
	// Used through CSS (filter: url(#av-ink)).
	(function addInkFilters() {
		if (document.getElementById('av-ink')) return;
		var defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		defs.setAttribute('width', '0');
		defs.setAttribute('height', '0');
		defs.setAttribute('aria-hidden', 'true');
		defs.style.position = 'absolute';
		// keepDark: lay the dark parts of the art (fills, pupils) down first, untextured, so shapes stay solid.
		// Solid, fully opaque lines with only the slightest hand waver.
		function sketch(id, seed, waver) {
			return '<filter id="' + id + '" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">' +
				'<feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="1" seed="' + seed + '" result="w" />' +
				'<feDisplacementMap in="SourceGraphic" in2="w" scale="' + waver + '" xChannelSelector="R" yChannelSelector="G" />' +
			'</filter>';
		}
		defs.innerHTML = sketch('av-ink', 8, 1) + sketch('av-ink-light', 5, 0.8) + sketch('av-ink-solid', 10, 0.9);
		(document.body || document.documentElement).appendChild(defs);
	})();

	var PLUMERIA_PILOT = (function () {
		var petal = '<path class="av-petal" d="M0 0 C-4.6 -1.2 -6.2 -7.6 -2.6 -9.9 C1 -11.6 5.2 -7.2 0 0 Z" />';
		var g = '';
		for (var i = 0; i < 5; i++) g += '<g transform="rotate(' + (i * 72) + ')">' + petal + '</g>';
		return g + '<circle class="av-petal-eye" cx="0" cy="0" r="1.6" />';
	})();
	var UFO_SVG =
		'<svg class="av-ufo" viewBox="0 0 140 110" aria-hidden="true">' +
			// glow under the saucer while flying
			'<g class="av-glow">' +
				'<ellipse class="av-solid" cx="70" cy="83" rx="20" ry="4" opacity="0.5" />' +
				'<path class="av-line av-thin" d="M58 86 L55 96 M70 87 L70 99 M82 86 L85 96" />' +
			'</g>' +
			// landing legs and feet
			'<path class="av-line" d="M42 72 L31 100 M98 72 L109 100" />' +
			'<ellipse class="av-solid" cx="30" cy="102" rx="7" ry="3" />' +
			'<ellipse class="av-solid" cx="110" cy="102" rx="7" ry="3" />' +
			// antenna knob on top
			'<path class="av-line av-fill" d="M64 16 L70 5 L76 16 Z" />' +
			'<circle class="av-solid" cx="70" cy="4" r="3" />' +
			// dome
			'<path class="av-line av-fill" d="M37 54 C37 28 53 15 70 15 C87 15 103 28 103 54 Z" />' +
			'<path class="av-line av-thin" d="M46 40 Q49 28 60 22" />' +
			// pilot peeking out of the dome
			'<g class="av-pilot">' +
				'<path class="av-line av-thin" d="M67.6 31.5 L66.4 28.2 M72.4 31.5 L73.6 28.2" />' +
				'<ellipse class="av-line av-thin av-fill" cx="65.9" cy="27.4" rx="1.6" ry="1.1" />' +
				'<ellipse class="av-line av-thin av-fill" cx="74.1" cy="27.4" rx="1.6" ry="1.1" />' +
				'<ellipse class="av-line av-thin av-fill" cx="70" cy="40" rx="8" ry="9" />' +
				'<g transform="translate(74 34) rotate(14) scale(0.3)">' + PLUMERIA_PILOT + '</g>' +
				'<ellipse class="av-eye" cx="66.6" cy="41" rx="1.8" ry="2.5" transform="rotate(-28 66.6 41)" />' +
				'<ellipse class="av-eye" cx="73.4" cy="41" rx="1.8" ry="2.5" transform="rotate(28 73.4 41)" />' +
				'<circle class="av-star" cx="66.1" cy="40.3" r="0.6" />' +
				'<circle class="av-star" cx="73.9" cy="40.3" r="0.6" />' +
			'</g>' +
			// saucer rim with portholes
			'<path class="av-line av-fill" d="M8 64 C18 48 122 48 132 64 C122 80 18 80 8 64 Z" />' +
			'<path class="av-line av-sketch" d="M10 66 C22 51 120 51 130 66" />' +
			'<circle class="av-line av-fill" cx="40" cy="64.5" r="5.5" />' +
			'<circle class="av-line av-fill" cx="70" cy="67" r="5.5" />' +
			'<circle class="av-line av-fill" cx="100" cy="64.5" r="5.5" />' +
			'<circle class="av-solid" cx="40" cy="64.5" r="2.4" />' +
			'<circle class="av-solid" cx="70" cy="67" r="2.4" />' +
			'<circle class="av-solid" cx="100" cy="64.5" r="2.4" />' +
		'</svg>';

	// The shaka hand, drawn with the wrist at (0,0) and fingers pointing up:
	// pinky out to the upper left, thumb out to the upper right, three fingers curled in between.
	var HAND =
		'<path class="av-line av-fill" d="' +
			'M-8 0 C-10 -6 -12 -12 -13 -17 ' +           // left side of the palm
			'L-20 -31 C-21.5 -34.5 -16.5 -36.5 -15 -33 ' + // pinky out and its tip
			'L-9 -21 ' +                                  // inner edge of the pinky
			'C-9 -26.5 -3.5 -27.5 -3 -22 ' +              // curled finger 1
			'C-2.5 -27.5 3 -27.5 3 -22 ' +                // curled finger 2
			'C3.5 -27 8.5 -26 8 -20 ' +                   // curled finger 3
			'L10 -15 L18 -28 C20 -31.5 25.5 -29.5 23.5 -25.5 ' + // thumb out and its tip
			'L13 -9 C11 -5 9.5 -2 8 0 Z" />' +           // right side of the palm
		'<path class="av-line av-thin" d="M-6 -20 L-6 -16.5 M0 -20.5 L0 -17 M5.5 -19.5 L5.5 -16" />';

	// An open hand for waving hello, drawn the same way as HAND: wrist at (0,0), fingers up.
	var OPEN_HAND =
		'<path class="av-line av-fill" d="' +
			'M-8 0 C-10 -5 -11 -10 -11 -15 ' +
			'L-14.5 -27 C-15.5 -30.5 -10.5 -31.5 -9.5 -28 L-7.5 -18 ' +   // pinky
			'L-8 -32 C-8 -35.5 -3 -35.5 -3 -32 L-2.5 -19 ' +              // ring finger
			'L-2 -34.5 C-2 -38 3 -38 3 -34.5 L3 -19 ' +                   // middle finger
			'L3.5 -32 C3.5 -35.5 8.5 -35.5 8.5 -31.5 L8 -16 ' +           // index finger
			'L15.5 -24 C18 -26.5 21.5 -23.5 19.5 -21 ' +                  // thumb
			'L11 -8 C10 -4.5 9 -2 8 0 Z" />';

	// The alien, traced from Tatum's drawing: a green alien with two antennae ending in oval knobs,
	// a round head with slanted black eyes (a yellow star in each), a pear-shaped body, bendy arms,
	// short legs and flip-flops, all outlined in dark green. Laid out in a 115 x 130 box with the
	// feet standing level at y = 115. Drawn back to front:
	// legs, body, arms (each arm's fill hides the body line where it joins, so the join is
	// seamless), then the head.
	function star4(cx, cy, r) {
		var q = r * 0.32;
		return 'M' + cx + ' ' + (cy - r) + ' L' + (cx + q) + ' ' + (cy - q) + ' L' + (cx + r) + ' ' + cy +
			' L' + (cx + q) + ' ' + (cy + q) + ' L' + cx + ' ' + (cy + r) + ' L' + (cx - q) + ' ' + (cy + q) +
			' L' + (cx - r) + ' ' + cy + ' L' + (cx - q) + ' ' + (cy - q) + ' Z';
	}
	function star5(cx, cy, r) {
		var d = '';
		for (var i = 0; i < 10; i++) {
			var a = Math.PI / 5 * i - Math.PI / 2, k = i % 2 ? r * 0.45 : r;
			d += (i ? ' L' : 'M') + (cx + k * Math.cos(a)).toFixed(2) + ' ' + (cy + k * Math.sin(a)).toFixed(2);
		}
		return d + ' Z';
	}
	// An arm: its outline (stroke) plus a fill shape that reaches into the body to hide the join.
	function limb(stroke, fill, cls) {
		return '<g' + (cls ? ' class="' + cls + '"' : '') + '>' +
			'<path class="av-fill" d="' + fill + '" />' +
			'<path class="av-line" d="' + stroke + '" />' +
		'</g>';
	}
	// Flip-flop colours: [sole, lighter edge]. Pink is the main alien's.
	var FLOPS = {
		pink: ['#de78a6', '#f6b8d2'],
		blue: ['#5f95d6', '#aac9ef'],
		yellow: ['#e8b93a', '#f7dc8e'],
		orange: ['#e0853f', '#f4c08f'],
		purple: ['#9d7bd6', '#cbb8f0']
	};
	function legs(flops) {
		// A flip-flop seen from the front: an oval sole (a lighter edge showing underneath), the foot
		// resting on it with the toes pointing forward, and a V-shaped thong strap meeting at the toes.
		function flop(cx) {
			return '<ellipse class="av-line av-flop" style="fill:' + flops[1] + '" cx="' + cx + '" cy="112.3" rx="9" ry="2.8" />' +
				'<ellipse class="av-line av-flop" style="fill:' + flops[0] + '" cx="' + cx + '" cy="111.1" rx="9" ry="2.8" />';
		}
		function strap(cx) {
			return '<path class="av-strap" style="stroke:' + flops[0] + '" d="M' + (cx - 4.6) + ' 106.8 Q' + (cx - 1.9) + ' 108.2 ' + cx + ' 110.2 Q' + (cx + 1.9) + ' 108.2 ' + (cx + 4.6) + ' 106.8" />';
		}
		return '<g class="av-leg-l">' + flop(38.4) +
				'<path class="av-line av-fill" d="M37.5 88.5 C38.5 90 39 91 39.2 92.5 C38.8 96 38.2 100 38 104 C35 104.8 32.5 106.6 32.6 108.6 C32.8 110.6 36 111 39 110.8 C42 110.6 44.2 109.8 44.2 108 C44.2 106.5 43.2 105.3 42.6 104.2 C43 100 44 96 45.5 91 C45.6 90 45.7 89.5 45.8 89" />' +
				strap(38.4) +
			'</g>' +
			'<g class="av-leg-r">' + flop(61.6) +
				'<path class="av-line av-fill" d="M62.5 88.5 C61.5 90 61 91 60.8 92.5 C61.2 96 61.8 100 62 104 C65 104.8 67.5 106.6 67.4 108.6 C67.2 110.6 64 111 61 110.8 C58 110.6 55.8 109.8 55.8 108 C55.8 106.5 56.8 105.3 57.4 104.2 C57 100 56 96 54.5 91 C54.4 90 54.3 89.5 54.2 89" />' +
				strap(61.6) +
			'</g>';
	}
	var TORSO =
		'<path class="av-fill" d="M42.6 45 L42.4 48 C42.2 49.5 41.8 50.6 41.5 51.5 C38.5 56 34 61 31.5 66 C29.5 69.5 28.2 71.5 28.2 75 C28.2 78 28.6 80 29.5 81.5 C30.6 83.6 31.8 85.2 33.5 86.6 C35.2 88 36.8 89 39.2 92.5 L45.5 91 Q50 89.5 54.5 91 L60.8 92.5 C63.2 89 64.8 88 66.5 86.6 C68.2 85.2 69.4 83.6 70.5 81.5 C71.4 80 71.8 78 71.8 75 C71.8 71.5 70.5 69.5 68.5 66 C66 61 61.5 56 58.5 51.5 C58.2 50.6 57.8 49.5 57.6 48 L57.4 45 Z" />' +
		'<path class="av-line" d="M42.6 46 C42.4 48 42.1 49.8 41.5 51.5 C38.5 56 34 61 31.5 66 C29.5 69.5 28.2 71.5 28.2 75 C28.2 78 28.6 80 29.5 81.5 C30.6 83.6 31.8 85.2 33.5 86.6 C35.2 88 36.8 89 39.2 92.5" />' +
		'<path class="av-line" d="M57.4 46 C57.6 48 57.9 49.8 58.5 51.5 C61.5 56 66 61 68.5 66 C70.5 69.5 71.8 71.5 71.8 75 C71.8 78 71.4 80 70.5 81.5 C69.4 83.6 68.2 85.2 66.5 86.6 C64.8 88 63.2 89 60.8 92.5" />' +
		'<path class="av-line" d="M45.5 91 Q50 89.5 54.5 91" />';
	var ARM_L_LINE = 'M41.5 51.5 C37 56 31 61 27 66 C24 69.5 21.5 73 20.5 75.5 C19.8 77.5 20.6 79.4 22.4 79.3 C23.6 79.2 24.2 77.8 24.8 76 C25.8 73.5 27.6 71 29.6 68.6';
	var ARM_L_FILL = ARM_L_LINE + ' L34 63 L43 52 Z';
	var ARM_L = limb(ARM_L_LINE, ARM_L_FILL, 'av-hip');
	var ARM_R_REST_LINE = 'M58.5 51.5 C63 56 69 61 73 66 C76 69.5 78.5 73 79.5 75.5 C80.2 77.5 79.4 79.4 77.6 79.3 C76.4 79.2 75.8 77.8 75.2 76 C74.2 73.5 72.4 71 70.4 68.6';
	var ARM_R_REST = limb(ARM_R_REST_LINE, ARM_R_REST_LINE + ' L66 63 L57 52 Z', 'av-rest');
	// raised up and out past the head, the hand at eye level
	var ARM_R_UP_UPPER = 'M57.5 47 C61 46 64.5 44.5 67.4 42.5 C70.5 40 72.8 38 74.4 36.2 C75.8 34.4 77 32 77.9 29.6';
	var ARM_R_UP_LOWER = 'C79.2 34.2 77 37.5 75.1 41 C72.5 45.5 68 51 63 57.6';
	var ARM_R_UP = limb(ARM_R_UP_UPPER + ' M80.8 30.8 ' + ARM_R_UP_LOWER,
		ARM_R_UP_UPPER + ' L80.8 30.8 ' + ARM_R_UP_LOWER + ' L60 56 L56 48 Z');
	var HEAD =
		// two antennae: thin green stalks ending in oval knobs
		'<path class="av-stalk-out" d="M44.5 9.5 C43.8 7.2 43 5 42.2 3 M53.9 9.5 C54.6 7.2 55.5 5 56.3 2.6" />' +
		'<path class="av-stalk-in" d="M44.5 9.5 C43.8 7.2 43 5 42.2 3 M53.9 9.5 C54.6 7.2 55.5 5 56.3 2.6" />' +
		'<ellipse class="av-line av-fill" cx="40.6" cy="1" rx="3.5" ry="2.4" transform="rotate(-6 40.6 1)" />' +
		'<ellipse class="av-line av-fill" cx="57.8" cy="0.4" rx="3.5" ry="2.4" transform="rotate(6 57.8 0.4)" />' +
		'<ellipse class="av-line av-fill" cx="50" cy="28.3" rx="18.5" ry="20.7" />' +
		// slanted black eyes, each with a little yellow star
		'<ellipse class="av-eye" cx="41.7" cy="30.6" rx="4.1" ry="5.4" transform="rotate(-28 41.7 30.6)" />' +
		'<ellipse class="av-eye" cx="58.1" cy="30.1" rx="4" ry="5.2" transform="rotate(28 58.1 30.1)" />' +
		'<path class="av-star" d="' + star5(39.2, 29, 1.5) + '" />' +
		'<path class="av-star" d="' + star5(59.1, 28, 1.5) + '" />' +
		'<path class="av-line av-thin" d="M48.3 41.5 Q51 44.4 54.3 40.6" />';
	// A yellow plumeria on the head marks the girls (the main alien wears it on the right).
	var PLUMERIA = PLUMERIA_PILOT;
	function flowerAt(side) {
		return side === 'left'
			? '<g class="av-plumeria" transform="translate(42.4 17.2) rotate(-10) scale(-0.55 0.55)">' + PLUMERIA + '</g>'
			: '<g class="av-plumeria" transform="translate(57.6 17.2) rotate(10) scale(0.55)">' + PLUMERIA + '</g>';
	}

	// Build an alien. o.flower: 'left', 'right' or none; o.flops: a FLOPS colour;
	// o.hip: replaces the hanging left arm; o.arms: extra arm poses; o.front: things held in front of the face.
	function alienSvg(o) {
		var flops = o.flops || FLOPS.pink;
		// The view box zooms in 1.2x on the drawing (laid out in 115 x 130), keeping the feet at the
		// same spot in the box, so the alien shows up a little larger everywhere.
		return '<svg class="av-alien" viewBox="8.33 19.17 95.83 108.33" aria-hidden="true">' +
			legs(flops) + TORSO +
			(o.hip !== undefined ? o.hip : ARM_L) +
			// fishing rod with a reel, held in the left hand (only shown on the About page)
			'<g class="av-rodarm">' +
				'<g class="av-prop">' +
					'<path class="av-line" d="M22.5 78 L-55 5" />' +
					'<path class="av-line av-thin" d="M3.34 61.92 L5.26 59.88 M-14.86 44.77 L-12.94 42.73 M-33.06 27.62 L-31.14 25.58" />' +
				'</g>' +
				'<circle class="av-rodtip" cx="-55" cy="5" r="1" fill="none" />' +
				limb(ARM_L_LINE, ARM_L_FILL) +
				'<g class="av-prop">' +
					'<circle class="av-line av-fill" cx="21" cy="81.5" r="3.6" />' +
					'<g class="av-reel-handle">' +
						'<path class="av-line av-thin" d="M21 81.5 L25.5 81.5" />' +
						'<circle class="av-solid" cx="26" cy="81.5" r="1.5" />' +
					'</g>' +
					'<circle class="av-solid" cx="21" cy="81.5" r="1" />' +
				'</g>' +
			'</g>' +
			ARM_R_REST +
			// right arm raised in a shaka (thumb up, pinky out)
			'<g class="av-shaka">' + ARM_R_UP +
				'<g class="av-hand"><g transform="translate(79.3 30.2) rotate(32) scale(-0.3 0.3)">' + HAND + '</g></g>' +
			'</g>' +
			// right arm raised and waving (shown when a mentor's alien is hovered)
			'<g class="av-wave">' + ARM_R_UP +
				'<g class="av-wave-hand"><g transform="translate(79.3 30.2) rotate(30) scale(0.3)">' + OPEN_HAND + '</g></g>' +
			'</g>' +
			(o.arms || '') +
			HEAD +
			(o.flower ? flowerAt(o.flower) : '') +
			(o.front || '') +
			// sparkles that pop around the shaka
			'<path class="av-solid av-sparkle" d="' + star4(93, 20, 5) + '" />' +
			'<path class="av-solid av-sparkle" d="' + star4(97, 38, 3.5) + '" />' +
			'<path class="av-solid av-sparkle" d="' + star4(73, 13, 3.5) + '" />' +
		'</svg>';
	}

	// The men (Mentors page) wear no flower; each gets their own flip-flop colour.
	var ALIEN_SVG = alienSvg({ flops: FLOPS.blue });
	var MENTOR_FLOPS = [FLOPS.blue, FLOPS.purple, FLOPS.yellow, FLOPS.orange];
	function mentorAlienSvg(link, i) {
		return alienSvg({ flower: link && link.hasAttribute('data-girl') ? 'left' : null, flops: MENTOR_FLOPS[i % MENTOR_FLOPS.length] });
	}

	// Charlotte's alien (Mentors page): a flower on the left.
	var GIRL_ALIEN_SVG = alienSvg({ flower: 'left', flops: FLOPS.purple });

	// The main alien (home, About, CV and Research pages): the flower on the right, pink flip-flops.
	var MAIN_ALIEN_SVG = alienSvg({ flower: 'right', flops: FLOPS.pink });

	function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
	function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
	function T(x, y, s, r) { return 'translate(' + x + 'px,' + y + 'px) scale(' + s + ') rotate(' + r + 'deg)'; }
	function play(el, frames, opts) {
		return el.animate(frames, Object.assign({ fill: 'forwards' }, opts)).finished;
	}
	function A(x, y, r) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + (r || 0) + 'deg)'; }

	function headerBottom() {
		var bottom = 0;
		['header', 'titleBar'].forEach(function (id) {
			var h = document.getElementById(id);
			if (!h) return;
			var r = h.getBoundingClientRect();
			if (r.height && getComputedStyle(h).display !== 'none') bottom = Math.max(bottom, r.bottom);
		});
		return bottom;
	}

	// Where things go, worked out from the photo + bio so it fits any screen.
	function measure(banner, intro) {
		var b = banner.getBoundingClientRect();
		var i = intro.getBoundingClientRect();
		var top = headerBottom() - b.top;
		var ground = i.top - b.top - 8;
		var s = clamp((ground - top - 12) / 135, 0.4, 1.35);
		var x = i.left - b.left + i.width / 2;
		return { W: b.width, top: top, ground: ground, s: s, x: x };
	}

	/* ---------- Cats: two cats ride along in the home page saucer. They hop out with the alien,
	   then trot off to the bottom of the page, curl up above the email envelope and fall asleep.
	   Hover (or tap) one to pet it and it purrs. They stay asleep there on every page for the rest
	   of the browser session (sessionStorage); reloading the home page sends them through it again. ---------- */
	var CATS_KEY = 'av-cats-asleep';
	function catsAsleep() { try { return sessionStorage.getItem(CATS_KEY) === '1'; } catch (e) { return false; } }
	function setCatsAsleep() { try { sessionStorage.setItem(CATS_KEY, '1'); } catch (e) {} }

	// Drawn like Tatum's brush-pen cat sketch: loose separate strokes rather than closed outlines,
	// pointy ears, dot eyes, an "ω" mouth, three whiskers a side, a tail held up, and (for the
	// tabby) short thick stripes along the back. A dark fill sits behind so stars don't show through.
	var STRIPES_WALK = '<path class="av-line av-cstripe" d="M50 23.5 C52 26 52.5 28 51.5 30.5 M57 24.5 C59 27 59.5 29.5 58.5 32 M63.5 27 C65.5 29.5 65.5 32 64.5 34" />';
	var PATCH_WALK = '<path class="av-solid" d="M54 23.5 C61 23.5 67 27 69.5 31.5 C63 31 57.5 29 54 23.5 Z" />';
	var STRIPES_SLEEP = '<path class="av-line av-cstripe" d="M46 18.5 C47.5 21 47.5 23.5 46.5 26 M53 19.5 C55 22.5 55 25 54 27.5 M60 22.5 C62 25.5 62 28 61 30.5" />';
	var PATCH_SLEEP = '<path class="av-solid" d="M47 18 C56 18 63.5 21.5 67.5 27 C60 26 52.5 23.5 47 18 Z" />';

	// Walking, side on, head to the LEFT (flip it to walk right). Ground is y = 57 of the 90 x 62 viewBox.
	function catWalkSvg(tabby) {
		return '<svg class="av-catsvg av-cat-walk" viewBox="0 0 90 62" aria-hidden="true">' +
			'<path class="av-catfill" d="M14 24 L17 10 L25 19 Q30 17 34 18 L39 8 L41 21 C52 22 64 24 70 30 C74 36 72 44 66 47 L20 46 C13 44 11 34 14 24 Z" />' +
			'<path class="av-line av-ctail" d="M68.5 30.5 C74 22 76.5 12 74.5 4.5 C74 2 76 1 77.5 3" />' +
			'<g class="av-cleg av-cleg-b" opacity="0.55"><path class="av-line" d="M29 44 L26 57 L21.5 57" /></g>' +
			'<g class="av-cleg av-cleg-a" opacity="0.55"><path class="av-line" d="M53 45 L53.5 57 L49 57" /></g>' +
			(tabby ? STRIPES_WALK : PATCH_WALK) +
			'<path class="av-line" d="M15 23.5 L17.5 10 L25 18.5 M25.5 18.5 Q30 17 33.5 17.5 M34 17.5 L39 8 L41.5 21" />' +
			'<path class="av-line" d="M42 21 C53 22 63 24.5 69.5 30.5 M70 31 C74 37 73 43.5 67.5 47" />' +
			'<path class="av-line" d="M14 24.5 C11 30 11.5 36.5 16 40.5 M19 45 C25 47.5 31 47 35 45" />' +
			'<circle class="av-solid" cx="22.5" cy="28" r="1.7" /><circle class="av-solid" cx="33" cy="28" r="1.7" />' +
			'<path class="av-line av-thin" d="M24.5 32.5 Q26.2 35.5 27.8 32.5 Q29.4 35.5 31 32.5" />' +
			'<path class="av-line av-thin" d="M15 28.5 L6 26 M14.5 31.5 L4.5 31.5 M15 34.5 L6.5 37 M39 29.5 L47 28 M39 32.5 L47 33.5" />' +
			'<g class="av-cleg av-cleg-a"><path class="av-line" d="M21 44.5 L16 57 L11.5 57" /></g>' +
			'<g class="av-cleg av-cleg-b"><path class="av-line" d="M62 45.5 L64 57 L59.5 57" /></g>' +
		'</svg>';
	}
	// Curled up asleep, head on the left, tail wrapped round the front, slowly breathing, z's drifting up.
	function catSleepSvg(tabby) {
		return '<svg class="av-catsvg av-cat-sleep" viewBox="0 0 80 46" aria-hidden="true">' +
			'<g class="av-breathe">' +
				'<path class="av-catfill" d="M8 42 C5 32 8 24 12 22 L11 11 L19 17 Q24 15 28 16 L32 7 L35 19 C48 16 64 20 70 30 C74 38 70 43 62 43 L12 43 Z" />' +
				(tabby ? STRIPES_SLEEP : PATCH_SLEEP) +
				'<path class="av-line" d="M12.5 21.5 L11 11 L19 17 M19.5 17 Q24 15 27.5 15.5 M28 15.5 L32 7 L35 19" />' +
				'<path class="av-line" d="M36 18.5 C48 16 63 20 69 29 M69.5 30 C73 36.5 71 42 63.5 43" />' +
				'<path class="av-line" d="M12 22.5 C8 28 8 36 11 41" />' +
				'<path class="av-line av-thin" d="M15 28 Q17.5 30.5 20 28 M25 28 Q27.5 30.5 30 28" />' +
				'<path class="av-line av-thin" d="M19.5 33 Q21 35.6 22.5 33 Q24 35.6 25.5 33" />' +
				'<path class="av-line av-thin" d="M11 30 L3 28 M10.5 33 L2 34 M11 36 L4 39 M33 31 L40 30 M33 34 L40 35" />' +
				'<path class="av-line" d="M63 43.5 C56 46.5 41 46.5 30 43.5" />' +
				'<path class="av-line av-thin" d="M14 42.5 C17 43.5 20 43.5 23 42.5" />' +
			'</g>' +
			'<g class="av-zzz">' +
				'<text class="av-z" x="34" y="10">z</text>' +
				'<text class="av-z" x="34" y="10">z</text>' +
				'<text class="av-z" x="34" y="10">z</text>' +
			'</g>' +
		'</svg>';
	}

	// A soft purr made with the Web Audio API: low rumbling noise pulsing about 25 times a second.
	// Browsers only allow sound after the visitor has clicked or tapped somewhere on the page,
	// so before that the petting is silent (the cat still shakes and says "prrr").
	var purrCtx = null, purr = null;
	function startPurr() {
		try {
			var AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return;
			if (!purrCtx) purrCtx = new AC();
			if (purrCtx.state === 'suspended') purrCtx.resume().catch(function () {});
			if (purr) { purr.out.gain.cancelScheduledValues(purrCtx.currentTime); purr.out.gain.setTargetAtTime(0.5, purrCtx.currentTime, 0.08); return; }
			var ctx = purrCtx, now = ctx.currentTime;
			var buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
			for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
			var src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
			var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.Q.value = 0.7;
			var pulse = ctx.createGain(); pulse.gain.value = 0.5;
			var lfo = ctx.createOscillator(); lfo.frequency.value = 25;
			var depth = ctx.createGain(); depth.gain.value = 0.5;
			lfo.connect(depth); depth.connect(pulse.gain);
			// breathing in and out: the purr swells and fades a little about every two seconds
			var breath = ctx.createOscillator(); breath.frequency.value = 0.5;
			var bDepth = ctx.createGain(); bDepth.gain.value = 0.15;
			var out = ctx.createGain(); out.gain.setValueAtTime(0, now); out.gain.setTargetAtTime(0.5, now, 0.08);
			breath.connect(bDepth); bDepth.connect(out.gain);
			src.connect(lp); lp.connect(pulse); pulse.connect(out); out.connect(ctx.destination);
			src.start(); lfo.start(); breath.start();
			purr = { src: src, lfo: lfo, breath: breath, out: out };
		} catch (e) {}
	}
	function stopPurr() {
		if (!purr || !purrCtx) return;
		var p = purr; purr = null;
		p.out.gain.cancelScheduledValues(purrCtx.currentTime);
		p.out.gain.setTargetAtTime(0, purrCtx.currentTime, 0.1);
		setTimeout(function () { try { p.src.stop(); p.lfo.stop(); p.breath.stop(); } catch (e) {} }, 600);
	}

	// The cats' bed: a strip just above the email envelope in the footer.
	function catBed() {
		var footer = document.getElementById('footer');
		if (!footer) return null;
		var bed = footer.querySelector('.av-catbed');
		if (!bed) {
			bed = document.createElement('div');
			bed.className = 'av-catbed';
			footer.insertBefore(bed, footer.firstChild);
		}
		return bed;
	}
	function footerCat(bed, tabby, offset) {
		var cat = document.createElement('div');
		cat.className = 'av-fcat' + (tabby ? ' av-tabby' : '');
		cat.style.left = 'calc(50% + ' + offset + 'px)';
		cat.innerHTML =
			'<div class="av-fcat-body">' + catWalkSvg(tabby) + catSleepSvg(tabby) + '</div>' +
			'<span class="av-purr" aria-hidden="true">prrr &hearts;</span>';
		var pet = cat.querySelector('.av-fcat-body');
		var petting = false;
		function on() { if (!cat.classList.contains('av-asleep')) return; petting = true; cat.classList.add('av-petting'); startPurr(); }
		function off() { if (!petting) return; petting = false; cat.classList.remove('av-petting'); stopPurr(); }
		pet.addEventListener('mouseenter', on);
		pet.addEventListener('mouseleave', off);
		pet.addEventListener('touchstart', function () { on(); setTimeout(off, 2200); }, { passive: true });
		pet.setAttribute('title', 'Pet me');
		bed.appendChild(cat);
		return cat;
	}
	// Two cats, side by side above the envelope
	var CAT_SPOTS = [{ tabby: false, offset: -44 }, { tabby: true, offset: 40 }];
	function putCatsToSleep() {
		var bed = catBed();
		if (!bed || bed.querySelector('.av-fcat')) return;
		bed.classList.add('av-occupied');
		CAT_SPOTS.forEach(function (c) { footerCat(bed, c.tabby, c.offset).classList.add('av-asleep'); });
	}
	// After leaving the banner: wait until the footer scrolls into view, then trot in from the
	// left one after the other, settle down and fall asleep.
	function catsArrive() {
		var bed = catBed();
		if (!bed || bed.querySelector('.av-fcat')) return;
		bed.classList.add('av-occupied');
		var cats = CAT_SPOTS.map(function (c) {
			var el = footerCat(bed, c.tabby, c.offset);
			el.classList.add('av-cat-walking', 'av-offstage');
			return el;
		});
		var started = false;
		function go() {
			if (started) return;
			started = true;
			cats.forEach(function (el, n) {
				var r = el.getBoundingClientRect();
				var from = -(r.left + 80);
				el.classList.remove('av-offstage');
				var dur = Math.max(1800, -from / 150 * 1000);
				el.animate([{ transform: 'translateX(' + from + 'px)' }, { transform: 'translateX(0)' }],
					{ duration: dur, delay: n * 600, easing: 'cubic-bezier(.2,.4,.5,1)', fill: 'backwards' })
					.finished.then(function () {
						el.classList.remove('av-cat-walking');
						return wait(500 + n * 300);
					}).then(function () { el.classList.add('av-asleep'); });
			});
		}
		if ('IntersectionObserver' in window) {
			var io = new IntersectionObserver(function (entries) {
				if (entries.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); }
			}, { threshold: 0.6 });
			io.observe(bed);
		} else go();
	}

	async function runHome() {
		var banner = document.getElementById('banner');
		var intro = banner && banner.querySelector('.banner-intro');
		if (!banner || !intro) return;

		var m = measure(banner, intro);
		var W = m.W, top = m.top, ground = m.ground, s = m.s, x = m.x;

		var stage = document.createElement('div');
		stage.className = 'av-stage';
		stage.setAttribute('aria-hidden', 'true');
		var ship = document.createElement('div');
		ship.className = 'av-ship av-engine';
		ship.innerHTML = MAIN_ALIEN_SVG + UFO_SVG;
		// the two cats ride inside too (drawn behind the saucer until they hop out)
		var cs = s * 1.05;
		function C(px, py) { return 'translate(' + px + 'px,' + py + 'px) scale(' + cs + ')'; }
		var cats = [false, true].map(function (tabby) {
			var c = document.createElement('div');
			c.className = 'av-cat';
			c.innerHTML = catWalkSvg(tabby);
			c.style.opacity = '0';
			stage.appendChild(c);
			return c;
		});
		stage.appendChild(ship);
		banner.appendChild(stage);

		var alien = ship.querySelector('.av-alien');
		var rest = ship.querySelector('.av-rest');
		var shaka = ship.querySelector('.av-shaka');
		var hand = ship.querySelector('.av-hand');
		var sparkles = ship.querySelectorAll('.av-sparkle');
		var OUT = 112; // how far the alien hops out, beside the saucer

		// 1. Fly in from the top left, small and far away, growing as it gets closer.
		var sx = -60, sy = top + 30;
		await play(ship, [
			{ transform: T(sx, sy, 0.1 * s, -18), opacity: 0 },
			{ transform: T(sx + (x - sx) * 0.25, sy + (ground - sy) * 0.15, 0.25 * s, -16), opacity: 1, offset: 0.15 },
			{ transform: T(sx + (x - sx) * 0.75, ground - 170 * s, 0.7 * s, -10), opacity: 1, offset: 0.6 },
			{ transform: T(x, ground - 70 * s, 0.95 * s, 5), opacity: 1, offset: 0.84 },
			{ transform: T(x, ground, s, 0), opacity: 1 }
		], { duration: 3600, easing: 'cubic-bezier(.35,.05,.35,1)' });

		// 2. Touch down with a little bounce; glow off.
		ship.classList.remove('av-engine');
		await play(ship, [
			{ transform: T(x, ground, s, 0) },
			{ transform: T(x, ground - 6 * s, s, 0), offset: 0.4 },
			{ transform: T(x, ground, s, 0) }
		], { duration: 420, easing: 'ease-out' });
		await wait(250);

		// 3. The alien hops out from behind the saucer.
		ship.classList.add('av-out');
		await play(alien, [
			{ transform: A(0, 0), opacity: 0 },
			{ transform: A(OUT * 0.3, -16), opacity: 1, offset: 0.25 },
			{ transform: A(OUT * 0.6, -26), opacity: 1, offset: 0.55 },
			{ transform: A(OUT, 0), opacity: 1 }
		], { duration: 700, easing: 'ease-in-out' });
		// ...and the two cats hop out the other side.
		var catX = [x - 92 * s, x - 142 * s];
		await Promise.all(cats.map(function (c, n) {
			var tx = catX[n];
			return play(c, [
				{ transform: C(x, ground), opacity: 0 },
				{ transform: C(x + (tx - x) * 0.4, ground - 28 * s), opacity: 1, offset: 0.35 },
				{ transform: C(x + (tx - x) * 0.75, ground - 30 * s), opacity: 1, offset: 0.6 },
				{ transform: C(tx, ground), opacity: 1 }
			], { duration: 650, delay: n * 220, easing: 'ease-in-out' });
		}));
		await wait(200);

		// 4. Shaka: swap to the raised arm, shake the hand, sparkles pop.
		play(rest, [{ opacity: 1 }, { opacity: 0 }], { duration: 160 });
		await play(shaka, [
			{ opacity: 0, transform: 'rotate(75deg)' },
			{ opacity: 1, transform: 'rotate(0deg)' }
		], { duration: 380, easing: 'cubic-bezier(.3,1.4,.6,1)' });
		sparkles.forEach(function (sp, n) {
			sp.animate([
				{ opacity: 0, transform: 'scale(0.3)' },
				{ opacity: 1, transform: 'scale(1)', offset: 0.3 },
				{ opacity: 0, transform: 'scale(0.6)' }
			], { duration: 900, delay: 150 + n * 220, fill: 'forwards' });
		});
		await play(hand, [
			{ transform: 'rotate(0deg)' },
			{ transform: 'rotate(16deg)' },
			{ transform: 'rotate(-12deg)' },
			{ transform: 'rotate(16deg)' },
			{ transform: 'rotate(-12deg)' },
			{ transform: 'rotate(16deg)' },
			{ transform: 'rotate(-12deg)' },
			{ transform: 'rotate(0deg)' }
		], { duration: 1500, easing: 'ease-in-out' });
		await wait(500);
		play(shaka, [
			{ opacity: 1, transform: 'rotate(0deg)' },
			{ opacity: 0, transform: 'rotate(75deg)' }
		], { duration: 280, easing: 'ease-in' });
		await play(rest, [{ opacity: 0 }, { opacity: 1 }], { duration: 280, delay: 120 });
		await wait(150);

		// 5. Hop back in.
		await play(alien, [
			{ transform: A(OUT, 0), opacity: 1 },
			{ transform: A(OUT * 0.6, -26), opacity: 1, offset: 0.45 },
			{ transform: A(OUT * 0.3, -16), opacity: 1, offset: 0.75 },
			{ transform: A(0, 0), opacity: 0 }
		], { duration: 650, easing: 'ease-in-out' });
		ship.classList.remove('av-out');
		await wait(250);

		// The cats set off to the left, heading for the bottom of the page.
		var catSpeed = 125 * Math.max(s, 0.7);
		var catsGone = Promise.all(cats.map(function (c, n) {
			c.classList.add('av-cat-walking');
			var from = catX[n], to = -70 * s;
			return play(c, [{ transform: C(from, ground), opacity: 1 }, { transform: C(to, ground), opacity: 1 }],
				{ duration: (from - to) / catSpeed * 1000, delay: n * 250, easing: 'linear' });
		})).then(function () {
			setCatsAsleep();
			catsArrive();
		});

		// 6. Glow on, wobble, lift off and fly away toward the top right.
		ship.classList.add('av-engine');
		await play(ship, [
			{ transform: T(x, ground, s, 0) },
			{ transform: T(x - 1.5, ground, s, -2) },
			{ transform: T(x + 1.5, ground, s, 2) },
			{ transform: T(x - 1.5, ground, s, -2) },
			{ transform: T(x + 1.5, ground, s, 2) },
			{ transform: T(x, ground, s, 0) }
		], { duration: 450 });
		await play(ship, [
			{ transform: T(x, ground, s, 0), opacity: 1 },
			{ transform: T(x, ground - 90 * s, s, 0), opacity: 1, offset: 0.25 },
			{ transform: T(x + (W - x) * 0.4, ground - 200 * s, 0.75 * s, 12), opacity: 1, offset: 0.55 },
			{ transform: T(W + 60, top + 10, 0.12 * s, 18), opacity: 0 }
		], { duration: 3000, easing: 'cubic-bezier(.45,0,.6,1)' });

		await catsGone;
		stage.remove();
	}

	/* ---------- About page: the saucer flies in and hovers, the alien climbs out and casts a makau
	   onto the top of the dark panel and reels it in, pulling the page up to the "Aloha" section,
	   then climbs back in and the saucer flies away. ---------- */

	function easeInOut(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
	function tween(ms, fn, ease) {
		return new Promise(function (done) {
			var t0 = performance.now();
			(function frame(now) {
				var t = Math.min(1, (now - t0) / ms);
				if (fn(ease ? ease(t) : t, t) === false) return done();
				if (t < 1) requestAnimationFrame(frame); else done();
			})(t0);
		});
	}
	function scrollToY(y) {
		window.scrollTo({ top: y, left: 0, behavior: 'instant' });
	}

	// A Hawaiian makau (fish hook): a J-shaped hook with a barb, lashed at the top with a cord loop.
	// The line ties on at (14,1); the inside of the bend is at y = 57.
	var MAKAU_SVG =
		'<svg class="av-makau" viewBox="0 0 40 70" aria-hidden="true">' +
			'<ellipse class="av-line av-thin" cx="14" cy="6" rx="3.6" ry="5" />' +
			'<path class="av-line av-fill" d="M10 12 L10 50 C10 66 36 66 36 50 L36 33 L33 25 L30.5 33 L26 37.5 L30 39 L30 49 C30 58 18 58 18 50 L18 12 Z" />' +
			'<path class="av-line av-thin" d="M13 30 L13 48 C13.5 56 18 60 23 60.5" opacity="0.55" />' +
			'<path class="av-line av-fill" d="M9 11 L19 11 L19 24 L9 24 Z" />' +
			'<path class="av-line av-thin" d="M9 14 L19 17.5 M9 17.5 L19 21 M9 21 L19 24 M19 14 L9 17.5 M19 17.5 L9 21 M19 21 L9 24" />' +
		'</svg>';

	async function runAbout() {
		var panel = document.getElementById('ab-main');
		if (!panel || window.scrollY > 40) return;

		var W = window.innerWidth;
		var top = headerBottom();
		var s = clamp(W / 1400, 0.55, 1.05);
		var k = 0.8 * s;              // makau size: px per hook unit
		var x = Math.round(W * (W < 737 ? 0.74 : 0.8));
		var ground = top + 185 * s;   // the saucer's spot while it hovers

		var stage = document.createElement('div');
		stage.className = 'av-stage av-stage-fixed';
		stage.setAttribute('aria-hidden', 'true');
		stage.innerHTML =
			'<svg class="av-fishline" width="100%" height="100%"><path class="av-line av-thin" d="" /></svg>' + MAKAU_SVG;
		var ship = document.createElement('div');
		ship.className = 'av-ship av-engine';
		ship.innerHTML = MAIN_ALIEN_SVG + UFO_SVG;
		stage.appendChild(ship);
		document.body.appendChild(stage);

		var alien = ship.querySelector('.av-alien');
		var tip = ship.querySelector('.av-rodtip');
		var hook = stage.querySelector('.av-makau');
		var line = stage.querySelector('.av-fishline path');
		hook.style.width = (40 * k) + 'px';
		hook.style.height = (70 * k) + 'px';
		alien.classList.add('av-fishing');

		// Stop pulling if the visitor starts scrolling themselves.
		var stopped = false;
		function stop() { stopped = true; }
		var stopEvents = ['wheel', 'touchstart', 'keydown', 'mousedown'];
		stopEvents.forEach(function (ev) { window.addEventListener(ev, stop, { passive: true }); });

		// The hook and line are drawn every frame from where the rod tip is now.
		var hk = { on: false, x: 0, y: 0, r: 0, sag: 0, follow: false, alpha: 1 };
		var drawing = true;
		function tipPos() {
			var r = tip.getBoundingClientRect();
			return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
		}
		(function draw() {
			if (!drawing) return;
			if (hk.on) {
				var t = tipPos();
				// once unhooked, the makau dangles just under the rod tip and goes wherever the rod goes
				if (hk.follow) { hk.x = t.x; hk.y = t.y + 2; }
				hook.style.opacity = hk.alpha;
				hook.style.transform = 'translate(' + (hk.x - 14 * k) + 'px,' + (hk.y - 1 * k) + 'px) rotate(' + hk.r + 'deg)';
				var mx = (t.x + hk.x) / 2 + hk.sag * 0.4, my = (t.y + hk.y) / 2 + hk.sag;
				line.setAttribute('d', 'M' + t.x + ' ' + t.y + ' Q' + mx + ' ' + my + ' ' + hk.x + ' ' + hk.y);
			} else {
				hook.style.opacity = 0;
				line.setAttribute('d', '');
			}
			requestAnimationFrame(draw);
		})();
		// Where the line ties on when the panel's top edge sits inside the bend of the hook.
		function hookedY() { return panel.getBoundingClientRect().top - 56 * k; }

		// 1. Fly in from the top left, small and far away, growing as it gets closer, then hover.
		var sx = -60, sy = top + 30;
		await play(ship, [
			{ transform: T(sx, sy, 0.1 * s, -18), opacity: 0 },
			{ transform: T(sx + (x - sx) * 0.25, sy + (ground - sy) * 0.15, 0.25 * s, -16), opacity: 1, offset: 0.15 },
			{ transform: T(sx + (x - sx) * 0.75, ground - 120 * s, 0.7 * s, -10), opacity: 1, offset: 0.6 },
			{ transform: T(x, ground + 30 * s, 0.95 * s, 5), opacity: 1, offset: 0.84 },
			{ transform: T(x, ground, s, 0), opacity: 1 }
		], { duration: 3600, easing: 'cubic-bezier(.35,.05,.35,1)' });
		await wait(300);

		if (!stopped) {
			// 2. The alien climbs up out of the dome with its fishing rod.
			ship.classList.add('av-out');
			await play(alien, [
				{ transform: A(-14, -30), opacity: 0 },
				{ transform: A(-14, -84), opacity: 1, offset: 0.7 },
				{ transform: A(-14, -72), opacity: 1 }
			], { duration: 750, easing: 'ease-out' });
			await wait(300);
		}

		if (!stopped) {
			// 3. Cast: the hook swings out from the rod tip and drops onto the top edge of the panel.
			var t0 = tipPos();
			hk.on = true;
			var endX = t0.x - 6 * s;
			await tween(1300, function (e, raw) {
				hk.x = t0.x + (endX - t0.x) * e - Math.sin(raw * Math.PI) * 70 * s;
				hk.y = t0.y + (hookedY() - t0.y) * e;
				hk.r = Math.sin(raw * Math.PI * 2.5) * 22 * (1 - raw);
				hk.sag = Math.sin(raw * Math.PI) * 30 * s;
			}, function (t) { return 1 - Math.pow(1 - t, 3); });
			hk.r = 0; hk.sag = 0;

			// 4. A couple of tugs to set the hook.
			for (var n = 0; n < 2 && !stopped; n++) {
				await tween(260, function (e) { hk.y = hookedY() - Math.sin(e * Math.PI) * 7 * s; });
				await wait(140);
			}
		}

		if (!stopped) {
			// 5. Reel in: the reel spins and the hook pulls the panel (and the page) up.
			var tipNow = tipPos();
			var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
			var from = window.scrollY;
			var panelDocTop = panel.getBoundingClientRect().top + from;
			var target = clamp(panelDocTop - (tipNow.y + 64 * s), 0, maxScroll);
			alien.classList.add('av-reeling');
			play(alien, [{ transform: A(-14, -72, 0) }, { transform: A(-14, -72, -6) }], { duration: 400, easing: 'ease-out' });
			var lastY = window.scrollY;
			await tween(Math.max(1600, Math.min(3000, (target - from) * 4)), function (e) {
				if (stopped) return false;
				// the visitor scrolled some other way (dragging the scroll bar, say): let go of the page
				if (Math.abs(window.scrollY - lastY) > 2) { stopped = true; return false; }
				scrollToY(from + (target - from) * e);
				lastY = window.scrollY;
				hk.x = endX;
				hk.y = hookedY();
			}, easeInOut);
			alien.classList.remove('av-reeling');
			play(alien, [{ transform: A(-14, -72, -6) }, { transform: A(-14, -72, 0) }], { duration: 300 });
		}

		// 6. Unhook: the makau reels the rest of the way up to the rod tip.
		if (hk.on) {
			var hx = hk.x, hy = hk.y;
			await tween(500, function (e) {
				var t = tipPos();
				hk.x = hx + (t.x - hx) * e;
				hk.y = hy + (t.y - hy) * e;
			}, easeInOut);
			hk.follow = true;
		}
		stopEvents.forEach(function (ev) { window.removeEventListener(ev, stop); });
		function hideHook() {
			hk.on = false;
			drawing = false;
			hook.style.opacity = 0;
			line.setAttribute('d', '');
		}

		// 7. The alien climbs back into the dome.
		if (ship.classList.contains('av-out')) {
			await wait(200);
			// the hook fades out with the rod as the alien climbs back in
			if (hk.on) tween(450, function (e) { hk.alpha = 1 - e; });
			await play(alien, [
				{ transform: A(-14, -72), opacity: 1 },
				{ transform: A(-14, -84), opacity: 1, offset: 0.3 },
				{ transform: A(-14, -30), opacity: 0 }
			], { duration: 650, easing: 'ease-in' });
			ship.classList.remove('av-out');
			hideHook();
			await wait(200);
		}
		hideHook();

		// 8. Wobble, then fly away toward the top right.
		await play(ship, [
			{ transform: T(x, ground, s, 0) },
			{ transform: T(x - 1.5, ground, s, -2) },
			{ transform: T(x + 1.5, ground, s, 2) },
			{ transform: T(x - 1.5, ground, s, -2) },
			{ transform: T(x, ground, s, 0) }
		], { duration: 380 });
		await play(ship, [
			{ transform: T(x, ground, s, 0), opacity: 1 },
			{ transform: T(x - 20 * s, ground - 50 * s, s, -4), opacity: 1, offset: 0.25 },
			{ transform: T(x + (W - x) * 0.5, top + 20, 0.6 * s, 12), opacity: 1, offset: 0.6 },
			{ transform: T(W + 60, top - 20, 0.12 * s, 18), opacity: 0 }
		], { duration: 2400, easing: 'cubic-bezier(.45,0,.6,1)' });

		stage.remove();
	}

	/* ---------- Mentors page: five aliens paddle in on a Hawaiian outrigger canoe (waʻa) ----------
	   A gap opens under the "My Mentors" title with moving water in it. The canoe comes in from the
	   right, the aliens stand up, the four bigger ones leap out and go stand by their
	   mentors further down the page, the little one sits back down and the canoe carries on out to the
	   left. Then the gap closes again. */

	function AS(x, y, sc, r) {
		return 'translate(' + x + 'px,' + y + 'px) rotate(' + (r || 0) + 'deg) scale(' + sc + ')';
	}

	// The canoe, seen side on and a little from above, drawn in a 640 x 180 box with the waterline
	// at y = 88. The back layer is the inside of the hull; the aliens sit between it and the front
	// layer (the hull's near side with its gunwale strip and raised, decked ends). Then the water
	// goes over the hull's bottom, then the curved ʻiako (booms) lashed down to the ama (float),
	// which sits nearer the viewer, then the front water over the ama.
	var HULL_BACK_SVG =
		'<svg class="av-hull" viewBox="0 0 640 180" aria-hidden="true">' +
			// inside of the hull: from the far gunwale down to the near one
			'<path class="av-line av-fill" d="M16 26 C80 38 150 42 220 42 L430 42 C515 42 585 34 626 22 L626 34 C585 50 520 58 440 58 L210 58 C140 58 74 50 16 36 Z" />' +
			// seats across the inside
			'<path class="av-line av-thin" d="M150 44 L146 57 M300 43 L298 58 M380 43 L379 58 M520 41 L524 55" opacity="0.7" />' +
		'</svg>';
	var HULL_FRONT_SVG =
		'<svg class="av-hull" viewBox="0 0 640 180" aria-hidden="true">' +
			// near side of the hull
			'<path class="av-line av-fill" d="M16 36 C74 50 140 58 210 58 L440 58 C520 58 585 50 626 34 L630 46 C610 72 560 94 480 98 L170 98 C96 96 42 70 16 36 Z" />' +
			// gunwale strip (moʻo) along the top edge
			'<path class="av-line av-thin" d="M40 49 C96 62 150 66 212 66 L438 66 C516 66 578 58 618 46" />' +
			'<path class="av-line av-sketch" d="M60 66 C110 82 160 88 222 89 L430 89 C500 88 556 80 604 64" />' +
			// decked bow (left) and stern (right) with raised tips
			'<path class="av-line av-fill" d="M16 26 C40 32 70 38 100 40 L104 54 C72 52 42 46 16 36 Z" />' +
			'<path class="av-line av-fill" d="M548 38 C580 36 606 30 626 22 L626 34 C606 44 580 50 552 53 Z" />' +
			'<path class="av-line av-fill" d="M16 26 L6 12 C10 9 15 10 18 14 L28 32 Z" />' +
			'<path class="av-line av-fill" d="M626 22 L638 8 C641 7 644 10 643 13 L630 40 Z" />' +
			'<path class="av-line av-thin" d="M60 38 L64 49 M76 39 L79 51 M580 36 L584 47 M596 32 L599 43" opacity="0.7" />' +
		'</svg>';
	var OUTRIGGER_SVG =
		'<svg class="av-hull" viewBox="0 0 640 180" aria-hidden="true">' +
			// the two ʻiako: across the hull, then curving down and out to the ama
			'<path class="av-tube-out" d="M262 36 C256 50 246 60 232 74 C216 92 206 114 202 144" />' +
			'<path class="av-tube-in"  d="M262 36 C256 50 246 60 232 74 C216 92 206 114 202 144" />' +
			'<path class="av-tube-out" d="M470 34 C464 48 454 58 440 72 C424 90 414 112 410 144" />' +
			'<path class="av-tube-in"  d="M470 34 C464 48 454 58 440 72 C424 90 414 112 410 144" />' +
			// the ama, pointed and turned up at the front
			'<path class="av-line av-fill" d="M118 142 C126 134 146 136 170 138 L452 138 C470 138 482 144 484 151 C480 160 466 164 450 164 L172 164 C146 164 124 154 118 142 Z" />' +
			'<path class="av-line av-thin" d="M140 146 C150 143 162 143 176 144 L456 144" opacity="0.7" />' +
			// lashings where the ʻiako meet the gunwales and the ama
			'<path class="av-line av-thin" d="M253 43 L268 47 M251 47 L266 51 M242 60 L254 66 M240 63 L252 69" />' +
			'<path class="av-line av-thin" d="M461 41 L476 45 M459 45 L474 49 M450 58 L462 64 M448 61 L460 67" />' +
			'<path class="av-line av-thin" d="M194 134 L211 136 M194 138 L211 140 M194 142 L211 144" />' +
			'<path class="av-line av-thin" d="M402 134 L419 136 M402 138 L419 140 M402 142 L419 144" />' +
		'</svg>';

	// Simple drawn water: a gently wavy surface line and loose horizontal ripple strokes, some
	// straight and some hooked back on themselves, like a pen sketch of calm sea.
	function seeded(n) {
		return function () {
			n |= 0; n = (n + 0x6D2B79F5) | 0;
			var t = Math.imul(n ^ (n >>> 15), 1 | n);
			t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
			return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
		};
	}
	// Ripple strokes for rows between y0 and y1, laid out over one tile of width T and repeated
	// across [0, W + T] so the group can slide left by T and loop seamlessly.
	function rippleStrokes(W, T, y0, y1, rowGap, s, seed) {
		var rnd = seeded(seed);
		var tileStrokes = [];
		for (var y = y0; y < y1; y += rowGap * (0.75 + rnd() * 0.5)) {
			var x = rnd() * 40 * s;
			while (x < T - 30 * s) {
				var len = (26 + rnd() * 120) * s;
				if (x + len > T - 4) break;
				var yy = y + (rnd() - 0.5) * 3 * s;
				var bend = (rnd() - 0.5) * 3 * s;
				var kind = rnd();
				var d;
				if (kind < 0.45) {
					// a plain, slightly bowed stroke
					d = 'M0 0 q' + (len / 2).toFixed(1) + ' ' + bend.toFixed(1) + ' ' + len.toFixed(1) + ' 0';
				} else {
					// a stroke that hooks back under itself at one end
					var h = (3 + rnd() * 3) * s, back = len * (0.35 + rnd() * 0.4);
					d = 'M0 0 q' + (len / 2).toFixed(1) + ' ' + bend.toFixed(1) + ' ' + len.toFixed(1) + ' 0' +
						' c' + (5 * s).toFixed(1) + ' 0 ' + (5 * s).toFixed(1) + ' ' + h.toFixed(1) + ' 0 ' + h.toFixed(1) +
						' q' + (-back / 2).toFixed(1) + ' ' + (-bend / 2).toFixed(1) + ' ' + (-back).toFixed(1) + ' 0';
				}
				tileStrokes.push({ x: x, y: yy, d: d });
				x += len + (22 + rnd() * 80) * s;
			}
		}
		var out = '';
		for (var ox = 0; ox < W + T; ox += T) {
			tileStrokes.forEach(function (st) {
				out += st.d.replace('M0 0', 'M' + (st.x + ox).toFixed(1) + ' ' + st.y.toFixed(1)) + ' ';
			});
		}
		return out;
	}
	// The water's surface: a low, uneven wavy line (period T so it loops with the ripples).
	function surfaceLine(W, T, y, s) {
		var d = '';
		for (var x = 0; x <= W + T + 6; x += 6) {
			var v = y + 1.6 * s * Math.sin(x / T * Math.PI * 2 * 5) + 1.1 * s * Math.sin(x / T * Math.PI * 2 * 9 + 1);
			d += (x ? ' L' : 'M') + x.toFixed(1) + ' ' + v.toFixed(1);
		}
		return d;
	}

	async function runMentors(links) {
		var main = document.getElementById('main');
		var header = main && main.querySelector('header.major');
		if (!main || !header || !links || links.length < 4 || window.scrollY > 40) return;
		if (getComputedStyle(main).position === 'static') main.style.position = 'relative';

		var mr = main.getBoundingClientRect();
		var W = mr.width;
		var s = clamp(Math.min(W * 0.62 / 640, 1), 0.48, 1);
		var hb = header.getBoundingClientRect().bottom - mr.top;     // bottom of the title's box
		var waterY = hb + 30 + 115 * s;                              // the hull's waterline
		var origMargin = parseFloat(getComputedStyle(header).marginBottom) || 0;
		var extra = 60 + 235 * s;

		// 1. Open up room under the title, and bring it into view if it's below the screen.
		header.style.transition = 'margin-bottom 0.9s ease';
		header.style.marginBottom = (origMargin + extra) + 'px';
		var bandBottom = mr.top + waterY + 112 * s;
		if (bandBottom > window.innerHeight - 20) {
			window.scrollTo({ top: window.scrollY + bandBottom - window.innerHeight + 40, behavior: 'smooth' });
		}

		var stage = document.createElement('div');
		stage.className = 'av-stage';
		stage.setAttribute('aria-hidden', 'true');

		// Water: a dark sea with a wavy surface line and drifting ripple strokes. Rows nearer the
		// viewer (lower down) drift a little faster, and every row bobs gently up and down.
		var waterTop = waterY - 12 * s, waterH = 130 * s;
		var T = 420 * s;              // one tile of ripples; it repeats across the page
		var y0 = waterY - waterTop;   // the hull's waterline, inside the water layer
		var yf = y0 + 74 * s;         // the ama's waterline, nearer the viewer
		function waterLayer(fillTop, surface, bands) {
			var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
			svg.setAttribute('class', 'av-water');
			svg.setAttribute('width', W);
			svg.setAttribute('height', waterH);
			svg.style.top = waterTop + 'px';
			var html = '<g class="av-drift" data-ms="26000">' +
				'<path class="av-water-fill" d="' + surfaceLine(W, T, fillTop, s) + ' L' + (W + T + 6) + ' ' + waterH + ' L0 ' + waterH + ' Z" />' +
				(surface ? '<path class="av-sea-line av-sea-top" d="' + surfaceLine(W, T, fillTop, s) + '" />' : '') +
			'</g>';
			bands.forEach(function (b) {
				html += '<g class="av-drift" data-ms="' + b.ms + '"><g class="av-swell" style="animation-delay:' + b.delay + 's">' +
					'<path class="av-sea-line" d="' + rippleStrokes(W, T, b.y0, b.y1, 12 * s, s, b.seed) + '" />' +
				'</g></g>';
			});
			svg.innerHTML = html;
			return svg;
		}
		var backWater = waterLayer(y0, true, [
			{ y0: y0 + 10 * s, y1: y0 + 34 * s, seed: 11, ms: 30000, delay: 0 },
			{ y0: y0 + 34 * s, y1: yf - 4 * s, seed: 23, ms: 22000, delay: -1.1 }
		]);
		var frontWater = waterLayer(yf, false, [
			{ y0: yf + 10 * s, y1: yf + 34 * s, seed: 37, ms: 16000, delay: -0.6 },
			{ y0: yf + 34 * s, y1: waterH - 6 * s, seed: 41, ms: 12000, delay: -1.7 }
		]);
		[backWater, frontWater].forEach(function (svg) {
			svg.querySelectorAll('.av-drift').forEach(function (g) {
				g.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-T) + 'px)' }],
					{ duration: +g.getAttribute('data-ms'), iterations: Infinity });
			});
		});
		backWater.style.opacity = 0;
		frontWater.style.opacity = 0;

		// The canoe, in two layers that move together, with the five aliens seated in it.
		// Seats from the bow (left, the way it's heading) to the stern; the little one sits at the stern.
		var seats = [
			{ x: -170, sc: 0.9, girl: true },
			{ x: -85, sc: 0.9 },
			{ x: 0, sc: 0.9 },
			{ x: 85, sc: 0.9 },
			{ x: 172, sc: 0.75, main: true }   // Tatum: the plumeria on the right
		];
		// Each of the first four seats holds the alien of the mentor it will go and stand beside.
		function seatSvg(st, i) {
			if (st.main) return MAIN_ALIEN_SVG;
			return links[i] ? mentorAlienSvg(links[i], i) : st.girl ? GIRL_ALIEN_SVG : ALIEN_SVG;
		}
		var SIT = 2, STAND = -40;     // where the aliens' feet are (seated: eyes above the side)
		function boatLayer(inner) {
			var b = document.createElement('div');
			b.className = 'av-boat';
			var bob = document.createElement('div');
			bob.className = 'av-bob';
			bob.innerHTML = inner;
			b.appendChild(bob);
			return b;
		}
		var seatHtml = seats.map(function (st) {
			return '<div class="av-seat">' + seatSvg(st, seats.indexOf(st)) + '</div>';
		}).join('');
		var boatBack = boatLayer(HULL_BACK_SVG + seatHtml + HULL_FRONT_SVG);
		var boatFront = boatLayer(OUTRIGGER_SVG);
		stage.appendChild(boatBack);
		stage.appendChild(backWater);
		stage.appendChild(boatFront);
		stage.appendChild(frontWater);
		main.appendChild(stage);

		var seatEls = Array.prototype.slice.call(boatBack.querySelectorAll('.av-seat'));
		var aliens = seatEls.map(function (el) { return el.querySelector('.av-alien'); });
		seatEls.forEach(function (el, i) {
			el.style.transform = AS(seats[i].x, SIT, seats[i].sc);
		});

		function B(x, r) { return 'translate(' + x + 'px,' + waterY + 'px) scale(' + s + ') rotate(' + (r || 0) + 'deg)'; }
		function moveBoat(frames, opts) {
			return Promise.all([play(boatBack, frames, opts), play(boatFront, frames, opts)]);
		}
		var xs = W + 340 * s, x0 = W / 2, xe = -340 * s;
		boatBack.style.transform = boatFront.style.transform = B(xs);

		await wait(500);
		play(backWater, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
		await play(frontWater, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 });

		// 2. The canoe glides in from the right and slows to a stop in the middle.
		await moveBoat([
			{ transform: B(xs, 0) },
			{ transform: B(x0 - 10 * s, -1) , offset: 0.85 },
			{ transform: B(x0, 0) }
		], { duration: 5200, easing: 'cubic-bezier(.3,.25,.4,1)' });
		await wait(300);

		// 3. Everyone stands up, one after another.
		await Promise.all(seatEls.map(function (el, i) {
			var st = seats[i];
			return wait(i * 140).then(function () {
				return play(el, [
					{ transform: AS(st.x, SIT, st.sc) },
					{ transform: AS(st.x, STAND - 10, st.sc), offset: 0.7 },
					{ transform: AS(st.x, STAND, st.sc) }
				], { duration: 450, easing: 'ease-out' });
			});
		}));
		await wait(700);

		// 4. The four bigger aliens leap out of the canoe, one after another, and each goes to stand
		//    beside their mentor further down the page.
		var UP = -95;   // feet clear of the hull at the top of the leap out
		var arrivals = [0, 1, 2, 3].map(function (i) {
			var link = links[i];
			return wait(i * 380).then(async function () {
				var st = seats[i];
				// Spring up out of the canoe...
				await play(seatEls[i], [
					{ transform: AS(st.x, STAND, st.sc) },
					{ transform: AS(st.x, UP, st.sc) }
				], { duration: 260, easing: 'ease-out' });

				// ...then swap for an alien that can roam the page, in front of everything.
				var now = main.getBoundingClientRect();
				var ar = link.getBoundingClientRect();
				var tx = ar.left + ar.width / 2 - now.left;
				var ty = ar.top + ar.height * (103 / 118) - now.top;
				var lx = (tx - x0) / s, ly = (ty - waterY) / s;
				var sc = ar.width / (104 * s);

				var walker = document.createElement('div');
				walker.className = 'av-boat';
				walker.style.transform = B(x0);
				walker.innerHTML = '<div class="av-seat">' + seatSvg(st, i) + '</div>';
				stage.appendChild(walker);
				var roamer = walker.firstChild;
				roamer.style.transform = AS(st.x, UP, st.sc);
				seatEls[i].style.visibility = 'hidden';

				var dist = Math.hypot((lx - st.x) * s, (ly - UP) * s);
				await play(roamer, [
					{ transform: AS(st.x, UP, st.sc, 0), easing: 'ease-out' },
					{ transform: AS(st.x + (lx - st.x) * 0.12, UP - 40, st.sc, -8), offset: 0.18, easing: 'ease-in' },
					{ transform: AS(lx, ly - 22 / s, sc, 6), offset: 0.9, easing: 'ease-out' },
					{ transform: AS(lx, ly, sc, 0) }
				], { duration: clamp(900 + dist * 0.9, 1300, 3000) });
				link.classList.remove('av-away');
				link.classList.add('av-land');
				walker.remove();
			});
		});
		await wait(4 * 380 + 300);

		// 5. The little one sits back down and the canoe carries on out to the left.
		var last = seats[4];
		await play(seatEls[4], [
			{ transform: AS(last.x, STAND, last.sc) },
			{ transform: AS(last.x, STAND - 12, last.sc), offset: 0.35 },
			{ transform: AS(last.x, SIT, last.sc) }
		], { duration: 500, easing: 'ease-in-out' });
		await wait(300);
		await moveBoat([
			{ transform: B(x0, 0) },
			{ transform: B(x0 - 14 * s, 1), offset: 0.12 },
			{ transform: B(xe, 0) }
		], { duration: 4600, easing: 'cubic-bezier(.5,0,.75,.6)' });

		// 6. The water fades and the space under the title closes back up.
		await Promise.all(arrivals);
		play(backWater, [{ opacity: 1 }, { opacity: 0 }], { duration: 600 });
		await play(frontWater, [{ opacity: 1 }, { opacity: 0 }], { duration: 600 });
		stage.remove();
		// Close the gap. If the visitor has already scrolled past it, close it instantly and scroll
		// up by the same amount, so the part of the page they're reading doesn't jump.
		var gapTop = header.getBoundingClientRect().bottom;
		if (gapTop < headerBottom() + 10) {
			var before = header.getBoundingClientRect().bottom + parseFloat(getComputedStyle(header).marginBottom);
			header.style.transition = 'none';
			header.style.marginBottom = '';
			var after = header.getBoundingClientRect().bottom + parseFloat(getComputedStyle(header).marginBottom);
			window.scrollTo({ top: window.scrollY - (before - after), left: 0, behavior: 'instant' });
			header.style.transition = '';
			return;
		}
		header.style.marginBottom = origMargin + 'px';
		await wait(950);
		header.style.transition = '';
		header.style.marginBottom = '';
	}

	/* ---------- CV page: the alien strolls in from the right carrying a spyglass, stops to look
	   up through it as a shooting star streaks across the sky, then strolls off to the left. ---------- */

	// A brass-style spyglass drawn along the x axis: eyepiece at (0,0), the wide end pointing left
	// toward x = -46. Three sections that get wider toward the lens, with rings at the joins.
	var SPYGLASS =
		'<path class="av-line av-fill" d="M-30 -6 L-46 -7.5 L-46 7.5 L-30 6 Z" />' +
		'<path class="av-line av-fill" d="M-14 -4.4 L-30 -5.2 L-30 5.2 L-14 4.4 Z" />' +
		'<path class="av-line av-fill" d="M0 -3.2 L-14 -3.6 L-14 3.6 L0 3.2 Z" />' +
		'<ellipse class="av-line av-fill" cx="1" cy="0" rx="2" ry="3.6" />' +
		'<ellipse class="av-line av-fill" cx="-14" cy="0" rx="1.8" ry="4.6" />' +
		'<ellipse class="av-line av-fill" cx="-30" cy="0" rx="2" ry="6.2" />' +
		'<ellipse class="av-line av-fill" cx="-46" cy="0" rx="2.6" ry="7.8" />' +
		'<ellipse class="av-line av-thin" cx="-46" cy="0" rx="1.3" ry="5" />' +
		'<path class="av-line av-thin" d="M-34 -3.4 L-42 -4.2 M-18 -2.4 L-26 -2.8 M-4 -1.6 L-10 -1.8" opacity="0.6" />';

	// The alien with legs that can step, and two ways of holding the spyglass: carried at its side
	// while it walks, and raised to its eye pointing up and to the left.
	var STARGAZER_SVG = alienSvg({
		flower: 'right',
		// carried: hanging from the left hand, pointing down
		hip: '<g class="av-carry">' +
				'<g class="av-prop" transform="translate(22 78) rotate(-62) scale(0.65)">' + SPYGLASS + '</g>' + limb(ARM_L_LINE, ARM_L_FILL) +
			'</g>',
		// raised to the eye: the left arm comes up beside the head to hold it
		arms: limb('M36.8 58 C32.5 52 30 42 29.2 26.5 M32.6 26 C34 36 37 45.5 41.5 51.5',
			'M36.8 58 C32.5 52 30 42 29.2 26.5 L32.6 26 C34 36 37 45.5 41.5 51.5 L40 56 Z', 'av-look'),
		front: '<g class="av-look">' +
				'<g class="av-prop" transform="translate(41.5 30) rotate(28) scale(0.7)">' + SPYGLASS + '</g>' +
				'<circle class="av-line av-fill" cx="30.4" cy="24.2" r="2.5" />' +
			'</g>'
	});



	// A shooting star: a bright four-point head with a tapering trail behind it (drawn heading left).
	var SHOOTING_STAR_SVG =
		'<svg class="av-shooting" viewBox="0 0 220 40" aria-hidden="true">' +
			'<defs><linearGradient id="av-trail" x1="0" y1="0" x2="1" y2="0">' +
				'<stop offset="0" stop-color="#fff" stop-opacity="0.95" /><stop offset="1" stop-color="#fff" stop-opacity="0" /></linearGradient></defs>' +
			'<path d="M20 17.5 L215 19 L215 21 L20 22.5 Z" fill="url(#av-trail)" />' +
			'<path class="av-line av-thin" d="M34 26 L150 23" stroke="url(#av-trail)" opacity="0.6" />' +
			'<path class="av-solid" d="M20 8 L22.6 17.4 L32 20 L22.6 22.6 L20 32 L17.4 22.6 L8 20 L17.4 17.4 Z" />' +
		'</svg>';

	async function runCV() {
		var hero = document.querySelector('.cv-hero');
		if (!hero) return;
		var W = hero.clientWidth, H = hero.clientHeight;
		var s = clamp(W / 1400, 0.62, 1) * 0.95;
		var ground = H - 14;                          // where the alien's feet are
		var speed = 150 * Math.max(s, 0.8);          // px per second

		var stage = document.createElement('div');
		stage.className = 'av-stage';
		stage.setAttribute('aria-hidden', 'true');
		var walker = document.createElement('div');
		walker.className = 'av-boat av-walker av-walking';
		walker.innerHTML = '<div class="av-seat">' + STARGAZER_SVG + '</div>';
		stage.appendChild(walker);
		hero.appendChild(stage);
		var alien = walker.querySelector('.av-alien');

		function at(x) { return 'translate(' + x + 'px,' + ground + 'px) scale(' + s + ')'; }
		function walk(from, to) {
			return play(walker, [{ transform: at(from) }, { transform: at(to) }],
				{ duration: Math.abs(to - from) / speed * 1000, easing: 'linear' });
		}

		// 1. Stroll in from the right.
		var startX = W + 70 * s, stopX = Math.round(W * (W < 737 ? 0.66 : 0.72)), endX = -80 * s;
		walker.style.transform = at(startX);
		await walk(startX, stopX);

		// 2. Stop, raise the spyglass and look up toward the top left of the sky.
		walker.classList.remove('av-walking');
		await wait(350);
		alien.classList.add('av-looking');
		await wait(600);

		// 3. A shooting star streaks across the sky in front of it.
		var star = document.createElement('div');
		star.className = 'av-star-fly';
		star.innerHTML = SHOOTING_STAR_SVG;
		stage.appendChild(star);
		var sw = 220 * s, ang = -18;   // trail angle: heading down and to the left
		var x0 = stopX - 60 * s, y0 = H * 0.08, x1 = W * (W < 737 ? 0.02 : 0.18), y1 = H * 0.08 + (x0 - x1) * Math.tan(-ang * Math.PI / 180);
		star.style.width = sw + 'px';
		star.style.height = (40 * s) + 'px';
		function sp(x, y) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + ang + 'deg)'; }
		await play(star, [
			{ transform: sp(x0, y0), opacity: 0 },
			{ transform: sp(x0 + (x1 - x0) * 0.15, y0 + (y1 - y0) * 0.15), opacity: 1, offset: 0.12 },
			{ transform: sp(x0 + (x1 - x0) * 0.8, y0 + (y1 - y0) * 0.8), opacity: 1, offset: 0.8 },
			{ transform: sp(x1, y1), opacity: 0 }
		], { duration: 1300, easing: 'cubic-bezier(.3,.1,.6,1)' });
		star.remove();

		// 4. A happy little bounce, then lower the spyglass.
		await play(walker.firstChild, [
			{ transform: 'translateY(0)' },
			{ transform: 'translateY(-10px)', offset: 0.4 },
			{ transform: 'translateY(0)' }
		], { duration: 420, easing: 'ease-out' });
		await wait(700);
		alien.classList.remove('av-looking');
		await wait(400);

		// 5. Stroll off to the left.
		walker.classList.add('av-walking');
		await walk(stopX, endX);
		stage.remove();
	}

	/* ---------- Research page: the alien walks in from the left past a drawing for each project
	   and plays with each one: it peeks through the telescope (a planet circles a star), nudges
	   two galaxies so they orbit each other, presses the button that fires the laser guide star,
	   and taps a star that goes supernova. Then it hops back in surprise and walks off. ---------- */

	// The walking alien, empty-handed: stepping legs, one hand on its hip, and an arm that can
	// reach out to the side or up high.
	var EXPLORER_SVG = alienSvg({
		flower: 'right',
		arms: '<g class="av-reach">' +
				limb('M59.5 52.5 C66 58 76 62 85.5 64.6 M84.6 68.4 C79 67.6 73 66.5 68.6 66',
					'M59.5 52.5 C66 58 76 62 85.5 64.6 L84.6 68.4 C79 67.6 73 66.5 68.6 66 L64 60 L57 52 Z') +
				'<circle class="av-line av-fill" cx="86.8" cy="66.6" r="2.6" />' +
			'</g>' +
			'<g class="av-reach-up">' +
				limb('M57.5 47 C64 45.5 70.5 43 75.5 38.5 M78.5 41 C75 46.5 69.5 52.5 63 57.6',
					'M57.5 47 C64 45.5 70.5 43 75.5 38.5 L78.5 41 C75 46.5 69.5 52.5 63 57.6 L60 56 L56 48 Z') +
				'<circle class="av-line av-fill" cx="77.6" cy="38.8" r="2.6" />' +
			'</g>'
	});



	async function runResearch() {
		var scene = document.querySelector('.rs-scene');
		if (!scene) return;
		var arts = {
			telescope: scene.querySelector('.rs-telescope'),
			galaxy: scene.querySelector('.rs-galaxy'),
			laser: scene.querySelector('.rs-laser'),
			supernova: scene.querySelector('.rs-supernova')
		};
		if (!arts.telescope || !arts.galaxy || !arts.laser || !arts.supernova) return;

		var box = scene.getBoundingClientRect();
		var W = box.width;
		var r0 = arts.telescope.getBoundingClientRect();
		var artH = r0.height;
		var ground = r0.bottom - box.top;
		var s = clamp(artH * 0.62 / 118, 0.35, 1.1);
		var speed = 120 * Math.max(s, 0.75);
		var K = 104 / 115 * s;                    // alien viewBox units -> px

		// Where a point of a drawing (in its 120 x 160 viewBox) sits on the stage
		function artX(svg, vx) { var r = svg.getBoundingClientRect(); return r.left - box.left + vx / 120 * r.width; }
		// Where the alien's centre must stand so that its point vbx lands on stage x
		function standFor(x, vbx) { return x - (vbx - 57.5) * K; }

		var stage = document.createElement('div');
		stage.className = 'av-stage';
		stage.setAttribute('aria-hidden', 'true');
		var walker = document.createElement('div');
		walker.className = 'av-boat av-walker av-walking';
		walker.innerHTML = '<div class="av-seat">' + EXPLORER_SVG + '</div>';
		stage.appendChild(walker);
		scene.appendChild(stage);
		var alien = walker.querySelector('.av-alien');
		var x = -90 * s;

		function at(px) { return 'translate(' + px + 'px,' + ground + 'px) scale(' + s + ')'; }
		walker.style.transform = at(x);
		async function walkTo(to) {
			walker.classList.add('av-walking');
			await play(walker, [{ transform: at(x) }, { transform: at(to) }],
				{ duration: Math.abs(to - x) / speed * 1000, easing: 'linear' });
			x = to;
			walker.classList.remove('av-walking');
			await wait(250);
		}
		function pose(name, on) { alien.classList.toggle(name, on); }
		function hop(h, ms) {
			return play(walker.firstChild, [
				{ transform: 'translateY(0)' }, { transform: 'translateY(' + (-h) + 'px)', offset: 0.45 }, { transform: 'translateY(0)' }
			], { duration: ms || 420, easing: 'ease-out', fill: 'none' });
		}

		// 1. HISPEC: lean in to the eyepiece; a planet circles the star the telescope points at.
		await walkTo(standFor(artX(arts.telescope, 31), 70));
		await play(alien, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(12deg)' }], { duration: 450, easing: 'ease-in-out' });
		var sky = arts.telescope.querySelector('.rs-t-sky');
		var planet = arts.telescope.querySelector('.rs-t-planet');
		play(sky, [{ transform: 'scale(1)' }, { transform: 'scale(1.35)', offset: 0.3 }, { transform: 'scale(1)' }], { duration: 900, fill: 'none' });
		var orbiting = true;
		(function orbit() {
			var t0 = performance.now();
			(function frame(now) {
				var a = (now - t0) / 1400 * Math.PI * 2;
				planet.setAttribute('cx', (100 + 17 * Math.cos(a)).toFixed(2));
				planet.setAttribute('cy', (30 + 5.5 * Math.sin(a)).toFixed(2));
				// behind the star on the far half of the orbit
				planet.style.opacity = Math.sin(a) < -0.2 && Math.abs(Math.cos(a)) < 0.35 ? 0 : 1;
				if (orbiting) requestAnimationFrame(frame);
			})(t0);
		})();
		await wait(2200);
		await play(alien, [{ transform: 'rotate(12deg)' }, { transform: 'rotate(0deg)' }], { duration: 400, easing: 'ease-in-out' });
		await hop(8 * s + 4);

		// 2. Galaxy mergers: reach up and give the left galaxy a nudge; the pair start orbiting each other.
		await walkTo(standFor(artX(arts.galaxy, 32), 80));
		pose('av-reaching-up', true);
		await wait(350);
		var pair = arts.galaxy.querySelector('.rs-g-pair');
		var ga = arts.galaxy.querySelector('.rs-g-a');
		var gb = arts.galaxy.querySelector('.rs-g-b');
		play(ga, [{ transform: 'translate(0,0)' }, { transform: 'translate(3px,-1px)' }, { transform: 'translate(0,0)' }], { duration: 300, fill: 'none' });
		await wait(250);
		pose('av-reaching-up', false);
		// the pair swing around each other: quickly at first, then settle into a slow, endless orbit
		await play(pair, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: 2400, easing: 'cubic-bezier(.3,0,.7,1)', fill: 'none' });
		pair.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }], { duration: 9000, iterations: Infinity, easing: 'linear' });
		await hop(8 * s + 4);
		await wait(300);

		// 3. Adaptive optics: press the button on the dome; a laser shoots up and lights a guide star.
		await walkTo(standFor(artX(arts.laser, 27), 88));
		pose('av-reaching', true);
		await wait(300);
		var btn = arts.laser.querySelector('.rs-btn');
		btn.classList.add('rs-on');
		await wait(250);
		pose('av-reaching', false);
		var beam = arts.laser.querySelector('.rs-beam');
		var gstar = arts.laser.querySelector('.rs-gstar');
		await play(beam, [{ opacity: 1, transform: 'scaleY(0)' }, { opacity: 1, transform: 'scaleY(1)' }], { duration: 550, easing: 'ease-in' });
		await play(gstar, [{ opacity: 0, transform: 'scale(0.2)' }, { opacity: 1, transform: 'scale(1.6)', offset: 0.5 }, { opacity: 1, transform: 'scale(1)' }], { duration: 600, easing: 'ease-out' });
		beam.animate([{ opacity: 1 }, { opacity: 0.65 }], { duration: 160, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
		gstar.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }], { duration: 700, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' });
		await hop(8 * s + 4);
		await wait(700);

		// 4. Supernovae: tap the star. It trembles, swells and bursts; the alien hops back in surprise.
		await walkTo(standFor(artX(arts.supernova, 44), 80));
		pose('av-reaching-up', true);
		await wait(400);
		pose('av-reaching-up', false);
		var star = arts.supernova.querySelector('.rs-sn-star');
		await play(star, [
			{ transform: 'translate(0,0) scale(1)' }, { transform: 'translate(-1.5px,0) scale(1.03)' }, { transform: 'translate(1.5px,0) scale(1.06)' },
			{ transform: 'translate(-1.5px,0) scale(1.1)' }, { transform: 'translate(1.5px,0) scale(1.15)' }, { transform: 'translate(0,0) scale(1.3)' }
		], { duration: 900, easing: 'ease-in' });
		var flash = arts.supernova.querySelector('.rs-sn-flash');
		var ring = arts.supernova.querySelector('.rs-sn-ring');
		var debris = arts.supernova.querySelector('.rs-sn-debris');
		var rem = arts.supernova.querySelector('.rs-sn-rem');
		play(flash, [{ opacity: 1, transform: 'scale(0.8)' }, { opacity: 0.9, transform: 'scale(2.6)', offset: 0.25 }, { opacity: 0, transform: 'scale(3.4)' }], { duration: 800, easing: 'ease-out' });
		star.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
		play(ring, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(3)' }], { duration: 1100, easing: 'ease-out' });
		play(debris, [{ opacity: 1, transform: 'scale(0.6)' }, { opacity: 0, transform: 'scale(1.6)' }], { duration: 1000, easing: 'ease-out' });
		// startled: jump back a little
		var back = x - 48 * s;
		play(walker, [{ transform: at(x) }, { transform: at(back) }], { duration: 480, easing: 'ease-out' });
		await hop(18 * s + 6, 480);
		x = back;
		await play(rem, [{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' });
		await wait(600);

		// 5. Walk off to the right.
		await walkTo(W + 90 * s);
		stage.remove();
	}

	/* ---------- Mentors page: an alien beside each mentor's photo. Click it to visit their
	   website; hover it and it waves. These are there for everyone, even without the flying. ---------- */
	var mentorLinks = Array.prototype.slice.call(document.querySelectorAll('.mentor-alien'));
	mentorLinks.forEach(function (a, i) {
		a.innerHTML = mentorAlienSvg(a, i);
	});
	function showMentorAliens() {
		mentorLinks.forEach(function (a) { a.classList.remove('av-away'); });
	}
	var flyToMentors = !CALM && mentorLinks.length && document.querySelector('#main .team-figure') && window.scrollY <= 40;
	// They arrive by saucer, so keep them out of sight until they get there.
	if (flyToMentors) mentorLinks.forEach(function (a) { a.classList.add('av-away'); });

	// Cats: asleep in the footer on every page once they've arrived this session. On the home page
	// they come out of the saucer again (unless the visitor asked for reduced motion).
	var isHome = !!document.querySelector('#banner .banner-intro');
	if (isHome && CALM) { setCatsAsleep(); putCatsToSleep(); }
	else if (!isHome && catsAsleep()) putCatsToSleep();

	if (CALM) return;
	window.addEventListener('load', function () {
		if (isHome) setTimeout(function () { runHome().catch(function () { setCatsAsleep(); putCatsToSleep(); }); }, 900);
		else if (document.querySelector('.cv-hero')) setTimeout(runCV, 600);
		else if (document.querySelector('.rs-scene')) setTimeout(function () { runResearch().catch(function () {}); }, 700);
		else if (document.querySelector('#main .team-figure')) {
			setTimeout(function () {
				runMentors(flyToMentors ? mentorLinks : []).catch(function () {}).then(showMentorAliens);
			}, 700);
		}
		else if (document.getElementById('ab-main') && document.querySelector('.ab-hero')) setTimeout(runAbout, 700);
	});
})();
