function render() {
    const box = document.querySelector('#records');
    box.replaceChildren();
    const rows = AV.read();
    if (!rows.length)
        box.textContent = 'No saved requests.';
    for (const r of rows) {
        const p = document.createElement('p');
        p.className = 'panel';
        p.textContent = [r.type, r.vehicle, r.price, r.reference, r.date, r.start, r.end].filter(Boolean).join(' | ');
        box.append(p);
    }
}
render();
document.querySelector('#clear').onclick = () => {
    if (confirm('Clear local history? Submitted requests remain in Netlify.')) {
        localStorage.removeItem('av-history');
        render();
    }
};
