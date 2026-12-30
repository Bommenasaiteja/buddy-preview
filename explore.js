// Static preview of the Explore page: does in the browser what WordPress does on the server.
{
	const data = window.BUDDY, p = new URLSearchParams(location.search), $ = s => document.querySelector(s);
	const get = k => p.get(k) || '', words = get('q').toLowerCase().split(/\s+/).filter(Boolean);
	const saved = (document.cookie.match(/(?:^|; )buddy_saved=([^;]*)/)?.[1] || '').split('.');
	const sort = get('sort') || 'popular', base = location.pathname;
	const url = (k, v) => { const n = new URLSearchParams(p); n.delete('page'); v ? n.set(k, v) : n.delete(k); return base + (n.size ? '?' + n : '') + '#results'; };
	const ids = Object.keys(data).filter(id => {
		const d = data[id];
		return (get('saved') ? saved.includes(id) : d.type === 'experience')
			&& (!get('category') || d.category.includes(get('category'))) && (!get('interest') || d.interest.includes(get('interest')))
			&& (!get('price') || d.price === get('price')) && (!get('town') || d.town === get('town')) && (!get('pick') || d.pick === '1')
			&& words.every(w => d.text.includes(w));
	}).sort((a, b) => {
		const x = data[a], y = data[b];
		return { az: () => x.title.localeCompare(y.title), newest: () => y.date.localeCompare(x.date), price: () => x.price.length - y.price.length || x.title.localeCompare(y.title) }[sort]?.() ?? y.views - x.views;
	});
	const pages = Math.ceil(ids.length / 6), page = Math.min(Math.max(1, parseInt(get('page')) || 1), pages || 1);
	const grid = $('#cards'), all = Object.fromEntries([...grid.children].map(c => [c.dataset.id, c]));
	grid.replaceChildren(...ids.slice((page - 1) * 6, page * 6).map(id => all[id]));
	grid.classList.toggle('is-list', get('view') === 'list');

	const n = ids.length;
	$('.count').textContent = `${n} Result${n === 1 ? '' : 's'}`;
	$('.found').textContent = `${n} experience${n === 1 ? '' : 's'} found `;
	if (['q', 'category', 'interest', 'price', 'town', 'pick', 'saved'].some(get)) $('.found').append(Object.assign(document.createElement('a'), { href: base + '#results', textContent: 'Clear all filters' }));
	if (get('saved') || get('pick')) $('.found').previousElementSibling.firstChild.textContent = get('saved') ? 'In Your Bucket' : 'Buddy Picks';
	if (!n) { $('#none').hidden = false; $('#none').textContent = get('saved') ? 'Nothing saved yet. Tap the heart on any experience to add it to your bucket.' : 'Nothing matches those filters. Try removing one, or clear them all.'; }
	for (let i = 1; pages > 1 && i <= pages; i++) $('#pager').append(Object.assign(document.createElement('a'), { className: 'page-numbers' + (i === page ? ' current' : ''), href: url('page', i > 1 && i), textContent: i }));

	// Category cards and interest chips: keep other filters, click again to remove.
	for (const [sel, key] of [['.cats a', 'category'], ['.chips a', 'interest']]) document.querySelectorAll(sel).forEach(a => {
		const slug = new URL(a.href).searchParams.get(key), on = get(key) === slug;
		a.href = url(key, !on && slug);
		if (on) a.setAttribute('aria-current', 'true');
	});
	document.querySelectorAll('.views a').forEach((a, i) => {
		a.href = url('view', i && 'list');
		(get('view') === 'list') === !!i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
	});
	document.querySelectorAll('.searchbar, .filters form, .sort').forEach(f => {
		for (const [k, v] of p) {
			const el = f.elements[k];
			if (el) el.type === 'checkbox' ? el.checked = true : el.value = v;
			else if (k !== 'page' && v) f.append(Object.assign(document.createElement('input'), { type: 'hidden', name: k, value: v }));
		}
	});
	if (get('price') || get('town') || get('pick')) $('.filters').open = true;
	if (get('pick')) document.querySelectorAll('.site-menu a').forEach(a => a.textContent === 'Buddy Picks' ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
