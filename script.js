// Digital Farm Management Portal scripts
(function() {
    const PAGE = document.body.getAttribute('data-page') || '';

    // API Configuration
    const API_CONFIG = {
        baseURL: 'http://localhost:3000/api', // Change to your backend URL
        endpoints: {
            auth: {
                login: '/auth/login',
                logout: '/auth/logout',
                refresh: '/auth/refresh'
            },
            animals: '/animals',
            treatments: '/treatments',
            alerts: '/alerts',
            dashboard: '/dashboard/stats'
        }
    };

    // API Service
    class APIService {
        constructor() {
            this.baseURL = API_CONFIG.baseURL;
            this.token = localStorage.getItem('dfmp:token');
        }

        async request(endpoint, options = {}) {
            const url = `${this.baseURL}${endpoint}`;
            const config = {
                headers: {
                    'Content-Type': 'application/json',
                    ...(this.token && { 'Authorization': `Bearer ${this.token}` })
                },
                ...options
            };

            try {
                const response = await fetch(url, config);

                if (!response.ok) {
                    if (response.status === 401) {
                        this.handleUnauthorized();
                        throw new Error('Unauthorized');
                    }
                    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
                }

                const data = await response.json();
                return data;
            } catch (error) {
                console.error('API Request failed:', error);
                throw error;
            }
        }

        async get(endpoint) {
            return this.request(endpoint, { method: 'GET' });
        }

        async post(endpoint, data) {
            return this.request(endpoint, {
                method: 'POST',
                body: JSON.stringify(data)
            });
        }

        async put(endpoint, data) {
            return this.request(endpoint, {
                method: 'PUT',
                body: JSON.stringify(data)
            });
        }

        async delete(endpoint) {
            return this.request(endpoint, { method: 'DELETE' });
        }

        setToken(token) {
            this.token = token;
            if (token) {
                localStorage.setItem('dfmp:token', token);
            } else {
                localStorage.removeItem('dfmp:token');
            }
        }

        handleUnauthorized() {
            this.setToken(null);
            localStorage.removeItem('dfmp:user');
            window.location.href = 'index.html';
        }
    }

    const api = new APIService();

    // Storage keys (for fallback and user data)
    const STORAGE = {
        user: 'dfmp:user',
        token: 'dfmp:token'
    };

    // Helpers
    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (e) { return fallback; }
    }

    function writeJson(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

    function formatDate(d) {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function addDays(date, days) { return new Date(date.getTime() + days * 24 * 60 * 60 * 1000); }

    function escapeHtml(str) {
        return (str || '').replace(/[&<>"']/g, function(s) {
            return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '\'': '&#39;' }[s]);
        });
    }

    // Error handling
    function showError(message, element = null) {
        console.error(message);
        if (element) {
            element.textContent = message;
            element.className = 'form-message error';
        } else {
            alert(message);
        }
    }

    function showSuccess(message, element = null) {
        if (element) {
            element.textContent = message;
            element.className = 'form-message';
        }
    }

    // Loading states
    function showLoading(element, text = 'Loading...') {
        if (element) {
            element.disabled = true;
            element.innerHTML = `<span class="btn-text">${text}</span><span class="btn-icon">⏳</span>`;
        }
    }

    function hideLoading(element, originalText = 'Submit') {
        if (element) {
            element.disabled = false;
            element.innerHTML = `<span class="btn-text">${originalText}</span><span class="btn-icon">→</span>`;
        }
    }

    // Seed demo data (fallback for offline mode)
    function ensureSeed() {
        // Only seed if no backend data is available
        if (!readJson(STORAGE.alerts, null)) {
            writeJson('dfmp:alerts', [
                { id: 'al1', type: 'withdrawal', severity: 'high', message: '⚠ Withdrawal period not complete for Animal 102', date: new Date().toISOString() },
                { id: 'al2', type: 'mrl', severity: 'medium', message: '⚠ MRL exceeded in last lab test for Animal 204', date: new Date().toISOString() }
            ]);
        }
        if (!readJson('dfmp:animals', null)) {
            writeJson('dfmp:animals', [
                { aId: 'COW-101', species: 'Cattle', breed: 'Holstein', age: '3y', vaccination: 'FMD up-to-date', notes: 'Healthy' },
                { aId: 'GOAT-22', species: 'Goat', breed: 'Boer', age: '2y', vaccination: 'CDT due', notes: 'Monitor weight' }
            ]);
        }
        if (!readJson('dfmp:treatments', null)) {
            const d = new Date();
            writeJson('dfmp:treatments', [
                { id: 't1', animalId: 'COW-101', drugName: 'Oxytetracycline', dose: '10 mg/kg', frequency: 'Daily', reason: 'Mastitis', date: formatDate(addDays(d, -2)) },
                { id: 't2', animalId: 'GOAT-22', drugName: 'Penicillin', dose: '5 mg/kg', frequency: 'BID', reason: 'Infection', date: formatDate(addDays(d, -7)) }
            ]);
        }
    }

    // Footer year
    function setYear() { const y = document.getElementById('year'); if (y) y.textContent = String(new Date().getFullYear()); }

    // Nav active state
    function setActiveNav() {
        const hrefByPage = {
            'dashboard': 'dashboard.html',
            'livestock': 'livestock.html',
            'amu-logging': 'amu-logging.html',
            'alerts': 'alerts.html',
            'analytics': 'analytics.html',
            'about': 'about.html'
        };
        const current = hrefByPage[PAGE];
        if (!current) return;
        document.querySelectorAll('.site-nav a').forEach(a => {
            if (a.getAttribute('href') === current) a.classList.add('active');
        });
        const toggle = document.getElementById('nav-toggle');
        if (toggle) {
            toggle.addEventListener('click', function() {
                document.body.classList.toggle('nav-open');
            });
        }
    }

    // Role badge + logout
    function hydrateUserUi() {
        const user = readJson(STORAGE.user, null);
        const badge = document.getElementById('role-badge');
        if (badge && user) { badge.textContent = user.role; }
        const logout = document.getElementById('logout-btn');
        if (logout) {
            logout.addEventListener('click', async function() {
                try {
                    await api.post(API_CONFIG.endpoints.auth.logout);
                } catch (error) {
                    console.warn('Logout API call failed:', error);
                } finally {
                    api.setToken(null);
                    localStorage.removeItem(STORAGE.user);
                    window.location.href = 'index.html';
                }
            });
        }
    }

    // Login with API
    function setupLogin() {
        const form = document.getElementById('login-form');
        if (!form) return;
        const msg = document.getElementById('login-message');
        const submitBtn = form.querySelector('button[type="submit"]');

        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            const data = new FormData(form);
            const username = String(data.get('username') || '').trim();
            const password = String(data.get('password') || '').trim();
            const role = String(data.get('role') || '').trim();

            if (!username || !password || !role) {
                showError('Please fill all fields and select a role.', msg);
                return;
            }

            showLoading(submitBtn, 'Signing In...');

            try {
                const response = await api.post(API_CONFIG.endpoints.auth.login, {
                    username,
                    password,
                    role
                });

                if (response.success && response.token) {
                    api.setToken(response.token);
                    writeJson(STORAGE.user, { username, role, loggedInAt: new Date().toISOString() });
                    showSuccess('Login successful! Redirecting...', msg);
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 1000);
                } else {
                    showError(response.message || 'Login failed. Please try again.', msg);
                }
            } catch (error) {
                showError('Login failed. Please check your credentials and try again.', msg);
                console.error('Login error:', error);
            } finally {
                hideLoading(submitBtn, 'Sign In');
            }
        });

        // Add input focus effects
        const inputs = form.querySelectorAll('input, select');
        inputs.forEach(input => {
            input.addEventListener('focus', function() {
                this.parentElement.classList.add('focused');
            });
            input.addEventListener('blur', function() {
                this.parentElement.classList.remove('focused');
            });
        });
    }

    // Animals API
    async function loadAnimals() {
        try {
            const response = await api.get(API_CONFIG.endpoints.animals);
            return response.data || response;
        } catch (error) {
            console.warn('Failed to load animals from API, using fallback:', error);
            return readJson('dfmp:animals', []);
        }
    }

    async function saveAnimal(animal) {
        try {
            const response = await api.post(API_CONFIG.endpoints.animals, animal);
            return response.data || response;
        } catch (error) {
            console.warn('Failed to save animal to API, using fallback:', error);
            const animals = readJson('dfmp:animals', []);
            animals.unshift(animal);
            writeJson('dfmp:animals', animals);
            return animal;
        }
    }

    function renderAnimalsTable() {
        const tbody = document.querySelector('#animals-table tbody');
        if (!tbody) return;

        loadAnimals().then(animals => {
            tbody.innerHTML = '';
            if (animals.length === 0) {
                const tr = document.createElement('tr');
                const td = document.createElement('td');
                td.colSpan = 6;
                td.textContent = 'No animals yet.';
                td.style.color = '#5b6478';
                tr.appendChild(td);
                tbody.appendChild(tr);
                return;
            }
            animals.forEach(a => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${escapeHtml(a.aId)}</td>
                    <td>${escapeHtml(a.species)}</td>
                    <td>${escapeHtml(a.breed || '')}</td>
                    <td>${escapeHtml(a.age || '')}</td>
                    <td>${escapeHtml(a.vaccination || '')}</td>
                    <td>${escapeHtml(a.notes || '')}</td>
                `;
                tbody.appendChild(tr);
            });
        });
    }

    function setupAnimalForm() {
        const form = document.getElementById('animal-form');
        if (!form) return;
        const msg = document.getElementById('animal-message');
        const submitBtn = form.querySelector('button[type="submit"]');

        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            const data = new FormData(form);
            const animal = {
                aId: String(data.get('aId') || '').trim(),
                species: String(data.get('species') || '').trim(),
                breed: String(data.get('breed') || '').trim(),
                age: String(data.get('age') || '').trim(),
                vaccination: String(data.get('vaccination') || '').trim(),
                notes: String(data.get('notes') || '').trim()
            };

            if (!animal.aId || !animal.species) {
                showError('Animal ID and Species are required.', msg);
                return;
            }

            showLoading(submitBtn, 'Adding Animal...');

            try {
                await saveAnimal(animal);
                showSuccess('Animal added successfully!', msg);
                form.reset();
                renderAnimalsTable();
            } catch (error) {
                showError('Failed to add animal. Please try again.', msg);
                console.error('Add animal error:', error);
            } finally {
                hideLoading(submitBtn, 'Add Animal');
            }
        });
    }

    // Treatments API
    async function loadTreatments() {
        try {
            const response = await api.get(API_CONFIG.endpoints.treatments);
            return response.data || response;
        } catch (error) {
            console.warn('Failed to load treatments from API, using fallback:', error);
            return readJson('dfmp:treatments', []);
        }
    }

    async function saveTreatment(treatment) {
        try {
            const response = await api.post(API_CONFIG.endpoints.treatments, treatment);
            return response.data || response;
        } catch (error) {
            console.warn('Failed to save treatment to API, using fallback:', error);
            const treatments = readJson('dfmp:treatments', []);
            treatments.unshift(treatment);
            writeJson('dfmp:treatments', treatments);
            return treatment;
        }
    }

    function setupTreatmentForm() {
        const form = document.getElementById('treatment-form');
        if (!form) return;
        const msg = document.getElementById('form-message');
        const submitBtn = form.querySelector('button[type="submit"]');

        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            const data = new FormData(form);
            const record = {
                id: 't_' + Math.random().toString(36).slice(2, 9),
                animalId: String(data.get('animalId') || '').trim(),
                drugName: String(data.get('drugName') || '').trim(),
                dose: String(data.get('dose') || '').trim(),
                frequency: String(data.get('frequency') || '').trim(),
                reason: String(data.get('reason') || '').trim(),
                date: String(data.get('date') || '').trim()
            };

            if (!record.animalId || !record.drugName || !record.dose || !record.frequency || !record.reason || !record.date) {
                showError('Please fill in all fields.', msg);
                return;
            }

            showLoading(submitBtn, 'Saving Record...');

            try {
                await saveTreatment(record);
                showSuccess('Record saved successfully!', msg);
                alert('Treatment saved. Withdrawal ends on ' + formatDate(addDays(new Date(record.date), 5)) + '.');
                form.reset();
            } catch (error) {
                showError('Failed to save treatment. Please try again.', msg);
                console.error('Save treatment error:', error);
            } finally {
                hideLoading(submitBtn, 'Save Record');
            }
        });
    }

    // Dashboard API
    async function loadDashboardStats() {
        try {
            const response = await api.get(API_CONFIG.endpoints.dashboard);
            return response.data || response;
        } catch (error) {
            console.warn('Failed to load dashboard stats from API, using fallback:', error);
            const animals = readJson('dfmp:animals', []);
            const treatments = readJson('dfmp:treatments', []);
            const alerts = readJson('dfmp:alerts', []);

            return {
                totalAnimals: animals.length,
                totalTreatments: treatments.length,
                activeAlerts: alerts.length,
                mrlViolations: alerts.filter(a => a.type === 'mrl').length
            };
        }
    }

    function renderDashboard() {
        const tbody = document.querySelector('#records-table tbody');
        if (!tbody) return;

        Promise.all([loadDashboardStats(), loadTreatments()]).then(([stats, treatments]) => {
            // Update stats
            setStat('stat-animals', stats.totalAnimals);
            setStat('stat-treatments', stats.totalTreatments);
            setStat('stat-alerts', stats.activeAlerts);
            setStat('stat-violations', stats.mrlViolations);

            // Render recent treatments
            tbody.innerHTML = '';
            if (treatments.length === 0) {
                const tr = document.createElement('tr');
                const td = document.createElement('td');
                td.colSpan = 6;
                td.textContent = 'No activities yet.';
                td.style.color = '#5b6478';
                tr.appendChild(td);
                tbody.appendChild(tr);
                return;
            }
            treatments.slice(0, 10).forEach(r => {
                const d = new Date(r.date);
                const withdrawalEnd = addDays(d, 5);
                const isSafe = new Date() >= withdrawalEnd;
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${escapeHtml(r.animalId)}</td>
                    <td>${escapeHtml(r.drugName)}</td>
                    <td>${escapeHtml(r.dose)}</td>
                    <td>${formatDate(d)}</td>
                    <td>${formatDate(withdrawalEnd)}</td>
                    <td><span class="status-pill ${isSafe ? 'status-safe' : 'status-alert'}">${isSafe ? 'Safe' : 'In Withdrawal'}</span></td>
                `;
                tbody.appendChild(tr);
            });
        });
    }

    function setStat(id, val) { const el = document.getElementById(id); if (el) el.textContent = String(val); }

    // Alerts API
    async function loadAlerts() {
        try {
            const response = await api.get(API_CONFIG.endpoints.alerts);
            return response.data || response;
        } catch (error) {
            console.warn('Failed to load alerts from API, using fallback:', error);
            return readJson('dfmp:alerts', []);
        }
    }

    function renderAlerts() {
        const container = document.getElementById('alerts-container');
        if (!container) return;

        loadAlerts().then(alerts => {
            container.innerHTML = '';
            if (alerts.length === 0) {
                const p = document.createElement('p');
                p.textContent = 'No alerts right now.';
                p.style.color = '#5b6478';
                container.appendChild(p);
                return;
            }
            alerts.forEach(a => {
                const card = document.createElement('article');
                const sevClass = a.severity === 'high' ? 'alert-high' : (a.severity === 'medium' ? 'alert-medium' : 'alert-low');
                card.className = 'card alert-card ' + sevClass;
                card.style.padding = '14px';
                const severityClass = a.severity === 'high' ? 'status-alert' : (a.severity === 'low' ? 'status-safe' : '');
                card.innerHTML = `
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;">
                        <div style="display:flex;flex-direction:column;gap:4px;">
                            <div style="font-weight:700;">${escapeHtml(a.message)}</div>
                            <div style="font-size:12px;color:#5b6478;">${formatDate(new Date(a.date))}</div>
                        </div>
                        <span class="status-pill ${severityClass}">${a.severity.toUpperCase()}</span>
                    </div>
                `;
                container.appendChild(card);
            });
        });
    }

    // Init
    ensureSeed();
    setYear();
    setActiveNav();
    hydrateUserUi();
    setupLogin();
    setupAnimalForm();
    setupTreatmentForm();
    if (PAGE === 'livestock') renderAnimalsTable();
    if (PAGE === 'dashboard') renderDashboard();
    if (PAGE === 'alerts') renderAlerts();
})();