// Fonctions de pr?sentation et de t?l?chargement des billets.
function escapeTicketHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getTicketPresentationMeta(ticket) {
    const baseId = Number(ticket?.id || 0);
    const type = String(ticket?.type || 'STANDARD').toUpperCase();
    const sections = type.includes('VIP')
        ? ['VIP LOUNGE', 'GOLD RING', 'PREMIUM DECK']
        : ['FLOOR EAST', 'FLOOR WEST', 'TRIBUNE A', 'TRIBUNE B'];
    const section = sections[baseId % sections.length];
    const seat = `${String.fromCharCode(65 + (baseId % 6))}-${(baseId % 48) + 1}`;
    const serial = `MZK-${String(baseId).padStart(5, '0')}`;
    const isVip = type.includes('VIP');
    return {
        section,
        seat,
        serial,
        bandLabel: type,
        tierClass: isVip ? 'is-vip' : 'is-standard',
        tierLabel: isVip ? 'VIP ACCESS' : 'STANDARD ACCESS'
    };
}

function buildTicketVisual(ticket, event, qrId = null) {
    const safeTitle = escapeTicketHtml(event?.titre || 'Evenement MIZIKIN');
    const safeImage = escapeTicketHtml(getAbsoluteAssetUrl(event?.image || 'assets/mizikin-logo.svg'));
    const safeParticipant = escapeTicketHtml(ticket.participant_name || '');
    const safeCode = escapeTicketHtml(ticket.qr_code_data || '');
    const safeType = escapeTicketHtml((ticket.type || '').toUpperCase());
    const safeLocation = escapeTicketHtml(event?.lieu || 'Lieu a confirmer');
    const safeDate = escapeTicketHtml(event?.date ? formatDate(event.date) : 'Date a confirmer');
    const safePrice = escapeTicketHtml(formatPrice(ticket.price_paid || ticket.prix, ticket.payment_currency || '$'));
    const meta = getTicketPresentationMeta(ticket);
    const safeSection = escapeTicketHtml(meta.section);
    const safeSeat = escapeTicketHtml(meta.seat);
    const safeSerial = escapeTicketHtml(meta.serial);
    const safeBandLabel = escapeTicketHtml(meta.bandLabel);
    const safeTierLabel = escapeTicketHtml(meta.tierLabel);
    const logoUrl = escapeTicketHtml(getAbsoluteAssetUrl('assets/mizikin-logo.svg'));
    const qrBlock = qrId
        ? `<div id="${escapeTicketHtml(qrId)}" class="mizikin-ticket-qr-box qr-box"></div>`
        : `<div class="mizikin-ticket-code">${safeCode}</div>`;

    return `
        <article class="mizikin-ticket-card ${meta.tierClass}" data-ticket-card="${ticket.id}">
            <div class="mizikin-ticket-watermark">MIZIKIN</div>
            <div class="mizikin-ticket-sideband">${safeBandLabel}</div>
            <div class="mizikin-ticket-holo"></div>
            <div class="mizikin-ticket-poster">
                <img src="${safeImage}" alt="${safeTitle}" class="mizikin-ticket-poster-img">
                <div class="mizikin-ticket-overlay"></div>
                <div class="mizikin-ticket-brand">
                    <img src="${logoUrl}" alt="Logo MIZIKIN" class="mizikin-ticket-logo">
                    <span>MIZIKIN PASS</span>
                </div>
                <div class="mizikin-ticket-headline">
                    <div class="mizikin-ticket-kicker">${safeTierLabel}</div>
                    <h3>${safeTitle}</h3>
                </div>
            </div>
            <div class="mizikin-ticket-body">
                <div class="mizikin-ticket-main">
                    <div class="mizikin-ticket-chip">
                        <span>${safeType}</span>
                        <strong>VALIDE</strong>
                    </div>
                    <div class="mizikin-ticket-grid">
                        <div>
                            <span>Participant</span>
                            <strong>${safeParticipant}</strong>
                        </div>
                        <div>
                            <span>Montant</span>
                            <strong>${safePrice}</strong>
                        </div>
                        <div>
                            <span>Date</span>
                            <strong>${safeDate}</strong>
                        </div>
                        <div>
                            <span>Lieu</span>
                            <strong>${safeLocation}</strong>
                        </div>
                        <div>
                            <span>Zone</span>
                            <strong>${safeSection}</strong>
                        </div>
                        <div>
                            <span>Place</span>
                            <strong>${safeSeat}</strong>
                        </div>
                    </div>
                    <div class="mizikin-ticket-serial">SERIAL ${safeSerial}</div>
                </div>
                <div class="mizikin-ticket-stub">
                    ${qrBlock}
                    <div class="mizikin-ticket-ref">REF ${safeCode}</div>
                </div>
            </div>
        </article>
    `;
}

