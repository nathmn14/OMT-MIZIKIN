// ============================================
// PAGES PUBLIQUES (Accueil, detail et paiement)
// ============================================

function PageHome() {
    const user = OMT_STATE.currentUser;
    let dashboardRoute = null;
    if (user) {
        if (user.role === 'organisateur') dashboardRoute = 'dashboard-orga';
        else if (user.role === 'verificateur') dashboardRoute = 'dashboard-verif';
        else if (user.role === 'admin') dashboardRoute = 'dashboard-admin';
    }

    return `
        ${Navbar()}
        <div class="min-h-screen">
            <!-- Hero Section -->
            <section class="mizikin-hero py-12 sm:py-16 lg:py-20">
                <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div class="grid lg:grid-cols-2 gap-10 items-center">
                        <div>
                            <div class="mizikin-kicker mb-4">MIZIKIN EXPERIENCE</div>
                            <h2 class="hero-title font-bold mb-4 sm:mb-5">La billetterie qui fait vibrer la musique, l'art et la ville.</h2>
                            <p class="hero-subtitle mb-6 sm:mb-8" data-typewriter="Explorez les scenes, reservez vite, gerez vos evenements et faites rayonner votre festival avec une interface plus intense, plus claire, plus vivante." data-type-speed="14" data-type-delay="220">Explorez les scenes, reservez vite, gerez vos evenements et faites rayonner votre festival avec une interface plus intense, plus claire, plus vivante.</p>
                            <div class="flex flex-wrap gap-3" data-stack-mobile>
                                <button onclick="window.scrollTo({ top: document.body.scrollHeight * 0.22, behavior: 'smooth' })" class="bg-blue-600 text-white px-6 py-3 rounded-lg font-bold">Voir les evenements</button>
                                ${user
            ? `
                                        ${dashboardRoute ? `<button onclick="Router.navigate('${dashboardRoute}')" class="bg-slate-100 text-slate-700 px-6 py-3 rounded-lg font-bold">Mon espace</button>` : ''}
                                        <button onclick="logout()" class="bg-slate-100 text-slate-700 px-6 py-3 rounded-lg font-bold">Se deconnecter</button>
                                    `
            : `
                                        <button onclick="Router.navigate('login')" class="bg-slate-100 text-slate-700 px-6 py-3 rounded-lg font-bold">Se connecter</button>
                                        <button onclick="Router.navigate('register')" class="bg-slate-100 text-slate-700 px-6 py-3 rounded-lg font-bold">Rejoindre MIZIKIN</button>
                                    `}
                            </div>
                        </div>
                        <div class="mizikin-panel">
                            ${MizikinBrand()}
                            <div class="grid grid-cols-2 gap-4 mt-8">
                                <div class="mizikin-stat">
                                    <span>Scenes</span>
                                    <strong>${OMT_STATE.events.length}</strong>
                                </div>
                                <div class="mizikin-stat">
                                    <span>Billetterie</span>
                                    <strong>Live</strong>
                                </div>
                                <div class="mizikin-stat">
                                    <span>Ambiance</span>
                                    <strong>Urbain</strong>
                                </div>
                                <div class="mizikin-stat">
                                    <span>Controle</span>
                                    <strong>Temps reel</strong>
                                </div>
                            </div>
                            <div class="mt-6 grid gap-3">
                                ${user
            ? `
                                        <button onclick="logout()" class="bg-slate-100 text-slate-700 px-4 py-3 rounded-lg font-bold">Quitter la session</button>
                                    `
            : `
                                        <button onclick="Router.navigate('login')" class="bg-blue-600 text-white px-4 py-3 rounded-lg font-bold">Acces rapide connexion</button>
                                    `}
                            </div>
                        </div>
                    </div>
                </div>
            </section>
            
            <!-- Events Grid -->
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 sm:mb-8">
                    <div>
                        <div class="mizikin-kicker mb-2">PROGRAMMATION</div>
                        <h3 class="text-2xl sm:text-3xl font-bold text-slate-900">Evenements a venir</h3>
                    </div>
                    <p class="text-slate-600 max-w-xl">Une selection pensee pour les concerts, showcases, experiences VIP et rendez-vous culturels de la communaute MIZIKIN.</p>
                </div>
                ${OMT_STATE.events.length === 0 ? `
                    <div class="mizikin-card rounded-xl p-6 text-slate-500">Aucun evenement disponible pour le moment.</div>
                ` : `
                    <div class="mizikin-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                        ${OMT_STATE.events.map(event => EventCard(event)).join('')}
                    </div>
                `}
            </div>
        </div>
    `;
}

