window.AV = { async send(fields) {
        if (location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname))
            throw Error('Deploy to Netlify first');
        const response = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(fields).toString() });
        if (!response.ok)
            throw Error('Netlify returned HTTP ' + response.status + '. Verify that form detection is enabled and redeploy the site.');
    }, read() {
        try {
            return JSON.parse(localStorage.getItem('av-history') || '[]');
        }
        catch {
            return [];
        }
    }, save(record) {
        try {
            localStorage.setItem('av-history', JSON.stringify([...this.read(), record]));
            return true;
        }
        catch {
            return false;
        }
    } };