function PageTicketSuccess(data) {
    const tickets = OMT_STATE.lastPurchase || [];
    const event = data?.eventId ? getEventById(data.eventId) : (tickets[0] ? getEventById(tickets[0].event_id) : null);

    // Utiliser price_paid pour le total affiché
    const totalAmount = tickets.reduce((sum, t) => sum + (t.price_paid || t.prix), 0);
    const payCurrency = tickets[0]?.payment_currency || '$';

    return `
        ${Navbar(false)}
        <div class="max-w-4xl mx-auto px-4 py-6 sm:py-12 text-center">
            <div class="bg-white rounded-xl shadow-2xl p-4 sm:p-6 lg:p-8">
                <h1 class="text-2xl sm:text-3xl font-bold text-green-600 mb-3 sm:mb-4">Paiement confirme</h1>
                <p class="text-sm sm:text-base text-slate-600 mb-2">Votre achat est valide. Vos billets sont ci-dessous.</p>
                <p class="text-lg sm:text-xl font-bold text-blue-600 mb-6 sm:mb-8">${tickets.length} billet${tickets.length > 1 ? 's' : ''} - Total: ${formatPrice(totalAmount, payCurrency)}</p>

                ${tickets.length > 1 ? `
                    <button onclick="downloadAllTickets()" class="mb-8 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-bold shadow-md transition-all flex items-center justify-center gap-2 mx-auto">
                        📥 Télécharger tous les billets (${tickets.length})
                    </button>
                ` : ''}

                <div class="grid grid-cols-1 ${tickets.length > 1 ? 'md:grid-cols-2' : ''} gap-4 mb-6 sm:mb-8">
                    ${tickets.map(t => `
                        <div class="mizikin-ticket-shell">
                            ${buildTicketVisual(t, getEventById(t.event_id) || event, `qr-${t.id}`)}
                            <div class="mt-4 flex gap-2 justify-center flex-wrap">
                                <button class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-bold" onclick="downloadQr('${t.id}', '${t.qr_code_data}')">
                                    Telecharger QR
                                </button>
                                <button class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-xs font-bold" onclick="downloadTicket('${t.id}')">
                                    Telecharger billet
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>

                <div class="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 mb-6">
                    <p class="text-sm text-slate-700">
                        Gardez cette page ouverte ou telechargez vos billets.
                    </p>
                </div>

                <button onclick="Router.navigate('home')" class="bg-blue-600 text-white px-6 sm:px-8 py-3 rounded-lg hover:bg-blue-700 transition font-medium text-sm sm:text-base">
                    Retour a l'accueil
                </button>
            </div>
        </div>
    `;
}

function renderQrCodes() {
    const tickets = OMT_STATE.lastPurchase || [];
    if (tickets.length === 0) return;

    if (typeof QRCode === "undefined") {
        tickets.forEach(t => {
            const el = document.getElementById(`qr-${t.id}`);
            if (el) el.innerHTML = `<div class="text-xs text-slate-600 font-mono">${t.qr_code_data}</div>`;
        });
        return;
    }

    // On utilise un petit délai pour laisser au navigateur le temps de souffler entre chaque QR Code si beaucoup
    tickets.forEach((t, index) => {
        const el = document.getElementById(`qr-${t.id}`);
        if (!el) return;

        el.innerHTML = ""; // Clear
        try {
            new QRCode(el, {
                text: t.qr_code_data,
                width: 120,
                height: 120,
                correctLevel: QRCode.CorrectLevel.H
            });
        } catch (err) {
            console.error(`Erreur QR Code pour billet ${t.id}:`, err);
            el.innerHTML = `<div class="text-[10px] break-all">${t.qr_code_data}</div>`;
        }
    });
}

function downloadQr(ticketId, code) {
    const container = document.getElementById(`qr-${ticketId}`);
    if (!container) return;
    const img = container.querySelector("img") || container.querySelector("canvas");
    if (!img) return;

    let dataUrl;
    if (img.tagName.toLowerCase() === "canvas") {
        dataUrl = img.toDataURL("image/png");
    } else {
        dataUrl = img.src;
    }
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `MIZIKIN-QR-${code}.png`;
    a.click();
}

async function waitForTicketAssets(card) {
    const images = [...card.querySelectorAll("img")];
    await Promise.all(images.map((img) => {
        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
        return new Promise((resolve) => {
            const done = () => resolve();
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
        });
    }));

    await new Promise((resolve) => window.setTimeout(resolve, 80));
}

function loadCanvasImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`Image load failed: ${src}`));
        img.src = src;
    });
}

function roundedRectPath(ctx, x, y, w, h, r) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

function drawCoverImage(ctx, img, x, y, w, h) {
    const scale = Math.max(w / img.width, h / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const dx = x + (w - drawW) / 2;
    const dy = y + (h - drawH) / 2;
    ctx.drawImage(img, dx, dy, drawW, drawH);
}

function drawCanvasText(ctx, text, x, y, options = {}) {
    const {
        font = "400 24px sans-serif",
        color = "#18212a",
        align = "left",
        baseline = "alphabetic",
        maxWidth,
        letterSpacing = 0,
    } = options;

    ctx.save();
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = baseline;

    if (!letterSpacing || align !== "left") {
        if (maxWidth) ctx.fillText(text, x, y, maxWidth);
        else ctx.fillText(text, x, y);
        ctx.restore();
        return;
    }

    let cursor = x;
    for (const char of text) {
        ctx.fillText(char, cursor, y);
        cursor += ctx.measureText(char).width + letterSpacing;
    }
    ctx.restore();
}

function drawCanvasWrappedText(ctx, text, x, y, maxWidth, lineHeight, options = {}) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    ctx.save();
    ctx.font = options.font || "400 24px sans-serif";

    let current = "";
    for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width <= maxWidth || !current) {
            current = test;
        } else {
            lines.push(current);
            current = word;
        }
    }
    if (current) lines.push(current);
    ctx.restore();

    lines.forEach((line, index) => {
        drawCanvasText(ctx, line, x, y + (index * lineHeight), { ...options, maxWidth });
    });

    return lines.length;
}

function getQrImageDataUrl(ticketId, fallbackCode) {
    const qrNode = document.querySelector(`#qr-${ticketId} canvas, #qr-${ticketId} img`);
    if (!qrNode) return null;
    if (qrNode.tagName.toLowerCase() === "canvas") {
        return qrNode.toDataURL("image/png");
    }
    return qrNode.src || null;
}

