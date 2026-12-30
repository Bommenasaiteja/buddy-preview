// Saved hearts: a cookie of post ids, so the Explore page can list them without an account.
const readSaved = () => new Set((document.cookie.match(/(?:^|; )buddy_saved=([^;]*)/)?.[1] || '').split('.').filter(Boolean));
const paint = () => {
	const saved = readSaved();
	document.querySelectorAll('[data-save]').forEach(b => b.setAttribute('aria-pressed', saved.has(b.dataset.save)));
};
paint();

const player = document.getElementById('player');
const frame = player.querySelector('.player-frame');

document.addEventListener('click', e => {
	const heart = e.target.closest('[data-save]');
	if (heart) {
		const saved = readSaved(), id = heart.dataset.save;
		saved.delete(id) || saved.add(id);
		document.cookie = `buddy_saved=${[...saved].slice(-200).join('.')};path=/;max-age=31536000;samesite=lax`;
		paint();
	}
	const play = e.target.closest('[data-video]');
	if (play) {
		const url = play.dataset.video;
		const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/)?.[1];
		const el = document.createElement(yt ? 'iframe' : 'video');
		if (yt) Object.assign(el, { src: `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1`, allow: 'autoplay; fullscreen; encrypted-media', title: play.dataset.title });
		else Object.assign(el, { src: url, controls: true, autoplay: true, playsInline: true });
		frame.replaceChildren(el);
		player.querySelector('h2').textContent = play.dataset.title;
		player.showModal();
	}
});
player.addEventListener('close', () => frame.replaceChildren());
// Safari has no closedby yet.
if (!('closedBy' in HTMLDialogElement.prototype)) player.addEventListener('click', e => {
	if (e.target !== player) return;
	const r = player.getBoundingClientRect();
	if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) player.close();
});

document.getElementById('sort')?.addEventListener('change', e => e.target.form.requestSubmit());
if (location.hash === '#q') document.getElementById('q')?.focus();

document.querySelectorAll('.slider').forEach(s => {
	const track = s.querySelector('.track'), prev = s.querySelector('.prev'), next = s.querySelector('.next');
	const update = () => {
		const max = track.scrollWidth - track.clientWidth;
		const focused = document.activeElement;
		prev.hidden = track.scrollLeft < 8;
		next.hidden = track.scrollLeft > max - 8;
		if (focused === prev && prev.hidden) next.focus();
		if (focused === next && next.hidden) prev.focus();
	};
	const go = dir => track.scrollBy({ left: dir * track.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
	prev.addEventListener('click', () => go(-1));
	next.addEventListener('click', () => go(1));
	track.addEventListener('scroll', update, { passive: true });
	new ResizeObserver(update).observe(track);
});
