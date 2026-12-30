(() => {
    "use strict";

    const REMOTE_CADASTRO_BASE = "https://raw.githubusercontent.com/lucasrodr07/ju-dahmer-cadastro/main/";
    const STORAGE_SELECTION_KEY = "ju_dahmer_selecao_v4";
    const FETCH_TIMEOUT_MS = 4500;
    const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FINE_POINTER = window.matchMedia && window.matchMedia("(pointer: fine)").matches;

    const WHATSAPP_SVG = `
        <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"/>
        </svg>`;

    const HEART_SVG = (filled) => `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>`;

    function cloneData(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    const fallback = window.JU_DAHMER_FALLBACK || { config: {}, produtos: [], campanha: { presets: {} } };

    const state = {
        dataSource: "fallback",
        config: cloneData(fallback.config),
        produtos: normalizeProducts(fallback.produtos),
        campanhaConfig: cloneData(fallback.campanha),
        activeCampaignId: fallback.campanha.campanhaAtiva || "dia-das-maes",
        campaignOverrides: cloneData(fallback.campanha.personalizacao || {}),
        activeHighlightIndex: 0,
        featuredPaused: false,
        categoria: "todos",
        busca: "",
        faixaPreco: "todos",
        ordenacao: "padrao",
        singleCol: false,
        selecao: [],
        modalProductId: null,
        filteredIds: [],
        lastFocusedEl: null,
        touchStartX: 0,
        touchStartY: 0
    };

    const dom = {
        themeColorMeta: document.getElementById("themeColorMeta"),
        navBrandName: document.getElementById("navBrandName"),
        navBrandSub: document.getElementById("navBrandSub"),
        navSelectionBtn: document.getElementById("navSelectionBtn"),
        selectionBadge: document.getElementById("selectionBadge"),
        navProgressBar: document.getElementById("navProgressBar"),
        // Campaign Banner
        heroEyebrow: document.getElementById("heroEyebrow"),
        heroTitleLine1: document.getElementById("heroTitleLine1"),
        heroTitleEmphasis: document.getElementById("heroTitleEmphasis"),
        heroSubtitle: document.getElementById("heroSubtitle"),
        heroWaCta: document.getElementById("heroWaCta"),
        heroSecondaryCtaLabel: document.getElementById("heroSecondaryCtaLabel"),
        heroFeaturedStage: document.getElementById("heroFeaturedStage"),
        heroStagePhotoBtn: document.getElementById("heroStagePhotoBtn"),
        heroStageImg: document.getElementById("heroStageImg"),
        heroStageInfo: document.getElementById("heroStageInfo"),
        heroStageNameBtn: document.getElementById("heroStageNameBtn"),
        heroStagePrice: document.getElementById("heroStagePrice"),
        heroStageDots: document.getElementById("heroStageDots"),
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
        // Floating Mobile Sticky Selection Bar
        stickySelectionBar: document.getElementById("stickySelectionBar"),
        stickySelectionText: document.getElementById("stickySelectionText"),
        stickySelectionTotal: document.getElementById("stickySelectionTotal"),
        stickySelectionBtn: document.getElementById("stickySelectionBtn"),
        // Product Modal
        modalBackdrop: document.getElementById("modalBackdrop"),
        modalCloseBtn: document.getElementById("modalCloseBtn"),
        modalMedia: document.getElementById("modalMedia"),
        modalImg: document.getElementById("modalImg"),
        modalContent: document.getElementById("modalContent"),
        modalCounter: document.getElementById("modalCounter"),
        modalZoomBtn: document.getElementById("modalZoomBtn"),
        modalPrevBtn: document.getElementById("modalPrevBtn"),
        modalNextBtn: document.getElementById("modalNextBtn"),
        modalSku: document.getElementById("modalSku"),
        modalCategory: document.getElementById("modalCategory"),
        modalTitle: document.getElementById("modalTitle"),
        modalPrice: document.getElementById("modalPrice"),
        modalStickyName: document.getElementById("modalStickyName"),
        modalStickyPrice: document.getElementById("modalStickyPrice"),
        modalDescription: document.getElementById("modalDescription"),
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

    function parsePriceNumber(raw) {
        if (typeof raw === "number") return raw;
        const cleaned = String(raw || "")
            .replace(/[^\d,.-]/g, "")
            .replace(/\./g, "")
            .replace(",", ".");
        const n = parseFloat(cleaned);
        return Number.isFinite(n) ? n : 0;
    }

    function formatBRL(val) {
        return Number(val || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function formatSku(id) {
        return `JD-${String(id).padStart(3, "0")}`;
    }

    function resolveImageUrl(path) {
        if (!path) return "";
        if (/^(https?:|data:|blob:)/i.test(path)) return path;
        if (path.startsWith("imagens/")) return `${REMOTE_CADASTRO_BASE}${encodeURI(path)}`;
        return path;
    }

    function normalizeProducts(list) {
        if (!Array.isArray(list)) return [];
        return list.map((p, idx) => {
            const id = Number(p.id) || idx + 1;
            const rawImg = String(p.imagem || "");
            return {
                id,
                codigo: String(p.codigo || formatSku(id)),
                nome: String(p.nome || ""),
                preco: String(p.preco || ""),
                precoNumero: typeof p.precoNumero === "number" ? p.precoNumero : parsePriceNumber(p.preco),
                categoria: String(p.categoria || "pingentes"),
                descricao: String(p.descricao || ""),
                destaque: Boolean(p.destaque),
                ativo: p.ativo !== false,
                imagem: resolveImageUrl(rawImg),
                thumb480: p.thumb480 ? resolveImageUrl(p.thumb480) : "",
                thumb900: p.thumb900 ? resolveImageUrl(p.thumb900) : ""
            };
        });
    }

    function getProductDisplayImg(p, preferThumb = true) {
        if (!p) return "assets/img/p1-480.webp";
        if (preferThumb && p.thumb480) return p.thumb480;
        return p.imagem;
    }

    function getCategoryMap() {
        const cats = Array.isArray(state.config.categorias) ? state.config.categorias : [];
        return Object.fromEntries(cats.map((c) => [c.id, c.label]));
    }

    function normalizeText(str) {
        return String(str || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");
    }

    function escapeHtml(str) {
        return String(str || "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function getProductById(id) {
        return state.produtos.find((p) => p.id === id);
    }

    function getActiveCatalogProducts() {
        return state.produtos.filter((p) => p.ativo !== false);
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

    let toastTimer = null;
    function showToast(message) {
        dom.toast.textContent = message;
        dom.toast.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => dom.toast.classList.remove("is-visible"), 2600);
    }

    function copyTextToClipboard(text, successMsg) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(
                () => showToast(successMsg),
                () => fallbackCopy(text, successMsg)
            );
        } else {
            fallbackCopy(text, successMsg);
        }
    }

    function fallbackCopy(text, successMsg) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand("copy");
            showToast(successMsg);
        } catch {
            showToast("Copie o link pela barra do navegador.");
        }
        ta.remove();
    }

    // Selection Storage
    function loadSelection() {
        try {
            const raw = localStorage.getItem(STORAGE_SELECTION_KEY);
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
            localStorage.setItem(STORAGE_SELECTION_KEY, JSON.stringify(state.selecao));
        } catch {
            // ignore storage errors
        }
    }

    // Scroll Storytelling Observer & Restrained Parallax
    let revealObserver = null;
    function initScrollRevealObserver() {
        if (REDUCED_MOTION || typeof IntersectionObserver === "undefined") {
            document.querySelectorAll(".reveal-el, .card-scroll-reveal").forEach((el) => el.classList.add("is-visible"));
            return;
        }
        revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            { rootMargin: "0px 0px -30px 0px", threshold: 0.06 }
        );

        document.querySelectorAll(".reveal-el").forEach((el) => revealObserver.observe(el));
    }

    function observeCatalogCards() {
        const cards = dom.productGrid.querySelectorAll(".card-scroll-reveal");
        if (!cards.length) return;
        if (REDUCED_MOTION || !revealObserver) {
            cards.forEach((c) => c.classList.add("is-visible"));
            return;
        }
        cards.forEach((c) => revealObserver.observe(c));
    }

    function initScrollProgressAndParallax() {
        const parallaxNodes = Array.from(document.querySelectorAll("[data-parallax]"));
        let ticking = false;

        const update = () => {
            ticking = false;
            const scrollY = window.scrollY || window.pageYOffset || 0;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const progress = docHeight > 0 ? Math.max(0, Math.min(1, scrollY / docHeight)) : 0;
            if (dom.navProgressBar) {
                dom.navProgressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
            }

            if (!REDUCED_MOTION && parallaxNodes.length) {
                parallaxNodes.forEach((el) => {
                    const factor = parseFloat(el.getAttribute("data-parallax")) || 0;
                    const shift = Math.max(-18, Math.min(18, scrollY * factor));
                    el.style.setProperty("--parallax-y", `${shift.toFixed(1)}px`);
                });
            }
        };

        window.addEventListener(
            "scroll",
            () => {
                if (!ticking) {
                    ticking = true;
                    window.requestAnimationFrame(update);
                }
            },
            { passive: true }
        );
        update();
    }

    // Subtle Magnetic Micro-Interactions (Desktop Fine Pointer Only)
    function initMagneticElements() {
        if (!FINE_POINTER || REDUCED_MOTION) return;
        document.querySelectorAll("[data-magnetic]").forEach((el) => {
            el.addEventListener("mousemove", (e) => {
                const rect = el.getBoundingClientRect();
                const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
                const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
                el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            });
            el.addEventListener("mouseleave", () => {
                el.style.transform = "";
            });
        });
    }

    // Campaign Engine
    function getResolvedCampaign() {
        const presets = state.campanhaConfig.presets || {};
        const base = presets[state.activeCampaignId] || presets["dia-das-maes"] || Object.values(presets)[0] || {};
        const ov = state.campaignOverrides || {};
        return {
            ...base,
            ...ov,
            cores: { ...(base.cores || {}), ...(ov.cores || {}) },
            destaqueIds:
                Array.isArray(ov.destaqueIds) && ov.destaqueIds.length
                    ? ov.destaqueIds
                    : base.destaqueIds || [1, 8, 22]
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
        dom.editorialPhone.textContent = `WhatsApp · ${waDisplay}`;
        dom.footerWaLabel.textContent = `WhatsApp · ${waDisplay}`;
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

        if (c.tituloPagina) document.title = c.tituloPagina;
        dom.heroEyebrow.textContent = c.eyebrow || "Ateliê Autoral";
        dom.heroTitleLine1.textContent = c.tituloLinha1 || "";
        dom.heroTitleEmphasis.textContent = c.tituloDestaque || "Ju Dahmer Ateliê";
        dom.heroSubtitle.textContent = c.subtitulo || "";
        dom.heroSecondaryCtaLabel.textContent = c.ctaSecundario || "Falar no WhatsApp";
        dom.editorialQuote.textContent = c.fraseEditorial || "";
        dom.editorialSub.textContent = c.subEditorial || "";
        dom.footerClosing.textContent = c.fechamento || "Ju Dahmer Ateliê";
        dom.footerCopyright.textContent = `${state.config.marca || "Ju Dahmer Ateliê"} · ${c.nome || "Catálogo"}`;

        state.activeHighlightIndex = 0;
        renderFeaturedStrip(c, false);
    }

    function getHighlightProducts(campaign) {
        const active = getActiveCatalogProducts();
        const ids = Array.isArray(campaign.destaqueIds) ? campaign.destaqueIds : [1, 8, 22];
        const found = ids.map((id) => active.find((p) => p.id === id)).filter(Boolean);
        return found.length ? found.slice(0, 3) : active.slice(0, 3);
    }

    let featuredSwitchTimer = null;
    function renderFeaturedStrip(campaign, animate = true) {
        const highlights = getHighlightProducts(campaign);
        if (!highlights.length) return;
        const safeIdx = Math.min(state.activeHighlightIndex, highlights.length - 1);
        const current = highlights[safeIdx];

        const applyContent = () => {
            dom.heroStageImg.src = getProductDisplayImg(current, true);
            dom.heroStageImg.alt = current.nome;
            dom.heroStagePhotoBtn.setAttribute("data-open-modal", String(current.id));
            dom.heroStageNameBtn.textContent = current.nome;
            dom.heroStageNameBtn.setAttribute("data-open-modal", String(current.id));
            dom.heroStagePrice.textContent = current.preco;
        };

        if (animate && !REDUCED_MOTION) {
            dom.heroStageImg.classList.add("is-switching");
            dom.heroStageInfo.classList.add("is-switching");
            window.clearTimeout(featuredSwitchTimer);
            featuredSwitchTimer = window.setTimeout(() => {
                applyContent();
                window.requestAnimationFrame(() => {
                    dom.heroStageImg.classList.remove("is-switching");
                    dom.heroStageInfo.classList.remove("is-switching");
                });
            }, 130);
        } else {
            applyContent();
        }

        dom.heroStageDots.innerHTML = highlights
            .map((item, idx) => {
                const active = idx === safeIdx;
                return `
                    <button type="button" class="featured-dot-btn${active ? " is-active" : ""}" role="tab" aria-selected="${active}" data-hero-dot="${idx}" aria-label="Destacar ${escapeHtml(item.nome)}">
                        ${idx + 1}
                    </button>
                `;
            })
            .join("");
    }

    function startFeaturedAutoRotate() {
        if (REDUCED_MOTION) return;
        window.setInterval(() => {
            if (state.featuredPaused || document.hidden) return;
            const c = getResolvedCampaign();
            const highlights = getHighlightProducts(c);
            if (highlights.length < 2) return;
            state.activeHighlightIndex = (state.activeHighlightIndex + 1) % highlights.length;
            renderFeaturedStrip(c, true);
        }, 6500);
    }

    // Catalog Rendering
    function renderCategoryTabs() {
        const activeProds = getActiveCatalogProducts();
        const categories = Array.isArray(state.config.categorias) ? state.config.categorias : [];
        const counts = { todos: activeProds.length };
        activeProds.forEach((p) => {
            counts[p.categoria] = (counts[p.categoria] || 0) + 1;
        });

        dom.categoryTabs.innerHTML = categories
            .map((cat) => {
                const active = state.categoria === cat.id;
                return `
                    <button type="button" class="cat-tab${active ? " is-active" : ""}" role="tab" aria-selected="${active}" data-category="${escapeHtml(cat.id)}">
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

        let list = getActiveCatalogProducts().filter((p) => {
            if (state.categoria !== "todos" && p.categoria !== state.categoria) return false;
            if (state.faixaPreco === "ate-45" && p.precoNumero > 45) return false;
            if (state.faixaPreco === "46-70" && (p.precoNumero < 46 || p.precoNumero > 70)) return false;
            if (state.faixaPreco === "acima-70" && p.precoNumero <= 70) return false;
            if (query) {
                const haystack = normalizeText(`${p.codigo} ${p.nome} ${p.preco} ${p.descricao} ${catMap[p.categoria] || ""}`);
                return haystack.includes(query);
            }
            return true;
        });

        if (state.ordenacao === "destaques") {
            list = [...list].sort((a, b) => Number(b.destaque) - Number(a.destaque) || a.id - b.id);
        } else if (state.ordenacao === "menor-preco") {
            list = [...list].sort((a, b) => a.precoNumero - b.precoNumero || a.id - b.id);
        } else if (state.ordenacao === "maior-preco") {
            list = [...list].sort((a, b) => b.precoNumero - a.precoNumero || a.id - b.id);
        } else if (state.ordenacao === "az") {
            list = [...list].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
        }

        return list;
    }

    function buildPictureMarkup(product, eager) {
        const loadingAttr = eager ? 'loading="eager"' : 'loading="lazy"';
        const imgTag = `<img src="${escapeHtml(product.imagem)}" alt="${escapeHtml(product.nome)}" width="1200" height="1600" ${loadingAttr} decoding="async">`;
        if (!product.thumb480 || !product.thumb900) return imgTag;
        return `
            <picture>
                <source type="image/webp" srcset="${escapeHtml(product.thumb480)} 480w, ${escapeHtml(product.thumb900)} 900w" sizes="(max-width: 639px) 46vw, (max-width: 1023px) 46vw, 24vw">
                ${imgTag}
            </picture>
        `;
    }

    function renderCatalog() {
        const list = getFilteredProducts();
        state.filteredIds = list.map((p) => p.id);

        const total = getActiveCatalogProducts().length;
        dom.catalogCount.textContent =
            list.length === total ? `${total} peças na coleção` : `${list.length} de ${total} peças`;

        if (!list.length) {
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
                const descHtml = product.descricao ? `<p class="card-desc">${escapeHtml(product.descricao)}</p>` : "";
                const revealClass = idx < 4 ? "card-instant" : "card-scroll-reveal";
                const delayStyle = idx < 4 ? `style="animation-delay: ${idx * 45}ms"` : "";

                return `
                    <article class="product-card ${revealClass}" data-product-id="${product.id}" ${delayStyle}>
                        <div class="card-media">
                            <button type="button" class="card-photo-btn" data-open-modal="${product.id}" aria-label="Ver detalhes de ${escapeHtml(product.nome)}">
                                ${buildPictureMarkup(product, idx < 4)}
                            </button>
                            ${product.destaque ? '<span class="card-drop-badge">Destaque</span>' : ""}
                            <span class="card-peek-pill" aria-hidden="true">Ampliar peça</span>
                            <button
                                type="button"
                                class="card-fav-btn${isSaved ? " is-saved" : ""}"
                                data-toggle-fav="${product.id}"
                                aria-pressed="${isSaved}"
                                aria-label="${isSaved ? "Remover" : "Salvar"} ${escapeHtml(product.nome)} da seleção"
                            >
                                ${HEART_SVG(isSaved)}
                            </button>
                        </div>

                        <div class="card-body">
                            <h3 class="card-title">
                                <button type="button" class="card-title-btn" data-open-modal="${product.id}">
                                    ${escapeHtml(product.nome)}
                                </button>
                            </h3>
                            <div class="card-price-row">
                                <span class="card-price">${escapeHtml(product.preco)}</span>
                                <span class="card-sku-subtle">${escapeHtml(product.codigo)}</span>
                            </div>
                            ${descHtml}
                            <div class="card-actions">
                                <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="card-wa-btn" aria-label="Pedir ${escapeHtml(product.nome)} pelo WhatsApp">
                                    ${WHATSAPP_SVG}
                                    <span class="card-wa-full">Pedir no WhatsApp</span>
                                    <span class="card-wa-short">Pedir</span>
                                </a>
                                <button type="button" class="card-detail-btn" data-open-modal="${product.id}">Detalhes</button>
                            </div>
                        </div>
                    </article>
                `;
            })
            .join("");

        observeCatalogCards();
    }

    // Selection Drawer & Floating Mobile Sticky Selection Bar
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
        const items = state.selecao.map(getProductById).filter(Boolean);
        const count = items.length;
        const total = items.reduce((sum, item) => sum + item.precoNumero, 0);

        dom.selectionBadge.textContent = String(count);
        dom.selectionBadge.classList.toggle("is-empty", count === 0);

        // Mobile floating sticky selection bar
        if (count > 0) {
            dom.stickySelectionText.textContent = count === 1 ? "1 peça na seleção" : `${count} peças na seleção`;
            dom.stickySelectionTotal.textContent = formatBRL(total);
            dom.stickySelectionBar.hidden = false;
        } else {
            dom.stickySelectionBar.hidden = true;
        }

        const savedSet = new Set(state.selecao);
        document.querySelectorAll("[data-toggle-fav]").forEach((btn) => {
            const id = Number(btn.getAttribute("data-toggle-fav"));
            const saved = savedSet.has(id);
            btn.classList.toggle("is-saved", saved);
            btn.setAttribute("aria-pressed", String(saved));
            btn.innerHTML = HEART_SVG(saved);
        });

        if (state.modalProductId !== null) updateModalFavButton(state.modalProductId);
        renderSelectionDrawer(items, total);
    }

    function renderSelectionDrawer(itemsArg, totalArg) {
        const items = itemsArg || state.selecao.map(getProductById).filter(Boolean);
        if (!items.length) {
            dom.drawerBody.innerHTML = `
                <div class="drawer-empty">
                    <p class="drawer-empty-title">Sua seleção está vazia</p>
                    <p>Toque no coração das peças que gostar para enviar um único pedido no WhatsApp.</p>
                </div>
            `;
            dom.drawerFooter.hidden = true;
            return;
        }

        dom.drawerBody.innerHTML = items
            .map(
                (item) => `
                <div class="drawer-item">
                    <img src="${escapeHtml(getProductDisplayImg(item, true))}" alt="${escapeHtml(item.nome)}" class="drawer-item-img" width="58" height="77" loading="lazy">
                    <div>
                        <p class="drawer-item-name">${escapeHtml(item.nome)}</p>
                        <p class="drawer-item-price">${escapeHtml(item.preco)}</p>
                    </div>
                    <button type="button" class="drawer-close" data-remove-selection="${item.id}" aria-label="Remover ${escapeHtml(item.nome)}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                </div>
            `
            )
            .join("");

        const total = typeof totalArg === "number" ? totalArg : items.reduce((sum, item) => sum + item.precoNumero, 0);
        dom.drawerTotalValue.textContent = formatBRL(total);
        const lines = items.map((item) => `• ${item.nome} (${item.preco})`).join("\n");
        dom.drawerWaBtn.href = buildWhatsAppUrl(`Olá, tudo bem? Tenho interesse nas seguintes peças:\n${lines}`);
        dom.drawerFooter.hidden = false;
    }

    // Overlays
    function openOverlay(el, focusEl) {
        state.lastFocusedEl = document.activeElement;
        el.classList.add("is-open");
        el.setAttribute("aria-hidden", "false");
        document.body.classList.add("no-scroll");
        if (focusEl) focusEl.focus();
    }

    function closeOverlay(el) {
        el.classList.remove("is-open");
        el.setAttribute("aria-hidden", "true");
        const anyOpen =
            dom.modalBackdrop.classList.contains("is-open") ||
            dom.drawerBackdrop.classList.contains("is-open");
        if (!anyOpen) document.body.classList.remove("no-scroll");
        if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === "function") {
            state.lastFocusedEl.focus();
        }
    }

    // Product Detail Modal (Cross-Piece Transitions, Swipe, Zoom & Mobile Sticky Buy)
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

    function populateModalContent(product) {
        const catMap = getCategoryMap();
        const pool = state.filteredIds.includes(product.id)
            ? state.filteredIds
            : getActiveCatalogProducts().map((p) => p.id);
        const pos = pool.indexOf(product.id);

        dom.modalImg.src = getProductDisplayImg(product, false);
        dom.modalImg.alt = product.nome;
        dom.modalCounter.textContent = pos >= 0 ? `${pos + 1} / ${pool.length}` : `${product.id} / ${state.produtos.length}`;
        dom.modalCategory.textContent = catMap[product.categoria] || "Coleção";
        dom.modalSku.textContent = product.codigo;
        dom.modalTitle.textContent = product.nome;
        dom.modalPrice.textContent = product.preco;
        dom.modalStickyName.textContent = product.nome;
        dom.modalStickyPrice.textContent = product.preco;
        if (product.descricao) {
            dom.modalDescription.textContent = product.descricao;
            dom.modalDescription.hidden = false;
        } else {
            dom.modalDescription.hidden = true;
        }
        dom.modalNoteInput.value = "";
        updateModalWhatsApp(product);
        updateModalFavButton(product.id);
    }

    let modalSwitchTimer = null;
    function openModal(productId, updateHash = true, transitionDir = 0) {
        const product = getProductById(productId);
        if (!product) return;
        const alreadyOpen = dom.modalBackdrop.classList.contains("is-open");
        state.modalProductId = product.id;
        resetModalZoom();

        if (alreadyOpen && transitionDir !== 0 && !REDUCED_MOTION) {
            const cls = transitionDir > 0 ? "is-switching-next" : "is-switching-prev";
            dom.modalMedia.classList.add(cls);
            dom.modalContent.classList.add("is-switching");
            window.clearTimeout(modalSwitchTimer);
            modalSwitchTimer = window.setTimeout(() => {
                populateModalContent(product);
                window.requestAnimationFrame(() => {
                    dom.modalMedia.classList.remove("is-switching-next", "is-switching-prev");
                    dom.modalContent.classList.remove("is-switching");
                });
            }, 130);
        } else {
            populateModalContent(product);
            if (!alreadyOpen) openOverlay(dom.modalBackdrop, dom.modalCloseBtn);
        }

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
            : getActiveCatalogProducts().map((p) => p.id);
        const idx = pool.indexOf(state.modalProductId);
        if (idx === -1) return;
        openModal(pool[(idx + dir + pool.length) % pool.length], true, dir);
    }

    function toggleModalZoom(event) {
        const isZoomed = dom.modalMedia.classList.toggle("is-zoomed");
        dom.modalZoomBtn.setAttribute("aria-pressed", String(isZoomed));
        dom.modalZoomBtn.querySelector("span").textContent = isZoomed ? "Reduzir" : "Ampliar";
        if (isZoomed && event && event.clientX) updateZoomOrigin(event);
        else if (!isZoomed) dom.modalImg.style.transformOrigin = "center center";
    }

    function updateZoomOrigin(event) {
        if (!dom.modalMedia.classList.contains("is-zoomed")) return;
        const rect = dom.modalMedia.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        dom.modalImg.style.transformOrigin = `${Math.max(0, Math.min(100, x))}% ${Math.max(0, Math.min(100, y))}%`;
    }

    // Remote Sync from ju-dahmer-cadastro with Silent Local Fallback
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
            return;
        }

        try {
            const [remoteConfig, remoteProdutos, remoteCampanha] = await Promise.all([
                fetchJsonWithTimeout(`${REMOTE_CADASTRO_BASE}config.json`),
                fetchJsonWithTimeout(`${REMOTE_CADASTRO_BASE}produtos.json`),
                fetchJsonWithTimeout(`${REMOTE_CADASTRO_BASE}campanha.json`)
            ]);

            if (!Array.isArray(remoteProdutos) || !remoteProdutos.length) throw new Error("Invalid produtos.json");

            state.dataSource = "remoto";
            state.config = remoteConfig;
            state.produtos = normalizeProducts(remoteProdutos);
            state.campanhaConfig = remoteCampanha;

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
        } catch {
            state.dataSource = "fallback";
        }
    }

    // Event Bindings
    function bindEvents() {
        const openSelection = () => {
            renderSelectionDrawer();
            openOverlay(dom.drawerBackdrop, dom.drawerCloseBtn);
        };
        dom.navSelectionBtn.addEventListener("click", openSelection);
        dom.stickySelectionBtn.addEventListener("click", openSelection);

        dom.heroFeaturedStage.addEventListener("mouseenter", () => { state.featuredPaused = true; });
        dom.heroFeaturedStage.addEventListener("mouseleave", () => { state.featuredPaused = false; });
        dom.heroFeaturedStage.addEventListener("focusin", () => { state.featuredPaused = true; });
        dom.heroFeaturedStage.addEventListener("focusout", () => { state.featuredPaused = false; });

        dom.heroStageDots.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-hero-dot]");
            if (!btn) return;
            state.activeHighlightIndex = Number(btn.getAttribute("data-hero-dot")) || 0;
            renderFeaturedStrip(getResolvedCampaign(), true);
        });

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

        document.addEventListener("click", (e) => {
            const favBtn = e.target.closest("[data-toggle-fav]");
            if (favBtn) {
                toggleFavorite(Number(favBtn.getAttribute("data-toggle-fav")));
                return;
            }
            const modalBtn = e.target.closest("[data-open-modal]");
            if (modalBtn) {
                openModal(Number(modalBtn.getAttribute("data-open-modal")), true, 0);
                return;
            }
            const removeBtn = e.target.closest("[data-remove-selection]");
            if (removeBtn) {
                toggleFavorite(Number(removeBtn.getAttribute("data-remove-selection")));
            }
        });

        // Product Modal Events + Mobile Swipe Navigation
        dom.modalCloseBtn.addEventListener("click", closeModal);
        dom.modalBackdrop.addEventListener("click", (e) => {
            if (e.target === dom.modalBackdrop) closeModal();
        });
        dom.modalPrevBtn.addEventListener("click", () => navigateModal(-1));
        dom.modalNextBtn.addEventListener("click", () => navigateModal(1));
        dom.modalZoomBtn.addEventListener("click", (e) => toggleModalZoom(e));
        dom.modalImg.addEventListener("click", (e) => toggleModalZoom(e));
        dom.modalMedia.addEventListener("mousemove", updateZoomOrigin);

        dom.modalMedia.addEventListener(
            "touchstart",
            (e) => {
                if (!e.touches || !e.touches.length) return;
                state.touchStartX = e.touches[0].clientX;
                state.touchStartY = e.touches[0].clientY;
            },
            { passive: true }
        );
        dom.modalMedia.addEventListener(
            "touchend",
            (e) => {
                if (dom.modalMedia.classList.contains("is-zoomed") || !e.changedTouches || !e.changedTouches.length) return;
                const dx = e.changedTouches[0].clientX - state.touchStartX;
                const dy = e.changedTouches[0].clientY - state.touchStartY;
                if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
                    navigateModal(dx < 0 ? 1 : -1);
                }
            },
            { passive: true }
        );

        dom.modalNoteInput.addEventListener("input", () => {
            const p = getProductById(state.modalProductId);
            if (p) updateModalWhatsApp(p);
        });
        dom.modalFavBtn.addEventListener("click", () => {
            if (state.modalProductId !== null) toggleFavorite(state.modalProductId);
        });
        dom.modalShareBtn.addEventListener("click", () => {
            if (state.modalProductId === null) return;
            copyTextToClipboard(
                `${window.location.origin}${window.location.pathname}#peca-${state.modalProductId}`,
                "Link da peça copiado!"
            );
        });

        // Selection Drawer Events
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

        // Keyboard Navigation
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                if (dom.drawerBackdrop.classList.contains("is-open")) closeOverlay(dom.drawerBackdrop);
                else if (state.modalProductId !== null) closeModal();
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
            if (getProductById(id)) openModal(id, false, 0);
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
        initScrollRevealObserver();
        initScrollProgressAndParallax();
        initMagneticElements();
        applyBrandConfig();
        applyCampaign();
        renderCategoryTabs();
        renderCatalog();
        syncFavoriteUI();
        bindEvents();
        checkHashDeepLink();
        startFeaturedAutoRotate();
        syncFromCadastroRepo();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