async function renderTicketToCanvas(ticket, event) {
    const meta = getTicketPresentationMeta(ticket);
    const logoSrc = getAbsoluteAssetUrl('assets/mizikin-logo.svg');
    const posterSrc = getAbsoluteAssetUrl(event?.image || 'assets/mizikin-logo.svg');
    const qrSrc = getQrImageDataUrl(ticket.id, ticket.qr_code_data);

    const [logoImg, posterImg, qrImg] = await Promise.all([
        loadCanvasImage(logoSrc),
        loadCanvasImage(posterSrc).catch(() => loadCanvasImage(logoSrc)),
        qrSrc ? loadCanvasImage(qrSrc).catch(() => null) : Promise.resolve(null),
    ]);

    const width = 1080;
    const height = 760;
    const radius = 42;
    const posterHeight = 280;
    const sideBandWidth = 48;
    const stubWidth = 280;
    const padding = 44;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    const vip = meta.tierClass === "is-vip";
    const bgTop = vip ? "#fff4df" : "#fff5df";
    const bgBottom = vip ? "#ffe3c3" : "#fff0cc";
    const chipA = vip ? "#f3c64e" : "#f26645";
    const chipB = vip ? "#d9a11f" : "#d94d2f";
    const chipText = vip ? "#2a1f02" : "#fff7e8";
    const stubBg = vip ? "#f7e0a0" : "#f8e6bb";

    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, bgTop);
    bgGradient.addColorStop(1, bgBottom);

    ctx.clearRect(0, 0, width, height);
    ctx.shadowColor = "rgba(0,0,0,0.25)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = bgGradient;
    roundedRectPath(ctx, 0, 0, width, height, radius);
    ctx.fill();
    ctx.shadowColor = "transparent";

    ctx.save();
    roundedRectPath(ctx, 0, 0, width, height, radius);
    ctx.clip();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, posterHeight);
    ctx.clip();
    drawCoverImage(ctx, posterImg, 0, 0, width, posterHeight);
    const overlay = ctx.createLinearGradient(0, 0, 0, posterHeight);
    overlay.addColorStop(0, "rgba(8,19,27,0.06)");
    overlay.addColorStop(1, "rgba(8,19,27,0.82)");
    ctx.fillStyle = overlay;
    ctx.fillRect(0, 0, width, posterHeight);
    ctx.restore();

    ctx.fillStyle = chipA;
    ctx.fillRect(width - sideBandWidth, 0, sideBandWidth, height);
    ctx.save();
    ctx.translate(width - 16, height / 2);
    ctx.rotate(Math.PI / 2);
    drawCanvasText(ctx, meta.bandLabel, 0, 0, {
        font: "800 22px Sora, sans-serif",
        color: chipText,
        align: "center",
        baseline: "middle",
        letterSpacing: 2,
    });
    ctx.restore();

    ctx.save();
    ctx.translate(width - 118, height - 120);
    ctx.rotate(-Math.PI / 2);
    drawCanvasText(ctx, "MIZIKIN", 0, 0, {
        font: "800 78px Sora, sans-serif",
        color: "rgba(242,102,69,0.08)",
        align: "center",
        baseline: "middle",
        letterSpacing: 6,
    });
    ctx.restore();

    const holoX = width - sideBandWidth - 118;
    const holoY = posterHeight - 34;
    const holoGradient = ctx.createLinearGradient(holoX, holoY, holoX + 86, holoY + 86);
    holoGradient.addColorStop(0, "rgba(255,255,255,0.55)");
    holoGradient.addColorStop(0.3, vip ? "rgba(243,198,78,0.42)" : "rgba(243,198,78,0.35)");
    holoGradient.addColorStop(0.6, "rgba(242,102,69,0.18)");
    holoGradient.addColorStop(1, "rgba(102,205,255,0.22)");
    ctx.fillStyle = holoGradient;
    roundedRectPath(ctx, holoX, holoY, 86, 86, 18);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.5)";
    ctx.lineWidth = 2;
    roundedRectPath(ctx, holoX, holoY, 86, 86, 18);
    ctx.stroke();

    ctx.drawImage(logoImg, 34, 28, 72, 72);
    drawCanvasText(ctx, "MIZIKIN PASS", 126, 72, {
        font: "700 24px Space Grotesk, sans-serif",
        color: "#fff7e8",
        baseline: "middle",
        letterSpacing: 2,
    });

    drawCanvasText(ctx, meta.tierLabel, 42, posterHeight - 92, {
        font: "700 18px Space Grotesk, sans-serif",
        color: "#fff7e8",
        letterSpacing: 4,
    });
    drawCanvasWrappedText(ctx, event?.titre || "Evenement MIZIKIN", 42, posterHeight - 44, width - sideBandWidth - 90, 52, {
        font: "800 44px Sora, sans-serif",
        color: "#fff7e8",
    });

    const bodyY = posterHeight;
    const bodyHeight = height - posterHeight;
    const stubX = width - sideBandWidth - stubWidth;
    const stubCutR = 22;

    ctx.fillStyle = stubBg;
    ctx.fillRect(stubX, bodyY, stubWidth, bodyHeight);
    ctx.strokeStyle = "rgba(24,33,42,0.18)";
    ctx.lineWidth = 3;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(stubX, bodyY);
    ctx.lineTo(stubX, height);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "#10202b";
    ctx.beginPath();
    ctx.arc(stubX, bodyY, stubCutR, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(stubX, height, stubCutR, 0, Math.PI * 2);
    ctx.fill();

    const chipGradient = ctx.createLinearGradient(padding, bodyY + 30, padding + 280, bodyY + 80);
    chipGradient.addColorStop(0, chipA);
    chipGradient.addColorStop(1, chipB);
    ctx.fillStyle = chipGradient;
    roundedRectPath(ctx, padding, bodyY + 34, 260, 52, 26);
    ctx.fill();
    drawCanvasText(ctx, `${ticket.type || ""}`.toUpperCase(), padding + 24, bodyY + 66, {
        font: "800 18px Space Grotesk, sans-serif",
        color: chipText,
        baseline: "middle",
    });
    drawCanvasText(ctx, "VALIDE", padding + 160, bodyY + 66, {
        font: "800 18px Space Grotesk, sans-serif",
        color: chipText,
        baseline: "middle",
    });

    const info = [
        ["Participant", ticket.participant_name || ""],
        ["Montant", formatPrice(ticket.price_paid || ticket.prix, ticket.payment_currency || '$')],
        ["Date", event?.date ? formatDate(event.date) : "Date a confirmer"],
        ["Lieu", event?.lieu || "Lieu a confirmer"],
        ["Zone", meta.section],
        ["Place", meta.seat],
    ];
    const colWidth = (stubX - (padding * 2) - 24) / 2;
    const rowStartY = bodyY + 126;
    info.forEach(([label, value], index) => {
        const col = index % 2;
        const row = Math.floor(index / 2);
        const blockX = padding + (col * (colWidth + 24));
        const blockY = rowStartY + (row * 104);
        drawCanvasText(ctx, label.toUpperCase(), blockX, blockY, {
            font: "700 14px Space Grotesk, sans-serif",
            color: "#7b848c",
            letterSpacing: 2,
        });
        drawCanvasWrappedText(ctx, value, blockX, blockY + 30, colWidth, 28, {
            font: "700 24px Space Grotesk, sans-serif",
            color: "#18212a",
        });
    });

    ctx.strokeStyle = "rgba(24,33,42,0.16)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.moveTo(padding, height - 96);
    ctx.lineTo(stubX - 28, height - 96);
    ctx.stroke();
    ctx.setLineDash([]);
    drawCanvasText(ctx, `SERIAL ${meta.serial}`, padding, height - 58, {
        font: "400 20px monospace",
        color: "#5c6670",
        letterSpacing: 1.5,
    });

    const qrSize = 176;
    const qrX = stubX + 54;
    const qrY = bodyY + 86;
    ctx.fillStyle = "#ffffff";
    roundedRectPath(ctx, qrX, qrY, qrSize, qrSize, 20);
    ctx.fill();
    if (qrImg) {
        ctx.drawImage(qrImg, qrX + 12, qrY + 12, qrSize - 24, qrSize - 24);
    } else {
        drawCanvasWrappedText(ctx, ticket.qr_code_data || "", qrX + 16, qrY + 74, qrSize - 32, 22, {
            font: "400 18px monospace",
            color: "#18212a",
        });
    }
    drawCanvasText(ctx, `REF ${ticket.qr_code_data}`, stubX + 34, bodyY + 306, {
        font: "400 20px monospace",
        color: "#5c6670",
        letterSpacing: 1.2,
    });

    ctx.restore();
    return canvas;
}

