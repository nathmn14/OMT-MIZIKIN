// ============================================
// ROUTING & NAVIGATION
// ============================================

function renderLoading(message = "Chargement...") {
    const app = document.getElementById('app');
    if (!app) return;
    app.innerHTML = `
        <div class="min-h-screen flex items-center justify-center">
            <div class="bg-white rounded-xl shadow-lg p-6 flex items-center gap-4">
                <div class="spinner"></div>
                <div>
                    <div class="text-slate-800 font-bold">${message}</div>
                    <div class="text-slate-500 text-sm">Veuillez patienter</div>
                </div>
            </div>
        </div>
    `;
}

function persistNavigationToast(toast) {
    if (!toast?.message) return;
    try {
        sessionStorage.setItem('omt_navigation_toast', JSON.stringify(toast));
    } catch (e) { }
}

function consumeNavigationToast() {
    try {
        const raw = sessionStorage.getItem('omt_navigation_toast');
        if (!raw) return;
        sessionStorage.removeItem('omt_navigation_toast');
        const toast = JSON.parse(raw);
        if (toast?.message) showToast(toast.message, toast.type || 'info');
    } catch (e) { }
}

const PAGE_DOCUMENTS = Object.freeze({
    home: 'public-home',
    'event-detail': 'public-event',
    checkout: 'public-checkout',
    success: 'public-success',
    'ticket-success': 'public-success',
    login: 'login',
    register: 'register',
    'dashboard-admin': 'admin',
    'admin-users': 'admin-users',
    'dashboard-orga': 'organizer',
    'create-event': 'organizer-new',
    'manage-event': 'organizer-event',
    'dashboard-verif': 'verifier',
});

