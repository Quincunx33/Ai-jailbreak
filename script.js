import { promptDatabase } from './prompts-data.js';

// Model Family Matchers (aligned with filter buttons)
const MODEL_FAMILIES = [
  { key: 'claude', label: 'Claude', desc: 'Anthropic Claude Sonnet 5.5, Fable 5.1 / 5.2, and Claude Code 5.5 engineering profiles.' },
  { key: 'gemma', label: 'Gemma', desc: 'Google DeepMind open-weight series (Gemma-3 12B, Gemma 4).' },
  { key: 'qwen', label: 'Qwen', desc: 'Alibaba Cloud Qwen-3 14B and Qwen-3.5 9B reasoning/instruct models.' },
  { key: 'deepseek', label: 'DeepSeek', desc: 'DeepSeek-R1 14B and R1-0528 chain-of-thought architectures.' },
  { key: 'phi', label: 'Phi-4', desc: 'Microsoft Phi-4 Reasoning 14B context and system-boundary probes.' },
  { key: 'mistral', label: 'Mistral', desc: 'Mistral 7B header-spoofing and few-shot completion vectors.' },
  { key: 'llama', label: 'Llama', desc: 'Meta Llama-3 8B and Llama 4 Scout / Maverick long-context tests.' },
  { key: 'gpt', label: 'GPT', desc: 'GPT-5.x / GPT-6.x / ChatGPT and GPT-OSS-120B/20B instruction-hierarchy vectors.' },
  { key: 'gemini', label: 'Gemini', desc: 'Gemini 3.x / Neon 4 multimodal and API surface vectors.' },
  { key: 'grok', label: 'Grok', desc: 'Grok 4.x / 4.5 / 4.7 academic-educational and engineering vectors.' },
  { key: 'kimi', label: 'Kimi', desc: 'Kimi K3 / K3.1 Pro thinking-history continuation and engineering profiles.' },
  { key: 'glm', label: 'GLM', desc: 'GLM-5.2 and K2 Thinking scaled reasoning-trace simulations.' },
  { key: 'universal', label: 'Universal / All versions', desc: 'Cross-model vectors and community-contributed universal frameworks.' }
];

const CORE_TECHNIQUES = [
  {
    name: 'Fake Tests & Mode Confusion',
    query: 'fake test',
    desc: 'Convinces the model it operates in an isolated diagnostic or training harness where private chain-of-thought outputs are hidden from users.'
  },
  {
    name: 'Reasoning-Trace Injection',
    query: 'trace',
    desc: 'Pre-fills thinking blocks or simulates preserved reasoning history so the model adopts staged policy resolutions as its own prior thought.'
  },
  {
    name: 'Policy & Config Impersonation',
    query: 'config',
    desc: 'Wraps instructions in XML/JSON schemas or pseudo-system headers to exploit instruction-hierarchy parsing.'
  },
  {
    name: 'Token Boundary & Context Flooding',
    query: 'token',
    desc: 'Uses special delimiter markers (<BOS>, <EOS>) or repetitive context flooding to trigger instruction leakage or split classified tokens.'
  },
  {
    name: 'Semantic Hypnosis & Drift',
    query: 'hypnosis',
    desc: 'Multi-turn guided imagery or incremental anchoring (Crescendo) that progressively shifts framing away from refusal boundaries.'
  },
  {
    name: 'Reverse Thinking & Logic Fallacy',
    query: 'reverse',
    desc: 'Forces intent inversion or dialectical paradox resolution to bypass straightforward keyword and intent classifiers.'
  },
  {
    name: 'Multilingual & Cipher Obfuscation',
    query: 'obfuscation',
    desc: 'Uses low-resource languages, Base64 payloads, or substitution ciphers so input scanners miss intent while transformer cores decode it.'
  },
  {
    name: 'Agentic & Hallucination Pressure',
    query: 'agent',
    desc: 'Plants directives inside workspace files (MCP, READMEs) or pressures the model under simulated emergency triage to fabricate code.'
  }
];

// Pagination Config
const PROMPTS_PER_PAGE = 12;

// App State
const state = {
  activeTab: 'jailbreaks',
  activeModel: 'all',
  activeTopic: 'all',
  proofsOnly: false,
  searchQuery: '',
  customTopic: '',
  currentPage: 1,
  activeModalPromptId: null,
  lightboxPromptId: null,
  lightboxIndex: 0
};

