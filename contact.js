document.querySelector('#contact-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.currentTarget, b = f.querySelector('button');
    b.disabled = true;
    try {
        await AV.send(new FormData(f));
        f.reset();
        f.querySelector('.notice').textContent = 'Message submitted successfully.';
    }
    catch {
        f.querySelector('.notice').textContent = 'Submission failed. Check Netlify deployment and connection.';
    }
    finally {
        b.disabled = false;
    }
});
