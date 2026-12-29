// ============================================
// ROUTING & NAVIGATION
// ============================================

function renderLoading(message = "Chargement...") {
    const app = document.getElementById('app');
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

const Router = {
    currentData: null,
    currentPage: 'home',
    isHandlingPopState: false,
    routePaths: {
        'home': '/',
        'login': '/login',
        'register': '/register',
        'dashboard-admin': '/dashboard/admin',
        'admin-users': '/dashboard/admin/users',
        'dashboard-orga': '/dashboard/organizer',
        'create-event': '/dashboard/organizer/events/new',
        'dashboard-verif': '/dashboard/verifier',
    },

    buildPath: function (page, data = null) {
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

    parsePath: function (pathname, search = window.location.search) {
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

    init: async function () {
        if (OMT_STATE.accessToken) {
            try {
                await apiMe();
            } catch (e) {
                saveTokens(null, null);
            }
        }

        let initialRoute = null;
        try {
            const pathRoute = this.parsePath(window.location.pathname, window.location.search);
            if (pathRoute) {
                initialRoute = pathRoute;
            } else {
                const state = window.history.state;
                if (state && state.page) {
                    initialRoute = { page: state.page, data: state.data || null };
                }
            }

            if (!initialRoute) {
                const saved = sessionStorage.getItem('omt_route');
                if (saved) {
                    const parsed = JSON.parse(saved);
                    if (parsed && parsed.page) {
                        initialRoute = { page: parsed.page, data: parsed.data || null };
                    }
                }
            }
        } catch (e) { }

        if (initialRoute) {
            this.navigate(initialRoute.page, initialRoute.data, { replace: true });
            return;
        }

        this.navigate('home', null, { replace: true });
    },

    navigate: async function (page, data = null, options = {}) {
        const currentPath = `${window.location.pathname || '/'}${window.location.search || ''}`;
        const nextPath = options.path || this.buildPath(page, data);
        const authPaths = ['/login', '/register'];
        const currentDocument = document.body?.dataset.page || 'legacy';
        const currentPagePath = window.location.pathname || '/';
        const nextPagePath = nextPath.split('?')[0];
        const isAuthDocument = ['auth', 'login', 'register'].includes(currentDocument) || authPaths.includes(currentPagePath);
        const targetIsAuthDocument = authPaths.includes(nextPagePath);
        const dedicatedDocumentByPage = {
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
        };
        const targetDedicatedDocument = dedicatedDocumentByPage[page] || null;
        const switchesDedicatedDocument = targetDedicatedDocument && currentDocument !== targetDedicatedDocument;
        const isDedicatedDocument = isAuthDocument
            || currentDocument.startsWith('public-')
            || currentDocument === 'admin'
            || currentDocument === 'admin-users'
            || currentDocument.startsWith('organizer')
            || currentDocument.startsWith('verifier');
        const leavesDedicatedDocument = isDedicatedDocument
            && !targetIsAuthDocument
            && !targetDedicatedDocument;
        const enteringDedicatedAuthDocument = targetIsAuthDocument && !['auth', 'login', 'register'].includes(currentDocument);

        // Migrated routes each get a document; other routes keep the legacy SPA.
        if ((switchesDedicatedDocument || leavesDedicatedDocument || enteringDedicatedAuthDocument) && currentPath !== nextPath) {
            if (currentDocument.startsWith('verifier') && page !== 'dashboard-verif') {
                try {
                    if (typeof stopScanner === "function") stopScanner();
                } catch (e) { }
            }
            persistNavigationToast(options.flash);
            window.location.assign(nextPath);
            return;
        }

        const app = document.getElementById('app');
        if (typeof closeMobileMenu === "function") {
            closeMobileMenu();
        }
        window.scrollTo(0, 0);
        const prevPage = this.currentPage;
        this.currentData = data;
        this.currentPage = page;
        const routeState = { page, data };
        try {
            sessionStorage.setItem('omt_route', JSON.stringify(routeState));
        } catch (e) { }

        if (!this.isHandlingPopState) {
            try {
                if (options.replace) {
                    window.history.replaceState(routeState, "", nextPath);
                } else {
                    window.history.pushState(routeState, "", nextPath);
                }
            } catch (e) { }
        }

        // Cleanup: stop camera if leaving verifier page
        if (prevPage === 'dashboard-verif' && page !== 'dashboard-verif') {
            try {
                if (typeof stopScanner === "function") stopScanner();
            } catch (e) { }
        }

        switch (page) {
            case 'home':
                renderLoading("Chargement des evenements...");
                await apiListEvents();
                app.innerHTML = PageHome();
                app.classList.remove('loading');
                if (typeof renderCategories === "function") renderCategories();
                if (typeof uploadedImageUrl !== "undefined" && uploadedImageUrl && typeof showImagePreview === "function") {
                    showImagePreview(uploadedImageUrl);
                }
                break;
            case 'event-detail':
                renderLoading("Chargement de l'evenement...");
                const eventDetail = await apiGetEvent(data.eventId);
                const existingIdx = OMT_STATE.events.findIndex(e => e.id === eventDetail.id);
                if (existingIdx >= 0) OMT_STATE.events[existingIdx] = eventDetail;
                else OMT_STATE.events.push(eventDetail);
                app.innerHTML = PageEventDetail(data.eventId);
                app.classList.remove('loading');
                if (typeof renderCategories === "function") renderCategories();
                if (typeof uploadedImageUrl !== "undefined" && uploadedImageUrl && typeof showImagePreview === "function") {
                    showImagePreview(uploadedImageUrl);
                }
                break;
            case 'checkout':
                renderLoading("Preparation du paiement...");
                if (!data?.eventId) {
                    this.navigate('home', null, { replace: true });
                    return;
                }
                if (!getEventById(data.eventId)) {
                    const ev = await apiGetEvent(data.eventId);
                    OMT_STATE.events.push(ev);
                }

                const checkoutEvent = getEventById(data.eventId);
                let checkoutCategory = null;
                let checkoutType = null;
                let checkoutPrice = null;
                if (checkoutEvent.categories?.length) {
                    checkoutCategory = checkoutEvent.categories.find(category => category.id === data.categoryId);
                    if (!checkoutCategory) {
                        this.navigate('event-detail', { eventId: data.eventId }, { replace: true });
                        return;
                    }
                    checkoutType = checkoutCategory.nom;
                    checkoutPrice = checkoutCategory.prix;
                } else {
                    checkoutType = String(data.type || '').toLowerCase();
                    if (checkoutType === 'standard') checkoutPrice = checkoutEvent.prix_standard;
                    else if (checkoutType === 'vip') checkoutPrice = checkoutEvent.prix_vip;
                    else {
                        this.navigate('event-detail', { eventId: data.eventId }, { replace: true });
                        return;
                    }
                }

                const checkoutStock = checkoutCategory ? checkoutCategory.stock : checkoutEvent.billets_restants;
                if (!Number.isFinite(checkoutStock) || checkoutStock < 1) {
                    this.navigate('event-detail', { eventId: data.eventId }, { replace: true });
                    return;
                }
                const checkoutData = {
                    ...data,
                    type: checkoutType,
                    prix: checkoutPrice,
                    quantity: Math.min(Math.max(1, Number(data.quantity) || 1), checkoutStock),
                };
                this.replaceCurrentRouteData('checkout', checkoutData);
                app.innerHTML = PageCheckout(checkoutData);
                app.classList.remove('loading');
                if (typeof renderCategories === "function") renderCategories();
                if (typeof uploadedImageUrl !== "undefined" && uploadedImageUrl && typeof showImagePreview === "function") {
                    showImagePreview(uploadedImageUrl);
                }
                break;
            case 'success':
            case 'ticket-success':
                if (data?.eventId && !getEventById(data.eventId)) {
                    try {
                        const ev = await apiGetEvent(data.eventId);
                        OMT_STATE.events.push(ev);
                    } catch (e) { }
                }
                if (data?.eventId) {
                    const currentTickets = Array.isArray(OMT_STATE.lastPurchase) ? OMT_STATE.lastPurchase : [];
                    const matchingTickets = currentTickets.filter(t => t.event_id === data.eventId);
                    if (matchingTickets.length === 0) {
                        const persisted = loadLastPurchaseForEvent(data.eventId);
                        OMT_STATE.lastPurchase = Array.isArray(persisted) ? persisted : [];
                    }
                }
                app.innerHTML = PageTicketSuccess(data);
                app.classList.remove('loading');
                setTimeout(() => {
                    if (typeof renderQrCodes === "function") renderQrCodes();
                }, 0);
                break;
            case 'login':
                app.innerHTML = PageLogin();
                app.classList.remove('loading');
                if (typeof renderCategories === "function") renderCategories();
                if (typeof uploadedImageUrl !== "undefined" && uploadedImageUrl && typeof showImagePreview === "function") {
                    showImagePreview(uploadedImageUrl);
                }
                break;
            case 'register':
                app.innerHTML = PageRegister();
                app.classList.remove('loading');
                if (typeof renderCategories === "function") renderCategories();
                if (typeof uploadedImageUrl !== "undefined" && uploadedImageUrl && typeof showImagePreview === "function") {
                    showImagePreview(uploadedImageUrl);
                }
                break;
            case 'dashboard-orga':
                renderLoading("Chargement du tableau de bord...");
                if (!OMT_STATE.currentUser) {
                    try { await apiMe(); } catch (e) { Router.navigate('login'); return; }
                }
                await apiListEvents(OMT_STATE.currentUser.id);
                await apiListTickets();
                app.innerHTML = PageDashboardOrga();
                app.classList.remove('loading');
                if (typeof renderCategories === "function") renderCategories();
                if (typeof uploadedImageUrl !== "undefined" && uploadedImageUrl && typeof showImagePreview === "function") {
                    showImagePreview(uploadedImageUrl);
                }
                break;
            case 'create-event':
                if (data?.eventId) {
                    renderLoading("Chargement de l'evenement...");
                    try {
                        const eventForEdit = await apiGetEvent(data.eventId);
                        const existingEditIndex = OMT_STATE.events.findIndex(event => event.id === eventForEdit.id);
                        if (existingEditIndex >= 0) OMT_STATE.events[existingEditIndex] = eventForEdit;
                        else OMT_STATE.events.push(eventForEdit);
                        app.innerHTML = PageCreateEvent(eventForEdit);
                    } catch (error) {
                        showToast("Erreur lors de la récupération de l'événement", "error");
                        this.navigate('dashboard-orga', null, { replace: true });
                        return;
                    }
                } else {
                    app.innerHTML = PageCreateEvent();
                }
                app.classList.remove('loading');
                if (typeof renderCategories === "function") renderCategories();
                if (typeof uploadedImageUrl !== "undefined" && uploadedImageUrl && typeof showImagePreview === "function") {
                    showImagePreview(uploadedImageUrl);
                }
                break;
            case 'manage-event':
                renderLoading("Chargement de l'evenement...");
                if (!getEventById(data.eventId)) {
                    const ev = await apiGetEvent(data.eventId);
                    OMT_STATE.events.push(ev);
                }
                await apiListTickets(data.eventId);
                app.innerHTML = PageManageEvent(data.eventId);
                app.classList.remove('loading');
                if (typeof renderCategories === "function") renderCategories();
                if (typeof uploadedImageUrl !== "undefined" && uploadedImageUrl && typeof showImagePreview === "function") {
                    showImagePreview(uploadedImageUrl);
                }
                break;
            case 'dashboard-verif':
                app.innerHTML = PageDashboardVerif();
                app.classList.remove('loading');
                setTimeout(() => {
                    if (typeof refreshCameras === "function") refreshCameras();
                }, 0);
                break;
            case 'dashboard-admin':
                renderLoading("Chargement admin...");
                await apiListEvents();
                await apiListTickets();
                app.innerHTML = PageDashboardAdmin();
                app.classList.remove('loading');
                if (typeof loadDashboardData === "function") loadDashboardData();
                break;
            case 'admin-users':
                renderLoading("Chargement des utilisateurs...");
                app.innerHTML = PageUsersAdmin();
                app.classList.remove('loading');
                if (typeof loadUsersTable === "function") loadUsersTable();
                break;
            default:
                app.innerHTML = PageHome();
                app.classList.remove('loading');
        }

        if (typeof hydrateMizikinMotion === "function") {
            setTimeout(() => hydrateMizikinMotion(), 0);
        }
        consumeNavigationToast();
    },

    replaceCurrentRouteData: function (page, data) {
        const routeState = { page, data };
        const path = this.buildPath(page, data);
        this.currentData = data;
        try {
            sessionStorage.setItem('omt_route', JSON.stringify(routeState));
            window.history.replaceState(routeState, '', path);
        } catch (e) { }
    }
};

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    window.addEventListener('popstate', async (event) => {
        const state = event.state;
        Router.isHandlingPopState = true;
        try {
            const pathRoute = Router.parsePath(window.location.pathname, window.location.search);
            if (pathRoute) {
                await Router.navigate(pathRoute.page, pathRoute.data || null, {
                    replace: true,
                    path: `${window.location.pathname}${window.location.search || ''}`
                });
            } else if (state && state.page) {
                await Router.navigate(state.page, state.data || null, { replace: true });
            } else {
                await Router.navigate('home', null, { replace: true });
            }
        } finally {
            Router.isHandlingPopState = false;
        }
    });

    Router.init();
});
