(() => {
  const SPORT_CONFIG = {
    climbing: {
      emoji: '🧗',
      locEmoji: '⛰️',
      themeColor: '#D95D39',
      presets: ['Bishop', 'Red Rock', 'Joshua Tree', 'Hueco Tanks', 'Yosemite', 'Yangshuo / 阳朔'],
      tags: ['crashpads_ok', 'carpool', 'pet_friendly', 'quiet', 'kitchen', 'wifi'],
      defaultTags: ['crashpads_ok', 'kitchen']
    },
    ski: {
      emoji: '⛷️',
      locEmoji: '❄️',
      themeColor: '#1D6FA5',
      presets: ['Tahoe / 太浩湖', 'Mammoth', 'Park City / SLC', 'Vail / Summit CO', 'Whistler', 'Niseko / 二世古'],
      tags: ['awd_chains', 'ski_storage', 'hot_tub', 'ikon_epic', 'carpool', 'kitchen', 'wifi', 'pet_friendly', 'quiet'],
      defaultTags: ['ski_storage', 'carpool']
    }
  };

  const state = {
    lang: localStorage.getItem('campshare_lang') || (navigator.language.startsWith('zh') ? 'zh' : 'en'),
    sport: localStorage.getItem('campshare_sport') === 'ski' ? 'ski' : 'climbing',
    view: 'home',
    stats: null,
    locationsCatalog: {
      climbing: [
        { name: 'Bishop', sub: 'California · Buttermilks / Happy Boulders', popular: true, aliases: ['bishop', 'buttermilks'] },
        { name: 'Red Rocks', sub: 'Nevada · Las Vegas / 红岩', popular: true, aliases: ['red rock', 'red rocks', '红岩'] },
        { name: 'Red River Gorge', sub: 'Kentucky · RRG', popular: true, aliases: ['red river gorge', 'rrg', 'red river'] },
        { name: 'New River Gorge', sub: 'West Virginia · NRG', popular: true, aliases: ['new river gorge', 'nrg', 'new river'] },
        { name: 'Joshua Tree', sub: 'California · J-Tree / 约书亚树', popular: true, aliases: ['joshua tree', 'jtree', 'j-tree'] },
        { name: 'Yosemite', sub: 'California · Valley / Tuolumne', popular: true, aliases: ['yosemite'] }
      ],
      ski: [
        { name: 'Tahoe / 太浩湖', sub: 'CA/NV · Palisades / Northstar / Heavenly', popular: true, aliases: ['tahoe', '太浩湖', 'palisades'] },
        { name: 'Mammoth', sub: 'California · Mammoth Lakes / 猛犸山', popular: true, aliases: ['mammoth', '猛犸山'] },
        { name: 'Park City / SLC', sub: 'Utah · Cottonwoods / Snowbird / Alta', popular: true, aliases: ['park city', 'slc'] },
        { name: 'Vail / Summit County', sub: 'Colorado · Breckenridge / Keystone', popular: true, aliases: ['vail', 'breckenridge'] },
        { name: 'Whistler', sub: 'BC, Canada · Blackcomb', popular: true, aliases: ['whistler'] },
        { name: 'Niseko / 二世古', sub: 'Hokkaido, Japan', popular: true, aliases: ['niseko', '二世古'] }
      ]
    },
    selectedLocation: null,
    dropdownHighlight: -1,
    browseRole: 'host',
    browseGroupCode: '',
    browseLocation: '',
    browseDate: '',
    browseSearch: '',
    browseListings: [],
    activePasscode: '',
    entries: [],
    formRole: 'host',
    formGroupMode: 'create',
    formSpots: 1,
    formRoomType: 'flexible',
    formTags: [...SPORT_CONFIG.climbing.defaultTags]
  };

  state.formTags = [...SPORT_CONFIG[state.sport].defaultTags];

  function t(key, vars = {}) {
    const dict = window.I18N[state.lang] || window.I18N.en;
    let str = dict[key] || window.I18N.en[key] || key;
    Object.keys(vars).forEach((k) => {
      str = str.replaceAll(`{${k}}`, String(vars[k]));
    });
    return str;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function normalizeListingUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (s.length > 500) return null;
    let candidate = s;
    if (!/^https?:\/\//i.test(candidate)) {
      if (/^[a-z][a-z0-9+.-]*:/i.test(candidate)) return null;
      if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#].*)?$/i.test(candidate)) {
        candidate = `https://${candidate}`;
      } else {
        return null;
      }
    }
    try {
      const u = new URL(candidate);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
      if (!u.hostname || !u.hostname.includes('.')) return null;
      return u.toString();
    } catch {
      return null;
    }
  }

  function renderListingUrlButton(rawUrl) {
    const safeUrl = normalizeListingUrl(rawUrl);
    if (!safeUrl) return '';
    let host = '';
    try {
      host = new URL(safeUrl).hostname.toLowerCase();
    } catch {
      host = '';
    }
    let icon = '🔗';
    let labelKey = 'openListingLinkBtn';
    if (host.includes('airbnb')) {
      icon = '🏠';
      labelKey = 'openAirbnbLinkBtn';
    } else if (host.includes('vrbo')) {
      icon = '🏡';
      labelKey = 'openVrboLinkBtn';
    } else if (
      host.includes('booking.com') ||
      host.includes('hotels.com') ||
      host.includes('expedia') ||
      host.includes('marriott') ||
      host.includes('hilton') ||
      host.includes('hyatt') ||
      host.includes('ihg.com') ||
      host.includes('agoda') ||
      host.includes('trip.com')
    ) {
      icon = '🏨';
      labelKey = 'openHotelLinkBtn';
    }
    return `
      <div class="listing-link-row">
        <a class="btn-listing-link" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener noreferrer">
          <span>${icon} ${escapeHtml(t(labelKey))}</span>
          <span class="link-ext-arrow" aria-hidden="true">↗</span>
        </a>
      </div>
    `;
  }

  function fmtDateShort(iso) {
    if (!iso) return '';
    const parts = iso.split('-');
    if (parts.length !== 3) return iso;
    return `${parts[1]}/${parts[2]}`;
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(t('copied'));
    } catch {
      showToast(text);
    }
  }

  async function api(path, options = {}) {
    const res = await fetch(path, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || t('errGeneric'));
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  async function loadLocations() {
    try {
      const res = await api('/api/locations');
      if (res && res.locations) {
        state.locationsCatalog = res.locations;
        renderPostPresetsAndTags();
      }
    } catch {
      // keep fallback catalog
    }
  }

  function getSportLocations(sport = state.sport) {
    return state.locationsCatalog[sport] || [];
  }

  function applySelectedLocation(name, sub = '', isCustom = false) {
    state.selectedLocation = { name: name.trim(), sub, isCustom };
    document.getElementById('fCrag').value = name.trim();
    closeLocationDropdown();
    renderSelectedLocationTag();
    renderPostPresetsAndTags();
  }

  function clearSelectedLocation({ focusInput = false } = {}) {
    state.selectedLocation = null;
    const input = document.getElementById('fCrag');
    input.value = '';
    renderSelectedLocationTag();
    renderPostPresetsAndTags();
    if (focusInput) {
      input.focus();
      renderLocationDropdown('');
    }
  }

  function renderSelectedLocationTag() {
    const tagBox = document.getElementById('selectedLocationTag');
    const searchWrap = document.getElementById('locationSearchWrap');
    const cfg = SPORT_CONFIG[state.sport];

    if (state.selectedLocation && state.selectedLocation.name) {
      document.getElementById('selectedLocationName').textContent =
        `${cfg.locEmoji} ${state.selectedLocation.name}`;
      document.getElementById('selectedLocationSub').textContent =
        state.selectedLocation.sub || (state.selectedLocation.isCustom ? t('customLocationHint') : '');
      tagBox.style.display = 'flex';
      searchWrap.style.display = 'none';
      document.getElementById('cragPresets').style.display = 'none';
    } else {
      tagBox.style.display = 'none';
      searchWrap.style.display = 'block';
      document.getElementById('cragPresets').style.display = 'flex';
    }
  }

  function closeLocationDropdown() {
    const dd = document.getElementById('locationDropdown');
    if (dd) dd.classList.remove('open');
    state.dropdownHighlight = -1;
  }

  function searchLocations(query) {
    const q = query.trim().toLowerCase();
    const list = getSportLocations();
    if (!q) {
      return list.slice(0, 8);
    }
    const scored = [];
    list.forEach((loc) => {
      const nameL = loc.name.toLowerCase();
      const subL = (loc.sub || '').toLowerCase();
      const aliases = (loc.aliases || []).map((a) => a.toLowerCase());

      let rank = 99;
      if (nameL === q || aliases.includes(q)) rank = 0;
      else if (nameL.startsWith(q) || aliases.some((a) => a.startsWith(q))) rank = 1;
      else if (nameL.includes(q) || aliases.some((a) => a.includes(q))) rank = 2;
      else if (subL.includes(q)) rank = 3;

      if (rank < 99) scored.push({ loc, rank });
    });
    scored.sort((a, b) => a.rank - b.rank || a.loc.name.localeCompare(b.loc.name));
    return scored.map((s) => s.loc);
  }

  function renderLocationDropdown(query) {
    const dd = document.getElementById('locationDropdown');
    const q = query.trim();
    const matches = searchLocations(q);
    const cfg = SPORT_CONFIG[state.sport];
    const exactMatch = matches.some((m) => m.name.toLowerCase() === q.toLowerCase());

    const items = matches.map((m) => ({
      name: m.name,
      sub: m.sub || '',
      isCustom: false
    }));

    if (q && !exactMatch) {
      items.push({
        name: q,
        sub: t('customLocationHint'),
        label: t('useCustomLocation', { q }),
        isCustom: true
      });
    }

    if (!items.length) {
      closeLocationDropdown();
      return;
    }

    state.dropdownHighlight = -1;
    dd.innerHTML = items.map((item, idx) => `
      <button
        type="button"
        class="location-option ${item.isCustom ? 'custom-opt' : ''}"
        data-loc-idx="${idx}"
        data-loc-name="${escapeHtml(item.name)}"
        data-loc-sub="${escapeHtml(item.sub)}"
        data-loc-custom="${item.isCustom ? '1' : '0'}"
      >
        <span class="location-option-title">${item.isCustom ? '＋ ' + escapeHtml(item.label) : cfg.locEmoji + ' ' + escapeHtml(item.name)}</span>
        ${item.sub ? `<span class="location-option-sub">${escapeHtml(item.sub)}</span>` : ''}
      </button>
    `).join('');

    dd.classList.add('open');
  }

  async function loadStats() {
    try {
      state.stats = await api('/api/stats');
      renderStats();
    } catch {
      // ignore silently
    }
  }

  function renderStats() {
    const pill = document.getElementById('homeStatsPill');
    const sportStats = state.stats && state.stats[state.sport];
    if (!sportStats) {
      pill.style.display = 'none';
      return;
    }
    const cfg = SPORT_CONFIG[state.sport];
    pill.textContent = `${cfg.emoji} ${t(`statsLine_${state.sport}`, {
      hosts: sportStats.open_hosts,
      seekers: sportStats.open_seekers
    })}`;
    pill.style.display = 'inline-flex';
  }

  function setSport(sport, { resetFormLocation = false, goHomeIfResults = false } = {}) {
    if (!SPORT_CONFIG[sport]) return;
    const changed = state.sport !== sport;
    state.sport = sport;
    localStorage.setItem('campshare_sport', sport);

    document.documentElement.setAttribute('data-sport', sport);
    const meta = document.getElementById('themeColorMeta');
    if (meta) meta.setAttribute('content', SPORT_CONFIG[sport].themeColor);

    document.getElementById('tabClimbingBtn').className =
      `sport-tab ${sport === 'climbing' ? 'active-climbing' : ''}`;
    document.getElementById('tabSkiBtn').className =
      `sport-tab ${sport === 'ski' ? 'active-ski' : ''}`;

    if (changed) {
      state.formTags = [...SPORT_CONFIG[sport].defaultTags];
      if (resetFormLocation) {
        clearSelectedLocation();
      }
    }

    if (goHomeIfResults && state.view === 'results') {
      switchView('home');
    }

    applySportTexts();
    renderStats();
    updatePostRoleLabels();
    renderPostPresetsAndTags();
    if (state.view === 'browse') {
      state.browseLocation = '';
      loadBrowseListings();
    }
  }

  function applySportTexts() {
    const sp = state.sport;
    document.getElementById('homeHeroTitle').textContent = t(`heroTitle_${sp}`);
    document.getElementById('homeHeroSub').textContent = t(`heroSub_${sp}`);
    document.getElementById('newEntryCardTitle').textContent = t(`newEntryCardTitle_${sp}`);
    document.getElementById('newHostSub').textContent = t(`newHostSub_${sp}`);
    document.getElementById('newSeekerSub').textContent = t(`newSeekerSub_${sp}`);
    document.getElementById('browseCardSub').textContent = t(`browseCardSub_${sp}`);
    updateBrowseHeader();
    document.getElementById('browseFilterLocLabel').textContent = t(
      sp === 'ski' ? 'browseFilterLocation_ski' : 'browseFilterLocation'
    );
    document.getElementById('browseSearchInput').setAttribute('placeholder', t(`browseSearchPh_${sp}`));
    document.getElementById('postHeaderTitle').textContent = t(`postHeaderTitle_${sp}`);
    document.getElementById('fLocationLabel').textContent = t(`fieldLocation_${sp}`);
    document.getElementById('fCrag').setAttribute('placeholder', t(`fieldLocationPh_${sp}`));
    document.getElementById('fTagsLabel').textContent = t(`fieldTags_${sp}`);
    document.getElementById('fNotes').setAttribute('placeholder', t(`fieldNotesPh_${sp}`));
  }

  function updateBrowseHeader() {
    const titleEl = document.getElementById('browseHeaderTitle');
    const subEl = document.getElementById('browseHeaderSub');
    const actionsEl = document.getElementById('groupQuickActions');
    if (state.browseGroupCode) {
      titleEl.textContent = `🔒 ${t('groupBrowseTitle', { code: state.browseGroupCode })}`;
      subEl.textContent = t('groupBrowseSub');
      subEl.style.display = 'block';
      actionsEl.style.display = 'flex';
    } else {
      titleEl.textContent = t(`browseTitle_${state.sport}`);
      subEl.style.display = 'none';
      actionsEl.style.display = 'none';
    }
  }

  async function loadBrowseListings(showToastMsg = false) {
    try {
      const qs = new URLSearchParams({ sport: state.sport, status: 'open' });
      if (state.browseGroupCode) {
        qs.set('group_code', state.browseGroupCode);
      }
      const res = await api(`/api/listings?${qs.toString()}`);
      const rawListings = res.listings || [];
      state.browseListings = state.browseGroupCode
        ? rawListings
        : rawListings.filter((l) => !String(l.group_code || '').trim());
      updateBrowseHeader();
      renderBrowseList();
      if (showToastMsg) showToast(t('toastRefreshed'));
    } catch (err) {
      showToast(err.message);
    }
  }

  function clearBrowseFilters() {
    state.browseLocation = '';
    state.browseDate = '';
    state.browseSearch = '';
    document.getElementById('browseLocationSelect').value = '';
    document.getElementById('browseDateInput').value = '';
    document.getElementById('browseSearchInput').value = '';
    renderBrowseList();
  }

  function renderBrowseLocationOptions() {
    const select = document.getElementById('browseLocationSelect');
    const roleListings = state.browseListings.filter((l) => l.role === state.browseRole);
    const locMap = new Map();
    roleListings.forEach((l) => {
      const name = (l.crag || '').trim();
      if (!name) return;
      const key = name.toLowerCase();
      if (!locMap.has(key)) {
        locMap.set(key, { name, count: 1 });
      } else {
        locMap.get(key).count += 1;
      }
    });
    const uniqueLocs = Array.from(locMap.values()).sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name)
    );
    if (state.browseLocation && !uniqueLocs.some((x) => x.name.toLowerCase() === state.browseLocation.toLowerCase())) {
      state.browseLocation = '';
    }
    const totalCount = roleListings.length;
    const allLabel = totalCount > 0
      ? `${t('browseFilterAllLocations')} (${totalCount})`
      : t('browseFilterAllLocations');
    select.innerHTML = [
      `<option value="">${escapeHtml(allLabel)}</option>`,
      ...uniqueLocs.map((loc) =>
        `<option value="${escapeHtml(loc.name)}" ${loc.name.toLowerCase() === state.browseLocation.toLowerCase() ? 'selected' : ''}>${escapeHtml(loc.name)} (${loc.count})</option>`
      )
    ].join('');
  }

  function matchesBrowseFilters(l) {
    if (state.browseLocation) {
      const target = state.browseLocation.toLowerCase();
      const val = (l.crag || '').toLowerCase();
      if (val !== target && !val.includes(target) && !target.includes(val)) {
        return false;
      }
    }
    if (state.browseDate) {
      if (l.start_date > state.browseDate || l.end_date < state.browseDate) {
        return false;
      }
    }
    const q = state.browseSearch.trim().toLowerCase();
    if (q) {
      if (!`${l.title} ${l.crag} ${l.notes || ''} ${l.display_name || ''}`.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  }

  function renderBrowseList() {
    renderBrowseLocationOptions();

    const hasFilters = Boolean(state.browseLocation || state.browseDate || state.browseSearch.trim());
    document.getElementById('browseClearFiltersBtn').style.display = hasFilters ? 'inline-block' : 'none';

    const filteredAll = state.browseListings.filter(matchesBrowseFilters);
    const hosts = filteredAll.filter((l) => l.role === 'host');
    const seekers = filteredAll.filter((l) => l.role === 'seeker');

    document.getElementById('browseHostCount').textContent = hosts.length;
    document.getElementById('browseSeekerCount').textContent = seekers.length;

    const tabHost = document.getElementById('browseTabHost');
    const tabSeeker = document.getElementById('browseTabSeeker');
    tabHost.className = `browse-tab ${state.browseRole === 'host' ? 'active-host' : ''}`;
    tabSeeker.className = `browse-tab ${state.browseRole === 'seeker' ? 'active-seeker' : ''}`;

    const list = state.browseRole === 'host' ? hosts : seekers;
    const container = document.getElementById('browseListContainer');
    const cfg = SPORT_CONFIG[state.sport];

    if (!list.length) {
      const isHost = state.browseRole === 'host';
      if (hasFilters) {
        container.innerHTML = `
          <div class="empty-state">
            <div class="empty-emoji">🔍</div>
            <h3>${escapeHtml(t('browseNoFilterMatch'))}</h3>
            <p style="margin-bottom:14px;">${escapeHtml(t('browseNoFilterMatchSub'))}</p>
            <button type="button" class="btn btn-secondary" style="width:auto;" id="browseEmptyClearBtn">
              ${escapeHtml(t('browseClearFilters'))}
            </button>
          </div>
        `;
        document.getElementById('browseEmptyClearBtn').addEventListener('click', clearBrowseFilters);
        return;
      }
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-emoji">${isHost ? '🏠' : '🎒'}</div>
          <h3>${escapeHtml(t(isHost ? 'browseEmptyHostTitle' : 'browseEmptySeekerTitle'))}</h3>
          <p style="margin-bottom:14px;">${escapeHtml(t(isHost ? 'browseEmptyHostSub' : 'browseEmptySeekerSub'))}</p>
          <button type="button" class="btn btn-primary" style="width:auto;" id="browseEmptyPostBtn">
            ${escapeHtml(t(isHost ? 'browseQuickPostHost' : 'browseQuickPostSeeker'))}
          </button>
        </div>
      `;
      document.getElementById('browseEmptyPostBtn').addEventListener('click', () => {
        openCreateForm(state.browseRole, state.browseGroupCode);
      });
      return;
    }

    container.innerHTML = list.map((l) => {
      const isHost = l.role === 'host';
      const tagsHtml = (l.tags || []).map((tag) =>
        `<span class="reason-pill">${escapeHtml(t(`tag_${tag}`))}</span>`
      ).join('');

      return `
        <article class="browse-card ${isHost ? '' : 'role-is-seeker'}">
          <div class="card-top">
            <div class="badge-group">
              <span class="role-badge ${isHost ? 'role-host' : 'role-seeker'}">
                ${escapeHtml(t(isHost ? 'roleHostBadge' : 'roleSeekerBadge'))}
              </span>
              <span class="crag-pill">${cfg.locEmoji} ${escapeHtml(l.crag)}</span>
            </div>
            <span class="status-badge status-open">${escapeHtml(t('statusOpen'))}</span>
          </div>

          <h3 class="card-title">${escapeHtml(l.title)}</h3>

          <div class="meta-row">
            ${l.display_name ? `<span>👤 ${escapeHtml(l.display_name)}</span>` : ''}
            <span>📅 ${fmtDateShort(l.start_date)} → ${fmtDateShort(l.end_date)} (${escapeHtml(t('nightsCount', { n: l.nights }))})</span>
            <span>${isHost ? '🛏' : '🎒'} ${escapeHtml(t(isHost ? 'spotsAvailable' : 'spotsNeeded', { n: l.spots }))}</span>
            ${priceLabel(l) ? `<span>💵 ${escapeHtml(priceLabel(l))}</span>` : ''}
            <span>🚪 ${escapeHtml(roomLabel(l.room_type))}</span>
          </div>

          ${l.notes ? `<p class="notes-text">${escapeHtml(l.notes)}</p>` : ''}
          ${renderListingUrlButton(l.listing_url)}
          ${tagsHtml ? `<div class="reason-row">${tagsHtml}</div>` : ''}

          <div class="contact-box">
            <div class="contact-box-label">${escapeHtml(t('contactLabel'))}</div>
            <div class="contact-box-row">
              <span class="contact-text">${escapeHtml(l.contact)}</span>
              <button type="button" class="btn-copy" data-copy-browse="${escapeHtml(l.contact)}">
                ${escapeHtml(t('copyContact'))}
              </button>
            </div>
          </div>

          <div class="browse-card-footer">
            <button type="button" class="btn btn-sm btn-secondary" data-author-manage="${escapeHtml(l.id)}">
              🔑 ${escapeHtml(t('authorManageBtn'))}
            </button>
          </div>
        </article>
      `;
    }).join('');

    container.querySelectorAll('[data-copy-browse]').forEach((btn) => {
      btn.addEventListener('click', () => copyText(btn.getAttribute('data-copy-browse')));
    });

    container.querySelectorAll('[data-author-manage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-author-manage');
        const listing = state.browseListings.find((x) => x.id === id);
        if (listing) openEditModal(listing, { requirePasscode: true });
      });
    });
  }

  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    document.getElementById(`view-${viewName}`).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (viewName === 'home') {
      loadStats();
    } else if (viewName === 'results') {
      renderResults();
    } else if (viewName === 'browse') {
      loadBrowseListings();
    }
  }

  function applyStaticI18n() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    document.getElementById('langEnBtn').classList.toggle('active', state.lang === 'en');
    document.getElementById('langZhBtn').classList.toggle('active', state.lang === 'zh');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', t(key));
    });

    applySportTexts();
    renderStats();
    updatePostRoleLabels();
    renderPostPresetsAndTags();
    if (state.view === 'results') {
      renderResults();
    } else if (state.view === 'browse') {
      renderBrowseList();
    }
  }

  function updatePostRoleLabels() {
    const isHost = state.formRole === 'host';
    document.getElementById('roleHostBtn').className = `role-option ${isHost ? 'selected-host' : ''}`;
    document.getElementById('roleSeekerBtn').className = `role-option ${!isHost ? 'selected-seeker' : ''}`;
    const phKey = isHost ? `fieldTitleHostPh_${state.sport}` : `fieldTitleSeekerPh_${state.sport}`;
    document.getElementById('fTitle').setAttribute('placeholder', t(phKey));
    document.getElementById('fSpotsLabel').textContent = t(isHost ? 'fieldSpotsHost' : 'fieldSpotsSeeker');
    document.getElementById('fPriceLabel').textContent = t(isHost ? 'fieldPriceHost' : 'fieldPriceSeeker');
  }

  function renderPostPresetsAndTags() {
    const cfg = SPORT_CONFIG[state.sport];
    const locations = getSportLocations();
    const popular = locations.filter((l) => l.popular).slice(0, 4);
    const presetList = popular.length ? popular : locations.slice(0, 4);
    const selectedName = state.selectedLocation ? state.selectedLocation.name.toLowerCase() : document.getElementById('fCrag').value.trim().toLowerCase();

    const presetsEl = document.getElementById('cragPresets');
    presetsEl.innerHTML = presetList.map((loc) => {
      const active = selectedName === loc.name.toLowerCase() ? 'active' : '';
      return `<button type="button" class="preset-chip ${active}" data-preset-crag="${escapeHtml(loc.name)}" data-preset-sub="${escapeHtml(loc.sub || '')}">${escapeHtml(loc.name)}</button>`;
    }).join('');

    const tagsEl = document.getElementById('postTagsGrid');
    tagsEl.innerHTML = cfg.tags.map((tag) => {
      const active = state.formTags.includes(tag) ? 'active' : '';
      return `<button type="button" class="tag-toggle ${active}" data-tag="${tag}">${escapeHtml(t(`tag_${tag}`))}</button>`;
    }).join('');

    renderSelectedLocationTag();
  }

  function roomLabel(type) {
    if (type === 'private_room') return t('roomPrivate');
    if (type === 'shared_room') return t('roomShared');
    return t('roomFlexible');
  }

  function priceLabel(listing) {
    if (listing.price_per_night === null || listing.price_per_night === undefined) {
      return '';
    }
    return listing.role === 'host'
      ? t('perNight', { p: listing.price_per_night })
      : t('budgetMax', { p: listing.price_per_night });
  }

  function scoreClass(score) {
    if (score >= 85) return 'score-high';
    if (score >= 65) return 'score-mid';
    return 'score-low';
  }

  async function lookupByPasscode(passcode, showRefreshedToast = false) {
    const code = passcode.trim();
    const errEl = document.getElementById('lookupError');
    errEl.style.display = 'none';

    if (!code) {
      errEl.textContent = t('errEnterPasscode');
      errEl.style.display = 'block';
      return false;
    }

    const btn = document.getElementById('lookupSubmitBtn');
    btn.disabled = true;
    btn.textContent = t('lookupChecking');

    try {
      const res = await api('/api/lookup', {
        method: 'POST',
        body: JSON.stringify({ passcode: code })
      });

      if (res.mode === 'group') {
        state.browseGroupCode = res.group_code || code;
        state.browseLocation = '';
        state.browseDate = '';
        state.browseSearch = '';
        document.getElementById('browseLocationSelect').value = '';
        document.getElementById('browseDateInput').value = '';
        document.getElementById('browseSearchInput').value = '';

        const allGroupListings = res.listings || [];
        const sports = [...new Set(allGroupListings.map((l) => l.sport))];
        if (sports.length === 1 && SPORT_CONFIG[sports[0]]) {
          setSport(sports[0]);
        }
        const activeSportListings = allGroupListings.filter((l) => l.sport === state.sport);
        if (activeSportListings.every((l) => l.role === 'seeker') && activeSportListings.length > 0) {
          state.browseRole = 'seeker';
        } else {
          state.browseRole = 'host';
        }
        switchView('browse');
        return true;
      }

      state.activePasscode = code;
      state.entries = res.entries || [];

      const sports = [...new Set(state.entries.map((e) => e.listing.sport))];
      if (sports.length === 1 && SPORT_CONFIG[sports[0]]) {
        setSport(sports[0]);
      }

      switchView('results');
      if (showRefreshedToast) showToast(t('toastRefreshed'));
      return true;
    } catch (err) {
      errEl.textContent = err.status === 404 ? t('errNotFoundPasscode') : err.message;
      errEl.style.display = 'block';
      return false;
    } finally {
      btn.disabled = false;
      btn.textContent = t('lookupBtn');
    }
  }

  function renderResults() {
    document.getElementById('activePasscodeText').textContent = state.activePasscode;
    const container = document.getElementById('resultsContainer');

    if (!state.entries.length) {
      switchView('home');
      return;
    }

    container.innerHTML = state.entries.map(({ listing, matches }) => {
      const sp = listing.sport || 'climbing';
      const cfg = SPORT_CONFIG[sp] || SPORT_CONFIG.climbing;
      const isHost = listing.role === 'host';
      const isOpen = listing.status === 'open';
      const tagsHtml = (listing.tags || []).map((tag) =>
        `<span class="reason-pill">${escapeHtml(t(`tag_${tag}`))}</span>`
      ).join('');

      let matchesBlock = '';
      if (!isOpen) {
        matchesBlock = `
          <div class="empty-state">
            <div class="empty-emoji">✅</div>
            <p>${escapeHtml(t('filledNotice'))}</p>
          </div>
        `;
      } else if (!matches.length) {
        matchesBlock = `
          <div class="empty-state">
            <div class="empty-emoji">${cfg.emoji}</div>
            <h3>${escapeHtml(t('noMatchesHeading'))}</h3>
            <p>${escapeHtml(t('noMatchesSub'))}</p>
          </div>
        `;
      } else {
        matchesBlock = `
          <div class="matches-section-header">
            <h3 class="matches-section-title">✨ ${escapeHtml(t('matchesFoundHeading', { n: matches.length }))}</h3>
            <p class="matches-section-sub">${escapeHtml(t('matchesFoundSub'))}</p>
          </div>
          <div class="match-list">
            ${matches.map((m, idx) => renderCounterpartMatchCard(listing, m, idx + 1)).join('')}
          </div>
          <div class="choice-note">${escapeHtml(t('choiceHint'))}</div>
        `;
      }

      return `
        <div class="entry-block">
          <article class="entry-card">
            <div class="entry-card-overline">
              <span class="entry-overline-label">
                📌 ${escapeHtml(t('yourEntryBadge'))} · ${cfg.emoji} ${escapeHtml(t(`sportBadge_${sp}`))} · ${escapeHtml(t(isHost ? 'roleHostBadge' : 'roleSeekerBadge'))}
              </span>
              <span class="status-badge ${isOpen ? 'status-open' : 'status-filled'}">
                ${escapeHtml(t(isOpen ? 'statusOpen' : 'statusFilled'))}
              </span>
            </div>

            <h3 class="card-title">${escapeHtml(listing.title)}</h3>

            <div class="entry-facts">
              ${listing.group_code ? `<span class="group-pill-badge">🔒 ${escapeHtml(t('groupBadgePrefix'))} ${escapeHtml(listing.group_code)}</span>` : ''}
              <span class="entry-fact-pill">${cfg.locEmoji} ${escapeHtml(listing.crag)}</span>
              <span class="entry-fact-pill">📅 ${fmtDateShort(listing.start_date)} → ${fmtDateShort(listing.end_date)} (${escapeHtml(t('nightsCount', { n: listing.nights }))})</span>
              <span class="entry-fact-pill">${isHost ? '🛏' : '🎒'} ${escapeHtml(t(isHost ? 'spotsAvailable' : 'spotsNeeded', { n: listing.spots }))}</span>
              ${priceLabel(listing) ? `<span class="entry-fact-pill">💵 ${escapeHtml(priceLabel(listing))}</span>` : ''}
              <span class="entry-fact-pill">🚪 ${escapeHtml(roomLabel(listing.room_type))}</span>
            </div>

            ${listing.notes ? `<p class="entry-notes">${escapeHtml(listing.notes)}</p>` : ''}
            ${renderListingUrlButton(listing.listing_url)}

            <div class="entry-contact-line">
              <strong>${listing.display_name ? `${escapeHtml(listing.display_name)} · ` : ''}${escapeHtml(t('contactLabel'))}:</strong>
              ${escapeHtml(listing.contact)}
            </div>

            <div class="entry-actions">
              ${listing.group_code ? `<button type="button" class="btn btn-sm btn-ghost-light" data-open-group="${escapeHtml(listing.group_code)}">🔒 ${escapeHtml(t('viewGroupPostsBtn'))}</button>` : ''}
              <button type="button" class="btn btn-sm btn-ghost-light" data-edit-id="${escapeHtml(listing.id)}">
                ✏️ ${escapeHtml(t('editBtn'))}
              </button>
              <button type="button" class="btn btn-sm btn-ghost-light" data-toggle-status-id="${escapeHtml(listing.id)}">
                ${isOpen ? `✓ ${escapeHtml(t('markFilledBtn'))}` : `↻ ${escapeHtml(t('reopenBtn'))}`}
              </button>
              <button type="button" class="btn btn-sm btn-ghost-danger" data-delete-id="${escapeHtml(listing.id)}">
                ${escapeHtml(t('deleteBtn'))}
              </button>
            </div>
          </article>

          ${matchesBlock}
        </div>
      `;
    }).join('');

    container.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => copyText(btn.getAttribute('data-copy')));
    });

    container.querySelectorAll('[data-open-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const gc = btn.getAttribute('data-open-group');
        openBrowseView(gc);
      });
    });

    container.querySelectorAll('[data-edit-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-edit-id');
        const entry = state.entries.find((e) => e.listing.id === id);
        if (entry) openEditModal(entry.listing);
      });
    });

    container.querySelectorAll('[data-toggle-status-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-toggle-status-id');
        const entry = state.entries.find((e) => e.listing.id === id);
        if (!entry) return;
        const nextStatus = entry.listing.status === 'open' ? 'filled' : 'open';
        try {
          await api(`/api/listings/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ passcode: state.activePasscode, status: nextStatus })
          });
          showToast(t('toastSaved'));
          await reloadCurrentPasscode();
        } catch (err) {
          showToast(err.message);
        }
      });
    });

    container.querySelectorAll('[data-delete-id]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = btn.getAttribute('data-delete-id');
        if (!window.confirm(t('confirmDeleteMsg'))) return;
        try {
          await api(`/api/listings/${id}`, {
            method: 'DELETE',
            body: JSON.stringify({ passcode: state.activePasscode })
          });
          showToast(t('toastDeleted'));
          await reloadCurrentPasscode();
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  }

  function renderCounterpartMatchCard(myListing, m, rank) {
    const other = myListing.role === 'host' ? m.seeker : m.host;
    const otherIsHost = other.role === 'host';

    const dateReason = m.full_date_match
      ? `<span class="reason-pill good">✓ ${escapeHtml(t('fullDateMatch'))}</span>`
      : `<span class="reason-pill">${escapeHtml(t('partialDateMatch', { n: m.overlap_nights, total: m.seeker_nights }))}</span>`;

    const budgetKey =
      m.budget_status === 'within' ? 'budgetWithin' :
      m.budget_status === 'close' ? 'budgetClose' :
      m.budget_status === 'over' ? 'budgetOver' : '';
    const budgetClass = m.budget_status === 'within' ? 'good' : '';
    const budgetPill = budgetKey
      ? `<span class="reason-pill ${budgetClass}">${escapeHtml(t(budgetKey))}</span>`
      : '';

    const sharedTagsHtml = (m.shared_tags || []).map((tag) =>
      `<span class="reason-pill good">${escapeHtml(t(`tag_${tag}`))}</span>`
    ).join('');

    return `
      <article class="match-card ${otherIsHost ? 'match-host' : 'match-seeker'}">
        <div class="card-top">
          <div class="badge-group">
            <span class="match-rank">#${rank}</span>
            <span class="role-badge ${otherIsHost ? 'role-host' : 'role-seeker'}">
              ${escapeHtml(t(otherIsHost ? 'counterpartHostLabel' : 'counterpartSeekerLabel'))}
            </span>
          </div>
          <span class="score-pill ${scoreClass(m.score)}">${escapeHtml(t('matchScore', { s: m.score }))}</span>
        </div>

        <div class="overlap-bar">
          📅 ${escapeHtml(t('overlapLabel', {
            start: fmtDateShort(m.overlap_start),
            end: fmtDateShort(m.overlap_end),
            n: m.overlap_nights
          }))}
        </div>

        <h4 class="card-title">${escapeHtml(other.title)}</h4>

        <div class="meta-row">
          ${other.display_name ? `<span>👤 ${escapeHtml(other.display_name)}</span>` : ''}
          <span>🗓 ${fmtDateShort(other.start_date)} → ${fmtDateShort(other.end_date)}</span>
          <span>${otherIsHost ? '🛏' : '🎒'} ${escapeHtml(t(otherIsHost ? 'spotsAvailable' : 'spotsNeeded', { n: other.spots }))}</span>
          ${priceLabel(other) ? `<span>💵 ${escapeHtml(priceLabel(other))}</span>` : ''}
          <span>🚪 ${escapeHtml(roomLabel(other.room_type))}</span>
        </div>

        <div class="reason-row">
          ${dateReason}
          ${budgetPill}
          ${sharedTagsHtml}
        </div>

        ${other.notes ? `<p class="notes-text">${escapeHtml(other.notes)}</p>` : ''}
        ${renderListingUrlButton(other.listing_url)}

        <div class="contact-box">
          <div class="contact-box-label">${escapeHtml(t('contactLabel'))}</div>
          <div class="contact-box-row">
            <span class="contact-text">${escapeHtml(other.contact)}</span>
            <button type="button" class="btn-copy" data-copy="${escapeHtml(other.contact)}">
              ${escapeHtml(t('copyContact'))}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  async function reloadCurrentPasscode() {
    try {
      const res = await api('/api/lookup', {
        method: 'POST',
        body: JSON.stringify({ passcode: state.activePasscode })
      });
      state.entries = res.entries || [];
      renderResults();
    } catch {
      state.entries = [];
      state.activePasscode = '';
      switchView('home');
    }
  }

  function openModal(id) {
    document.getElementById(id).classList.add('open');
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  function openEditModal(listing, { requirePasscode = false } = {}) {
    const sp = listing.sport || 'climbing';
    const body = document.getElementById('editModalBody');
    body.innerHTML = `
      ${requirePasscode ? `<p style="margin:0 0 12px;font-size:13px;color:var(--text-muted);">${escapeHtml(t('authorManagePrompt'))}</p>` : ''}
      <div id="editError" class="form-error"></div>
      <form id="editForm">
        ${requirePasscode ? `
          <div class="field">
            <label for="ePasscode">${escapeHtml(t('authorPasscodeLabel'))}</label>
            <input id="ePasscode" type="password" required placeholder="••••••" />
          </div>
          <div class="field">
            <label for="eStatus">${escapeHtml(t('authorStatusLabel'))}</label>
            <select id="eStatus">
              <option value="open" ${listing.status === 'open' ? 'selected' : ''}>${escapeHtml(t('statusOpen'))}</option>
              <option value="filled" ${listing.status === 'filled' ? 'selected' : ''}>${escapeHtml(t('statusFilled'))}</option>
            </select>
          </div>
        ` : ''}
        <div class="field">
          <label for="eTitle">${escapeHtml(t('fieldTitle'))}</label>
          <input id="eTitle" type="text" value="${escapeHtml(listing.title)}" required />
        </div>
        <div class="field">
          <label for="eCrag">${escapeHtml(t(`fieldLocation_${sp}`))}</label>
          <input id="eCrag" type="text" value="${escapeHtml(listing.crag)}" required />
        </div>
        <div class="two-col">
          <div class="field">
            <label for="eStart">${escapeHtml(t('fieldStartDate'))}</label>
            <input id="eStart" type="date" value="${escapeHtml(listing.start_date)}" required />
          </div>
          <div class="field">
            <label for="eEnd">${escapeHtml(t('fieldEndDate'))}</label>
            <input id="eEnd" type="date" value="${escapeHtml(listing.end_date)}" required />
          </div>
        </div>
        <div class="two-col">
          <div class="field">
            <label for="eSpots">${escapeHtml(t(listing.role === 'host' ? 'fieldSpotsHost' : 'fieldSpotsSeeker'))}</label>
            <input id="eSpots" type="number" min="1" max="20" value="${listing.spots}" required />
          </div>
          <div class="field">
            <label for="ePrice">${escapeHtml(t(listing.role === 'host' ? 'fieldPriceHost' : 'fieldPriceSeeker'))}</label>
            <input id="ePrice" type="number" min="0" max="5000" value="${listing.price_per_night ?? ''}" />
          </div>
        </div>
        <div class="field">
          <label for="eListingUrl">${escapeHtml(t('fieldListingUrl'))}</label>
          <input id="eListingUrl" type="text" inputmode="url" maxlength="500" value="${escapeHtml(listing.listing_url || '')}" placeholder="${escapeHtml(t('fieldListingUrlPh'))}" />
        </div>
        <div class="field">
          <label for="eContact">${escapeHtml(t('fieldContact'))}</label>
          <input id="eContact" type="text" value="${escapeHtml(listing.contact)}" required />
        </div>
        <div class="field">
          <label for="eNotes">${escapeHtml(t('fieldNotes'))}</label>
          <textarea id="eNotes">${escapeHtml(listing.notes || '')}</textarea>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="submit" class="btn btn-primary">${escapeHtml(t('saveChangesBtn'))}</button>
          ${requirePasscode ? `<button type="button" id="eDeleteBtn" class="btn btn-danger">${escapeHtml(t('deleteBtn'))}</button>` : ''}
        </div>
      </form>
    `;

    const errEl = document.getElementById('editError');
    const getPasscode = () => (requirePasscode ? document.getElementById('ePasscode').value.trim() : state.activePasscode);

    document.getElementById('editForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      errEl.style.display = 'none';
      const priceRaw = document.getElementById('ePrice').value.trim();
      const rawListingUrl = document.getElementById('eListingUrl').value.trim();
      const listingUrl = normalizeListingUrl(rawListingUrl);
      if (rawListingUrl && listingUrl === null) {
        errEl.textContent = t('errInvalidListingUrl');
        errEl.style.display = 'block';
        return;
      }
      const payload = {
        passcode: getPasscode(),
        title: document.getElementById('eTitle').value.trim(),
        crag: document.getElementById('eCrag').value.trim(),
        start_date: document.getElementById('eStart').value,
        end_date: document.getElementById('eEnd').value,
        spots: Number(document.getElementById('eSpots').value),
        price_per_night: priceRaw === '' ? null : Number(priceRaw),
        listing_url: listingUrl || '',
        contact: document.getElementById('eContact').value.trim(),
        notes: document.getElementById('eNotes').value.trim()
      };
      if (requirePasscode) {
        payload.status = document.getElementById('eStatus').value;
      }
      try {
        await api(`/api/listings/${listing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        closeModal('editModal');
        showToast(t('toastSaved'));
        if (requirePasscode) {
          await loadBrowseListings();
        } else {
          await reloadCurrentPasscode();
        }
      } catch (err) {
        errEl.textContent = err.message;
        errEl.style.display = 'block';
      }
    });

    const delBtn = document.getElementById('eDeleteBtn');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        errEl.style.display = 'none';
        const code = getPasscode();
        if (!code) {
          errEl.textContent = t('errEnterPasscode');
          errEl.style.display = 'block';
          return;
        }
        if (!window.confirm(t('confirmDeleteMsg'))) return;
        try {
          await api(`/api/listings/${listing.id}`, {
            method: 'DELETE',
            body: JSON.stringify({ passcode: code })
          });
          closeModal('editModal');
          showToast(t('toastDeleted'));
          await loadBrowseListings();
        } catch (err) {
          errEl.textContent = err.message;
          errEl.style.display = 'block';
        }
      });
    }

    openModal('editModal');
  }

  function initDefaultDates() {
    const today = new Date();
    const start = new Date(today.getTime() + 7 * 86400000);
    const end = new Date(today.getTime() + 12 * 86400000);
    const iso = (d) => d.toISOString().slice(0, 10);
    document.getElementById('fStartDate').value = iso(start);
    document.getElementById('fEndDate').value = iso(end);
  }

  function setFormGroupMode(mode) {
    state.formGroupMode = mode === 'join' ? 'join' : 'create';
    document.querySelectorAll('#groupModeToggle [data-group-mode]').forEach((b) =>
      b.classList.toggle('active', b.getAttribute('data-group-mode') === state.formGroupMode)
    );
  }

  function resetPostForm() {
    document.getElementById('postForm').reset();
    state.selectedLocation = null;
    state.formSpots = 1;
    state.formRoomType = 'flexible';
    setFormGroupMode('create');
    state.formTags = [...SPORT_CONFIG[state.sport].defaultTags];
    document.getElementById('spotsValue').textContent = '1';
    document.querySelectorAll('#roomTypeSelector .preset-chip').forEach((b) =>
      b.classList.toggle('active', b.getAttribute('data-room') === 'flexible')
    );
    document.getElementById('postFormError').style.display = 'none';
    closeLocationDropdown();
    initDefaultDates();
  }

  function openCreateForm(role, presetGroupCode = '') {
    state.formRole = role;
    resetPostForm();
    if (presetGroupCode) {
      document.getElementById('fGroupCode').value = presetGroupCode;
      setFormGroupMode('join');
    }
    updatePostRoleLabels();
    renderPostPresetsAndTags();
    switchView('post');
  }

  function openBrowseView(groupCode = '') {
    state.browseGroupCode = groupCode;
    state.browseRole = 'host';
    state.browseLocation = '';
    state.browseDate = '';
    state.browseSearch = '';
    document.getElementById('browseLocationSelect').value = '';
    document.getElementById('browseDateInput').value = '';
    document.getElementById('browseSearchInput').value = '';
    updateBrowseHeader();
    switchView('browse');
  }

  function bindEvents() {
    document.getElementById('brandHomeBtn').addEventListener('click', () => switchView('home'));
    document.querySelectorAll('[data-go-home]').forEach((btn) => {
      btn.addEventListener('click', () => switchView('home'));
    });

    // Sport Tabs
    document.querySelectorAll('[data-sport-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sport = btn.getAttribute('data-sport-tab');
        document.getElementById('lookupError').style.display = 'none';
        setSport(sport, { resetFormLocation: true, goHomeIfResults: true });
      });
    });

    // Language toggle
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.getAttribute('data-lang');
        localStorage.setItem('campshare_lang', state.lang);
        applyStaticI18n();
      });
    });

    // Landing Choice 1: Lookup by passcode
    document.getElementById('lookupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      lookupByPasscode(document.getElementById('lookupPasscodeInput').value);
    });

    // Landing Choice 2: Create Host or Seeker entry
    document.getElementById('startHostBtn').addEventListener('click', () => openCreateForm('host'));
    document.getElementById('startSeekerBtn').addEventListener('click', () => openCreateForm('seeker'));

    // Landing Choice 3 & Hero Stats Pill: Browse All Public Posts
    document.getElementById('openBrowseBtn').addEventListener('click', () => openBrowseView(''));
    document.getElementById('homeStatsPill').addEventListener('click', () => openBrowseView(''));
    document.getElementById('groupPostHostBtn').addEventListener('click', () => openCreateForm('host', state.browseGroupCode));
    document.getElementById('groupPostSeekerBtn').addEventListener('click', () => openCreateForm('seeker', state.browseGroupCode));

    // Browse view controls
    document.getElementById('refreshBrowseBtn').addEventListener('click', () => loadBrowseListings(true));
    document.querySelectorAll('[data-browse-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.browseRole = btn.getAttribute('data-browse-role');
        renderBrowseList();
      });
    });
    document.getElementById('browseLocationSelect').addEventListener('change', (e) => {
      state.browseLocation = e.target.value;
      renderBrowseList();
    });
    document.getElementById('browseDateInput').addEventListener('change', (e) => {
      state.browseDate = e.target.value;
      renderBrowseList();
    });
    document.getElementById('browseSearchInput').addEventListener('input', (e) => {
      state.browseSearch = e.target.value;
      renderBrowseList();
    });
    document.getElementById('browseClearFiltersBtn').addEventListener('click', clearBrowseFilters);

    // Results actions
    document.getElementById('refreshResultsBtn').addEventListener('click', () => {
      if (state.activePasscode) lookupByPasscode(state.activePasscode, true);
    });
    document.getElementById('copyPasscodeBtn').addEventListener('click', () => {
      if (state.activePasscode) copyText(state.activePasscode);
    });

    // Post form controls
    document.querySelectorAll('.role-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.formRole = btn.getAttribute('data-role');
        updatePostRoleLabels();
      });
    });

    document.getElementById('cragPresets').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-preset-crag]');
      if (!btn) return;
      applySelectedLocation(
        btn.getAttribute('data-preset-crag'),
        btn.getAttribute('data-preset-sub') || '',
        false
      );
    });

    document.getElementById('clearLocationBtn').addEventListener('click', () => {
      clearSelectedLocation({ focusInput: true });
    });

    const fCragInput = document.getElementById('fCrag');
    fCragInput.addEventListener('focus', () => {
      renderLocationDropdown(fCragInput.value);
    });
    fCragInput.addEventListener('input', () => {
      renderLocationDropdown(fCragInput.value);
    });
    fCragInput.addEventListener('keydown', (e) => {
      const dd = document.getElementById('locationDropdown');
      if (!dd.classList.contains('open')) return;
      const opts = Array.from(dd.querySelectorAll('.location-option'));
      if (!opts.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.dropdownHighlight = (state.dropdownHighlight + 1) % opts.length;
        opts.forEach((o, i) => o.classList.toggle('highlighted', i === state.dropdownHighlight));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.dropdownHighlight = (state.dropdownHighlight - 1 + opts.length) % opts.length;
        opts.forEach((o, i) => o.classList.toggle('highlighted', i === state.dropdownHighlight));
      } else if (e.key === 'Enter' && state.dropdownHighlight >= 0) {
        e.preventDefault();
        const chosen = opts[state.dropdownHighlight];
        applySelectedLocation(
          chosen.getAttribute('data-loc-name'),
          chosen.getAttribute('data-loc-sub') || '',
          chosen.getAttribute('data-loc-custom') === '1'
        );
      } else if (e.key === 'Escape') {
        closeLocationDropdown();
      }
    });

    document.getElementById('locationDropdown').addEventListener('click', (e) => {
      const opt = e.target.closest('.location-option');
      if (!opt) return;
      applySelectedLocation(
        opt.getAttribute('data-loc-name'),
        opt.getAttribute('data-loc-sub') || '',
        opt.getAttribute('data-loc-custom') === '1'
      );
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#locationSearchWrap')) {
        closeLocationDropdown();
      }
    });

    document.getElementById('spotsMinus').addEventListener('click', () => {
      if (state.formSpots > 1) {
        state.formSpots -= 1;
        document.getElementById('spotsValue').textContent = state.formSpots;
      }
    });
    document.getElementById('spotsPlus').addEventListener('click', () => {
      if (state.formSpots < 20) {
        state.formSpots += 1;
        document.getElementById('spotsValue').textContent = state.formSpots;
      }
    });

    document.getElementById('groupModeToggle').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-group-mode]');
      if (!btn) return;
      setFormGroupMode(btn.getAttribute('data-group-mode'));
    });

    document.getElementById('roomTypeSelector').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-room]');
      if (!btn) return;
      state.formRoomType = btn.getAttribute('data-room');
      document.querySelectorAll('#roomTypeSelector .preset-chip').forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
    });

    document.getElementById('postTagsGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tag]');
      if (!btn) return;
      const tag = btn.getAttribute('data-tag');
      if (state.formTags.includes(tag)) {
        state.formTags = state.formTags.filter((x) => x !== tag);
      } else {
        state.formTags.push(tag);
      }
      renderPostPresetsAndTags();
    });

    document.getElementById('postForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('postFormError');
      errEl.style.display = 'none';

      const showFormError = (msg) => {
        errEl.textContent = msg;
        errEl.style.display = 'block';
        errEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        showToast(msg);
      };

      const title = document.getElementById('fTitle').value.trim();
      const startDate = document.getElementById('fStartDate').value;
      const endDate = document.getElementById('fEndDate').value;
      const locationValue = (state.selectedLocation && state.selectedLocation.name)
        ? state.selectedLocation.name
        : document.getElementById('fCrag').value.trim();
      const displayName = document.getElementById('fDisplayName').value.trim();
      const rawListingUrl = document.getElementById('fListingUrl').value.trim();
      const listingUrl = normalizeListingUrl(rawListingUrl);
      const contact = document.getElementById('fContact').value.trim();
      const groupCode = document.getElementById('fGroupCode').value.trim();
      const passcode = document.getElementById('fPasscode').value.trim();

      if (!title) {
        showFormError(t('errTitleRequired'));
        return;
      }
      if (!locationValue) {
        showFormError(t('locationRequiredErr'));
        return;
      }
      if (!startDate || !endDate || endDate <= startDate) {
        showFormError(t('errEndAfterStart'));
        return;
      }
      if (rawListingUrl && listingUrl === null) {
        showFormError(t('errInvalidListingUrl'));
        return;
      }
      if (!contact) {
        showFormError(t('errContactRequired'));
        return;
      }
      if (groupCode && (groupCode.length < 3 || groupCode.length > 40)) {
        showFormError(t('errGroupCodeShort'));
        return;
      }
      if (passcode.length < 3) {
        showFormError(t('errPasscodeShort'));
        return;
      }
      if (groupCode && groupCode.toLowerCase() === passcode.toLowerCase()) {
        showFormError(t('errPasscodeSameAsGroup'));
        return;
      }

      const submitBtn = document.getElementById('postSubmitBtn');
      submitBtn.disabled = true;
      submitBtn.textContent = t('submittingBtn');

      const priceRaw = document.getElementById('fPrice').value.trim();
      const payload = {
        sport: state.sport,
        role: state.formRole,
        title,
        crag: locationValue,
        start_date: startDate,
        end_date: endDate,
        spots: state.formSpots,
        price_per_night: priceRaw === '' ? null : Number(priceRaw),
        room_type: state.formRoomType,
        tags: state.formTags,
        listing_url: listingUrl || '',
        notes: document.getElementById('fNotes').value.trim(),
        display_name: displayName,
        contact,
        group_code: groupCode,
        group_mode: state.formGroupMode,
        passcode
      };

      try {
        const createdRes = await api('/api/listings', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        showToast(t('toastCreated'));
        resetPostForm();
        loadLocations();
        loadStats();

        state.activePasscode = passcode;
        state.entries = [{
          listing: createdRes.listing,
          matches: createdRes.matches || []
        }];
        document.getElementById('lookupPasscodeInput').value = passcode;
        switchView('results');

        // Background refresh in case user already has other entries under the same passcode
        api('/api/lookup', {
          method: 'POST',
          body: JSON.stringify({ passcode })
        }).then((lookupRes) => {
          if (state.activePasscode === passcode && lookupRes.entries && lookupRes.entries.length) {
            state.entries = lookupRes.entries;
            if (state.view === 'results') renderResults();
          }
        }).catch(() => {});
      } catch (err) {
        if (err.data && err.data.error_code === 'GROUP_CODE_TAKEN') {
          showFormError(t('errGroupCodeTaken', { code: err.data.group_code || groupCode }));
        } else {
          showFormError(err.message);
        }
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = t('submitPostBtn');
      }
    });

    // Modals close
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.getAttribute('data-close-modal')));
    });
    document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) backdrop.classList.remove('open');
      });
    });
  }

  initDefaultDates();
  bindEvents();
  setSport(state.sport);
  applyStaticI18n();
  loadLocations();
  loadStats();
})();
