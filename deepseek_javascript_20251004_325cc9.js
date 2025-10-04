class CountdownApp {
    constructor() {
        this.currentEvent = null;
        this.events = JSON.parse(localStorage.getItem('countdownEvents')) || [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderSavedEvents();
        this.loadCurrentEvent();
        
        // Register service worker for PWA
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('./service-worker.js')
                .then(() => console.log('Service Worker Registered'))
                .catch(err => console.log('Service Worker Registration Failed'));
        }
    }

    bindEvents() {
        document.getElementById('startCountdown').addEventListener('click', () => this.startCountdown());
        document.getElementById('resetBtn').addEventListener('click', () => this.resetCountdown());
    }

    startCountdown() {
        const eventName = document.getElementById('eventName').value.trim();
        const targetDate = document.getElementById('targetDate').value;

        if (!eventName || !targetDate) {
            alert('Please enter both event name and date');
            return;
        }

        this.currentEvent = {
            name: eventName,
            date: targetDate
        };

        this.saveEvent(eventName, targetDate);
        this.showCountdown();
        this.updateCountdown();
    }

    saveEvent(name, date) {
        // Avoid duplicates
        this.events = this.events.filter(event => event.name !== name);
        this.events.unshift({ name, date });
        localStorage.setItem('countdownEvents', JSON.stringify(this.events));
        this.renderSavedEvents();
    }

    showCountdown() {
        document.querySelector('.input-section').classList.add('hidden');
        document.querySelector('.display-section').classList.remove('hidden');
    }

    updateCountdown() {
        if (!this.currentEvent) return;

        const countdown = setInterval(() => {
            if (!this.currentEvent) {
                clearInterval(countdown);
                return;
            }

            const targetDate = new Date(this.currentEvent.date);
            const now = new Date();
            const difference = targetDate - now;

            if (difference <= 0) {
                this.displayEventDay();
                clearInterval(countdown);
                return;
            }

            const days = Math.floor(difference / (1000 * 60 * 60 * 24));
            this.displayCountdown(days);
        }, 1000);
    }

    displayCountdown(days) {
        document.getElementById('currentEvent').textContent = this.currentEvent.name;
        document.getElementById('days').textContent = days;

        const message = days === 0 ? "It's today! 🎉" : 
                       days === 1 ? "Tomorrow!" : 
                       `${days} days to go!`;
        document.getElementById('countdownMessage').textContent = message;
    }

    displayEventDay() {
        document.getElementById('days').textContent = "0";
        document.getElementById('countdownMessage').textContent = "The event is today! 🎉";
    }

    resetCountdown() {
        this.currentEvent = null;
        document.querySelector('.input-section').classList.remove('hidden');
        document.querySelector('.display-section').classList.add('hidden');
        document.getElementById('eventName').value = '';
        document.getElementById('targetDate').value = '';
    }

    loadCurrentEvent() {
        if (this.events.length > 0) {
            this.currentEvent = this.events[0];
            this.showCountdown();
            this.updateCountdown();
        }
    }

    renderSavedEvents() {
        const eventsList = document.getElementById('eventsList');
        eventsList.innerHTML = '';

        this.events.forEach((event, index) => {
            const eventElement = document.createElement('div');
            eventElement.className = 'event-item';
            eventElement.innerHTML = `
                <div class="event-info">
                    <h4>${event.name}</h4>
                    <span>${new Date(event.date).toLocaleDateString()}</span>
                </div>
                <button class="delete-btn" data-index="${index}">Delete</button>
            `;
            eventsList.appendChild(eventElement);
        });

        // Add delete event listeners
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = e.target.getAttribute('data-index');
                this.deleteEvent(index);
            });
        });
    }

    deleteEvent(index) {
        this.events.splice(index, 1);
        localStorage.setItem('countdownEvents', JSON.stringify(this.events));
        this.renderSavedEvents();
        
        // If we deleted the current event, reset
        if (this.currentEvent && index == 0) {
            this.resetCountdown();
        }
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new CountdownApp();
});