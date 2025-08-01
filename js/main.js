document.addEventListener('DOMContentLoaded', () => {
    const profileCardButtons = document.querySelectorAll('.js-profile-card-btn');
    const profileCards = document.querySelectorAll('.js-activity-card');
    let timeTrackingData = [];

    function animateValue(element, start, end, duration = 700) {
        if (start === end) {
            element.textContent = end;
            return;
        }
        const range = end - start;
        let startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            element.textContent = Math.round(start + range * progress);
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                element.textContent = end;
            }
        }
        requestAnimationFrame(step);
    }

    function renderCards(period) {
        profileCards.forEach(card => {
            const cardTitle = card.getAttribute('data-card');
            const item = timeTrackingData.find(item => item.title === cardTitle);
            if (item) {
                const { current, previous } = item.timeframes[period.toLowerCase()];
                const currentEl = card.querySelector('.activity-card__value span');
                const previousEl = card.querySelector('.activity-card__time span');

                const prevCurrent = Number(currentEl.textContent) || 0;
                const prevPrevious = Number(previousEl.textContent) || 0;

                animateValue(currentEl, prevCurrent, current);
                animateValue(previousEl, prevPrevious, previous);

                let label = '';
                if (period === 'Daily') label = 'Yesterday';
                if (period === 'Weekly') label = 'Last Week';
                if (period === 'Monthly') label = 'Last Month';
                card.querySelector('.activity-card__time').childNodes[0].nodeValue = label + ' - ';
            }
        });
    }

    function toggleActive(item) {
        profileCardButtons.forEach(btn => btn.classList.remove('active'));
        item.classList.add('active');
    }

    fetch('./data/data.json')
        .then(response => {
            if (!response.ok) return console.log('Ошибка загрузки данных');
            return response.json();
        })
        .then(data => {
            timeTrackingData = data;
            renderCards('Weekly');
            profileCardButtons[1].classList.add('active');

            profileCardButtons.forEach(btn => btn.addEventListener('click', function () {
                toggleActive(btn);
                const period = btn.getAttribute('data-type');
                renderCards(period);
            }));
        });
});