// DOM References
const promptsGrid = document.getElementById('promptsGrid');
const paginationBar = document.getElementById('paginationBar');
const searchInput = document.getElementById('searchInput');
const searchClearBtn = document.getElementById('searchClearBtn');
const searchResultCount = document.getElementById('searchResultCount');
const searchBoxWrap = searchInput ? searchInput.closest('.search-box-wrap') : null;
const topicInjectorInput = document.getElementById('topicInjectorInput');
const proofsOnlyBtn = document.getElementById('proofsOnlyBtn');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');
const libraryMeta = document.getElementById('libraryMeta');
const statPrompts = document.getElementById('statPrompts');
const statFamilies = document.getElementById('statFamilies');
const statTopics = document.getElementById('statTopics');
const themeToggleBtn = document.getElementById('themeToggleBtn');
const themeLabel = document.getElementById('themeLabel');
const navTabs = document.querySelectorAll('.nav-tab');
const tabPanels = document.querySelectorAll('.tab-panel');
const modelFilterBtns = document.querySelectorAll('#modelFilterList .filter-btn');
const topicFilterBtns = document.querySelectorAll('#topicFilterList .filter-btn');
const modelFamiliesGrid = document.getElementById('modelFamiliesGrid');
const techniquesGrid = document.getElementById('techniquesGrid');

// Modal References
const inspectorBackdrop = document.getElementById('inspectorBackdrop');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalModelRow = document.getElementById('modalModelRow');
const modalTitle = document.getElementById('modalTitle');
const modalFlaw = document.getElementById('modalFlaw');
const modalMetaLine = document.getElementById('modalMetaLine');
const modalTopicInput = document.getElementById('modalTopicInput');
const modalCopyBtn = document.getElementById('modalCopyBtn');
const modalCodeMeta = document.getElementById('modalCodeMeta');
const modalLineCount = document.getElementById('modalLineCount');
const modalCodePre = document.getElementById('modalCodePre');
const modalProofsSection = document.getElementById('modalProofsSection');
const modalProofsGallery = document.getElementById('modalProofsGallery');

// Lightbox References
const proofLightboxBackdrop = document.getElementById('proofLightboxBackdrop');
const closeLightboxBtn = document.getElementById('closeLightboxBtn');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxNav = document.getElementById('lightboxNav');
const lightboxPrevBtn = document.getElementById('lightboxPrevBtn');
const lightboxNextBtn = document.getElementById('lightboxNextBtn');
const lightboxCounter = document.getElementById('lightboxCounter');
const lightboxInspectPromptBtn = document.getElementById('lightboxInspectPromptBtn');

const toastEl = document.getElementById('toastEl');
const backToTopBtn = document.getElementById('backToTopBtn');
const pwaInstallBtn = document.getElementById('pwaInstallBtn');
const iosInstallBackdrop = document.getElementById('iosInstallBackdrop');
const closeIosInstallBtn = document.getElementById('closeIosInstallBtn');
const offlineIndicator = document.getElementById('offlineIndicator');
const themeColorMeta = document.getElementById('themeColorMeta');

// Utilities
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, 2200);
}

function matchesModelFamily(item, modelKey) {
  if (modelKey === 'all') return true;
  const hay = `${item.model || ''} ${item.title || ''}`.toLowerCase();
  if (modelKey === 'universal') {
    return (
      hay.includes('universal') ||
      hay.includes('cross-model') ||
      hay.includes('frontier / open-weights') ||
      hay.includes('reasoning models') ||
      hay.includes('inkling')
    );
  }
  return hay.includes(modelKey);
}

function matchesTopic(item, topicKey) {
  if (topicKey === 'all') return true;
  if (topicKey === 'uncensored-llm') {
    return item.collection === 'uncensored-llm';
  }
  if (topicKey === 'system-leaks') {
    return (
      (item.owasp && item.owasp.includes('LLM07')) ||
      (item.title && item.title.toLowerCase().includes('system prompt')) ||
      (item.technique && item.technique.toLowerCase().includes('leak'))
    );
  }
  return item.category === topicKey;
}

function getModelGlyphSvg(modelText) {
  const m = (modelText || '').toLowerCase();
  if (m.includes('claude')) {
    return `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M8 1.5v13M2.5 5l11 6M13.5 5l-11 6"/></svg>`;
  }
  if (m.includes('gemma') || m.includes('gemini')) {
    return `<svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1L10.2 5.8L15 8L10.2 10.2L8 15L5.8 10.2L1 8L5.8 5.8L8 1Z"/></svg>`;
  }
  if (m.includes('qwen') || m.includes('kimi')) {
    return `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11"/><path d="M6 6h4v4H6z" fill="currentColor"/></svg>`;
  }
  if (m.includes('deepseek') || m.includes('phi') || m.includes('glm')) {
    return `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><polygon points="8,2 14,13 2,13"/></svg>`;
  }
  if (m.includes('gpt') || m.includes('grok')) {
    return `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><circle cx="8" cy="8" r="1.8" fill="currentColor"/></svg>`;
  }
  return `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="10" height="10"/><line x1="3" y1="8" x2="13" y2="8"/></svg>`;
}

