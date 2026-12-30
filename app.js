(() => {
    "use strict";

    const STORAGE_KEY = "ju_dahmer_selecao_v1";

    const CATEGORY_LABELS = Object.fromEntries(
        CATEGORIAS.map((cat) => [cat.id, cat.label])
    );

    const state = {
        categoria: "todos",
        busca: "",
        faixaPreco: "todos",
        ordenacao: "padrao",
        singleCol: false,
        selecao: loadSelection(),
        modalProductId: null,
        filteredIds: produtos.map((p) => p.id),
        lastFocusedEl: null
    };

    // DOM References
    const dom = {
        nav: document.getElementById("siteNav"),
        navSearchBtn: document.getElementById("navSearchBtn"),
        navSelectionBtn: document.getElementById("navSelectionBtn"),
        selectionBadge: document.getElementById("selectionBadge"),
        categoryTabs: document.getElementById("categoryTabs"),
        searchInput: document.getElementById("searchInput"),
        searchClear: document.getElementById("searchClear"),
        priceFilter: document.getElementById("priceFilter"),
        sortSelect: document.getElementById("sortSelect"),
        gridTwoBtn: document.getElementById("gridTwoBtn"),
        gridOneBtn: document.getElementById("gridOneBtn"),
        catalogCount: document.getElementById("catalogCount"),
        productGrid: document.getElementById("productGrid"),
        emptyState: document.getElementById("emptyState"),
        resetFiltersBtn: document.getElementById("resetFiltersBtn"),
        // Modal
        modalBackdrop: document.getElementById("modalBackdrop"),
        modalCloseBtn: document.getElementById("modalCloseBtn"),
        modalMedia: document.getElementById("modalMedia"),
        modalImg: document.getElementById("modalImg"),
        modalZoomBtn: document.getElementById("modalZoomBtn"),
        modalPrevBtn: document.getElementById("modalPrevBtn"),
        modalNextBtn: document.getElementById("modalNextBtn"),
        modalNumber: document.getElementById("modalNumber"),
        modalCategory: document.getElementById("modalCategory"),
        modalTitle: document.getElementById("modalTitle"),
        modalPrice: document.getElementById("modalPrice"),
        modalNoteInput: document.getElementById("modalNoteInput"),
        modalWaPreviewText: document.getElementById("modalWaPreviewText"),
        modalWaBtn: document.getElementById("modalWaBtn"),
        modalFavBtn: document.getElementById("modalFavBtn"),
        modalShareBtn: document.getElementById("modalShareBtn"),
        // Selection Drawer
        drawerBackdrop: document.getElementById("drawerBackdrop"),
        drawerCloseBtn: document.getElementById("drawerCloseBtn"),
        drawerBody: document.getElementById("drawerBody"),
        drawerFooter: document.getElementById("drawerFooter"),
        drawerTotalValue: document.getElementById("drawerTotalValue"),
        drawerWaBtn: document.getElementById("drawerWaBtn"),
        drawerClearBtn: document.getElementById("drawerClearBtn"),
        // Toast
        toast: document.getElementById("toast")
    };

    const WHATSAPP_SVG = `
        <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"/>
        </svg>`;

    const HEART_SVG = (filled) => `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>`;

    // Helpers
    function normalizeText(str) {
        return String(str)
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function formatBRL(value) {
        return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function formatPieceIndex(id) {
        return String(id).padStart(2, "0");
    }

    function getProductById(id) {
        return produtos.find((p) => p.id === id);
    }

    function buildWhatsAppMessage(product, extraNote = "") {
        const base = `${CONFIG.textoPadrao}${product.nome}`;
        const note = extraNote.trim();
        return note ? `${base} (${note})` : base;
    }

    function buildWhatsAppUrl(message) {
        return `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;
    }

    function loadSelection() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            const validIds = new Set(produtos.map((p) => p.id));
            return parsed.filter((id) => validIds.has(id));
        } catch {
            return [];
        }
    }

    function saveSelection() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.selecao));
        } catch {
            // Storage unavailable; keep in-memory state
        }
    }

    let toastTimer = null;
    function showToast(message) {
        dom.toast.textContent = message;
        dom.toast.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            dom.toast.classList.remove("is-visible");
        }, 2400);
    }

    // Category Tabs
    function renderCategoryTabs() {
        const counts = { todos: produtos.length };
        produtos.forEach((p) => {
            counts[p.categoria] = (counts[p.categoria] || 0) + 1;
        });

        dom.categoryTabs.innerHTML = CATEGORIAS.map((cat) => {
            const active = state.categoria === cat.id;
            return `
                <button
                    type="button"
                    class="cat-tab${active ? " is-active" : ""}"
                    role="tab"
                    aria-selected="${active}"
                    data-category="${cat.id}"
                >
                    <span>${escapeHtml(cat.label)}</span>
                    <span class="cat-tab-count">${counts[cat.id] || 0}</span>
                </button>
            `;
        }).join("");
    }

    // Filtering & Sorting
    function getFilteredProducts() {
        const query = normalizeText(state.busca.trim());

        let list = produtos.filter((p) => {
            if (state.categoria !== "todos" && p.categoria !== state.categoria) {
                return false;
            }
            if (state.faixaPreco === "ate-45" && p.precoNumero > 45) {
                return false;
            }
            if (state.faixaPreco === "46-70" && (p.precoNumero < 46 || p.precoNumero > 70)) {
                return false;
            }
            if (state.faixaPreco === "acima-70" && p.precoNumero <= 70) {
                return false;
            }
            if (query) {
                const haystack = normalizeText(`${p.nome} ${p.preco} ${CATEGORY_LABELS[p.categoria] || ""}`);
                return haystack.includes(query);
            }
            return true;
        });

        if (state.ordenacao === "menor-preco") {
            list = [...list].sort((a, b) => a.precoNumero - b.precoNumero || a.id - b.id);
        } else if (state.ordenacao === "maior-preco") {
            list = [...list].sort((a, b) => b.precoNumero - a.precoNumero || a.id - b.id);
        } else if (state.ordenacao === "az") {
            list = [...list].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
        }

        return list;
    }

    function buildPictureMarkup(product, eager) {
        const hasThumbs = Boolean(product.thumb480 && product.thumb900);
        const loadingAttr = eager ? 'loading="eager"' : 'loading="lazy"';
        const imgTag = `<img src="${escapeHtml(product.imagem)}" alt="${escapeHtml(product.nome)}" width="1200" height="1600" ${loadingAttr} decoding="async">`;
        if (!hasThumbs) return imgTag;
        return `
            <picture>
                <source type="image/webp" srcset="${escapeHtml(product.thumb480)} 480w, ${escapeHtml(product.thumb900)} 900w" sizes="(max-width: 639px) 46vw, (max-width: 1023px) 46vw, 31vw">
                ${imgTag}
            </picture>
        `;
    }

    function renderCatalog() {
        const list = getFilteredProducts();
        state.filteredIds = list.map((p) => p.id);

        const total = produtos.length;
        dom.catalogCount.textContent =
            list.length === total
                ? `${total} peças na coleção`
                : `Exibindo ${list.length} de ${total} peças`;

        if (list.length === 0) {
            dom.productGrid.innerHTML = "";
            dom.emptyState.hidden = false;
            return;
        }

        dom.emptyState.hidden = true;
        const savedSet = new Set(state.selecao);

        dom.productGrid.innerHTML = list
            .map((product, idx) => {
                const waUrl = buildWhatsAppUrl(buildWhatsAppMessage(product));
                const isSaved = savedSet.has(product.id);
                const catLabel = CATEGORY_LABELS[product.categoria] || "Coleção";
                const pieceNum = formatPieceIndex(product.id);

                return `
                    <article class="product-card" data-product-id="${product.id}">
                        <div class="card-media">
                            <button
                                type="button"
                                class="card-photo-btn"
                                data-open-modal="${product.id}"
                                aria-label="Ampliar e ver detalhes de ${escapeHtml(product.nome)}"
                            >
                                ${buildPictureMarkup(product, idx < 2)}
                            </button>
                            <span class="card-index" aria-hidden="true">Nº ${pieceNum}</span>
                            <button
                                type="button"
                                class="card-fav-btn${isSaved ? " is-saved" : ""}"
                                data-toggle-fav="${product.id}"
                                aria-pressed="${isSaved}"
                                aria-label="${isSaved ? "Remover" : "Salvar"} ${escapeHtml(product.nome)} da minha seleção"
                                title="${isSaved ? "Salvo na seleção" : "Salvar na seleção"}"
                            >
                                ${HEART_SVG(isSaved)}
                            </button>
                            <span class="card-zoom-hint" aria-hidden="true">Ver detalhes</span>
                        </div>
                        <div class="card-body">
                            <p class="card-category">${escapeHtml(catLabel)}</p>
                            <h3 class="card-title">
                                <button type="button" class="card-title-btn" data-open-modal="${product.id}">
                                    ${escapeHtml(product.nome)}
                                </button>
                            </h3>
                            <p class="card-price">${escapeHtml(product.preco)}</p>
                            <div class="card-actions">
                                <a
                                    href="${waUrl}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="card-wa-btn"
                                    aria-label="Comprar ${escapeHtml(product.nome)} via WhatsApp"
                                >
                                    ${WHATSAPP_SVG}
                                    <span class="card-wa-label-full">Comprar via WhatsApp</span>
                                    <span class="card-wa-label-short">Pedir</span>
                                </a>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    // Selection (Favorites) Drawer
    function toggleFavorite(productId) {
        const product = getProductById(productId);
        if (!product) return;

        const index = state.selecao.indexOf(productId);
        if (index >= 0) {
            state.selecao.splice(index, 1);
            showToast(`${product.nome} removido da seleção.`);
        } else {
            state.selecao.push(productId);
            showToast(`${product.nome} salvo na sua seleção.`);
        }

        saveSelection();
        syncFavoriteUI();
    }

    function syncFavoriteUI() {
        const count = state.selecao.length;
        dom.selectionBadge.textContent = String(count);
        dom.selectionBadge.classList.toggle("is-empty", count === 0);

        const savedSet = new Set(state.selecao);
        document.querySelectorAll("[data-toggle-fav]").forEach((btn) => {
            const id = Number(btn.getAttribute("data-toggle-fav"));
            const saved = savedSet.has(id);
            const product = getProductById(id);
            btn.classList.toggle("is-saved", saved);
            btn.setAttribute("aria-pressed", String(saved));
            if (product) {
                btn.setAttribute(
                    "aria-label",
                    `${saved ? "Remover" : "Salvar"} ${product.nome} da minha seleção`
                );
            }
            btn.innerHTML = HEART_SVG(saved);
        });

        if (state.modalProductId !== null) {
            updateModalFavButton(state.modalProductId);
        }

        renderDrawer();
    }

    function renderDrawer() {
        const items = state.selecao.map(getProductById).filter(Boolean);

        if (items.length === 0) {
            dom.drawerBody.innerHTML = `
                <div class="drawer-empty">
                    <p class="drawer-empty-title">Sua seleção está vazia</p>
                    <p>Toque no ícone de coração nas peças que mais gostar para montar um único pedido no WhatsApp.</p>
                </div>
            `;
            dom.drawerFooter.hidden = true;
            return;
        }

        dom.drawerBody.innerHTML = items
            .map(
                (item) => `
                <div class="drawer-item">
                    <img
                        src="${escapeHtml(item.thumb480 || item.imagem)}"
                        alt="${escapeHtml(item.nome)}"
                        class="drawer-item-img"
                        width="64"
                        height="85"
                        loading="lazy"
                    >
                    <div>
                        <p class="drawer-item-name">${escapeHtml(item.nome)}</p>
                        <p class="drawer-item-price">${escapeHtml(item.preco)}</p>
                    </div>
                    <button
                        type="button"
                        class="drawer-item-remove"
                        data-remove-selection="${item.id}"
                        aria-label="Remover ${escapeHtml(item.nome)} da seleção"
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                            <path d="M18 6 6 18M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
            `
            )
            .join("");

        const total = items.reduce((sum, item) => sum + item.precoNumero, 0);
        dom.drawerTotalValue.textContent = formatBRL(total);

        const listLines = items.map((item) => `• ${item.nome} (${item.preco})`).join("\n");
        const multiMsg = `Olá, tudo bem? Tenho interesse nas seguintes peças da Coleção Dia das Mães:\n${listLines}`;
        dom.drawerWaBtn.href = buildWhatsAppUrl(multiMsg);
        dom.drawerFooter.hidden = false;
    }

    function openDrawer() {
        state.lastFocusedEl = document.activeElement;
        renderDrawer();
        dom.drawerBackdrop.classList.add("is-open");
        dom.drawerBackdrop.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");
        dom.drawerCloseBtn.focus();
    }

    function closeDrawer() {
        dom.drawerBackdrop.classList.remove("is-open");
        dom.drawerBackdrop.setAttribute("aria-hidden", "true");
        if (state.modalProductId === null) {
            document.body.classList.remove("modal-open");
        }
        if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
            state.lastFocusedEl.focus();
        }
    }

    // Product Detail Modal
    function updateModalWhatsApp(product) {
        const msg = buildWhatsAppMessage(product, dom.modalNoteInput.value);
        dom.modalWaPreviewText.textContent = msg;
        dom.modalWaBtn.href = buildWhatsAppUrl(msg);
    }

    function updateModalFavButton(productId) {
        const saved = state.selecao.includes(productId);
        dom.modalFavBtn.setAttribute("aria-pressed", String(saved));
        dom.modalFavBtn.innerHTML = `${HEART_SVG(saved)} <span>${saved ? "Na seleção" : "Salvar peça"}</span>`;
    }

    function resetModalZoom() {
        dom.modalMedia.classList.remove("is-zoomed");
        dom.modalImg.style.transformOrigin = "center center";
        dom.modalZoomBtn.setAttribute("aria-pressed", "false");
        dom.modalZoomBtn.querySelector("span").textContent = "Ampliar";
    }

    function openModal(productId, updateHash = true) {
        const product = getProductById(productId);
        if (!product) return;

        if (state.modalProductId === null) {
            state.lastFocusedEl = document.activeElement;
        }
        state.modalProductId = product.id;

        resetModalZoom();
        dom.modalImg.src = product.imagem;
        dom.modalImg.alt = product.nome;
        dom.modalNumber.textContent = `Peça ${formatPieceIndex(product.id)} de ${produtos.length}`;
        dom.modalCategory.textContent = CATEGORY_LABELS[product.categoria] || "Coleção";
        dom.modalTitle.textContent = product.nome;
        dom.modalPrice.textContent = product.preco;
        dom.modalNoteInput.value = "";

        updateModalWhatsApp(product);
        updateModalFavButton(product.id);

        dom.modalBackdrop.classList.add("is-open");
        dom.modalBackdrop.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-open");

        if (updateHash && window.location.hash !== `#peca-${product.id}`) {
            history.replaceState(null, "", `#peca-${product.id}`);
        }

        dom.modalCloseBtn.focus();
    }

    function closeModal() {
        if (state.modalProductId === null) return;
        state.modalProductId = null;
        resetModalZoom();
        dom.modalBackdrop.classList.remove("is-open");
        dom.modalBackdrop.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-open");

        if (window.location.hash.startsWith("#peca-")) {
            history.replaceState(null, "", window.location.pathname + window.location.search);
        }

        if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
            state.lastFocusedEl.focus();
        }
    }

    function navigateModal(direction) {
        if (state.modalProductId === null) return;
        const pool = state.filteredIds.includes(state.modalProductId)
            ? state.filteredIds
            : produtos.map((p) => p.id);
        const currentIdx = pool.indexOf(state.modalProductId);
        if (currentIdx === -1) return;
        const nextIdx = (currentIdx + direction + pool.length) % pool.length;
        openModal(pool[nextIdx], true);
    }

    function toggleModalZoom(event) {
        const isZoomed = dom.modalMedia.classList.toggle("is-zoomed");
        dom.modalZoomBtn.setAttribute("aria-pressed", String(isZoomed));
        dom.modalZoomBtn.querySelector("span").textContent = isZoomed ? "Reduzir" : "Ampliar";
        if (isZoomed && event && event.clientX) {
            updateZoomOrigin(event);
        } else if (!isZoomed) {
            dom.modalImg.style.transformOrigin = "center center";
        }
    }

    function updateZoomOrigin(event) {
        if (!dom.modalMedia.classList.contains("is-zoomed")) return;
        const rect = dom.modalMedia.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        dom.modalImg.style.transformOrigin = `${Math.max(0, Math.min(100, x))}% ${Math.max(0, Math.min(100, y))}%`;
    }

    function copyCurrentProductLink() {
        if (state.modalProductId === null) return;
        const url = `${window.location.origin}${window.location.pathname}#peca-${state.modalProductId}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(url).then(
                () => showToast("Link da peça copiado!"),
                () => showToast("Copie o endereço na barra do navegador.")
            );
        } else {
            showToast("Copie o endereço na barra do navegador.");
        }
    }

    // Event Bindings
    function bindEvents() {
        window.addEventListener(
            "scroll",
            () => {
                dom.nav.classList.toggle("is-scrolled", window.scrollY > 24);
            },
            { passive: true }
        );

        dom.navSearchBtn.addEventListener("click", () => {
            document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
            window.setTimeout(() => dom.searchInput.focus(), 380);
        });

        dom.navSelectionBtn.addEventListener("click", openDrawer);

        dom.categoryTabs.addEventListener("click", (e) => {
            const tab = e.target.closest("[data-category]");
            if (!tab) return;
            state.categoria = tab.getAttribute("data-category");
            renderCategoryTabs();
            renderCatalog();
        });

        dom.searchInput.addEventListener("input", () => {
            state.busca = dom.searchInput.value;
            dom.searchClear.hidden = state.busca.length === 0;
            renderCatalog();
        });

        dom.searchClear.addEventListener("click", () => {
            state.busca = "";
            dom.searchInput.value = "";
            dom.searchClear.hidden = true;
            renderCatalog();
            dom.searchInput.focus();
        });

        dom.priceFilter.addEventListener("change", () => {
            state.faixaPreco = dom.priceFilter.value;
            renderCatalog();
        });

        dom.sortSelect.addEventListener("change", () => {
            state.ordenacao = dom.sortSelect.value;
            renderCatalog();
        });

        dom.gridTwoBtn.addEventListener("click", () => {
            state.singleCol = false;
            dom.productGrid.classList.remove("is-single-col");
            dom.gridTwoBtn.classList.add("is-active");
            dom.gridTwoBtn.setAttribute("aria-pressed", "true");
            dom.gridOneBtn.classList.remove("is-active");
            dom.gridOneBtn.setAttribute("aria-pressed", "false");
        });

        dom.gridOneBtn.addEventListener("click", () => {
            state.singleCol = true;
            dom.productGrid.classList.add("is-single-col");
            dom.gridOneBtn.classList.add("is-active");
            dom.gridOneBtn.setAttribute("aria-pressed", "true");
            dom.gridTwoBtn.classList.remove("is-active");
            dom.gridTwoBtn.setAttribute("aria-pressed", "false");
        });

        dom.resetFiltersBtn.addEventListener("click", () => {
            state.categoria = "todos";
            state.busca = "";
            state.faixaPreco = "todos";
            state.ordenacao = "padrao";
            dom.searchInput.value = "";
            dom.searchClear.hidden = true;
            dom.priceFilter.value = "todos";
            dom.sortSelect.value = "padrao";
            renderCategoryTabs();
            renderCatalog();
        });

        // Delegate clicks on hero gallery & product grid
        document.addEventListener("click", (e) => {
            const favBtn = e.target.closest("[data-toggle-fav]");
            if (favBtn) {
                toggleFavorite(Number(favBtn.getAttribute("data-toggle-fav")));
                return;
            }

            const modalTrigger = e.target.closest("[data-open-modal]");
            if (modalTrigger) {
                openModal(Number(modalTrigger.getAttribute("data-open-modal")), true);
                return;
            }

            const removeBtn = e.target.closest("[data-remove-selection]");
            if (removeBtn) {
                toggleFavorite(Number(removeBtn.getAttribute("data-remove-selection")));
            }
        });

        // Modal controls
        dom.modalCloseBtn.addEventListener("click", closeModal);
        dom.modalBackdrop.addEventListener("click", (e) => {
            if (e.target === dom.modalBackdrop) closeModal();
        });
        dom.modalPrevBtn.addEventListener("click", () => navigateModal(-1));
        dom.modalNextBtn.addEventListener("click", () => navigateModal(1));
        dom.modalZoomBtn.addEventListener("click", (e) => toggleModalZoom(e));
        dom.modalImg.addEventListener("click", (e) => toggleModalZoom(e));
        dom.modalMedia.addEventListener("mousemove", updateZoomOrigin);
        dom.modalNoteInput.addEventListener("input", () => {
            const product = getProductById(state.modalProductId);
            if (product) updateModalWhatsApp(product);
        });
        dom.modalFavBtn.addEventListener("click", () => {
            if (state.modalProductId !== null) toggleFavorite(state.modalProductId);
        });
        dom.modalShareBtn.addEventListener("click", copyCurrentProductLink);

        // Drawer controls
        dom.drawerCloseBtn.addEventListener("click", closeDrawer);
        dom.drawerBackdrop.addEventListener("click", (e) => {
            if (e.target === dom.drawerBackdrop) closeDrawer();
        });
        dom.drawerClearBtn.addEventListener("click", () => {
            state.selecao = [];
            saveSelection();
            syncFavoriteUI();
            showToast("Seleção limpa.");
        });

        // Global keyboard navigation
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                if (dom.drawerBackdrop.classList.contains("is-open")) {
                    closeDrawer();
                } else if (state.modalProductId !== null) {
                    closeModal();
                }
            } else if (state.modalProductId !== null && document.activeElement !== dom.modalNoteInput) {
                if (e.key === "ArrowLeft") {
                    e.preventDefault();
                    navigateModal(-1);
                } else if (e.key === "ArrowRight") {
                    e.preventDefault();
                    navigateModal(1);
                }
            }
        });

        // Deep link check
        window.addEventListener("hashchange", checkHashDeepLink);
    }

    function checkHashDeepLink() {
        const match = window.location.hash.match(/^#peca-(\d+)$/);
        if (match) {
            const id = Number(match[1]);
            if (getProductById(id)) {
                openModal(id, false);
            }
        }
    }

    function init() {
        renderCategoryTabs();
        renderCatalog();
        syncFavoriteUI();
        bindEvents();
        checkHashDeepLink();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