async function downloadTicket(ticketId) {
    const ticket = (OMT_STATE.lastPurchase || []).find((item) => String(item.id) === String(ticketId));
    if (!ticket) return;
    const meta = getTicketPresentationMeta(ticket);
    const event = getEventById(ticket.event_id);

    try {
        const canvas = await renderTicketToCanvas(ticket, event);
        const dataUrl = canvas.toDataURL("image/png");

        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `${meta.serial.toLowerCase()}-${meta.bandLabel.toLowerCase()}.png`;
        document.body.appendChild(link);
        link.click();
        link.remove();
    } catch (err) {
        showToast("Impossible de telecharger le billet en image", "error");
    }
}

function downloadAllTickets() {
    const tickets = OMT_STATE.lastPurchase || [];
    if (tickets.length === 0) return;

    const printWindow = window.open("", "_blank", "width=800,height=900");
    if (!printWindow) return;

    const styles = `
        <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 0; background: #08131b; }
            .page-wrapper {
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 40px;
                box-sizing: border-box;
                page-break-after: always;
            }
            .ticket {
                border-radius: 24px;
                overflow: hidden;
                background: #fff5df;
                width: 100%;
                max-width: 540px;
                box-shadow: 0 24px 48px rgba(0,0,0,0.28);
                color: #18212a;
            }
            .hero {
                position: relative;
                height: 210px;
                overflow: hidden;
            }
            .hero img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                display: block;
            }
            .hero::after {
                content: "";
                position: absolute;
                inset: 0;
                background: linear-gradient(180deg, rgba(8,19,27,0.05), rgba(8,19,27,0.82));
            }
            .brand {
                position: absolute;
                top: 16px;
                left: 16px;
                z-index: 2;
                display: flex;
                align-items: center;
                gap: 10px;
                color: #fff7e8;
                font-weight: 700;
                letter-spacing: 0.08em;
                font-size: 11px;
                text-transform: uppercase;
            }
            .brand img {
                width: 34px;
                height: 34px;
                border-radius: 50%;
            }
            .headline {
                position: absolute;
                left: 20px;
                right: 20px;
                bottom: 18px;
                z-index: 2;
                color: #fff7e8;
            }
            .headline .kicker {
                font-size: 10px;
                opacity: 0.85;
                text-transform: uppercase;
                letter-spacing: 0.18em;
                margin-bottom: 6px;
            }
            .headline .title {
                font-size: 28px;
                font-weight: 800;
                line-height: 1.05;
            }
            .body {
                display: grid;
                grid-template-columns: 1.65fr 0.95fr;
            }
            .main {
                padding: 24px;
            }
            .chip {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                border-radius: 999px;
                background: #f26645;
                color: #fff7e8;
                padding: 8px 14px;
                font-size: 11px;
                font-weight: 800;
                margin-bottom: 18px;
            }
            .grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 16px;
            }
            .label {
                font-size: 10px;
                text-transform: uppercase;
                letter-spacing: 0.12em;
                color: #7b848c;
                margin-bottom: 6px;
            }
            .value {
                font-size: 14px;
                font-weight: 700;
                color: #18212a;
                line-height: 1.3;
            }
            .stub {
                position: relative;
                padding: 24px 18px;
                background: #f8e6bb;
                border-left: 2px dashed rgba(24, 33, 42, 0.2);
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 14px;
            }
            .stub::before, .stub::after {
                content: "";
                position: absolute;
                left: -12px;
                width: 24px;
                height: 24px;
                border-radius: 50%;
                background: #08131b;
            }
            .stub::before { top: -12px; }
            .stub::after { bottom: -12px; }
            .qr {
                display: flex;
                justify-content: center;
                align-items: center;
                width: 164px;
                height: 164px;
                background: white;
                border-radius: 18px;
                padding: 10px;
            }
            .qr img, .qr canvas { width: 100% !important; height: 100% !important; }
            .qr.fallback {
                font-family: monospace;
                font-size: 12px;
                text-align: center;
                color: #18212a;
                word-break: break-all;
            }
            .ref {
                font-family: monospace;
                font-size: 12px;
                color: #5c6670;
                text-align: center;
            }
            @media print {
                body { background: white; }
                .page-wrapper { padding: 0; }
                .ticket { box-shadow: none; page-break-after: always; }
            }
        </style>
    `;

    let html = `<html><head><title>Mes Billets MIZIKIN</title>${styles}</head><body>`;

    tickets.forEach(t => {
        const event = getEventById(t.event_id);
        const qrContainer = document.getElementById(`qr-${t.id}`);
        const qrImg = qrContainer ? (qrContainer.querySelector("img") || qrContainer.querySelector("canvas")) : null;
        const qrHtml = qrImg
            ? `<div class="qr">${qrImg.outerHTML}</div>`
            : `<div class="qr fallback">${escapeTicketHtml(t.qr_code_data)}</div>`;
        const meta = getTicketPresentationMeta(t);
        const logoUrl = escapeTicketHtml(getAbsoluteAssetUrl('assets/mizikin-logo.svg'));
        const eventImageUrl = escapeTicketHtml(getAbsoluteAssetUrl(event?.image || 'assets/mizikin-logo.svg'));

        html += `
            <div class="page-wrapper">
                <div class="ticket ${meta.tierClass}">
                    <div class="watermark">MIZIKIN</div>
                    <div class="sideband">${escapeTicketHtml(meta.bandLabel)}</div>
                    <div class="holo"></div>
                    <div class="hero">
                        <img src="${eventImageUrl}" alt="${escapeTicketHtml(event?.titre || 'MIZIKIN Event')}">
                        <div class="brand">
                            <img src="${logoUrl}" alt="MIZIKIN">
                            <span>MIZIKIN PASS</span>
                        </div>
                        <div class="headline">
                            <div class="kicker">${escapeTicketHtml(meta.tierLabel)}</div>
                            <div class="title">${escapeTicketHtml(event?.titre || 'MIZIKIN Event')}</div>
                        </div>
                    </div>
                    <div class="body">
                        <div class="main">
                            <div class="chip"><span>${escapeTicketHtml((t.type || '').toUpperCase())}</span><strong>VALIDE</strong></div>
                            <div class="grid">
                                <div><div class="label">Participant</div><div class="value">${escapeTicketHtml(t.participant_name)}</div></div>
                                <div><div class="label">Montant</div><div class="value">${escapeTicketHtml(formatPrice(t.price_paid || t.prix, t.payment_currency || '$'))}</div></div>
                                <div><div class="label">Date</div><div class="value">${escapeTicketHtml(event?.date ? formatDate(event.date) : 'Date a confirmer')}</div></div>
                                <div><div class="label">Lieu</div><div class="value">${escapeTicketHtml(event?.lieu || 'Lieu a confirmer')}</div></div>
                                <div><div class="label">Zone</div><div class="value">${escapeTicketHtml(meta.section)}</div></div>
                                <div><div class="label">Place</div><div class="value">${escapeTicketHtml(meta.seat)}</div></div>
                            </div>
                            <div class="serial">SERIAL ${escapeTicketHtml(meta.serial)}</div>
                        </div>
                        <div class="stub">
                            ${qrHtml}
                            <div class="ref">REF ${escapeTicketHtml(t.qr_code_data)}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });

    html += `</body></html>`;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
        printWindow.print();
    }, 500);
}

if (typeof registerPageHandler === "function") {
    const renderTicketSuccessPage = async ({ app, data }) => {
        if (data?.eventId && !getEventById(data.eventId)) {
            try {
                const event = await apiGetEvent(data.eventId);
                OMT_STATE.events.push(event);
            } catch (e) { }
        }

        if (data?.eventId) {
            const currentTickets = Array.isArray(OMT_STATE.lastPurchase) ? OMT_STATE.lastPurchase : [];
            const matchingTickets = currentTickets.filter(ticket => ticket.event_id === data.eventId);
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
    };

    registerPageHandler('success', renderTicketSuccessPage);
    registerPageHandler('ticket-success', renderTicketSuccessPage);
}


// Explicit bridge for existing inline actions and cross-module calls.
Object.assign(window, { escapeTicketHtml, getTicketPresentationMeta, buildTicketVisual, PageTicketSuccess, renderQrCodes, downloadQr, waitForTicketAssets, loadCanvasImage, roundedRectPath, drawCoverImage, drawCanvasText, drawCanvasWrappedText, getQrImageDataUrl, renderTicketToCanvas, downloadTicket, downloadAllTickets });