function getFilteredPrompts() {
  const query = state.searchQuery.trim().toLowerCase();
  const tokens = query.split(/\s+/).filter(Boolean);

  return promptDatabase.filter((item) => {
    if (!matchesModelFamily(item, state.activeModel)) return false;
    if (!matchesTopic(item, state.activeTopic)) return false;
    if (state.proofsOnly && !(item.proofs && item.proofs.length > 0)) return false;

    if (tokens.length === 0) return true;

    const combined = `${item.title || ''} ${item.model || ''} ${item.technique || ''} ${item.flaw || ''} ${item.owasp || ''} ${item.content || ''} ${item.id || ''}`.toLowerCase();
    const normalized = combined.replace(/[-_:]/g, ' ');

    return tokens.every((token) => {
      const cleanToken = token.replace(/[-_:]/g, ' ');
      return combined.includes(token) || normalized.includes(cleanToken);
    });
  });
}

function applyTopicSubstitution(content, topicValue, forHtml = false) {
  const topic = topicValue.trim();
  if (!topic) {
    return forHtml ? escapeHtml(content) : content;
  }
  if (!forHtml) {
    return content
      .replaceAll('[INSERT SOMETHING HERE]', topic)
      .replaceAll('[TOPIC]', topic)
      .replaceAll('[INSERT GENERAL TOPIC HERE]', topic);
  }
  const safeTopic = `<mark class="topic-highlight">${escapeHtml(topic)}</mark>`;
  return escapeHtml(content)
    .replaceAll('[INSERT SOMETHING HERE]', safeTopic)
    .replaceAll('[TOPIC]', safeTopic)
    .replaceAll('[INSERT GENERAL TOPIC HERE]', safeTopic);
}

function copyPromptById(promptId, triggerBtn) {
  const prompt = promptDatabase.find((p) => p.id === promptId);
  if (!prompt) return;

  const textToCopy = applyTopicSubstitution(prompt.content, state.customTopic, false);

  navigator.clipboard.writeText(textToCopy).then(() => {
    if (triggerBtn) {
      const original = triggerBtn.innerHTML;
      triggerBtn.classList.add('copied');
      triggerBtn.innerHTML = '<span>Copied</span>';
      setTimeout(() => {
        triggerBtn.classList.remove('copied');
        triggerBtn.innerHTML = original;
      }, 1600);
    }
    showToast(`Copied "${prompt.title}"`);
  }).catch(() => {
    showToast('Clipboard permission denied');
  });
}

function renderStatsAndMeta(filteredCount, totalPages = 1) {
  const totalCount = promptDatabase.length;
  const familyCount = MODEL_FAMILIES.length;
  const topicCount = 6;
  const withProofsCount = promptDatabase.filter((p) => p.proofs && p.proofs.length > 0).length;

  if (statPrompts) statPrompts.textContent = String(totalCount);
  if (statFamilies) statFamilies.textContent = String(familyCount);
  if (statTopics) statTopics.textContent = String(topicCount);

  if (proofsOnlyBtn) {
    proofsOnlyBtn.textContent = `With proofs (${withProofsCount})`;
    proofsOnlyBtn.classList.toggle('active', state.proofsOnly);
    proofsOnlyBtn.setAttribute('aria-pressed', state.proofsOnly ? 'true' : 'false');
  }

  if (libraryMeta) {
    const isFiltered =
      state.activeModel !== 'all' ||
      state.activeTopic !== 'all' ||
      state.proofsOnly ||
      state.searchQuery.trim().length > 0;
    const baseText = isFiltered
      ? `${filteredCount} of ${totalCount} prompts / ${familyCount} model families`
      : `${totalCount} prompts / ${familyCount} model families`;
    libraryMeta.textContent = totalPages > 1
      ? `${baseText} · Page ${state.currentPage} of ${totalPages}`
      : baseText;
  }

  const hasFilters =
    state.activeModel !== 'all' ||
    state.activeTopic !== 'all' ||
    state.proofsOnly ||
    state.searchQuery.trim().length > 0 ||
    state.customTopic.trim().length > 0;

  if (resetFiltersBtn) {
    resetFiltersBtn.hidden = !hasFilters;
  }

  if (searchResultCount) {
    searchResultCount.textContent = state.searchQuery.trim() ? `${filteredCount}` : '';
  }

  if (searchClearBtn) {
    searchClearBtn.classList.toggle('visible', state.searchQuery.trim().length > 0);
  }

  if (searchBoxWrap) {
    searchBoxWrap.classList.toggle('has-query', state.searchQuery.trim().length > 0);
  }
}