function PageEventDetail(eventId) {
    const event = getEventById(eventId);
    if (!event) return '<p>Evenement introuvable</p>';

    return `
        ${Navbar()}
        <div class="max-w-5xl mx-auto px-4 py-6 sm:py-12">
            <button onclick="Router.navigate('home')" class="text-blue-600 mb-4 sm:mb-6 flex items-center gap-2 hover:text-blue-700 text-sm sm:text-base">
                <- Retour aux evenements
            </button>
            
            <div class="mizikin-card rounded-xl shadow-xl overflow-hidden">
                <div class="relative">
                    <img src="${event.image}" alt="${event.titre}" class="w-full h-48 sm:h-64 lg:h-96 object-cover">
                    <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>
                    <div class="absolute left-6 bottom-6">
                        <span class="mizikin-pill">MIZIKIN LIVE</span>
                    </div>
                </div>
                <div class="p-4 sm:p-6 lg:p-8">
                    <h1 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 mb-3 sm:mb-4">${event.titre}</h1>
                    <p class="text-slate-600 text-sm sm:text-base lg:text-lg mb-4 sm:mb-6">${event.description}</p>
                    
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8 text-slate-700">
                        <div class="flex items-center gap-2">
                            <span class="text-xl sm:text-2xl"> </span>
                            <div>
                                <p class="font-semibold text-sm sm:text-base">Date</p>
                                <p class="text-sm sm:text-base">${formatDate(event.date)}</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="text-xl sm:text-2xl"> </span>
                            <div>
                                <p class="font-semibold text-sm sm:text-base">Lieu</p>
                                <p class="text-sm sm:text-base">${event.lieu}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="border-t pt-4 sm:pt-6">
                        <h3 class="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Choisissez votre billet</h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                            ${event.categories && event.categories.length > 0 ?
            event.categories.map(cat => `
                                    <div class="mizikin-ticket-option border-2 border-slate-200 rounded-lg p-4 sm:p-6 hover:border-blue-600 transition flex flex-col justify-between h-full">
                                        <div>
                                            <h4 class="text-lg sm:text-xl font-bold mb-2">${cat.nom}</h4>
                                            <p class="text-2xl sm:text-3xl font-bold text-blue-600 mb-2">${formatPrice(cat.prix, cat.currency || event.currency || '$')}</p>
                                            <p class="text-sm text-slate-500 mb-4">${cat.stock} places disponibles</p>
                                        </div>
                                        <button onclick="selectTicket(${event.id}, '${cat.nom}', ${cat.prix}, ${cat.id})" 
                                                class="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium text-sm sm:text-base">
                                            Reserver
                                        </button>
                                    </div>
                                `).join('')
            : `
                                <div class="mizikin-ticket-option border-2 border-slate-200 rounded-lg p-4 sm:p-6 hover:border-blue-600 transition">
                                    <h4 class="text-lg sm:text-xl font-bold mb-2">Billet Standard</h4>
                                    <p class="text-2xl sm:text-3xl font-bold text-blue-600 mb-3 sm:mb-4">${formatPrice(event.prix_standard, event.currency || '$')}</p>
                                    <button onclick="selectTicket(${event.id}, 'standard', ${event.prix_standard})" 
                                            class="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium text-sm sm:text-base">
                                        Reserver
                                    </button>
                                </div>
                                <div class="mizikin-ticket-option border-2 border-purple-300 rounded-lg p-4 sm:p-6 hover:border-purple-600 transition bg-purple-50">
                                    <h4 class="text-lg sm:text-xl font-bold mb-2">Billet VIP</h4>
                                    <p class="text-2xl sm:text-3xl font-bold text-purple-600 mb-3 sm:mb-4">${formatPrice(event.prix_vip, event.currency || '$')}</p>
                                    <button onclick="selectTicket(${event.id}, 'vip', ${event.prix_vip})" 
                                            class="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 transition font-medium text-sm sm:text-base">
                                        Reserver
                                    </button>
                                </div>
                            `}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function PageCheckout(data) {
    const event = getEventById(data.eventId);
    const quantity = data.quantity || 1;
    const totalPrice = data.prix * quantity;
    const category = data.categoryId ? event.categories.find(c => c.id === data.categoryId) : null;
    const maxStock = category ? category.stock : event.billets_restants;

    return `
        ${Navbar(false)}
        <div class="max-w-3xl mx-auto px-4 py-6 sm:py-12">
            <button onclick="Router.navigate('event-detail', {eventId: ${data.eventId}})" class="text-blue-600 mb-4 sm:mb-6 flex items-center gap-2 hover:text-blue-700 text-sm sm:text-base">
                <- Retour a l'evenement
            </button>
            <h1 class="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8">Finaliser votre reservation</h1>
            
            <div class="bg-white rounded-xl shadow-lg p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6">
                <h3 class="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Recapitulatif</h3>
                <div class="border-b pb-3 sm:pb-4 mb-3 sm:mb-4">
                    <p class="font-semibold text-sm sm:text-base">${event.titre}</p>
                    <p class="text-slate-600 text-xs sm:text-sm">${formatDate(event.date)} - ${event.lieu}</p>
                    <p class="text-base sm:text-lg font-bold text-blue-600 mt-2">Billet ${data.type.toUpperCase()} - ${formatPrice(data.prix, category ? category.currency : (event.currency || '$'))}</p>
                </div>
                
                <div class="mb-3 sm:mb-4">
                    <label class="block text-slate-700 font-medium mb-2 text-sm sm:text-base">Nombre de billets</label>
                    <div class="flex items-center gap-3" data-stack-mobile>
                        <button type="button" onclick="updateQuantity(${data.eventId}, '${data.type}', ${data.prix}, -1, ${data.categoryId || 'null'})" 
                                class="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold w-10 h-10 rounded-lg transition text-lg">
                            -
                        </button>
                        <input type="number" id="ticket-quantity" value="${quantity}" min="1" max="${maxStock}" readonly
                               class="w-20 text-center border-2 border-slate-200 rounded-lg py-2 font-bold text-lg">
                        <button type="button" onclick="updateQuantity(${data.eventId}, '${data.type}', ${data.prix}, 1, ${data.categoryId || 'null'})" 
                                class="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold w-10 h-10 rounded-lg transition text-lg">
                            +
                        </button>
                        <span class="text-slate-600 text-xs sm:text-sm ml-2">(${maxStock} places disponibles)</span>
                    </div>
                </div>
                
                <div class="bg-blue-50 border-2 border-blue-200 rounded-lg p-3 sm:p-4">
                    <div class="flex justify-between items-center mb-2 pb-2 border-b border-blue-200">
                        <span class="text-blue-900 font-bold text-sm sm:text-base">Devise de paiement :</span>
                        <select id="pay-currency" onchange="changePayCurrency(${data.eventId}, ${data.prix}, ${data.categoryId || 'null'})" 
                                class="bg-white border-2 border-blue-300 rounded px-2 py-1 text-xs font-bold text-blue-600">
                            <option value="$" ${category?.currency === '$' || (!category && event.currency === '$') ? 'selected' : ''}>Dollar ($)</option>
                            <option value="FC" ${category?.currency === 'FC' || (!category && event.currency === 'FC') ? 'selected' : ''}>Franc Congolais (FC)</option>
                        </select>
                    </div>
                    <div class="flex justify-between items-center">
                        <span class="text-slate-700 font-medium text-sm sm:text-base">Prix unitaire:</span>
                        <span class="text-slate-900 font-semibold text-sm sm:text-base" id="display-unit-price">${formatPrice(data.prix, category ? category.currency : (event.currency || '$'))}</span>
                    </div>
                    <div class="flex justify-between items-center mt-2">
                        <span class="text-slate-700 font-medium text-sm sm:text-base">Quantite:</span>
                        <span class="text-slate-900 font-semibold text-sm sm:text-base" id="display-quantity">${quantity}</span>
                    </div>
                    <div class="flex justify-between items-center mt-3 pt-3 border-t-2 border-blue-300">
                        <span class="text-blue-900 font-bold text-base sm:text-lg">Total a payer:</span>
                        <span class="text-blue-600 font-bold text-xl sm:text-2xl" id="total-price">${formatPrice(totalPrice, category ? category.currency : (event.currency || '$'))}</span>
                    </div>
                </div>
            </div>
            
            <form onsubmit="processCheckout(event, ${data.eventId}, '${data.type}', ${data.prix}, ${data.categoryId || 'null'}); return false;" class="bg-white rounded-xl shadow-lg p-4 sm:p-6 lg:p-8">
                <h3 class="text-lg sm:text-xl font-bold mb-4 sm:mb-6">Vos informations</h3>
                
                <div class="mb-4">
                    <label class="block text-slate-700 font-medium mb-2 text-sm sm:text-base">Nom complet</label>
                    <input type="text" id="nom" required class="w-full border-2 border-slate-200 rounded-lg px-3 sm:px-4 py-3 focus:border-blue-600 outline-none text-sm sm:text-base">
                </div>
                
                <div class="mb-4">
                    <label class="block text-slate-700 font-medium mb-2 text-sm sm:text-base">Email</label>
                    <input type="email" id="email" required class="w-full border-2 border-slate-200 rounded-lg px-3 sm:px-4 py-3 focus:border-blue-600 outline-none text-sm sm:text-base">
                </div>
                
                <div class="mb-4 sm:mb-6">
                    <label class="block text-slate-700 font-medium mb-2 text-sm sm:text-base">Numero de telephone</label>
                    <input type="tel" id="tel" required placeholder="Ex: +229 01..." class="w-full border-2 border-slate-200 rounded-lg px-3 sm:px-4 py-3 focus:border-blue-600 outline-none text-sm sm:text-base">
                </div>
                
                <div class="mb-4 sm:mb-6">
                    <label class="block text-slate-700 font-medium mb-2 text-sm sm:text-base">Mode de paiement</label>
                    <select class="w-full border-2 border-slate-200 rounded-lg px-3 sm:px-4 py-3 focus:border-blue-600 outline-none text-sm sm:text-base">
                        <option>Mobile Money</option>
                        <option>Carte bancaire</option>
                        <option>PayPal</option>
                        <option>Virement</option>
                    </select>
                </div>
                
                <button type="submit" id="btn-pay" class="w-full bg-blue-600 text-white py-3 sm:py-4 rounded-lg hover:bg-blue-700 transition font-bold text-base sm:text-lg">
                    Confirmer et Payer <span id="submit-total">${formatPrice(totalPrice, category ? category.currency : (event.currency || '$'))}</span>
                </button>
            </form>

            <div id="checkout-result" class="mt-6"></div>
        </div>
    `;
}

// LOGIQUE PUBLIQUE
function selectTicket(eventId, type, prix, categoryId = null) {
    Router.navigate('checkout', { eventId, type, prix, categoryId });
}

function updateQuantity(eventId, type, prix, change, categoryId = null) {
    const quantityInput = document.getElementById('ticket-quantity');
    const displayQuantity = document.getElementById('display-quantity');
    const totalPriceElement = document.getElementById('total-price');
    const submitTotal = document.getElementById('submit-total');
    const payCurrency = document.getElementById('pay-currency')?.value || '$';

    let currentQuantity = parseInt(quantityInput.value) || 1;
    let newQuantity = currentQuantity + change;

    const event = getEventById(eventId);
    const category = categoryId ? event.categories.find(c => c.id === categoryId) : null;
    const maxStock = category ? category.stock : event.billets_restants;
    const sourceCurrency = category ? category.currency : (event.currency || '$');

    if (newQuantity < 1) newQuantity = 1;
    if (newQuantity > maxStock) {
        newQuantity = maxStock;
        if (change > 0) {
            showToast(`Desole, il ne reste que ${maxStock} places disponibles pour cette categorie.`, "error");
        }
    }

    quantityInput.value = newQuantity;
    displayQuantity.textContent = newQuantity;

    const totalPrice = prix * newQuantity;
    totalPriceElement.textContent = formatPrice(totalPrice, sourceCurrency, payCurrency);
    submitTotal.textContent = formatPrice(totalPrice, sourceCurrency, payCurrency);

    Router.currentData = { eventId, type, prix, quantity: newQuantity, categoryId };
    if (typeof Router.replaceCurrentRouteData === 'function') {
        Router.replaceCurrentRouteData('checkout', Router.currentData);
    }
}

function changePayCurrency(eventId, prix, categoryId = null) {
    const quantity = parseInt(document.getElementById('ticket-quantity')?.value) || 1;
    const payCurrency = document.getElementById('pay-currency').value;
    const totalPriceElement = document.getElementById('total-price');
    const submitTotal = document.getElementById('submit-total');
    const unitPriceElement = document.getElementById('display-unit-price');

    const event = getEventById(eventId);
    const category = categoryId ? event.categories.find(c => c.id === categoryId) : null;
    const sourceCurrency = category ? category.currency : (event.currency || '$');

    const totalPrice = prix * quantity;

    unitPriceElement.textContent = formatPrice(prix, sourceCurrency, payCurrency);
    totalPriceElement.textContent = formatPrice(totalPrice, sourceCurrency, payCurrency);
    submitTotal.textContent = formatPrice(totalPrice, sourceCurrency, payCurrency);
}

async function processCheckout(e, eventId, type, prix, categoryId) {
    e.preventDefault();

    const nom = document.getElementById('nom').value;
    const email = document.getElementById('email').value;
    const quantity = parseInt(document.getElementById('ticket-quantity').value) || 1;
    const payCurrency = document.getElementById('pay-currency')?.value || '$';
    const btn = document.getElementById('btn-pay');

    const event = getEventById(eventId);
    const category = categoryId ? event.categories.find(c => c.id === categoryId) : null;
    const sourceCurrency = category ? category.currency : (event.currency || '$');

    // Calcul du prix payé (converti)
    const rate = 2200;
    let pricePaid = prix;
    if (sourceCurrency === "$" && payCurrency === "FC") pricePaid = prix * rate;
    else if (sourceCurrency === "FC" && payCurrency === "$") pricePaid = prix / rate;

    btn.disabled = true;
    btn.textContent = "Paiement...";

    try {
        const tickets = await apiCheckout({
            event_id: eventId,
            category_id: categoryId,
            ticket_type: type,
            price: prix, // Prix original
            quantity,
            participant_name: nom,
            participant_email: email,
            payment_currency: payCurrency,
            price_paid: Math.round(pricePaid)
        });

        saveLastPurchaseForEvent(eventId, tickets);
        Router.navigate('ticket-success', { eventId, quantity: tickets.length }, {
            flash: { message: "Paiement reussi", type: 'success' }
        });
    } catch (err) {
        showToast(err.message || "Erreur lors du paiement", "error");
    } finally {
        btn.disabled = false;
        btn.textContent = "Confirmer et Payer";
    }
}

if (typeof registerPageHandler === "function") {
    registerPageHandler('home', async ({ app, renderLoading }) => {
        renderLoading("Chargement des evenements...");
        await apiListEvents();
        app.innerHTML = PageHome();
        app.classList.remove('loading');
    });

    registerPageHandler('event-detail', async ({ app, data, renderLoading }) => {
        renderLoading("Chargement de l'evenement...");
        const event = await apiGetEvent(data.eventId);
        const index = OMT_STATE.events.findIndex(item => item.id === event.id);
        if (index >= 0) OMT_STATE.events[index] = event;
        else OMT_STATE.events.push(event);
        app.innerHTML = PageEventDetail(data.eventId);
        app.classList.remove('loading');
    });

    registerPageHandler('checkout', async ({ app, data, router, renderLoading }) => {
        renderLoading("Preparation du paiement...");
        if (!data?.eventId) {
            router.navigate('home', null, { replace: true });
            return;
        }

        if (!getEventById(data.eventId)) {
            const event = await apiGetEvent(data.eventId);
            OMT_STATE.events.push(event);
        }

        const event = getEventById(data.eventId);
        let category = null;
        let type = null;
        let price = null;
        if (event.categories?.length) {
            category = event.categories.find(item => item.id === data.categoryId);
            if (!category) {
                router.navigate('event-detail', { eventId: data.eventId }, { replace: true });
                return;
            }
            type = category.nom;
            price = category.prix;
        } else {
            type = String(data.type || '').toLowerCase();
            if (type === 'standard') price = event.prix_standard;
            else if (type === 'vip') price = event.prix_vip;
            else {
                router.navigate('event-detail', { eventId: data.eventId }, { replace: true });
                return;
            }
        }

        const stock = category ? category.stock : event.billets_restants;
        if (!Number.isFinite(stock) || stock < 1) {
            router.navigate('event-detail', { eventId: data.eventId }, { replace: true });
            return;
        }

        const checkoutData = {
            ...data,
            type,
            prix: price,
            quantity: Math.min(Math.max(1, Number(data.quantity) || 1), stock),
        };
        router.replaceCurrentRouteData('checkout', checkoutData);
        app.innerHTML = PageCheckout(checkoutData);
        app.classList.remove('loading');
    });
}


// Explicit bridge for existing inline actions and cross-module calls.
Object.assign(window, { PageHome, PageEventDetail, PageCheckout, selectTicket, updateQuantity, changePayCurrency, processCheckout });