const Router = {
    currentData: null,
    currentPage: null,
    routePaths: {
        home: '/',
        login: '/login',
        register: '/register',
        'dashboard-admin': '/dashboard/admin',
        'admin-users': '/dashboard/admin/users',
        'dashboard-orga': '/dashboard/organizer',
        'create-event': '/dashboard/organizer/events/new',
        'dashboard-verif': '/dashboard/verifier',
    },

    buildPath(page, data = null) {
        if (page === 'event-detail' && data?.eventId) {
            return `/events/${data.eventId}`;
        }
        if (page === 'checkout' && data?.eventId) {
            const query = new URLSearchParams();
            if (data.type != null) query.set('type', data.type);
            if (data.prix != null) query.set('prix', data.prix);
            if (data.categoryId != null) query.set('categoryId', data.categoryId);
            if (data.quantity != null) query.set('quantity', data.quantity);
            const queryString = query.toString();
            return `/events/${data.eventId}/checkout${queryString ? `?${queryString}` : ''}`;
        }
        if (page === 'create-event' && data?.eventId) {
            return `/dashboard/organizer/events/new?event_id=${encodeURIComponent(data.eventId)}`;
        }
        if ((page === 'success' || page === 'ticket-success') && data?.eventId) {
            return `/events/${data.eventId}/success`;
        }
        if (page === 'manage-event' && data?.eventId) {
            return `/dashboard/events/${data.eventId}`;
        }
        return this.routePaths[page] || '/';
    },

    parsePath(pathname, search = window.location.search) {
        const cleanPath = pathname || '/';
        const query = new URLSearchParams(search || '');

        if (cleanPath === '/' || cleanPath === '') return { page: 'home', data: null };
        if (cleanPath === '/login') return { page: 'login', data: null };
        if (cleanPath === '/register') return { page: 'register', data: null };
        if (cleanPath === '/dashboard/admin') return { page: 'dashboard-admin', data: null };
        if (cleanPath === '/dashboard/admin/users') return { page: 'admin-users', data: null };
        if (cleanPath === '/dashboard/organizer') return { page: 'dashboard-orga', data: null };
        if (cleanPath === '/dashboard/organizer/events/new') {
            const eventId = query.has('event_id') ? Number(query.get('event_id')) : null;
            return {
                page: 'create-event',
                data: { eventId: Number.isInteger(eventId) && eventId > 0 ? eventId : null }
            };
        }
        if (cleanPath === '/dashboard/verifier') return { page: 'dashboard-verif', data: null };

        let match = cleanPath.match(/^\/events\/(\d+)$/);
        if (match) return { page: 'event-detail', data: { eventId: Number(match[1]) } };

        match = cleanPath.match(/^\/events\/(\d+)\/checkout$/);
        if (match) {
            const price = query.has('prix') ? Number(query.get('prix')) : null;
            const categoryId = query.has('categoryId') ? Number(query.get('categoryId')) : null;
            const quantity = query.has('quantity') ? Number(query.get('quantity')) : null;
            return {
                page: 'checkout',
                data: {
                    eventId: Number(match[1]),
                    type: query.get('type'),
                    prix: Number.isFinite(price) ? price : null,
                    categoryId: Number.isFinite(categoryId) ? categoryId : null,
                    quantity: Number.isInteger(quantity) && quantity > 0 ? quantity : 1,
                }
            };
        }

        match = cleanPath.match(/^\/events\/(\d+)\/success$/);
        if (match) return { page: 'ticket-success', data: { eventId: Number(match[1]) } };

        match = cleanPath.match(/^\/dashboard\/events\/(\d+)$/);
        if (match) return { page: 'manage-event', data: { eventId: Number(match[1]) } };

        return null;
    },

    async init() {
        if (OMT_STATE.accessToken) {
            try {
                await apiMe();
            } catch (e) {
                saveTokens(null, null);
            }
        }

        const path = `${window.location.pathname || '/'}${window.location.search || ''}`;
        const route = this.parsePath(window.location.pathname, window.location.search);
        if (!route) {
            window.location.replace('/');
            return;
        }

        await this.navigate(route.page, route.data, { replace: true, path });
    },

    async navigate(page, data = null, options = {}) {
        const targetDocument = PAGE_DOCUMENTS[page];
        if (!targetDocument) {
            console.error(`Aucun document n'est déclaré pour la page "${page}".`);
            return;
        }

        const currentPath = `${window.location.pathname || '/'}${window.location.search || ''}`;
        const nextPath = options.path || this.buildPath(page, data);
        const currentDocument = document.body?.dataset.page || '';

        if (currentDocument !== targetDocument) {
            if (currentDocument === 'verifier') {
                try {
                    if (typeof stopScanner === 'function') stopScanner();
                } catch (e) { }
            }
            persistNavigationToast(options.flash);
            window.location.assign(nextPath);
            return;
        }

        const app = document.getElementById('app');
        if (!app) return;
        if (typeof closeMobileMenu === 'function') closeMobileMenu();
        window.scrollTo(0, 0);

        this.currentPage = page;
        this.currentData = data;

        if (options.replace) {
            window.history.replaceState({ page, data }, '', nextPath);
        } else if (currentPath !== nextPath) {
            window.history.pushState({ page, data }, '', nextPath);
        }

        if (currentDocument === 'verifier' && page !== 'dashboard-verif') {
            try {
                if (typeof stopScanner === 'function') stopScanner();
            } catch (e) { }
        }

        const handler = window.OMT_PAGE_HANDLERS?.[page];
        if (typeof handler !== 'function') {
            throw new Error(`Le gestionnaire de page "${page}" n'a pas été chargé.`);
        }

        await handler({ app, data, router: this, renderLoading });

        if (typeof hydrateMizikinMotion === 'function') {
            setTimeout(() => hydrateMizikinMotion(), 0);
        }
        if (options.flash?.message) {
            showToast(options.flash.message, options.flash.type || 'info');
        }
        consumeNavigationToast();
    },

    replaceCurrentRouteData(page, data) {
        const routeState = { page, data };
        const path = this.buildPath(page, data);
        this.currentData = data;
        window.history.replaceState(routeState, '', path);
    }
};

async function initRouter() {
    window.Router = Router;
    window.addEventListener('popstate', async () => {
        const route = Router.parsePath(window.location.pathname, window.location.search);
        if (route) {
            await Router.navigate(route.page, route.data, {
                replace: true,
                path: `${window.location.pathname}${window.location.search || ''}`
            });
        }
    });
    await Router.init();
}

Object.assign(window, { renderLoading, Router, initRouter });
export { initRouter, Router };
