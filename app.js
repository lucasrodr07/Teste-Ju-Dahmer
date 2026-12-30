(() => {
    "use strict";

    const REMOTE_CADASTRO_BASE = "https://raw.githubusercontent.com/lucasrodr07/ju-dahmer-cadastro/main/";
    const STORAGE_KEY = "ju_dahmer_selecao_v2";
    const FETCH_TIMEOUT_MS = 4500;

    const WHATSAPP_SVG = `
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"/>
        </svg>`;

    const HEART_SVG = (filled) => `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>`;

    // Deep clone helper
    function cloneData(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    const fallback = window.JU_DAHMER_FALLBACK || { config: {}, produtos: [], campanha: { presets: {} } };

    const state = {
        dataSource: "fallback", // "remoto" | "fallback"
        config: cloneData(fallback.config),
        produtos: normalizeProducts(fallback.produtos),
        campanhaConfig: cloneData(fallback.campanha),
        activeCampaignId: fallback.campanha.campanhaAtiva || "dia-das-maes",
        campaignOverrides: cloneData(fallback.campanha.personalizacao || {}),
        activeHighlightIndex: 0,
        categoria: "todos",
        busca: "",
        faixaPreco: "todos",
        ordenacao: "padrao",
        singleCol: false,
        selecao: [],
        modalProductId: null,
        filteredIds: [],
        lastFocusedEl: null
    };

    const dom = {
        themeColorMeta: document.getElementById("themeColorMeta"),
        navBrandName: document.getElementById("navBrandName"),
        navBrandSub: document.getElementById("navBrandSub"),
        navSearchBtn: document.getElementById("navSearchBtn"),
        navSelectionBtn: document.getElementById("navSelectionBtn"),
        selectionBadge: document.getElementById("selectionBadge"),
        // Hero
        heroEyebrow: document.getElementById("heroEyebrow"),
        heroPieceTotal: document.getElementById("heroPieceTotal"),
        heroTitleLine1: document.getElementById("heroTitleLine1"),
        heroTitleEmphasis: document.getElementById("heroTitleEmphasis"),
        heroSubtitle: document.getElementById("heroSubtitle"),
        heroPrimaryCta: document.getElementById("heroPrimaryCta"),
        heroWaCta: document.getElementById("heroWaCta"),
        heroSecondaryCtaLabel: document.getElementById("heroSecondaryCtaLabel"),
        heroPriceRange: document.getElementById("heroPriceRange"),
        heroStagePhotoBtn: document.getElementById("heroStagePhotoBtn"),
        heroStageImg: document.getElementById("heroStageImg"),
        heroStageNameBtn: document.getElementById("heroStageNameBtn"),
        heroStagePrice: document.getElementById("heroStagePrice"),
        heroStageThumbs: document.getElementById("heroStageThumbs"),
        // Catalog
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
        // Editorial & Footer
        editorialQuote: document.getElementById("editorialQuote"),
        editorialSub: document.getElementById("editorialSub"),
        editorialPhone: document.getElementById("editorialPhone"),
        editorialWaBtn: document.getElementById("editorialWaBtn"),
        footerClosing: document.getElementById("footerClosing"),
        footerWaBtn: document.getElementById("footerWaBtn"),
        footerWaLabel: document.getElementById("footerWaLabel"),
        footerCopyright: document.getElementById("footerCopyright"),
        floatWaBtn: document.getElementById("floatWaBtn"),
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
        // Campaign Studio Drawer
        openStudioBtn: document.getElementById("openStudioBtn"),
        studioBackdrop: document.getElementById("studioBackdrop"),
        studioCloseBtn: document.getElementById("studioCloseBtn"),
        studioSourceText: document.getElementById("studioSourceText"),
        studioSourceTag: document.getElementById("studioSourceTag"),
        studioPresetGrid: document.getElementById("studioPresetGrid"),
        studioTitle1: document.getElementById("studioTitle1"),
        studioTitle2: document.getElementById("studioTitle2"),
        studioSubtitle: document.getElementById("studioSubtitle"),
        studioCta: document.getElementById("studioCta"),
        studioFeaturedSelect: document.getElementById("studioFeaturedSelect"),
        studioColorPicker: document.getElementById("studioColorPicker"),
        studioColorHex: document.getElementById("studioColorHex"),
        studioClosing: document.getElementById("studioClosing"),
        studioCopyJsonBtn: document.getElementById("studioCopyJsonBtn"),
        studioDownloadJsonBtn: document.getElementById("studioDownloadJsonBtn"),
        studioResetBtn: document.getElementById("studioResetBtn"),
        // Toast
        toast: document.getElementById("toast")
    };

    // Data Helpers
    function parsePriceNumber(precoStr) {
        if (typeof precoStr === "number") return precoStr;
        const cleaned = String(precoStr || "0")
            .replace(/[^\d,.-]/g, "")
            .replace(/\./g, "")
            .replace(",", ".");
        const parsed = parseFloat(cleaned);
        return Number.isFinite(parsed) ? parsed : 0;
    }

    function resolveImageUrl(path) {
        if (!path) return "";
        if (/^https?:\/\//i.test(path)) return path;
        if (path.startsWith("imagens/")) {
            return `${REMOTE_CADASTRO_BASE}${encodeURI(path)}`;
        }
        return path;
    }

    function normalizeProducts(list) {
        if (!Array.isArray(list)) return [];
        return list.map((p, index) => ({
            id: Number(p.id) || index + 1,
            nome: String(p.nome || ""),
            preco: String(p.preco || ""),
            precoNumero: typeof p.precoNumero === "number" ? p.precoNumero : parsePriceNumber(p.preco),
            categoria: String(p.categoria || "pingentes"),
            imagem: resolveImageUrl(p.imagem),
            thumb480: p.thumb480 ? resolveImageUrl(p.thumb480) : "",
            thumb900: p.thumb900 ? resolveImageUrl(p.thumb900) : ""
        }));
    }

    function getCategoryMap() {
        const cats = Array.isArray(state.config.categorias) ? state.config.categorias : [];
        return Object.fromEntries(cats.map((c) => [c.id, c.label]));
    }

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
        return state.produtos.find((p) => p.id === id);
    }

    function getWhatsAppBaseUrl() {
        const num = String(state.config.whatsapp || "41988367660").replace(/\D/g, "");
        return `https://wa.me/${num}`;
    }

    function buildWhatsAppMessage(product, extraNote = "") {
        const prefix = state.config.textoPadrao || "Olá, tudo bem? Tenho interesse no ";
        const base = `${prefix}${product.nome}`;
        const note = extraNote.trim();
        return note ? `${base} (${note})` : base;
    }

    function buildWhatsAppUrl(message) {
        return `${getWhatsAppBaseUrl()}?text=${encodeURIComponent(message)}`;
    }

    function darkenHex(hex, factor = 0.56) {
        const clean = String(hex || "").replace("#", "");
        if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "#2E3621";
        const r = Math.round(parseInt(clean.slice(0, 2), 16) * factor);
        const g = Math.round(parseInt(clean.slice(2, 4), 16) * factor);
        const b = Math.round(parseInt(clean.slice(4, 6), 16) * factor);
        return `#${[r, g, b].map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0")).join("")}`;
    }

    // Toast
    let toastTimer = null;
    function showToast(message) {
        dom.toast.textContent = message;
        dom.toast.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            dom.toast.classList.remove("is-visible");
        }, 2500);
    }

    // Selection Persistence
    function loadSelection() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            const validIds = new Set(state.produtos.map((p) => p.id));
            return parsed.filter((id) => validIds.has(id));
        } catch {
            return [];
        }
    }

    function saveSelection() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.selecao));
        } catch {
            // Storage unavailable
        }
    }

    // Campaign Resolution & Application
    function getResolvedCampaign() {
        const presets = state.campanhaConfig.presets || {};
        const base = presets[state.activeCampaignId] || presets["dia-das-maes"] || Object.values(presets)[0] || {};
        const ov = state.campaignOverrides || {};
        return {
            ...base,
            ...ov,
            cores: {
                ...(base.cores || {}),
                ...(ov.cores || {})
            },
            destaqueIds: Array.isArray(ov.destaqueIds) && ov.destaqueIds.length ? ov.destaqueIds : (base.destaqueIds || [1, 8, 22])
        };
    }

    function applyBrandConfig() {
        const waBase = getWhatsAppBaseUrl();
        const waDisplay = state.config.whatsappExibicao || "(41) 98836-7660";
        dom.navBrandName.textContent = state.config.marcaCurta || "Ju Dahmer";
        dom.navBrandSub.textContent = state.config.subtituloMarca || "Ateliê";
        dom.heroWaCta.href = waBase;
        dom.editorialWaBtn.href = waBase;
        dom.footerWaBtn.href = waBase;
        dom.floatWaBtn.href = waBase;
        dom.editorialPhone.textContent = `WhatsApp · ${waDisplay}`;
        dom.footerWaLabel.textContent = `WhatsApp · ${waDisplay}`;

        // Price range metadata from real products
        if (state.produtos.length > 0) {
            const prices = state.produtos.map((p) => p.precoNumero).filter((n) => n > 0);
            const minP = Math.min(...prices);
            const maxP = Math.max(...prices);
            dom.heroPieceTotal.textContent = `${state.produtos.length} peças`;
            dom.heroPriceRange.textContent = `De ${formatBRL(minP)} a ${formatBRL(maxP)}`;
        }
    }

    function applyCampaign() {
        const c = getResolvedCampaign();
        const cores = c.cores || {};
        const root = document.documentElement;

        if (cores.superficie) root.style.setProperty("--campaign-surface", cores.superficie);
        if (cores.superficieEscura) root.style.setProperty("--campaign-dark", cores.superficieEscura);
        if (cores.destaque) root.style.setProperty("--campaign-accent", cores.destaque);
        if (cores.detalhe) root.style.setProperty("--campaign-detail", cores.detalhe);
        if (dom.themeColorMeta && cores.superficie) {
            dom.themeColorMeta.setAttribute("content", cores.superficie);
        }

        if (c.tituloPagina) {
            document.title = c.tituloPagina;
        }
        dom.heroEyebrow.textContent = c.eyebrow || "Ateliê Autoral";
        dom.heroTitleLine1.textContent = c.tituloLinha1 || "";
        dom.heroTitleEmphasis.textContent = c.tituloDestaque || "Ju Dahmer Ateliê";
        dom.heroSubtitle.textContent = c.subtitulo || "";
        dom.heroPrimaryCta.textContent = c.ctaPrincipal || "Explorar coleção";
        dom.heroSecondaryCtaLabel.textContent = c.ctaSecundario || "Falar no WhatsApp";
        dom.editorialQuote.textContent = c.fraseEditorial || "";
        dom.editorialSub.textContent = c.subEditorial || "";
        dom.footerClosing.textContent = c.fechamento || "Ju Dahmer Ateliê";
        dom.footerCopyright.textContent = `${state.config.marca || "Ju Dahmer Ateliê"} · ${c.nome || "Catálogo"}`;

        state.activeHighlightIndex = 0;
        renderHeroStage(c);
        syncStudioInputs();
    }

    function getHighlightProducts(campaign) {
        const ids = Array.isArray(campaign.destaqueIds) ? campaign.destaqueIds : [1, 8, 22];
        const found = ids.map(getProductById).filter(Boolean);
        if (found.length >= 1) return found.slice(0, 3);
        return state.produtos.slice(0, 3);
    }

    function renderHeroStage(campaign) {
        const highlights = getHighlightProducts(campaign);
        if (highlights.length === 0) return;

        const safeIdx = Math.min(state.activeHighlightIndex, highlights.length - 1);
        const current = highlights[safeIdx];

        dom.heroStageImg.classList.add("is-switching");
        const nextSrc = current.thumb900 || current.imagem;
        dom.heroStageImg.src = nextSrc;
        dom.heroStageImg.alt = current.nome;
        window.requestAnimationFrame(() => {
            dom.heroStageImg.classList.remove("is-switching");
        });

        dom.heroStagePhotoBtn.setAttribute("data-open-modal", String(current.id));
        dom.heroStagePhotoBtn.setAttribute("aria-label", `Ver detalhes de ${current.nome}`);
        dom.heroStageNameBtn.textContent = current.nome;
        dom.heroStageNameBtn.setAttribute("data-open-modal", String(current.id));
        dom.heroStagePrice.textContent = current.preco;

        dom.heroStageThumbs.innerHTML = highlights
            .map((item, idx) => {
                const active = idx === safeIdx;
                return `
                    <button
                        type="button"
                        class="hero-thumb-btn${active ? " is-active" : ""}"
                        role="tab"
                        aria-selected="${active}"
                        data-hero-thumb="${idx}"
                        aria-label="Destacar ${escapeHtml(item.nome)}"
                    >
                        <img
                            src="${escapeHtml(item.thumb480 || item.imagem)}"
                            alt=""
                            class="hero-thumb-img"
                            width="36"
                            height="48"
                            loading="eager"
                        >
                        <span class="hero-thumb-text">
                            <span class="hero-thumb-name">${escapeHtml(item.nome.replace(/^Colar\s+/i, ""))}</span>
                            <span class="hero-thumb-price">${escapeHtml(item.preco)}</span>
                        </span>
                    </button>
                `;
            })
            .join("");
    }

    // Category Tabs & Product Catalog
    function renderCategoryTabs() {
        const categories = Array.isArray(state.config.categorias) ? state.config.categorias : [];
        const counts = { todos: state.produtos.length };
        state.produtos.forEach((p) => {
            counts[p.categoria] = (counts[p.categoria] || 0) + 1;
        });

        dom.categoryTabs.innerHTML = categories
            .map((cat) => {
                const active = state.categoria === cat.id;
                return `
                    <button
                        type="button"
                        class="cat-tab${active ? " is-active" : ""}"
                        role="tab"
                        aria-selected="${active}"
                        data-category="${escapeHtml(cat.id)}"
                    >
                        <span>${escapeHtml(cat.label)}</span>
                        <span class="cat-tab-count">${counts[cat.id] || 0}</span>
                    </button>
                `;
            })
            .join("");
    }

    function getFilteredProducts() {
        const query = normalizeText(state.busca.trim());
        const catMap = getCategoryMap();

        let list = state.produtos.filter((p) => {
            if (state.categoria !== "todos" && p.categoria !== state.categoria) return false;
            if (state.faixaPreco === "ate-45" && p.precoNumero > 45) return false;
            if (state.faixaPreco === "46-70" && (p.precoNumero < 46 || p.precoNumero > 70)) return false;
            if (state.faixaPreco === "acima-70" && p.precoNumero <= 70) return false;
            if (query) {
                const haystack = normalizeText(`${p.nome} ${p.preco} ${catMap[p.categoria] || ""}`);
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
        const catMap = getCategoryMap();
        state.filteredIds = list.map((p) => p.id);

        const total = state.produtos.length;
        dom.catalogCount.textContent =
            list.length === total
                ? `${total} peças`
                : `${list.length} de ${total} peças`;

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
                const catLabel = catMap[product.categoria] || "Coleção";
                const pieceNum = formatPieceIndex(product.id);

                return `
                    <article class="product-card" data-product-id="${product.id}">
                        <div class="card-media">
                            <button
                                type="button"
                                class="card-photo-btn"
                                data-open-modal="${product.id}"
                                aria-label="Ver detalhes de ${escapeHtml(product.nome)}"
                            >
                                ${buildPictureMarkup(product, idx < 3)}
                            </button>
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
                        </div>

                        <div class="card-body">
                            <div class="card-meta-row">
                                <span class="card-spec">Nº ${pieceNum}<span class="card-spec-cat"> · ${escapeHtml(catLabel)}</span></span>
                                <span class="card-price">${escapeHtml(product.preco)}</span>
                            </div>
                            <h3 class="card-title">
                                <button type="button" class="card-title-btn" data-open-modal="${product.id}">
                                    ${escapeHtml(product.nome)}
                                </button>
                            </h3>
                            <div class="card-actions">
                                <a
                                    href="${waUrl}"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    class="card-wa-btn"
                                    aria-label="Pedir ${escapeHtml(product.nome)} via WhatsApp"
                                >
                                    ${WHATSAPP_SVG}
                                    <span class="card-wa-full">Pedir no WhatsApp</span>
                                    <span class="card-wa-short">Pedir</span>
                                </a>
                                <button type="button" class="card-detail-btn" data-open-modal="${product.id}">
                                    Detalhes
                                </button>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join("");
    }

    // Selection Drawer
    function toggleFavorite(productId) {
        const product = getProductById(productId);
        if (!product) return;
        const idx = state.selecao.indexOf(productId);
        if (idx >= 0) {
            state.selecao.splice(idx, 1);
            showToast(`${product.nome} removido da seleção.`);
        } else {
            state.selecao.push(productId);
            showToast(`${product.nome} salvo na seleção.`);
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
        renderSelectionDrawer();
    }

    function renderSelectionDrawer() {
        const items = state.selecao.map(getProductById).filter(Boolean);
        if (items.length === 0) {
            dom.drawerBody.innerHTML = `
                <div class="drawer-empty">
                    <p class="drawer-empty-title">Sua seleção está vazia</p>
                    <p>Salve suas peças favoritas pelo ícone de coração para montar um único pedido no WhatsApp.</p>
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
                        width="60"
                        height="80"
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
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                            <path d="M18 6 6 18M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
            `
            )
            .join("");

        const total = items.reduce((sum, item) => sum + item.precoNumero, 0);
        dom.drawerTotalValue.textContent = formatBRL(total);

        const camp = getResolvedCampaign();
        const lines = items.map((item) => `• ${item.nome} (${item.preco})`).join("\n");
        const msg = `Olá, tudo bem? Tenho interesse nas seguintes peças (${camp.nome || "Ju Dahmer Ateliê"}):\n${lines}`;
        dom.drawerWaBtn.href = buildWhatsAppUrl(msg);
        dom.drawerFooter.hidden = false;
    }

    function openOverlay(backdropEl, focusEl) {
        state.lastFocusedEl = document.activeElement;
        backdropEl.classList.add("is-open");
        backdropEl.setAttribute("aria-hidden", "false");
        document.body.classList.add("no-scroll");
        if (focusEl) focusEl.focus();
    }

    function closeOverlay(backdropEl) {
        backdropEl.classList.remove("is-open");
        backdropEl.setAttribute("aria-hidden", "true");
        const anyOpen =
            dom.modalBackdrop.classList.contains("is-open") ||
            dom.drawerBackdrop.classList.contains("is-open") ||
            dom.studioBackdrop.classList.contains("is-open");
        if (!anyOpen) {
            document.body.classList.remove("no-scroll");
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

        const catMap = getCategoryMap();
        state.modalProductId = product.id;
        resetModalZoom();

        dom.modalImg.src = product.imagem;
        dom.modalImg.alt = product.nome;
        dom.modalNumber.textContent = `Peça ${formatPieceIndex(product.id)} de ${state.produtos.length}`;
        dom.modalCategory.textContent = catMap[product.categoria] || "Coleção";
        dom.modalTitle.textContent = product.nome;
        dom.modalPrice.textContent = product.preco;
        dom.modalNoteInput.value = "";

        updateModalWhatsApp(product);
        updateModalFavButton(product.id);
        openOverlay(dom.modalBackdrop, dom.modalCloseBtn);

        if (updateHash && window.location.hash !== `#peca-${product.id}`) {
            history.replaceState(null, "", `#peca-${product.id}`);
        }
    }

    function closeModal() {
        if (state.modalProductId === null) return;
        state.modalProductId = null;
        resetModalZoom();
        closeOverlay(dom.modalBackdrop);
        if (window.location.hash.startsWith("#peca-")) {
            history.replaceState(null, "", window.location.pathname + window.location.search);
        }
    }

    function navigateModal(dir) {
        if (state.modalProductId === null) return;
        const pool = state.filteredIds.includes(state.modalProductId)
            ? state.filteredIds
            : state.produtos.map((p) => p.id);
        const idx = pool.indexOf(state.modalProductId);
        if (idx === -1) return;
        openModal(pool[(idx + dir + pool.length) % pool.length], true);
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

    // Campaign Studio Panel
    function renderStudioControls() {
        const presets = Object.values(state.campanhaConfig.presets || {});
        dom.studioPresetGrid.innerHTML = presets
            .map((p) => {
                const active = p.id === state.activeCampaignId;
                const swatch = (p.cores && p.cores.superficie) || "#7F8A59";
                return `
                    <button type="button" class="preset-btn${active ? " is-active" : ""}" data-select-preset="${escapeHtml(p.id)}">
                        <span class="preset-swatch" style="background-color: ${escapeHtml(swatch)};"></span>
                        <span>${escapeHtml(p.nome)}</span>
                    </button>
                `;
            })
            .join("");

        dom.studioFeaturedSelect.innerHTML = state.produtos
            .map((p) => `<option value="${p.id}">#${formatPieceIndex(p.id)} — ${escapeHtml(p.nome)} (${escapeHtml(p.preco)})</option>`)
            .join("");

        dom.studioSourceText.textContent =
            state.dataSource === "remoto"
                ? "Conectado a ju-dahmer-cadastro"
                : "Usando espelho local (fallback)";
        dom.studioSourceTag.textContent = state.dataSource === "remoto" ? "Remoto" : "Local";

        syncStudioInputs();
    }

    function syncStudioInputs() {
        const c = getResolvedCampaign();
        dom.studioTitle1.value = c.tituloLinha1 || "";
        dom.studioTitle2.value = c.tituloDestaque || "";
        dom.studioSubtitle.value = c.subtitulo || "";
        dom.studioCta.value = c.ctaPrincipal || "";
        dom.studioClosing.value = c.fechamento || "";

        const color = (c.cores && c.cores.superficie) || "#7F8A59";
        dom.studioColorPicker.value = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#7F8A59";
        dom.studioColorHex.value = color.toUpperCase();

        const firstHighlight = (c.destaqueIds && c.destaqueIds[0]) || 1;
        if (dom.studioFeaturedSelect.options.length > 0) {
            dom.studioFeaturedSelect.value = String(firstHighlight);
        }

        dom.studioPresetGrid.querySelectorAll("[data-select-preset]").forEach((btn) => {
            btn.classList.toggle("is-active", btn.getAttribute("data-select-preset") === state.activeCampaignId);
        });
    }

    function buildExportCampanhaJson() {
        const out = cloneData(state.campanhaConfig);
        out.campanhaAtiva = state.activeCampaignId;
        out.personalizacao = cloneData(state.campaignOverrides || {});
        return JSON.stringify(out, null, 2) + "\n";
    }

    // Remote Fetch from lucasrodr07/ju-dahmer-cadastro with Silent Identical Fallback
    async function fetchJsonWithTimeout(url) {
        const controller = new AbortController();
        const timer = window.setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
        try {
            const resp = await fetch(url, { cache: "no-store", signal: controller.signal });
            if (!resp.ok) throw new Error("HTTP " + resp.status);
            return await resp.json();
        } finally {
            window.clearTimeout(timer);
        }
    }

    async function syncFromCadastroRepo() {
        const params = new URLSearchParams(window.location.search);
        if (params.get("fallback") === "1") {
            state.dataSource = "fallback";
            renderStudioControls();
            return;
        }

        try {
            const [remoteConfig, remoteProdutos, remoteCampanha] = await Promise.all([
                fetchJsonWithTimeout(`${REMOTE_CADASTRO_BASE}config.json`),
                fetchJsonWithTimeout(`${REMOTE_CADASTRO_BASE}produtos.json`),
                fetchJsonWithTimeout(`${REMOTE_CADASTRO_BASE}campanha.json`)
            ]);

            if (!Array.isArray(remoteProdutos) || remoteProdutos.length === 0) {
                throw new Error("Invalid produtos.json");
            }

            state.dataSource = "remoto";
            state.config = remoteConfig;
            state.produtos = normalizeProducts(remoteProdutos);
            state.campanhaConfig = remoteCampanha;

            // Keep URL ?campanha= override if present; otherwise apply remote campanhaAtiva
            const urlPreset = params.get("campanha");
            if (urlPreset && remoteCampanha.presets && remoteCampanha.presets[urlPreset]) {
                state.activeCampaignId = urlPreset;
                state.campaignOverrides = {};
            } else {
                state.activeCampaignId = remoteCampanha.campanhaAtiva || "dia-das-maes";
                state.campaignOverrides = cloneData(remoteCampanha.personalizacao || {});
            }

            applyBrandConfig();
            applyCampaign();
            renderCategoryTabs();
            renderCatalog();
            syncFavoriteUI();
            renderStudioControls();
        } catch {
            // Silent clean fallback — zero console errors, identical local data already rendered
            state.dataSource = "fallback";
            renderStudioControls();
        }
    }

    // Event Bindings
    function bindEvents() {
        dom.navSearchBtn.addEventListener("click", () => {
            document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
            window.setTimeout(() => dom.searchInput.focus(), 350);
        });

        dom.navSelectionBtn.addEventListener("click", () => {
            renderSelectionDrawer();
            openOverlay(dom.drawerBackdrop, dom.drawerCloseBtn);
        });

        dom.openStudioBtn.addEventListener("click", () => {
            renderStudioControls();
            openOverlay(dom.studioBackdrop, dom.studioCloseBtn);
        });

        // Hero highlight selector
        dom.heroStageThumbs.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-hero-thumb]");
            if (!btn) return;
            state.activeHighlightIndex = Number(btn.getAttribute("data-hero-thumb")) || 0;
            renderHeroStage(getResolvedCampaign());
        });

        // Category tabs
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

        // Global delegation
        document.addEventListener("click", (e) => {
            const favBtn = e.target.closest("[data-toggle-fav]");
            if (favBtn) {
                toggleFavorite(Number(favBtn.getAttribute("data-toggle-fav")));
                return;
            }
            const modalBtn = e.target.closest("[data-open-modal]");
            if (modalBtn) {
                openModal(Number(modalBtn.getAttribute("data-open-modal")), true);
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
        dom.modalShareBtn.addEventListener("click", () => {
            if (state.modalProductId === null) return;
            const url = `${window.location.origin}${window.location.pathname}#peca-${state.modalProductId}`;
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(url).then(
                    () => showToast("Link da peça copiado!"),
                    () => showToast("Copie o endereço na barra do navegador.")
                );
            }
        });

        // Selection drawer controls
        dom.drawerCloseBtn.addEventListener("click", () => closeOverlay(dom.drawerBackdrop));
        dom.drawerBackdrop.addEventListener("click", (e) => {
            if (e.target === dom.drawerBackdrop) closeOverlay(dom.drawerBackdrop);
        });
        dom.drawerClearBtn.addEventListener("click", () => {
            state.selecao = [];
            saveSelection();
            syncFavoriteUI();
            showToast("Seleção limpa.");
        });

        // Campaign Studio controls
        dom.studioCloseBtn.addEventListener("click", () => closeOverlay(dom.studioBackdrop));
        dom.studioBackdrop.addEventListener("click", (e) => {
            if (e.target === dom.studioBackdrop) closeOverlay(dom.studioBackdrop);
        });

        dom.studioPresetGrid.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-select-preset]");
            if (!btn) return;
            const presetId = btn.getAttribute("data-select-preset");
            if (!state.campanhaConfig.presets || !state.campanhaConfig.presets[presetId]) return;
            state.activeCampaignId = presetId;
            state.campaignOverrides = {};
            applyCampaign();
            showToast(`Prévia: ${state.campanhaConfig.presets[presetId].nome}`);
        });

        const bindOverrideInput = (inputEl, key) => {
            inputEl.addEventListener("input", () => {
                state.campaignOverrides[key] = inputEl.value;
                applyCampaign();
            });
        };

        bindOverrideInput(dom.studioTitle1, "tituloLinha1");
        bindOverrideInput(dom.studioTitle2, "tituloDestaque");
        bindOverrideInput(dom.studioSubtitle, "subtitulo");
        bindOverrideInput(dom.studioCta, "ctaPrincipal");
        bindOverrideInput(dom.studioClosing, "fechamento");

        dom.studioFeaturedSelect.addEventListener("change", () => {
            const chosenId = Number(dom.studioFeaturedSelect.value);
            const current = getResolvedCampaign().destaqueIds.filter((id) => id !== chosenId);
            state.campaignOverrides.destaqueIds = [chosenId, ...current].slice(0, 3);
            applyCampaign();
        });

        const applyCustomColor = (hex) => {
            if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
            const dark = darkenHex(hex, 0.5);
            state.campaignOverrides.cores = {
                ...(state.campaignOverrides.cores || {}),
                superficie: hex.toUpperCase(),
                superficieEscura: dark.toUpperCase(),
                destaque: darkenHex(hex, 0.72).toUpperCase()
            };
            applyCampaign();
        };

        dom.studioColorPicker.addEventListener("input", () => {
            dom.studioColorHex.value = dom.studioColorPicker.value.toUpperCase();
            applyCustomColor(dom.studioColorPicker.value);
        });

        dom.studioColorHex.addEventListener("input", () => {
            const val = dom.studioColorHex.value.trim();
            if (/^#[0-9a-fA-F]{6}$/.test(val)) {
                dom.studioColorPicker.value = val;
                applyCustomColor(val);
            }
        });

        dom.studioCopyJsonBtn.addEventListener("click", () => {
            const jsonText = buildExportCampanhaJson();
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(jsonText).then(
                    () => showToast("campanha.json copiado! Cole no repo ju-dahmer-cadastro."),
                    () => showToast("Não foi possível copiar automaticamente.")
                );
            }
        });

        dom.studioDownloadJsonBtn.addEventListener("click", () => {
            const blob = new Blob([buildExportCampanhaJson()], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "campanha.json";
            a.click();
            URL.revokeObjectURL(url);
            showToast("Arquivo campanha.json baixado.");
        });

        dom.studioResetBtn.addEventListener("click", () => {
            state.activeCampaignId = state.campanhaConfig.campanhaAtiva || "dia-das-maes";
            state.campaignOverrides = cloneData(state.campanhaConfig.personalizacao || {});
            applyCampaign();
            showToast("Campanha restaurada para o padrão do cadastro.");
        });

        // Keyboard support
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                if (dom.studioBackdrop.classList.contains("is-open")) {
                    closeOverlay(dom.studioBackdrop);
                } else if (dom.drawerBackdrop.classList.contains("is-open")) {
                    closeOverlay(dom.drawerBackdrop);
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

        window.addEventListener("hashchange", checkHashDeepLink);
    }

    function checkHashDeepLink() {
        const match = window.location.hash.match(/^#peca-(\d+)$/);
        if (match) {
            const id = Number(match[1]);
            if (getProductById(id)) openModal(id, false);
        }
    }

    function init() {
        const params = new URLSearchParams(window.location.search);
        const urlPreset = params.get("campanha");
        if (urlPreset && state.campanhaConfig.presets && state.campanhaConfig.presets[urlPreset]) {
            state.activeCampaignId = urlPreset;
            state.campaignOverrides = {};
        }

        state.selecao = loadSelection();
        applyBrandConfig();
        applyCampaign();
        renderCategoryTabs();
        renderCatalog();
        syncFavoriteUI();
        renderStudioControls();
        bindEvents();
        checkHashDeepLink();

        if (params.get("studio") === "1") {
            openOverlay(dom.studioBackdrop, dom.studioCloseBtn);
        }

        // Sync live data from lucasrodr07/ju-dahmer-cadastro in background
        syncFromCadastroRepo();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
