import './db.js';
import './utils.js';
import './components.js';
import { initRouter } from './router.js';

const pageModules = {
    'public-home': ['public'],
    'public-event': ['public'],
    'public-checkout': ['public'],
    'public-success': ['public', 'ticket'],
    admin: ['admin'],
    'admin-users': ['admin', 'users'],
    organizer: ['organizer'],
    'organizer-new': ['organizer'],
    'organizer-event': ['organizer'],
    verifier: ['verifier'],
};

// Auth is shared by the navigation bar and the dedicated auth documents.
await import('./pages/auth.js');

for (const pageModule of pageModules[document.body.dataset.page] || []) {
    await import(`./pages/${pageModule}.js`);
}

await initRouter();
