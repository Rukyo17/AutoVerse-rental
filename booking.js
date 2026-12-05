(() => {
    const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
    const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
    const days = (a, b) => (Date.parse(b) - Date.parse(a)) / 86400000;
    const dialog = document.createElement('dialog');
    dialog.className = 'av-book';
    document.body.append(dialog);
    const search = document.querySelector('.searchbar');
    if (search && document.querySelector('[data-book="rent"]')) {
        const dates = search.querySelectorAll('input[type=date]');
        dates.forEach(d => d.min = today());
        const find = search.querySelector('button');
        find.type = 'submit';
        search.addEventListener('submit', e => {
            e.preventDefault();
            if (!search.querySelector('input').value.trim() || !dates[0].value || !(days(dates[0].value, dates[1].value) > 0)) {
                alert('Enter a pickup location and valid pickup and return dates.');
                return;
            }
            const count = days(dates[0].value, dates[1].value);
            document.querySelectorAll('.rent-card').forEach(card => {
                const rate = Number(card.querySelector('.price').textContent.match(/[\d,]+/)[0].replaceAll(',', ''));
                let estimate = card.querySelector('.rental-estimate');
                if (!estimate) {
                    estimate = document.createElement('p');
                    estimate.className = 'notice rental-estimate';
                    card.querySelector('.car-info').append(estimate);
                }
                estimate.textContent = count + ' day(s): ' + money(rate * count) + ' estimated total';
            });
            document.querySelector('#rental-result').textContent = 'Estimated costs for ' + count + ' day(s). Availability must be confirmed.';
            document.querySelector('.rent-card').scrollIntoView({ behavior: 'smooth' });
        });
    }
    document.querySelectorAll('[data-book]').forEach(button => button.addEventListener('click', () => {
        const rent = button.dataset.book === 'rent';
        const card = button.closest('.rent-card');
        const name = (rent ? card.querySelector('h3') : document.querySelector('h1')).textContent.trim();
        const price = (rent ? card.querySelector('.price') : document.querySelector('.listing .price')).textContent.trim();
        const rate = rent ? Number(price.match(/[\d,]+/)[0].replaceAll(',', '')) : 0;
        dialog.innerHTML = `<h2>${rent ? 'Rent Car' : 'Buy Car'}</h2><p class="av-vehicle"></p><p class="av-total"></p><form><label>Full name<input name="customer" required autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label><label>Phone<input name="phone" type="tel" required minlength="7" maxlength="20" pattern="[+]?[0-9]{7,15}" autocomplete="tel"></label>${rent ? '<label>Pickup location<input name="location" required></label><label>Pickup date<input name="start" type="date" required></label><label>Return date<input name="end" type="date" required></label>' : ''}<p>Contact details are sent to Netlify Forms for this request. Use test details for classroom demonstrations.</p><p>Demo booking only. No payment or real reservation will be made.</p><button type="submit">${rent ? 'Confirm rental request' : 'Confirm purchase request'}</button><button type="button" class="av-close">Cancel</button></form>`;
        dialog.querySelector('.av-vehicle').textContent = name + ' — ' + price;
        const form = dialog.querySelector('form');
        const total = dialog.querySelector('.av-total');
        let count = 0;
        function update() {
            if (!rent) {
                total.textContent = 'Indicative purchase price: ' + price;
                return;
            }
            count = days(form.start.value, form.end.value);
            form.end.setCustomValidity(form.end.value && !(count > 0) ? 'Return date must be after pickup date.' : '');
            total.textContent = count > 0 ? `${count} day(s) × ${money(rate)} = ${money(count * rate)}` : 'Select valid rental dates';
        }
        if (rent) {
            const inputs = search?.querySelectorAll('input');
            form.location.value = inputs?.[0]?.value || '';
            form.start.min = form.end.min = today();
            form.start.value = inputs?.[1]?.value || today();
            form.end.value = inputs?.[2]?.value || '';
            form.addEventListener('input', update);
        }
        update();
        dialog.querySelector('.av-close').onclick = () => dialog.close();
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            update();
            if (!form.reportValidity() || (rent && !(count > 0)))
                return;
            const ref = 'AV-' + crypto.randomUUID();
            const summary = rent ? `${name} | ${count} day(s) | ${money(count * rate)}` : `${name} | ${price}`;
            const fields = new FormData(form);
            fields.set('form-name', rent ? 'rental' : 'purchase');
            fields.set('reference', ref);
            fields.set('vehicle', name);
            fields.set('price', rent ? money(count * rate) : price);
            if (rent)
                fields.set('days', String(count));
            const submit = form.querySelector('[type=submit]');
            submit.disabled = true;
            try {
                await AV.send(fields);
                const saved = AV.save({ reference: ref, vehicle: name, price: fields.get('price'), type: rent ? 'Rental' : 'Purchase', date: new Date().toISOString(), start: fields.get('start'), end: fields.get('end') });
                dialog.innerHTML = '<h2>Request submitted</h2><p class="av-summary"></p><p class="av-ref"></p><p class="av-note"></p><button type="button">Done</button>';
                dialog.querySelector('.av-summary').textContent = summary;
                dialog.querySelector('.av-ref').textContent = ref;
                dialog.querySelector('.av-note').textContent = 'No payment taken or reservation guaranteed. ' + (saved ? 'Saved to your browser history.' : 'Browser history unavailable.');
                dialog.querySelector('button').onclick = () => dialog.close();
            }
            catch (err) {
                alert('Request could not be submitted. ' + (err && err.message ? err.message : 'Check your connection and Netlify Forms setup.'));
                console.error('AutoVerse form error:', err);
                submit.disabled = false;
            }
        });
        dialog.showModal();
    }));
})();
