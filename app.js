(() => {
    "use strict";

    const REMOTE_CADASTRO_BASE = "https://raw.githubusercontent.com/lucasrodr07/ju-dahmer-cadastro/main/";
    const STORAGE_SELECTION_KEY = "ju_dahmer_selecao_v3";
    const STORAGE_DRAFT_KEY = "ju_dahmer_draft_produtos_v1";
    const FETCH_TIMEOUT_MS = 4500;

    const WHATSAPP_SVG = `
        <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"/>
        </svg>`;

    const HEART_SVG = (filled) => `
        <svg width="14" height="14" viewBox="0 0 24 24" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
        </svg>`;

    function cloneData(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    const fallback = window.JU_DAHMER_FALLBACK || { config: {}, produtos: [], campanha: { presets: {} } };

    // Image Converter State
    const converter = {
        sourceImg: null,
        originalSize: 0,
        zoom: 1,
        offsetX: 50,
        offsetY: 50,
        outWidth: 900,
        quality: 0.82,
        webpBlob: null,
        jpgBlob: null,
        previewDataUrl: "",
        preferredFormat: "webp",
        dragging: false,
        dragStartX: 0,
        dragStartY: 0,
        dragInitOffX: 50,
        dragInitOffY: 50
    };

    const state = {
        dataSource: "fallback",
        hasDraft: false,
        config: cloneData(fallback.config),
        canonicalProdutos: normalizeProducts(fallback.produtos),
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
        adminSearch: "",
        activeManagerTab: "cadastrar",
        lastFocusedEl: null
    };

    const dom = {
        themeColorMeta: document.getElementById("themeColorMeta"),
        navBrandName: document.getElementById("navBrandName"),
        navBrandSub: document.getElementById("navBrandSub"),
        navSelectionBtn: document.getElementById("navSelectionBtn"),
        selectionBadge: document.getElementById("selectionBadge"),
        // Campaign Banner
        heroEyebrow: document.getElementById("heroEyebrow"),
        heroTitleLine1: document.getElementById("heroTitleLine1"),
        heroTitleEmphasis: document.getElementById("heroTitleEmphasis"),
        heroSubtitle: document.getElementById("heroSubtitle"),
        heroWaCta: document.getElementById("heroWaCta"),
        heroSecondaryCtaLabel: document.getElementById("heroSecondaryCtaLabel"),
        heroStagePhotoBtn: document.getElementById("heroStagePhotoBtn"),
        heroStageImg: document.getElementById("heroStageImg"),
        heroStageNameBtn: document.getElementById("heroStageNameBtn"),
        heroStagePrice: document.getElementById("heroStagePrice"),
        heroStageDots: document.getElementById("heroStageDots"),
        // Draft Banner
        draftBanner: document.getElementById("draftBanner"),
        draftBannerText: document.getElementById("draftBannerText"),
        discardDraftBannerBtn: document.getElementById("discardDraftBannerBtn"),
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
        // Product Detail Modal
        modalBackdrop: document.getElementById("modalBackdrop"),
        modalCloseBtn: document.getElementById("modalCloseBtn"),
        modalMedia: document.getElementById("modalMedia"),
        modalImg: document.getElementById("modalImg"),
        modalZoomBtn: document.getElementById("modalZoomBtn"),
        modalPrevBtn: document.getElementById("modalPrevBtn"),
        modalNextBtn: document.getElementById("modalNextBtn"),
        modalSku: document.getElementById("modalSku"),
        modalCategory: document.getElementById("modalCategory"),
        modalTitle: document.getElementById("modalTitle"),
        modalPrice: document.getElementById("modalPrice"),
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
        // Manager / Cadastrador
        managerBackdrop: document.getElementById("managerBackdrop"),
        managerCloseBtn: document.getElementById("managerCloseBtn"),
        managerSourceTag: document.getElementById("managerSourceTag"),
        managerSourceText: document.getElementById("managerSourceText"),
        managerDraftPill: document.getElementById("managerDraftPill"),
        managerProdCount: document.getElementById("managerProdCount"),
        panelCadastrar: document.getElementById("panelCadastrar"),
        panelProdutos: document.getElementById("panelProdutos"),
        panelCampanha: document.getElementById("panelCampanha"),
        // Product Form
        formModeTitle: document.getElementById("formModeTitle"),
        formSkuBadge: document.getElementById("formSkuBadge"),
        formErrorBox: document.getElementById("formErrorBox"),
        formSuccessBox: document.getElementById("formSuccessBox"),
        productForm: document.getElementById("productForm"),
        prodEditId: document.getElementById("prodEditId"),
        prodCodigo: document.getElementById("prodCodigo"),
        prodPreco: document.getElementById("prodPreco"),
        prodNome: document.getElementById("prodNome"),
        prodCategoria: document.getElementById("prodCategoria"),
        prodDescricao: document.getElementById("prodDescricao"),
        prodImagem: document.getElementById("prodImagem"),
        prodDestaque: document.getElementById("prodDestaque"),
        prodAtivo: document.getElementById("prodAtivo"),
        saveProductBtn: document.getElementById("saveProductBtn"),
        newProductBtn: document.getElementById("newProductBtn"),
        // Image Converter
        imgUploadInput: document.getElementById("imgUploadInput"),
        converterErrorBox: document.getElementById("converterErrorBox"),
        cropPreviewWrap: document.getElementById("cropPreviewWrap"),
        cropCanvas: document.getElementById("cropCanvas"),
        cropPlaceholder: document.getElementById("cropPlaceholder"),
        cropZoom: document.getElementById("cropZoom"),
        cropZoomVal: document.getElementById("cropZoomVal"),
        cropOffsetX: document.getElementById("cropOffsetX"),
        cropOffsetXVal: document.getElementById("cropOffsetXVal"),
        cropOffsetY: document.getElementById("cropOffsetY"),
        cropOffsetYVal: document.getElementById("cropOffsetYVal"),
        cropSizeSelect: document.getElementById("cropSizeSelect"),
        cropQualitySelect: document.getElementById("cropQualitySelect"),
        converterStats: document.getElementById("converterStats"),
        statOrigSize: document.getElementById("statOrigSize"),
        statWebpSize: document.getElementById("statWebpSize"),
        statJpgSize: document.getElementById("statJpgSize"),
        statTargetPath: document.getElementById("statTargetPath"),
        downloadWebpBtn: document.getElementById("downloadWebpBtn"),
        downloadJpgBtn: document.getElementById("downloadJpgBtn"),
        // Code Generator
        codeSkuLabel: document.getElementById("codeSkuLabel"),
        codeSnippetOutput: document.getElementById("codeSnippetOutput"),
        copySnippetBtn: document.getElementById("copySnippetBtn"),
        downloadProdutosJsonBtn: document.getElementById("downloadProdutosJsonBtn"),
        copyProdutosJsonBtn: document.getElementById("copyProdutosJsonBtn"),
        downloadConvertedImgBtn: document.getElementById("downloadConvertedImgBtn"),
        // Product List Tab
        adminSearchInput: document.getElementById("adminSearchInput"),
        listNewProductBtn: document.getElementById("listNewProductBtn"),
        listDownloadJsonBtn: document.getElementById("listDownloadJsonBtn"),
        listDiscardDraftBtn: document.getElementById("listDiscardDraftBtn"),
        adminProductList: document.getElementById("adminProductList"),
        // Campaign Tab
        studioPresetGrid: document.getElementById("studioPresetGrid"),
        studioFeaturedSelect: document.getElementById("studioFeaturedSelect"),
        studioColorPicker: document.getElementById("studioColorPicker"),
        studioColorHex: document.getElementById("studioColorHex"),
        studioTitle1: document.getElementById("studioTitle1"),
        studioTitle2: document.getElementById("studioTitle2"),
        studioSubtitle: document.getElementById("studioSubtitle"),
        studioCta: document.getElementById("studioCta"),
        studioClosing: document.getElementById("studioClosing"),
        studioCopyJsonBtn: document.getElementById("studioCopyJsonBtn"),
        studioDownloadJsonBtn: document.getElementById("studioDownloadJsonBtn"),
        studioResetBtn: document.getElementById("studioResetBtn"),
        // Toast
        toast: document.getElementById("toast")
    };

    // Helpers
    function parsePriceNumber(precoStr) {
        if (typeof precoStr === "number") return precoStr;
        const cleaned = String(precoStr || "")
            .replace(/[^\d,.-]/g, "")
            .replace(/\./g, "")
            .replace(",", ".");
        const parsed = parseFloat(cleaned);
        return Number.isFinite(parsed) ? parsed : 0;
    }

    function formatBRL(value) {
        return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    function formatPriceString(raw) {
        const num = parsePriceNumber(raw);
        if (num <= 0) return "";
        return `R$ ${num.toFixed(2).replace(".", ",")}`;
    }

    function formatSku(id) {
        return `JD-${String(id).padStart(3, "0")}`;
    }

    function slugify(str) {
        return String(str || "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 42);
    }

    function formatBytes(bytes) {
        if (!bytes) return "0 KB";
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    function resolveImageUrl(path) {
        if (!path) return "";
        if (/^(https?:|data:|blob:)/i.test(path)) return path;
        if (path.startsWith("imagens/")) {
            return `${REMOTE_CADASTRO_BASE}${encodeURI(path)}`;
        }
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
                imagemRaw: rawImg,
                imagem: resolveImageUrl(rawImg),
                thumb480: p.thumb480 ? resolveImageUrl(p.thumb480) : "",
                thumb900: p.thumb900 ? resolveImageUrl(p.thumb900) : "",
                previewLocal: String(p.previewLocal || "")
            };
        });
    }

    function productToCleanJsonObject(p) {
        const obj = {
            id: p.id,
            codigo: p.codigo,
            nome: p.nome,
            preco: p.preco,
            categoria: p.categoria,
            descricao: p.descricao || "",
            destaque: Boolean(p.destaque),
            ativo: p.ativo !== false,
            imagem: p.imagemRaw || p.imagem
        };
        if (p.thumb480 && !p.thumb480.startsWith("data:")) obj.thumb480 = p.thumb480;
        if (p.thumb900 && !p.thumb900.startsWith("data:")) obj.thumb900 = p.thumb900;
        return obj;
    }

    function getProductDisplayImg(p, preferThumb = true) {
        if (p.previewLocal) return p.previewLocal;
        if (preferThumb && p.thumb480) return p.thumb480;
        return p.imagem;
    }

    function getNextProductId() {
        if (state.produtos.length === 0) return 1;
        return Math.max(...state.produtos.map((p) => p.id)) + 1;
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

    function darkenHex(hex, factor = 0.54) {
        const clean = String(hex || "").replace("#", "");
        if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "#2E3621";
        const r = Math.round(parseInt(clean.slice(0, 2), 16) * factor);
        const g = Math.round(parseInt(clean.slice(2, 4), 16) * factor);
        const b = Math.round(parseInt(clean.slice(4, 6), 16) * factor);
        return `#${[r, g, b].map((n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0")).join("")}`;
    }

    let toastTimer = null;
    function showToast(message) {
        dom.toast.textContent = message;
        dom.toast.classList.add("is-visible");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => {
            dom.toast.classList.remove("is-visible");
        }, 2600);
    }

    function downloadBlob(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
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
            showToast("Selecione e copie o código manualmente.");
        }
        ta.remove();
    }

    // Draft & Selection Persistence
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
            // Storage unavailable
        }
    }

    function loadDraftProducts() {
        try {
            const raw = localStorage.getItem(STORAGE_DRAFT_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed) || parsed.length === 0) return null;
            return normalizeProducts(parsed);
        } catch {
            return null;
        }
    }

    function saveDraftProducts() {
        state.hasDraft = true;
        try {
            const serializable = state.produtos.map((p) => ({
                ...productToCleanJsonObject(p),
                previewLocal: p.previewLocal || ""
            }));
            localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(serializable));
        } catch {
            // If storage quota exceeded due to large data URLs, save without inline preview data URLs
            try {
                const compact = state.produtos.map(productToCleanJsonObject);
                localStorage.setItem(STORAGE_DRAFT_KEY, JSON.stringify(compact));
            } catch {
                // Keep in memory
            }
        }
        syncDraftUI();
    }

    function discardDraftProducts() {
        try {
            localStorage.removeItem(STORAGE_DRAFT_KEY);
        } catch {
            // ignore
        }
        state.hasDraft = false;
        state.produtos = cloneData(state.canonicalProdutos);
        syncDraftUI();
        applyBrandConfig();
        applyCampaign();
        renderCategoryTabs();
        renderCatalog();
        renderAdminProductList();
        resetProductFormToNew();
        showToast("Rascunho descartado. Catálogo original restaurado.");
    }

    function syncDraftUI() {
        dom.draftBanner.hidden = !state.hasDraft;
        dom.managerDraftPill.hidden = !state.hasDraft;
        dom.listDiscardDraftBtn.hidden = !state.hasDraft;
        dom.managerProdCount.textContent = String(state.produtos.length);
        if (state.hasDraft) {
            dom.draftBannerText.textContent = `Rascunho local ativo (${state.produtos.length} produtos no aparelho) — baixe o produtos.json no Cadastrador para publicar.`;
        }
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
    }

    function applyCampaign() {
        const c = getResolvedCampaign();
        const cores = c.cores || {};
        const root = document.documentElement;
        const activeCount = getActiveCatalogProducts().length;

        if (cores.superficie) root.style.setProperty("--campaign-surface", cores.superficie);
        if (cores.superficieEscura) root.style.setProperty("--campaign-dark", cores.superficieEscura);
        if (cores.destaque) root.style.setProperty("--campaign-accent", cores.destaque);
        if (cores.detalhe) root.style.setProperty("--campaign-detail", cores.detalhe);
        if (dom.themeColorMeta && cores.superficie) {
            dom.themeColorMeta.setAttribute("content", cores.superficie);
        }

        if (c.tituloPagina) document.title = c.tituloPagina;
        dom.heroEyebrow.textContent = `${c.eyebrow || "Ateliê Autoral"} · ${activeCount} peças`;
        dom.heroTitleLine1.textContent = c.tituloLinha1 || "";
        dom.heroTitleEmphasis.textContent = c.tituloDestaque || "Ju Dahmer Ateliê";
        dom.heroSubtitle.textContent = c.subtitulo || "";
        dom.heroSecondaryCtaLabel.textContent = c.ctaSecundario || "Pedir no WhatsApp";
        dom.editorialQuote.textContent = c.fraseEditorial || "";
        dom.editorialSub.textContent = c.subEditorial || "";
        dom.footerClosing.textContent = c.fechamento || "Ju Dahmer Ateliê";
        dom.footerCopyright.textContent = `${state.config.marca || "Ju Dahmer Ateliê"} · ${c.nome || "Catálogo"}`;

        state.activeHighlightIndex = 0;
        renderFeaturedStrip(c);
        syncStudioInputs();
    }

    function getHighlightProducts(campaign) {
        const active = getActiveCatalogProducts();
        const ids = Array.isArray(campaign.destaqueIds) ? campaign.destaqueIds : [1, 8, 22];
        const found = ids.map((id) => active.find((p) => p.id === id)).filter(Boolean);
        return found.length ? found.slice(0, 3) : active.slice(0, 3);
    }

    function renderFeaturedStrip(campaign) {
        const highlights = getHighlightProducts(campaign);
        if (!highlights.length) return;
        const safeIdx = Math.min(state.activeHighlightIndex, highlights.length - 1);
        const current = highlights[safeIdx];

        dom.heroStageImg.src = getProductDisplayImg(current, true);
        dom.heroStageImg.alt = current.nome;
        dom.heroStagePhotoBtn.setAttribute("data-open-modal", String(current.id));
        dom.heroStageNameBtn.textContent = current.nome;
        dom.heroStageNameBtn.setAttribute("data-open-modal", String(current.id));
        dom.heroStagePrice.textContent = current.preco;

        dom.heroStageDots.innerHTML = highlights
            .map((item, idx) => {
                const active = idx === safeIdx;
                return `
                    <button type="button" class="featured-dot-btn${active ? " is-active" : ""}" role="tab" aria-selected="${active}" data-hero-dot="${idx}" aria-label="Destacar ${escapeHtml(item.nome)}">
                        ${escapeHtml(item.codigo)}
                    </button>
                `;
            })
            .join("");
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
        if (product.previewLocal) {
            return `<img src="${escapeHtml(product.previewLocal)}" alt="${escapeHtml(product.nome)}" width="900" height="1200" ${loadingAttr} decoding="async">`;
        }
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
        dom.catalogCount.textContent = list.length === total ? `${total} peças` : `${list.length} de ${total} peças`;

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
                const descHtml = product.descricao
                    ? `<p class="card-desc">${escapeHtml(product.descricao)}</p>`
                    : "";

                return `
                    <article class="product-card" data-product-id="${product.id}">
                        <div class="card-media">
                            <button type="button" class="card-photo-btn" data-open-modal="${product.id}" aria-label="Ver detalhes de ${escapeHtml(product.nome)}">
                                ${buildPictureMarkup(product, idx < 4)}
                            </button>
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
                            <div class="card-meta-row">
                                <span class="card-sku">${escapeHtml(product.codigo)}${product.destaque ? ' <span class="card-featured-tag">· Destaque</span>' : ""}</span>
                                <span class="card-price">${escapeHtml(product.preco)}</span>
                            </div>
                            <h3 class="card-title">
                                <button type="button" class="card-title-btn" data-open-modal="${product.id}">
                                    ${escapeHtml(product.nome)}
                                </button>
                            </h3>
                            ${descHtml}
                            <div class="card-actions">
                                <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="card-wa-btn" aria-label="Pedir ${escapeHtml(product.nome)} via WhatsApp">
                                    ${WHATSAPP_SVG}
                                    <span class="card-wa-full">Pedir no WhatsApp</span>
                                    <span class="card-wa-short">WhatsApp</span>
                                </a>
                                <button type="button" class="card-detail-btn" data-open-modal="${product.id}">Ver</button>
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
            btn.classList.toggle("is-saved", saved);
            btn.setAttribute("aria-pressed", String(saved));
            btn.innerHTML = HEART_SVG(saved);
        });

        if (state.modalProductId !== null) updateModalFavButton(state.modalProductId);
        renderSelectionDrawer();
    }

    function renderSelectionDrawer() {
        const items = state.selecao.map(getProductById).filter(Boolean);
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
                    <img src="${escapeHtml(getProductDisplayImg(item, true))}" alt="${escapeHtml(item.nome)}" class="drawer-item-img" width="56" height="75" loading="lazy">
                    <div>
                        <p class="drawer-item-name">${escapeHtml(item.nome)}</p>
                        <p class="drawer-item-price">${escapeHtml(item.codigo)} · ${escapeHtml(item.preco)}</p>
                    </div>
                    <button type="button" class="drawer-close" data-remove-selection="${item.id}" aria-label="Remover ${escapeHtml(item.nome)}">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M18 6 6 18M6 6l12 12"/></svg>
                    </button>
                </div>
            `
            )
            .join("");

        const total = items.reduce((sum, item) => sum + item.precoNumero, 0);
        dom.drawerTotalValue.textContent = formatBRL(total);
        const lines = items.map((item) => `• ${item.codigo} — ${item.nome} (${item.preco})`).join("\n");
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
            dom.drawerBackdrop.classList.contains("is-open") ||
            dom.managerBackdrop.classList.contains("is-open");
        if (!anyOpen) document.body.classList.remove("no-scroll");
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

        dom.modalImg.src = getProductDisplayImg(product, false);
        dom.modalImg.alt = product.nome;
        dom.modalSku.textContent = product.codigo;
        dom.modalCategory.textContent = catMap[product.categoria] || "Coleção";
        dom.modalTitle.textContent = product.nome;
        dom.modalPrice.textContent = product.preco;
        if (product.descricao) {
            dom.modalDescription.textContent = product.descricao;
            dom.modalDescription.hidden = false;
        } else {
            dom.modalDescription.hidden = true;
        }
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
            : getActiveCatalogProducts().map((p) => p.id);
        const idx = pool.indexOf(state.modalProductId);
        if (idx === -1) return;
        openModal(pool[(idx + dir + pool.length) % pool.length], true);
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

    // =========================================================================
    // ÁREA DA LOJA: CADASTRADOR + CONVERSOR 3:4 + GERADOR DE CÓDIGO + CAMPANHA
    // =========================================================================

    function switchManagerTab(tabName) {
        state.activeManagerTab = tabName;
        document.querySelectorAll("[data-manager-tab]").forEach((btn) => {
            const active = btn.getAttribute("data-manager-tab") === tabName;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-selected", String(active));
        });
        dom.panelCadastrar.hidden = tabName !== "cadastrar";
        dom.panelProdutos.hidden = tabName !== "produtos";
        dom.panelCampanha.hidden = tabName !== "campanha";

        if (tabName === "produtos") renderAdminProductList();
        if (tabName === "campanha") renderStudioControls();
    }

    function openManager(tabName = "cadastrar") {
        syncManagerStatus();
        renderAdminProductList();
        renderStudioControls();
        switchManagerTab(tabName);
        updateLiveCodeSnippet();
        openOverlay(dom.managerBackdrop, dom.managerCloseBtn);
    }

    function syncManagerStatus() {
        dom.managerSourceTag.textContent = state.dataSource === "remoto" ? "Remoto" : "Local";
        dom.managerSourceText.textContent =
            state.dataSource === "remoto"
                ? "Conectado a ju-dahmer-cadastro"
                : "Espelho local (fallback)";
        syncDraftUI();
    }

    function getSuggestedImageFilename(ext = "webp") {
        const skuSlug = slugify(dom.prodCodigo.value || formatSku(getNextProductId())) || "jd-novo";
        const nameSlug = slugify(dom.prodNome.value || "colar");
        const base = nameSlug ? `${skuSlug}-${nameSlug}` : skuSlug;
        return `${base}.${ext}`;
    }

    function buildDraftObjectFromForm() {
        const editId = Number(dom.prodEditId.value) || null;
        const id = editId || getNextProductId();
        const codigo = (dom.prodCodigo.value.trim() || formatSku(id)).toUpperCase();
        const nome = dom.prodNome.value.trim();
        const formattedPrice = formatPriceString(dom.prodPreco.value);
        const preco = formattedPrice || dom.prodPreco.value.trim() || "R$ 0,00";
        const categoria = dom.prodCategoria.value || "pingentes";
        const descricao = dom.prodDescricao.value.trim();
        const destaque = Boolean(dom.prodDestaque.checked);
        const ativo = Boolean(dom.prodAtivo.checked);
        const imagemRaw = dom.prodImagem.value.trim() || `imagens/${getSuggestedImageFilename(converter.preferredFormat)}`;

        const existing = editId ? getProductById(editId) : null;
        const obj = {
            id,
            codigo,
            nome: nome || "Nome do produto",
            preco,
            categoria,
            descricao,
            destaque,
            ativo,
            imagem: imagemRaw
        };
        if (existing && existing.thumb480 && imagemRaw === existing.imagemRaw) {
            obj.thumb480 = existing.thumb480;
            obj.thumb900 = existing.thumb900;
        }
        return obj;
    }

    function updateLiveCodeSnippet() {
        const obj = buildDraftObjectFromForm();
        dom.formSkuBadge.textContent = obj.codigo;
        dom.codeSkuLabel.textContent = obj.codigo;
        dom.codeSnippetOutput.textContent = JSON.stringify(obj, null, 2);

        if (converter.sourceImg) {
            const fname = getSuggestedImageFilename(converter.preferredFormat);
            dom.statTargetPath.textContent = `imagens/${fname}`;
            if (!dom.prodImagem.dataset.manualEdit) {
                dom.prodImagem.value = `imagens/${fname}`;
                dom.codeSnippetOutput.textContent = JSON.stringify(buildDraftObjectFromForm(), null, 2);
            }
        }
    }

    function clearFormAlerts() {
        dom.formErrorBox.hidden = true;
        dom.formSuccessBox.hidden = true;
        [dom.prodCodigo, dom.prodPreco, dom.prodNome, dom.prodImagem].forEach((el) => el.classList.remove("is-invalid"));
    }

    function showFormError(message, fieldEl) {
        dom.formSuccessBox.hidden = true;
        dom.formErrorBox.textContent = message;
        dom.formErrorBox.hidden = false;
        if (fieldEl) {
            fieldEl.classList.add("is-invalid");
            fieldEl.focus();
        }
    }

    function validateForm() {
        clearFormAlerts();
        const codigo = dom.prodCodigo.value.trim();
        const nome = dom.prodNome.value.trim();
        const precoNum = parsePriceNumber(dom.prodPreco.value);
        const imagem = dom.prodImagem.value.trim();

        if (!codigo) {
            showFormError("Informe o código/SKU do produto (ex: JD-027).", dom.prodCodigo);
            return false;
        }
        if (!nome || nome.length < 3) {
            showFormError("Informe o nome do produto (mínimo 3 caracteres).", dom.prodNome);
            return false;
        }
        if (!precoNum || precoNum <= 0) {
            showFormError("Informe um preço válido maior que zero (ex: 89,00 ou R$ 89,00).", dom.prodPreco);
            return false;
        }
        if (!imagem) {
            showFormError("Envie uma foto no conversor ou informe o caminho da imagem (ex: imagens/jd-027.webp).", dom.prodImagem);
            return false;
        }
        return true;
    }

    function resetConverter() {
        converter.sourceImg = null;
        converter.originalSize = 0;
        converter.zoom = 1;
        converter.offsetX = 50;
        converter.offsetY = 50;
        converter.webpBlob = null;
        converter.jpgBlob = null;
        converter.previewDataUrl = "";
        dom.imgUploadInput.value = "";
        dom.cropZoom.value = "1";
        dom.cropZoomVal.textContent = "1.0×";
        dom.cropOffsetX.value = "50";
        dom.cropOffsetXVal.textContent = "50%";
        dom.cropOffsetY.value = "50";
        dom.cropOffsetYVal.textContent = "50%";
        dom.cropPlaceholder.hidden = false;
        dom.converterStats.hidden = true;
        dom.converterErrorBox.hidden = true;
        dom.downloadWebpBtn.disabled = true;
        dom.downloadJpgBtn.disabled = true;
        const ctx = dom.cropCanvas.getContext("2d");
        ctx.clearRect(0, 0, dom.cropCanvas.width, dom.cropCanvas.height);
    }

    function resetProductFormToNew() {
        clearFormAlerts();
        resetConverter();
        const nextId = getNextProductId();
        const nextSku = formatSku(nextId);
        dom.prodEditId.value = "";
        dom.formModeTitle.textContent = "Novo produto";
        dom.saveProductBtn.textContent = "Salvar no rascunho";
        dom.prodCodigo.value = nextSku;
        dom.prodNome.value = "";
        dom.prodPreco.value = "";
        dom.prodCategoria.value = "pingentes";
        dom.prodDescricao.value = "";
        dom.prodImagem.value = "";
        delete dom.prodImagem.dataset.manualEdit;
        dom.prodDestaque.checked = false;
        dom.prodAtivo.checked = true;
        updateLiveCodeSnippet();
    }

    function loadProductIntoForm(productId, duplicate = false) {
        const p = getProductById(productId);
        if (!p) return;
        clearFormAlerts();
        resetConverter();

        if (duplicate) {
            const nextId = getNextProductId();
            dom.prodEditId.value = "";
            dom.formModeTitle.textContent = `Duplicando ${p.codigo}`;
            dom.saveProductBtn.textContent = "Salvar cópia no rascunho";
            dom.prodCodigo.value = formatSku(nextId);
            dom.prodNome.value = `${p.nome} (Cópia)`;
        } else {
            dom.prodEditId.value = String(p.id);
            dom.formModeTitle.textContent = `Editando ${p.codigo}`;
            dom.saveProductBtn.textContent = "Atualizar no rascunho";
            dom.prodCodigo.value = p.codigo;
            dom.prodNome.value = p.nome;
        }

        dom.prodPreco.value = p.preco;
        dom.prodCategoria.value = p.categoria;
        dom.prodDescricao.value = p.descricao || "";
        dom.prodImagem.value = p.imagemRaw || p.imagem;
        dom.prodImagem.dataset.manualEdit = "1";
        dom.prodDestaque.checked = Boolean(p.destaque);
        dom.prodAtivo.checked = p.ativo !== false;

        switchManagerTab("cadastrar");
        updateLiveCodeSnippet();
        showToast(duplicate ? `Cópia preparada com SKU ${dom.prodCodigo.value}.` : `Editando ${p.nome}.`);
    }

    function handleSaveProduct(e) {
        e.preventDefault();
        if (!validateForm()) return;

        // Normalize formatted price into input
        const formattedPrice = formatPriceString(dom.prodPreco.value);
        dom.prodPreco.value = formattedPrice;

        const editId = Number(dom.prodEditId.value) || null;
        const cleanObj = buildDraftObjectFromForm();
        const normalized = normalizeProducts([
            {
                ...cleanObj,
                previewLocal: converter.previewDataUrl || (editId && getProductById(editId) ? getProductById(editId).previewLocal : "")
            }
        ])[0];

        if (editId) {
            const idx = state.produtos.findIndex((p) => p.id === editId);
            if (idx >= 0) {
                state.produtos[idx] = normalized;
            }
        } else {
            state.produtos.push(normalized);
            dom.prodEditId.value = String(normalized.id);
            dom.formModeTitle.textContent = `Salvo: ${normalized.codigo}`;
            dom.saveProductBtn.textContent = "Atualizar no rascunho";
        }

        saveDraftProducts();
        applyCampaign();
        renderCategoryTabs();
        renderCatalog();
        renderAdminProductList();
        renderStudioControls();
        updateLiveCodeSnippet();

        dom.formSuccessBox.textContent = `Produto ${normalized.codigo} (${normalized.nome}) salvo no rascunho! Agora clique em "Baixar produtos.json" para publicar no repositório.`;
        dom.formSuccessBox.hidden = false;
        showToast(`${normalized.codigo} salvo no rascunho!`);
    }

    function buildFullProdutosJsonString() {
        const list = state.produtos.map(productToCleanJsonObject);
        return JSON.stringify(list, null, 2) + "\n";
    }

    function renderAdminProductList() {
        const query = normalizeText(state.adminSearch.trim());
        const list = state.produtos.filter((p) => {
            if (!query) return true;
            return normalizeText(`${p.codigo} ${p.nome} ${p.preco}`).includes(query);
        });

        dom.managerProdCount.textContent = String(state.produtos.length);

        if (!list.length) {
            dom.adminProductList.innerHTML = `<div class="empty-state"><p class="empty-state-title">Nenhum produto encontrado</p></div>`;
            return;
        }

        dom.adminProductList.innerHTML = list
            .map(
                (p) => `
                <div class="admin-product-row">
                    <img src="${escapeHtml(getProductDisplayImg(p, true))}" alt="${escapeHtml(p.nome)}" class="admin-row-thumb" width="48" height="64" loading="lazy">
                    <div class="admin-row-info">
                        <div class="admin-row-top">
                            <span class="admin-row-sku">${escapeHtml(p.codigo)}</span>
                            ${p.destaque ? '<span class="admin-tag admin-tag--featured">Destaque</span>' : ""}
                            ${p.ativo === false ? '<span class="admin-tag admin-tag--inactive">Oculto</span>' : '<span class="admin-tag">Ativo</span>'}
                        </div>
                        <p class="admin-row-name">${escapeHtml(p.nome)}</p>
                        <p class="admin-row-price">${escapeHtml(p.preco)}</p>
                    </div>
                    <div class="admin-row-actions">
                        <button type="button" class="btn btn-outline btn-sm" data-admin-edit="${p.id}">Editar</button>
                        <button type="button" class="btn btn-outline btn-sm" data-admin-dup="${p.id}">Duplicar</button>
                        <button type="button" class="btn btn-danger-outline btn-sm" data-admin-del="${p.id}">Excluir</button>
                    </div>
                </div>
            `
            )
            .join("");
    }

    // 3:4 Image Converter (Client-Side Canvas -> WebP & JPG)
    function drawCroppedToCanvas(targetCanvas, img, zoom, offXPercent, offYPercent) {
        const ctx = targetCanvas.getContext("2d");
        const cw = targetCanvas.width;
        const ch = targetCanvas.height;
        const targetRatio = cw / ch; // 0.75 (3:4)
        const imgRatio = img.naturalWidth / img.naturalHeight;

        let baseSrcW, baseSrcH;
        if (imgRatio > targetRatio) {
            baseSrcH = img.naturalHeight;
            baseSrcW = baseSrcH * targetRatio;
        } else {
            baseSrcW = img.naturalWidth;
            baseSrcH = baseSrcW / targetRatio;
        }

        const srcW = baseSrcW / zoom;
        const srcH = baseSrcH / zoom;
        const maxX = Math.max(0, img.naturalWidth - srcW);
        const maxY = Math.max(0, img.naturalHeight - srcH);
        const sx = maxX * (offXPercent / 100);
        const sy = maxY * (offYPercent / 100);

        ctx.fillStyle = "#EDE8DF";
        ctx.fillRect(0, 0, cw, ch);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, sx, sy, srcW, srcH, 0, 0, cw, ch);
    }

    function canvasToBlobAsync(canvas, mime, quality) {
        return new Promise((resolve) => {
            canvas.toBlob((blob) => resolve(blob), mime, quality);
        });
    }

    let convertDebounce = null;
    function scheduleConversion() {
        if (!converter.sourceImg) return;
        drawCroppedToCanvas(dom.cropCanvas, converter.sourceImg, converter.zoom, converter.offsetX, converter.offsetY);
        window.clearTimeout(convertDebounce);
        convertDebounce = window.setTimeout(runExportConversion, 90);
    }

    async function runExportConversion() {
        if (!converter.sourceImg) return;
        const outW = Number(dom.cropSizeSelect.value) || 900;
        const outH = Math.round((outW * 4) / 3);
        const quality = parseFloat(dom.cropQualitySelect.value) || 0.82;

        const exportCanvas = document.createElement("canvas");
        exportCanvas.width = outW;
        exportCanvas.height = outH;
        drawCroppedToCanvas(exportCanvas, converter.sourceImg, converter.zoom, converter.offsetX, converter.offsetY);

        const [webpBlob, jpgBlob] = await Promise.all([
            canvasToBlobAsync(exportCanvas, "image/webp", quality),
            canvasToBlobAsync(exportCanvas, "image/jpeg", quality)
        ]);

        converter.webpBlob = webpBlob && webpBlob.type === "image/webp" ? webpBlob : null;
        converter.jpgBlob = jpgBlob;
        converter.preferredFormat = converter.webpBlob ? "webp" : "jpg";

        // Lightweight local preview data URL (360x480) for instant catalog preview
        converter.previewDataUrl = dom.cropCanvas.toDataURL("image/jpeg", 0.78);

        dom.statOrigSize.textContent = formatBytes(converter.originalSize);
        dom.statWebpSize.textContent = converter.webpBlob ? formatBytes(converter.webpBlob.size) : "Indisponível";
        dom.statJpgSize.textContent = converter.jpgBlob ? formatBytes(converter.jpgBlob.size) : "—";

        const fname = getSuggestedImageFilename(converter.preferredFormat);
        dom.statTargetPath.textContent = `imagens/${fname}`;
        dom.converterStats.hidden = false;
        dom.downloadWebpBtn.disabled = !converter.webpBlob;
        dom.downloadJpgBtn.disabled = !converter.jpgBlob;

        delete dom.prodImagem.dataset.manualEdit;
        dom.prodImagem.value = `imagens/${fname}`;
        updateLiveCodeSnippet();
    }

    function handleImageUpload(file) {
        if (!file) return;
        dom.converterErrorBox.hidden = true;
        converter.originalSize = file.size;

        const objectUrl = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            converter.sourceImg = img;
            converter.zoom = 1;
            converter.offsetX = 50;
            converter.offsetY = 50;
            dom.cropZoom.value = "1";
            dom.cropZoomVal.textContent = "1.0×";
            dom.cropOffsetX.value = "50";
            dom.cropOffsetXVal.textContent = "50%";
            dom.cropOffsetY.value = "50";
            dom.cropOffsetYVal.textContent = "50%";
            dom.cropPlaceholder.hidden = true;
            scheduleConversion();
            showToast("Foto carregada e enquadrada em 3:4!");
        };
        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            dom.converterErrorBox.textContent =
                "Este navegador não conseguiu decodificar esse arquivo (alguns navegadores não abrem HEIC diretamente). Tente salvar como JPG/PNG na galeria ou usar Safari/iOS.";
            dom.converterErrorBox.hidden = false;
        };
        img.src = objectUrl;
    }

    // Campaign Tab Controls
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

        dom.studioFeaturedSelect.innerHTML = getActiveCatalogProducts()
            .map((p) => `<option value="${p.id}">${escapeHtml(p.codigo)} — ${escapeHtml(p.nome)} (${escapeHtml(p.preco)})</option>`)
            .join("");

        syncStudioInputs();
    }

    function syncStudioInputs() {
        const c = getResolvedCampaign();
        dom.studioTitle1.value = c.tituloLinha1 || "";
        dom.studioTitle2.value = c.tituloDestaque || "";
        dom.studioSubtitle.value = c.subtitulo || "";
        dom.studioCta.value = c.ctaSecundario || "Pedir no WhatsApp";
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

    // Remote Fetch from lucasrodr07/ju-dahmer-cadastro with Identical Local Fallback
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
            syncManagerStatus();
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
            state.canonicalProdutos = normalizeProducts(remoteProdutos);
            if (!state.hasDraft) {
                state.produtos = cloneData(state.canonicalProdutos);
            }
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
            syncManagerStatus();
            if (!dom.prodEditId.value) resetProductFormToNew();
        } catch {
            state.dataSource = "fallback";
            syncManagerStatus();
        }
    }

    // Event Bindings
    function bindEvents() {
        dom.navSelectionBtn.addEventListener("click", () => {
            renderSelectionDrawer();
            openOverlay(dom.drawerBackdrop, dom.drawerCloseBtn);
        });

        dom.discardDraftBannerBtn.addEventListener("click", discardDraftProducts);
        dom.listDiscardDraftBtn.addEventListener("click", discardDraftProducts);

        // Hero featured dots
        dom.heroStageDots.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-hero-dot]");
            if (!btn) return;
            state.activeHighlightIndex = Number(btn.getAttribute("data-hero-dot")) || 0;
            renderFeaturedStrip(getResolvedCampaign());
        });

        // Catalog filters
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
            const openMgr = e.target.closest("[data-open-manager]");
            if (openMgr) {
                openManager(openMgr.getAttribute("data-open-manager") || "cadastrar");
                return;
            }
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
                return;
            }
            const mgrTab = e.target.closest("[data-manager-tab]");
            if (mgrTab) {
                switchManagerTab(mgrTab.getAttribute("data-manager-tab"));
                return;
            }
            const editBtn = e.target.closest("[data-admin-edit]");
            if (editBtn) {
                loadProductIntoForm(Number(editBtn.getAttribute("data-admin-edit")), false);
                return;
            }
            const dupBtn = e.target.closest("[data-admin-dup]");
            if (dupBtn) {
                loadProductIntoForm(Number(dupBtn.getAttribute("data-admin-dup")), true);
                return;
            }
            const delBtn = e.target.closest("[data-admin-del]");
            if (delBtn) {
                const delId = Number(delBtn.getAttribute("data-admin-del"));
                const target = getProductById(delId);
                if (!target) return;
                state.produtos = state.produtos.filter((p) => p.id !== delId);
                saveDraftProducts();
                applyCampaign();
                renderCategoryTabs();
                renderCatalog();
                renderAdminProductList();
                showToast(`${target.codigo} removido do rascunho.`);
            }
        });

        // Product Modal Events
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

        // Manager / Cadastrador Events
        dom.managerCloseBtn.addEventListener("click", () => closeOverlay(dom.managerBackdrop));
        dom.managerBackdrop.addEventListener("click", (e) => {
            if (e.target === dom.managerBackdrop) closeOverlay(dom.managerBackdrop);
        });

        dom.productForm.addEventListener("submit", handleSaveProduct);
        dom.newProductBtn.addEventListener("click", () => {
            resetProductFormToNew();
            showToast(`Novo produto preparado (${dom.prodCodigo.value}).`);
        });
        dom.listNewProductBtn.addEventListener("click", () => {
            resetProductFormToNew();
            switchManagerTab("cadastrar");
        });

        [dom.prodCodigo, dom.prodNome, dom.prodPreco, dom.prodCategoria, dom.prodDescricao, dom.prodDestaque, dom.prodAtivo].forEach((el) => {
            el.addEventListener("input", updateLiveCodeSnippet);
            el.addEventListener("change", updateLiveCodeSnippet);
        });

        dom.prodImagem.addEventListener("input", () => {
            dom.prodImagem.dataset.manualEdit = "1";
            updateLiveCodeSnippet();
        });

        dom.prodPreco.addEventListener("blur", () => {
            const formatted = formatPriceString(dom.prodPreco.value);
            if (formatted) {
                dom.prodPreco.value = formatted;
                updateLiveCodeSnippet();
            }
        });

        // Image Converter Events
        dom.imgUploadInput.addEventListener("change", (e) => {
            if (e.target.files && e.target.files[0]) {
                handleImageUpload(e.target.files[0]);
            }
        });

        const loadExistingBtn = document.getElementById("loadExistingToConverterBtn");
        if (loadExistingBtn) {
            loadExistingBtn.addEventListener("click", async () => {
                const editId = Number(dom.prodEditId.value) || 1;
                const prod = getProductById(editId) || state.produtos[0];
                const srcUrl = prod ? getProductDisplayImg(prod, false) : "imagem 1.jfif";
                try {
                    const resp = await fetch(srcUrl);
                    if (!resp.ok) throw new Error("fetch failed");
                    const blob = await resp.blob();
                    handleImageUpload(blob);
                } catch {
                    dom.converterErrorBox.textContent = "Não foi possível carregar essa imagem no conversor.";
                    dom.converterErrorBox.hidden = false;
                }
            });
        }

        dom.cropZoom.addEventListener("input", () => {
            converter.zoom = parseFloat(dom.cropZoom.value) || 1;
            dom.cropZoomVal.textContent = `${converter.zoom.toFixed(1)}×`;
            scheduleConversion();
        });

        dom.cropOffsetX.addEventListener("input", () => {
            converter.offsetX = Number(dom.cropOffsetX.value);
            dom.cropOffsetXVal.textContent = `${converter.offsetX}%`;
            scheduleConversion();
        });

        dom.cropOffsetY.addEventListener("input", () => {
            converter.offsetY = Number(dom.cropOffsetY.value);
            dom.cropOffsetYVal.textContent = `${converter.offsetY}%`;
            scheduleConversion();
        });

        dom.cropSizeSelect.addEventListener("change", scheduleConversion);
        dom.cropQualitySelect.addEventListener("change", scheduleConversion);

        // Pointer drag on 3:4 canvas
        dom.cropCanvas.addEventListener("pointerdown", (e) => {
            if (!converter.sourceImg) return;
            converter.dragging = true;
            converter.dragStartX = e.clientX;
            converter.dragStartY = e.clientY;
            converter.dragInitOffX = converter.offsetX;
            converter.dragInitOffY = converter.offsetY;
            dom.cropCanvas.setPointerCapture(e.pointerId);
        });

        dom.cropCanvas.addEventListener("pointermove", (e) => {
            if (!converter.dragging) return;
            const dx = e.clientX - converter.dragStartX;
            const dy = e.clientY - converter.dragStartY;
            converter.offsetX = Math.max(0, Math.min(100, Math.round(converter.dragInitOffX - dx * 0.45)));
            converter.offsetY = Math.max(0, Math.min(100, Math.round(converter.dragInitOffY - dy * 0.45)));
            dom.cropOffsetX.value = String(converter.offsetX);
            dom.cropOffsetXVal.textContent = `${converter.offsetX}%`;
            dom.cropOffsetY.value = String(converter.offsetY);
            dom.cropOffsetYVal.textContent = `${converter.offsetY}%`;
            scheduleConversion();
        });

        const endDrag = () => {
            converter.dragging = false;
        };
        dom.cropCanvas.addEventListener("pointerup", endDrag);
        dom.cropCanvas.addEventListener("pointercancel", endDrag);

        dom.downloadWebpBtn.addEventListener("click", () => {
            if (!converter.webpBlob) return;
            converter.preferredFormat = "webp";
            const fname = getSuggestedImageFilename("webp");
            dom.prodImagem.value = `imagens/${fname}`;
            updateLiveCodeSnippet();
            downloadBlob(converter.webpBlob, fname);
            showToast(`Imagem ${fname} baixada!`);
        });

        dom.downloadJpgBtn.addEventListener("click", () => {
            if (!converter.jpgBlob) return;
            converter.preferredFormat = "jpg";
            const fname = getSuggestedImageFilename("jpg");
            dom.prodImagem.value = `imagens/${fname}`;
            updateLiveCodeSnippet();
            downloadBlob(converter.jpgBlob, fname);
            showToast(`Imagem ${fname} baixada!`);
        });

        // Code Generator Buttons
        dom.copySnippetBtn.addEventListener("click", () => {
            copyTextToClipboard(dom.codeSnippetOutput.textContent, `Código ${dom.codeSkuLabel.textContent} copiado!`);
        });

        dom.copyProdutosJsonBtn.addEventListener("click", () => {
            copyTextToClipboard(buildFullProdutosJsonString(), "produtos.json completo copiado!");
        });

        const handleDownloadProdutos = () => {
            const blob = new Blob([buildFullProdutosJsonString()], { type: "application/json" });
            downloadBlob(blob, "produtos.json");
            showToast("Arquivo produtos.json baixado!");
        };
        dom.downloadProdutosJsonBtn.addEventListener("click", handleDownloadProdutos);
        dom.listDownloadJsonBtn.addEventListener("click", handleDownloadProdutos);

        dom.downloadConvertedImgBtn.addEventListener("click", () => {
            if (converter.webpBlob) {
                dom.downloadWebpBtn.click();
            } else if (converter.jpgBlob) {
                dom.downloadJpgBtn.click();
            } else {
                showToast("Envie uma foto no conversor acima para baixar a imagem convertida.");
            }
        });

        // Product List Search
        dom.adminSearchInput.addEventListener("input", () => {
            state.adminSearch = dom.adminSearchInput.value;
            renderAdminProductList();
        });

        // Campaign Customizer Events
        dom.studioPresetGrid.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-select-preset]");
            if (!btn) return;
            const presetId = btn.getAttribute("data-select-preset");
            if (!state.campanhaConfig.presets || !state.campanhaConfig.presets[presetId]) return;
            state.activeCampaignId = presetId;
            state.campaignOverrides = {};
            applyCampaign();
            showToast(`Campanha ativa na prévia: ${state.campanhaConfig.presets[presetId].nome}`);
        });

        const bindOverride = (el, key) => {
            el.addEventListener("input", () => {
                state.campaignOverrides[key] = el.value;
                applyCampaign();
            });
        };
        bindOverride(dom.studioTitle1, "tituloLinha1");
        bindOverride(dom.studioTitle2, "tituloDestaque");
        bindOverride(dom.studioSubtitle, "subtitulo");
        bindOverride(dom.studioCta, "ctaSecundario");
        bindOverride(dom.studioClosing, "fechamento");

        dom.studioFeaturedSelect.addEventListener("change", () => {
            const chosenId = Number(dom.studioFeaturedSelect.value);
            const current = getResolvedCampaign().destaqueIds.filter((id) => id !== chosenId);
            state.campaignOverrides.destaqueIds = [chosenId, ...current].slice(0, 3);
            applyCampaign();
        });

        const applyCustomColor = (hex) => {
            if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
            state.campaignOverrides.cores = {
                ...(state.campaignOverrides.cores || {}),
                superficie: hex.toUpperCase(),
                superficieEscura: darkenHex(hex, 0.5).toUpperCase(),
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
            copyTextToClipboard(buildExportCampanhaJson(), "campanha.json copiado!");
        });

        dom.studioDownloadJsonBtn.addEventListener("click", () => {
            const blob = new Blob([buildExportCampanhaJson()], { type: "application/json" });
            downloadBlob(blob, "campanha.json");
            showToast("Arquivo campanha.json baixado!");
        });

        dom.studioResetBtn.addEventListener("click", () => {
            state.activeCampaignId = state.campanhaConfig.campanhaAtiva || "dia-das-maes";
            state.campaignOverrides = cloneData(state.campanhaConfig.personalizacao || {});
            applyCampaign();
            showToast("Campanha restaurada para o padrão do cadastro.");
        });

        // Keyboard
        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") {
                if (dom.managerBackdrop.classList.contains("is-open")) closeOverlay(dom.managerBackdrop);
                else if (dom.drawerBackdrop.classList.contains("is-open")) closeOverlay(dom.drawerBackdrop);
                else if (state.modalProductId !== null) closeModal();
            } else if (state.modalProductId !== null && document.activeElement !== dom.modalNoteInput) {
                if (e.key === "ArrowLeft") { e.preventDefault(); navigateModal(-1); }
                else if (e.key === "ArrowRight") { e.preventDefault(); navigateModal(1); }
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

        // Restore local draft if owner previously saved edits on this device
        const savedDraft = loadDraftProducts();
        if (savedDraft) {
            state.hasDraft = true;
            state.produtos = savedDraft;
        }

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
        resetProductFormToNew();
        syncManagerStatus();
        bindEvents();
        checkHashDeepLink();

        if (params.get("cadastro") === "1") {
            openManager("cadastrar");
        } else if (params.get("studio") === "1") {
            openManager("campanha");
        }

        syncFromCadastroRepo();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