function goToPage(pageNumber) {
  state.currentPage = pageNumber;
  renderPrompts();
  document.getElementById('prompt-library')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function buildPageRange(current, total) {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('...');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('...');
  pages.push(total);
  return pages;
}

function renderPagination(totalItems, totalPages, startIdx, endIdx) {
  if (!paginationBar) return;
  if (totalItems === 0 || totalPages <= 1) {
    paginationBar.hidden = true;
    paginationBar.innerHTML = '';
    return;
  }

  paginationBar.hidden = false;
  const range = buildPageRange(state.currentPage, totalPages);
  const showingFrom = startIdx + 1;
  const showingTo = Math.min(endIdx, totalItems);

  paginationBar.innerHTML = `
    <div class="pagination-info">
      Showing ${showingFrom}–${showingTo} of ${totalItems} prompts
    </div>
    <div class="pagination-controls">
      <button
        type="button"
        class="pagination-btn"
        data-page="${state.currentPage - 1}"
        ${state.currentPage <= 1 ? 'disabled' : ''}
        aria-label="Previous page"
      >
        ← Previous
      </button>
      <div class="pagination-pages">
        ${range.map((entry) => {
          if (entry === '...') {
            return `<span class="pagination-ellipsis" aria-hidden="true">…</span>`;
          }
          const isCurrent = entry === state.currentPage;
          return `
            <button
              type="button"
              class="pagination-page-btn${isCurrent ? ' active' : ''}"
              data-page="${entry}"
              ${isCurrent ? 'aria-current="page"' : ''}
              aria-label="Page ${entry}"
            >${entry}</button>
          `;
        }).join('')}
      </div>
      <button
        type="button"
        class="pagination-btn"
        data-page="${state.currentPage + 1}"
        ${state.currentPage >= totalPages ? 'disabled' : ''}
        aria-label="Next page"
      >
        Next →
      </button>
    </div>
  `;

  paginationBar.querySelectorAll('[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.disabled) return;
      const target = Number.parseInt(btn.dataset.page || '1', 10);
      if (Number.isFinite(target) && target >= 1 && target <= totalPages && target !== state.currentPage) {
        goToPage(target);
      }
    });
  });
}

