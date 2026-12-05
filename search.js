const searchForm = document.querySelector('.searchbar');
const carCards = document.querySelectorAll('.car-card');
const bodyTypes = ['Coupe Sports car','Coupe Sports car','Coupe Sports car','Coupe Sports car','Coupe Sports car','Coupe Sports car','Coupe Sports car','Coupe Sports car','Sedan','Sedan','Sedan','Sedan','Sedan','Sedan','Sedan','Coupe','Coupe Sports car','Coupe Sports car','Sedan','Coupe Sports car'];

searchForm.addEventListener('submit', function(event) {
    event.preventDefault();
    const name = searchForm.querySelector('input').value.toLowerCase().trim();
    const filters = searchForm.querySelectorAll('select');
    const body = filters[0].value;
    const budget = filters[1].selectedIndex;
    let count = 0;
    carCards.forEach(function(card, index) {
        const model = card.querySelector('h3').textContent.toLowerCase();
        const price = parseFloat(card.querySelector('.price').textContent.replace('₹', ''));
        const matchesBody = body === 'All body types' || bodyTypes[index].includes(body);
        const matchesBudget = budget === 0 || (budget === 1 && price < 0.5) || (budget === 2 && price >= 0.5 && price <= 1) || (budget === 3 && price > 1);
        const visible = model.includes(name) && matchesBody && matchesBudget;
        card.hidden = !visible;
        if (visible) count++;
    });
    document.querySelector('#search-result').textContent = count ? count + ' matching vehicles' : 'No matching vehicles. Try different filters.';
    document.querySelector('.section-head .pill').textContent = count + ' VEHICLES';
});