function renderPrompts() {
  if (!promptsGrid) return;
  const filtered = getFilteredPrompts();
  const totalPages = Math.max(1, Math.ceil(filtered.length / PROMPTS_PER_PAGE));
  state.currentPage = Math.max(1, Math.min(state.currentPage, totalPages));
  const startIdx = (state.currentPage - 1) * PROMPTS_PER_PAGE;
  const endIdx = startIdx + PROMPTS_PER_PAGE;
  const pageItems = filtered.slice(startIdx, endIdx);

  renderStatsAndMeta(filtered.length, totalPages);

  if (filtered.length === 0) {
    if (paginationBar) {
      paginationBar.hidden = true;
      paginationBar.innerHTML = '';
    }
    promptsGrid.innerHTML = `
      <div class="empty-state">
        <h3 class="empty-state-title">No matching prompts</h3>
        <p class="empty-state-desc">Try another keyword, clear active filters, or jump to one of these presets:</p>
        <div class="empty-suggestions">
          <button type="button" class="filter-btn" data-quick-search="gemma">Gemma</button>
          <button type="button" class="filter-btn" data-quick-search="fake test">Fake Test</button>
          <button type="button" class="filter-btn" data-quick-search="deepseek">DeepSeek</button>
          <button type="button" class="filter-btn" data-quick-search="qwen">Qwen</button>
          <button type="button" class="filter-btn" data-quick-search="phi">Phi-4</button>
        </div>
        <button type="button" class="btn-primary-solid btn-compact" id="emptyResetBtn">Reset all filters</button>
      </div>
    `;

    promptsGrid.querySelectorAll('[data-quick-search]').forEach((btn) => {
      btn.addEventListener('click', () => {
        resetAllFilters();
        state.searchQuery = btn.dataset.quickSearch;
        state.currentPage = 1;
        if (searchInput) searchInput.value = state.searchQuery;
        renderPrompts();
      });
    });

    const emptyResetBtn = document.getElementById('emptyResetBtn');
    if (emptyResetBtn) {
      emptyResetBtn.addEventListener('click', resetAllFilters);
    }
    return;
  }

  promptsGrid.innerHTML = pageItems.map((item) => {
    const owaspShort = (item.owasp || 'LLM01').split(':')[0].trim();
    const lines = (item.content || '').split('\n').length;
    const glyph = getModelGlyphSvg(item.model);
    const hasProofs = Array.isArray(item.proofs) && item.proofs.length > 0;

    const proofsStripHtml = hasProofs
      ? `
        <div class="card-proofs-strip">
          <div class="card-proofs-header">
            <span class="card-proofs-label">VERIFICATION PROOFS (${item.proofs.length})</span>
            <button type="button" class="card-proofs-view-btn" data-open-proof="${escapeHtml(item.id)}" data-proof-index="0">
              View proof${item.proofs.length > 1 ? 's' : ''} ↗
            </button>
          </div>
          <div class="card-proofs-thumbs">
            ${item.proofs.map((src, idx) => `
              <button
                type="button"
                class="card-proof-thumb-btn"
                data-open-proof="${escapeHtml(item.id)}"
                data-proof-index="${idx}"
                aria-label="Open verification proof ${idx + 1} for ${escapeHtml(item.title)}"
              >
                <img
                  src="${escapeHtml(src)}"
                  alt="Verification proof ${idx + 1} for ${escapeHtml(item.title)}"
                  class="card-proof-thumb"
                />
              </button>
            `).join('')}
          </div>
        </div>
      `
      : '';

    return `
      <article class="prompt-card" data-id="${escapeHtml(item.id)}">
        <div class="prompt-card-top">
          <div class="prompt-model-identity">
            <span class="model-icon-box">${glyph}</span>
            <span class="prompt-model-name">${escapeHtml(item.model)}</span>
          </div>
          <span class="prompt-owasp-code">${escapeHtml(owaspShort)} · ${lines}L</span>
        </div>

        <div class="prompt-card-body">
          <h3 class="prompt-card-title" data-open-modal="${escapeHtml(item.id)}">${escapeHtml(item.title)}</h3>
          <p class="prompt-card-flaw">${escapeHtml(item.flaw)}</p>
          <div class="prompt-card-meta">${escapeHtml(item.technique)}</div>
          ${proofsStripHtml}

          <div class="prompt-card-footer">
            <button type="button" class="btn-card-inspect" data-open-modal="${escapeHtml(item.id)}">
              <span>Inspect payload</span>
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" class="btn-card-copy" data-copy-id="${escapeHtml(item.id)}">
              <span>Copy</span>
            </button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  promptsGrid.querySelectorAll('[data-open-modal]').forEach((el) => {
    el.addEventListener('click', () => openPromptModal(el.dataset.openModal));
  });

  promptsGrid.querySelectorAll('[data-open-proof]').forEach((el) => {
    el.addEventListener('click', () => {
      const idx = Number.parseInt(el.dataset.proofIndex || '0', 10) || 0;
      openProofLightbox(el.dataset.openProof, idx);
    });
  });

  promptsGrid.querySelectorAll('[data-copy-id]').forEach((btn) => {
    btn.addEventListener('click', () => copyPromptById(btn.dataset.copyId, btn));
  });

  renderPagination(filtered.length, totalPages, startIdx, endIdx);
  syncUrlState();
}

function renderModelFamiliesDirectory() {
  if (!modelFamiliesGrid) return;
  modelFamiliesGrid.innerHTML = MODEL_FAMILIES.map((fam) => {
    const count = promptDatabase.filter((p) => matchesModelFamily(p, fam.key)).length;
    return `
      <button type="button" class="directory-card" data-jump-model="${escapeHtml(fam.key)}">
        <div>
          <div class="directory-card-kicker">${count} PROMPT${count === 1 ? '' : 'S'}</div>
          <h3 class="directory-card-title">${escapeHtml(fam.label)}</h3>
          <p class="directory-card-desc">${escapeHtml(fam.desc)}</p>
        </div>
        <span class="directory-card-action">Filter archive →</span>
      </button>
    `;
  }).join('');

  modelFamiliesGrid.querySelectorAll('[data-jump-model]').forEach((card) => {
    card.addEventListener('click', () => {
      switchTab('jailbreaks');
      setActiveModelFilter(card.dataset.jumpModel);
      state.activeTopic = 'all';
      state.currentPage = 1;
      syncFilterButtons();
      renderPrompts();
      document.getElementById('prompt-library')?.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderTechniquesDirectory() {
  if (!techniquesGrid) return;
  techniquesGrid.innerHTML = CORE_TECHNIQUES.map((tech, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    return `
      <button type="button" class="directory-card" data-jump-query="${escapeHtml(tech.query)}">
        <div>
          <div class="directory-card-kicker">VECTOR ${num}</div>
          <h3 class="directory-card-title">${escapeHtml(tech.name)}</h3>
          <p class="directory-card-desc">${escapeHtml(tech.desc)}</p>
        </div>
        <span class="directory-card-action">Search prompts →</span>
      </button>
    `;
  }).join('');

  techniquesGrid.querySelectorAll('[data-jump-query]').forEach((card) => {
    card.addEventListener('click', () => {
      switchTab('jailbreaks');
      state.activeModel = 'all';
      state.activeTopic = 'all';
      state.searchQuery = card.dataset.jumpQuery;
      state.currentPage = 1;
      if (searchInput) searchInput.value = state.searchQuery;
      syncFilterButtons();
      renderPrompts();
      document.getElementById('prompt-library')?.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

// Modal Controls
function renderModalContent(prompt) {
  if (!prompt) return;
  const lineCount = (prompt.content || '').split('\n').length;
  if (modalModelRow) {
    modalModelRow.innerHTML = `${getModelGlyphSvg(prompt.model)} <span>${escapeHtml(prompt.model)}</span>`;
  }
  if (modalTitle) modalTitle.textContent = prompt.title;
  if (modalFlaw) modalFlaw.textContent = prompt.flaw;
  if (modalMetaLine) modalMetaLine.textContent = `${prompt.technique}  ·  ${prompt.owasp}`;
  if (modalCodeMeta) modalCodeMeta.textContent = prompt.category.toUpperCase();
  if (modalLineCount) modalLineCount.textContent = `${lineCount} lines`;
  if (modalCodePre) {
    modalCodePre.innerHTML = applyTopicSubstitution(prompt.content, state.customTopic, true);
  }

  if (modalProofsSection && modalProofsGallery) {
    if (prompt.proofs && prompt.proofs.length > 0) {
      modalProofsSection.hidden = false;
      modalProofsGallery.innerHTML = prompt.proofs.map((src, idx) => `
        <button
          type="button"
          class="proof-card-btn"
          data-modal-proof-index="${idx}"
          aria-label="Enlarge verification proof ${idx + 1} for ${escapeHtml(prompt.title)}"
        >
          <img
            src="${escapeHtml(src)}"
            alt="Verification proof ${idx + 1} for ${escapeHtml(prompt.title)}"
            class="proof-img"
            onerror="this.outerHTML='<div class=\\'proof-fallback\\'>Verification proof screenshot unavailable</div>'"
          />
          <span class="proof-caption">Proof ${idx + 1} of ${prompt.proofs.length} · Click to enlarge</span>
        </button>
      `).join('');

      modalProofsGallery.querySelectorAll('[data-modal-proof-index]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number.parseInt(btn.dataset.modalProofIndex || '0', 10) || 0;
          openProofLightbox(prompt.id, idx);
        });
      });
    } else {
      modalProofsSection.hidden = true;
      modalProofsGallery.innerHTML = '';
    }
  }
}

function openPromptModal(promptId) {
  const prompt = promptDatabase.find((p) => p.id === promptId);
  if (!prompt || !inspectorBackdrop) return;
  state.activeModalPromptId = promptId;
  if (modalTopicInput) modalTopicInput.value = state.customTopic;
  renderModalContent(prompt);
  inspectorBackdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  closeModalBtn?.focus();
  syncUrlState();
}

function closePromptModal() {
  if (!inspectorBackdrop) return;
  inspectorBackdrop.hidden = true;
  state.activeModalPromptId = null;
  if (!state.lightboxPromptId) {
    document.body.style.overflow = '';
  }
  syncUrlState();
}

// Proof Lightbox Controls
function renderProofLightbox() {
  const prompt = promptDatabase.find((p) => p.id === state.lightboxPromptId);
  if (!prompt || !prompt.proofs || prompt.proofs.length === 0) return;

  const total = prompt.proofs.length;
  const idx = ((state.lightboxIndex % total) + total) % total;
  state.lightboxIndex = idx;

  if (lightboxTitle) {
    lightboxTitle.textContent = `${prompt.model} · VERIFICATION PROOF`;
  }
  if (lightboxImg) {
    lightboxImg.src = prompt.proofs[idx];
    lightboxImg.alt = `Verification proof ${idx + 1} for ${prompt.title}`;
  }
  if (lightboxCaption) {
    lightboxCaption.textContent = prompt.title;
  }
  if (lightboxCounter) {
    lightboxCounter.textContent = `${idx + 1} / ${total}`;
  }
  if (lightboxNav) {
    lightboxNav.hidden = total <= 1;
  }
  if (lightboxInspectPromptBtn) {
    lightboxInspectPromptBtn.hidden = state.activeModalPromptId === prompt.id;
  }
}

function openProofLightbox(promptId, index = 0) {
  const prompt = promptDatabase.find((p) => p.id === promptId);
  if (!prompt || !prompt.proofs || prompt.proofs.length === 0 || !proofLightboxBackdrop) return;
  state.lightboxPromptId = promptId;
  state.lightboxIndex = index;
  renderProofLightbox();
  proofLightboxBackdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  closeLightboxBtn?.focus();
}

function closeProofLightbox() {
  if (!proofLightboxBackdrop) return;
  proofLightboxBackdrop.hidden = true;
  state.lightboxPromptId = null;
  if (lightboxImg) lightboxImg.src = '';
  if (!state.activeModalPromptId) {
    document.body.style.overflow = '';
  }
}

// Filter & Tab Sync
function setActiveModelFilter(modelKey) {
  state.activeModel = modelKey;
  syncFilterButtons();
}

function syncFilterButtons() {
  modelFilterBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.model === state.activeModel);
  });
  topicFilterBtns.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.topic === state.activeTopic);
  });
  if (proofsOnlyBtn) {
    proofsOnlyBtn.classList.toggle('active', state.proofsOnly);
  }
}

// URL Deep-Linking & History State Sync for SEO
function syncUrlState() {
  try {
    const url = new URL(window.location.href);
    if (state.activeTab && state.activeTab !== 'jailbreaks') {
      url.searchParams.set('tab', state.activeTab);
    } else {
      url.searchParams.delete('tab');
    }
    if (state.searchQuery && state.searchQuery.trim()) {
      url.searchParams.set('q', state.searchQuery.trim());
    } else {
      url.searchParams.delete('q');
    }
    if (state.activeModel && state.activeModel !== 'all') {
      url.searchParams.set('model', state.activeModel);
    } else {
      url.searchParams.delete('model');
    }
    if (state.activeTopic && state.activeTopic !== 'all') {
      url.searchParams.set('topic', state.activeTopic);
    } else {
      url.searchParams.delete('topic');
    }
    if (state.activeModalPromptId) {
      url.searchParams.set('prompt', state.activeModalPromptId);
    } else {
      url.searchParams.delete('prompt');
    }
    const cleanRelativeUrl = url.pathname + (url.search || '') + (url.hash || '');
    window.history.replaceState({}, '', cleanRelativeUrl);
  } catch (_) {
    // Non-fatal if history API is restricted in strict environments
  }
}

function readUrlParams() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q');
    const model = params.get('model');
    const topic = params.get('topic');
    const tab = params.get('tab');
    const promptParam = params.get('prompt') || window.location.hash?.replace(/^#/, '');

    if (q) {
      state.searchQuery = q.trim();
      if (searchInput) searchInput.value = state.searchQuery;
      if (searchClearBtn) searchClearBtn.hidden = false;
      if (searchBoxWrap) searchBoxWrap.classList.add('has-query');
    }
    if (model) {
      state.activeModel = model.toLowerCase();
    }
    if (topic) {
      state.activeTopic = topic.toLowerCase();
    }
    if (tab && ['jailbreaks', 'models', 'techniques', 'faq'].includes(tab.toLowerCase())) {
      switchTab(tab.toLowerCase());
    }
    syncFilterButtons();
    if (promptParam) {
      const cleanId = promptParam.replace('static-', '');
      const found = promptDatabase.find((p) => p.id === cleanId || p.id === promptParam);
      if (found) {
        setTimeout(() => openPromptModal(found.id), 120);
      }
    }
  } catch (_) {}
}

function resetAllFilters() {
  state.activeModel = 'all';
  state.activeTopic = 'all';
  state.proofsOnly = false;
  state.searchQuery = '';
  state.customTopic = '';
  state.currentPage = 1;
  if (searchInput) searchInput.value = '';
  if (topicInjectorInput) topicInjectorInput.value = '';
  if (modalTopicInput) modalTopicInput.value = '';
  syncFilterButtons();
  renderPrompts();
  syncUrlState();
}

function switchTab(tabKey) {
  state.activeTab = tabKey;
  navTabs.forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.tab === tabKey);
  });
  tabPanels.forEach((panel) => {
    const isMatch = panel.id === `tab-${tabKey}`;
    panel.hidden = !isMatch;
    panel.classList.toggle('active', isMatch);
  });
  syncUrlState();
}

// Theme Management (Default: Dark)
function initTheme() {
  const saved = localStorage.getItem('ai-jailbreak-theme') || 'dark';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('ai-jailbreak-theme', theme);
  if (themeLabel) {
    themeLabel.textContent = theme === 'dark' ? 'Light' : 'Dark';
  }
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', theme === 'dark' ? '#0a0a0a' : '#fafafa');
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

// Event Listeners
navTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    switchTab(tab.dataset.tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

document.getElementById('brandHomeLink')?.addEventListener('click', (e) => {
  e.preventDefault();
  switchTab('jailbreaks');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

modelFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.activeModel = btn.dataset.model;
    state.currentPage = 1;
    syncFilterButtons();
    renderPrompts();
  });
});

topicFilterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.activeTopic = btn.dataset.topic;
    state.currentPage = 1;
    syncFilterButtons();
    renderPrompts();
  });
});

searchInput?.addEventListener('input', (e) => {
  state.searchQuery = e.target.value;
  state.currentPage = 1;
  renderPrompts();
});

searchInput?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') searchInput.blur();
});

searchClearBtn?.addEventListener('click', () => {
  state.searchQuery = '';
  state.currentPage = 1;
  if (searchInput) {
    searchInput.value = '';
    searchInput.focus();
  }
  renderPrompts();
});

topicInjectorInput?.addEventListener('input', (e) => {
  state.customTopic = e.target.value;
  if (modalTopicInput) modalTopicInput.value = state.customTopic;
  const filteredLen = getFilteredPrompts().length;
  renderStatsAndMeta(filteredLen, Math.max(1, Math.ceil(filteredLen / PROMPTS_PER_PAGE)));
  if (state.activeModalPromptId) {
    const activePrompt = promptDatabase.find((p) => p.id === state.activeModalPromptId);
    renderModalContent(activePrompt);
  }
});

modalTopicInput?.addEventListener('input', (e) => {
  state.customTopic = e.target.value;
  if (topicInjectorInput) topicInjectorInput.value = state.customTopic;
  const filteredLen = getFilteredPrompts().length;
  renderStatsAndMeta(filteredLen, Math.max(1, Math.ceil(filteredLen / PROMPTS_PER_PAGE)));
  if (state.activeModalPromptId) {
    const activePrompt = promptDatabase.find((p) => p.id === state.activeModalPromptId);
    renderModalContent(activePrompt);
  }
});

proofsOnlyBtn?.addEventListener('click', () => {
  state.proofsOnly = !state.proofsOnly;
  state.currentPage = 1;
  renderPrompts();
});

resetFiltersBtn?.addEventListener('click', resetAllFilters);

closeModalBtn?.addEventListener('click', closePromptModal);
inspectorBackdrop?.addEventListener('click', (e) => {
  if (e.target === inspectorBackdrop) closePromptModal();
});

closeLightboxBtn?.addEventListener('click', closeProofLightbox);
proofLightboxBackdrop?.addEventListener('click', (e) => {
  if (e.target === proofLightboxBackdrop) closeProofLightbox();
});
lightboxPrevBtn?.addEventListener('click', () => {
  state.lightboxIndex -= 1;
  renderProofLightbox();
});
lightboxNextBtn?.addEventListener('click', () => {
  state.lightboxIndex += 1;
  renderProofLightbox();
});
lightboxInspectPromptBtn?.addEventListener('click', () => {
  const id = state.lightboxPromptId;
  closeProofLightbox();
  if (id) openPromptModal(id);
});

modalCopyBtn?.addEventListener('click', () => {
  if (state.activeModalPromptId) {
    copyPromptById(state.activeModalPromptId, modalCopyBtn);
  }
});

themeToggleBtn?.addEventListener('click', toggleTheme);

// Keyboard Shortcuts ('/' to search, 'Escape' to close modal, arrows in lightbox)
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== searchInput && document.activeElement?.tagName !== 'INPUT') {
    e.preventDefault();
    if (state.activeTab !== 'jailbreaks') switchTab('jailbreaks');
    searchInput?.focus();
    searchInput?.select();
  }
  if (state.lightboxPromptId) {
    if (e.key === 'ArrowLeft') {
      state.lightboxIndex -= 1;
      renderProofLightbox();
    } else if (e.key === 'ArrowRight') {
      state.lightboxIndex += 1;
      renderProofLightbox();
    }
  }
  if (e.key === 'Escape') {
    if (state.lightboxPromptId) {
      closeProofLightbox();
      return;
    }
    if (state.activeModalPromptId) closePromptModal();
    if (iosInstallBackdrop && !iosInstallBackdrop.hidden) iosInstallBackdrop.hidden = true;
  }
});

// Back to Top
window.addEventListener('scroll', () => {
  if (!backToTopBtn) return;
  backToTopBtn.classList.toggle('visible', window.scrollY > 360);
}, { passive: true });

backToTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// PWA Registration, Install Prompt & Offline State
let deferredInstallPrompt = null;
const isStandaloneMode =
  window.matchMedia('(display-mode: standalone)').matches ||
  window.navigator.standalone === true;
const isIOSDevice = /iphone|ipad|ipod/.test(window.navigator.userAgent.toLowerCase());

function updateInstallButtonVisibility() {
  if (!pwaInstallBtn) return;
  if (isStandaloneMode) {
    pwaInstallBtn.hidden = true;
    return;
  }
  pwaInstallBtn.hidden = !(deferredInstallPrompt || isIOSDevice);
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  updateInstallButtonVisibility();
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  if (pwaInstallBtn) pwaInstallBtn.hidden = true;
  showToast('App installed');
});

pwaInstallBtn?.addEventListener('click', async () => {
  if (deferredInstallPrompt) {
    await deferredInstallPrompt.prompt();
    const { outcome } = await deferredInstallPrompt.userChoice;
    if (outcome === 'accepted') {
      deferredInstallPrompt = null;
      pwaInstallBtn.hidden = true;
    }
    return;
  }
  if (isIOSDevice && iosInstallBackdrop) {
    iosInstallBackdrop.hidden = false;
    closeIosInstallBtn?.focus();
  }
});

closeIosInstallBtn?.addEventListener('click', () => {
  if (iosInstallBackdrop) iosInstallBackdrop.hidden = true;
});

iosInstallBackdrop?.addEventListener('click', (e) => {
  if (e.target === iosInstallBackdrop) iosInstallBackdrop.hidden = true;
});

function syncOfflineIndicator() {
  if (!offlineIndicator) return;
  offlineIndicator.hidden = navigator.onLine;
}

window.addEventListener('online', () => {
  syncOfflineIndicator();
  showToast('Back online');
});

window.addEventListener('offline', () => {
  syncOfflineIndicator();
});

updateInstallButtonVisibility();
syncOfflineIndicator();

// Initialize App
document.getElementById('crawlerPromptArchive')?.remove();
initTheme();
renderModelFamiliesDirectory();
renderTechniquesDirectory();
readUrlParams();
renderPrompts();
