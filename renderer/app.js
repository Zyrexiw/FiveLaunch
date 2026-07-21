let appConfig = {
  language: 'fr',
  fivemPath: '',
  defaultGamebuild: 'default',
  servers: []
};

const pages = {
  dashboard: document.getElementById('dashboard-page'),
  quick: document.getElementById('quick-page'),
  settings: document.getElementById('settings-page')
};

const navButtons = document.querySelectorAll('.nav-link');
const serversGrid = document.getElementById('servers-grid');
const emptyState = document.getElementById('empty-state');
const toastContainer = document.getElementById('toast-container');

const serverModal = document.getElementById('server-modal');
const serverForm = document.getElementById('server-form');
const modalTitle = document.getElementById('modal-title');
const serverIdInput = document.getElementById('server-id');
const serverNameInput = document.getElementById('server-name');
const serverAddressInput = document.getElementById('server-address');
const serverBuildInput = document.getElementById('server-gamebuild');
const serverDescInput = document.getElementById('server-description');
const btnCancelModal = document.getElementById('btn-cancel-modal');
const btnCloseModal = document.getElementById('btn-close-modal');
const btnAddServer = document.getElementById('btn-add-server');

const langFrBtn = document.getElementById('lang-fr');
const langEnBtn = document.getElementById('lang-en');
const fivemPathInput = document.getElementById('fivem-path');
const btnDetectPath = document.getElementById('btn-detect-path');
const btnBrowsePath = document.getElementById('btn-browse-path');
const defaultBuildInput = document.getElementById('settings-default-gamebuild');
const btnClearCache = document.getElementById('btn-clear-cache');
const btnCheckUpdate = document.getElementById('btn-check-update');
const pathWarning = document.getElementById('path-warning');

const gtavPathInput = document.getElementById('gtav-path');
const btnDetectGTAV = document.getElementById('btn-detect-gtav');
const btnBrowseGTAV = document.getElementById('btn-browse-gtav');
const gtavPathWarning = document.getElementById('gtav-path-warning');
const btnCleanGTAV = document.getElementById('btn-clean-gtav');
const gtavCleanResult = document.getElementById('gtav-clean-result');

const quickAddressInput = document.getElementById('quick-address');
const quickBuildInput = document.getElementById('quick-gamebuild');
const btnQuickLaunch = document.getElementById('btn-quick-launch');

document.addEventListener('DOMContentLoaded', async () => {
  appConfig = await window.electronAPI.loadConfig();
  if (!appConfig.language) {
    appConfig.language = 'fr';
  }
  
  setLanguage(appConfig.language);

  if (!appConfig.fivemPath) {
    const detectedPath = await window.electronAPI.detectFiveMPath();
    if (detectedPath) {
      appConfig.fivemPath = detectedPath;
      await saveConfig();
    }
  }

  if (!appConfig.gtavPath) {
    const detectedGTAV = await window.electronAPI.detectGTAVPath();
    if (detectedGTAV) {
      appConfig.gtavPath = detectedGTAV;
      await saveConfig();
    }
  }

  updateSettingsUI();
  renderServers();

  document.getElementById('btn-minimize').addEventListener('click', () => {
    window.electronAPI.windowControl('minimize');
  });
  document.getElementById('btn-maximize').addEventListener('click', () => {
    window.electronAPI.windowControl('maximize');
  });
  document.getElementById('btn-close').addEventListener('click', () => {
    window.electronAPI.windowControl('close');
  });

  navButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const pageId = btn.getAttribute('data-page');
      switchPage(pageId);
    });
  });

  btnAddServer.addEventListener('click', () => openServerModal());
  btnCancelModal.addEventListener('click', closeServerModal);
  btnCloseModal.addEventListener('click', closeServerModal);
  
  serverForm.addEventListener('submit', handleServerFormSubmit);

  langFrBtn.addEventListener('click', () => setLanguage('fr'));
  langEnBtn.addEventListener('click', () => setLanguage('en'));
  
  btnDetectPath.addEventListener('click', handleDetectPath);
  btnBrowsePath.addEventListener('click', handleBrowsePath);
  
  defaultBuildInput.addEventListener('change', async () => {
    appConfig.defaultGamebuild = defaultBuildInput.value.trim();
    await saveConfig();
    showToast('toastConfigSaved', 'success');
  });

  btnClearCache.addEventListener('click', handleClearCache);
  if (btnCheckUpdate) btnCheckUpdate.addEventListener('click', handleCheckUpdate);
  btnQuickLaunch.addEventListener('click', handleQuickLaunch);

  if (window.electronAPI.onUpdateAvailable) {
    window.electronAPI.onUpdateAvailable(async (res) => {
      showToast('toastUpdateAvailable', 'info');
      const msg = appConfig.language === 'fr'
        ? `Une nouvelle version (${res.latestVersion}) est disponible ! Télécharger et installer la mise à jour maintenant ?`
        : `A new version (${res.latestVersion}) is available! Download and install update now?`;
      const confirmed = await showConfirmModal(msg);
      if (confirmed) {
        showToast(appConfig.language === 'fr' ? 'Téléchargement de la mise à jour...' : 'Downloading update...', 'info');
        window.electronAPI.startUpdateDownload();
      }
    });
  }

  btnDetectGTAV.addEventListener('click', handleDetectGTAV);
  btnBrowseGTAV.addEventListener('click', handleBrowseGTAV);
  btnCleanGTAV.addEventListener('click', handleCleanGTAV);
});

function switchPage(pageId) {
  navButtons.forEach(btn => {
    if (btn.getAttribute('data-page') === pageId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  Object.keys(pages).forEach(key => {
    if (key === pageId) {
      pages[key].classList.add('active');
    } else {
      pages[key].classList.remove('active');
    }
  });
}

function setLanguage(lang) {
  appConfig.language = lang;
  saveConfig();

  if (window.i18n && typeof window.i18n.translatePage === 'function') {
    window.i18n.translatePage(lang);
  }

  if (lang === 'fr') {
    langFrBtn.classList.add('active');
    langEnBtn.classList.remove('active');
  } else {
    langFrBtn.classList.remove('active');
    langEnBtn.classList.add('active');
  }

  renderServers();
}

function updateSettingsUI() {
  if (appConfig.fivemPath) {
    fivemPathInput.value = appConfig.fivemPath;
    pathWarning.classList.add('hidden');
  } else {
    fivemPathInput.value = '';
    pathWarning.classList.remove('hidden');
  }

  defaultBuildInput.value = appConfig.defaultGamebuild || '';

  if (appConfig.gtavPath) {
    gtavPathInput.value = appConfig.gtavPath;
    gtavPathWarning.classList.add('hidden');
  } else {
    gtavPathInput.value = '';
    gtavPathWarning.classList.remove('hidden');
  }
}

async function handleDetectPath() {
  const detectedPath = await window.electronAPI.detectFiveMPath();
  if (detectedPath) {
    appConfig.fivemPath = detectedPath;
    await saveConfig();
    updateSettingsUI();
    showToast('toastPathSaved', 'success');
  } else {
    showToast('toastErrorInvalidPath', 'error');
    pathWarning.classList.remove('hidden');
  }
}

async function handleBrowsePath() {
  const selectedPath = await window.electronAPI.selectFiveMPath();
  if (selectedPath) {
    appConfig.fivemPath = selectedPath;
    await saveConfig();
    updateSettingsUI();
    showToast('toastPathSaved', 'success');
  }
}

async function handleClearCache() {
  if (!appConfig.fivemPath) {
    showToast('toastErrorInvalidPath', 'error');
    return;
  }

  btnClearCache.disabled = true;
  const originalHtml = btnClearCache.innerHTML;
  
  const cleanText = appConfig.language === 'fr' ? 'Nettoyage...' : 'Cleaning...';
  btnClearCache.innerHTML = `
    <svg class="nav-icon animate-spin" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path></svg>
    <span>${cleanText}</span>
  `;

  await new Promise(r => setTimeout(r, 600));

  const result = await window.electronAPI.clearFiveMCache(appConfig.fivemPath);

  btnClearCache.disabled = false;
  btnClearCache.innerHTML = originalHtml;

  if (result.success) {
    if (result.message === 'already_clean') {
      showToast('toastCacheAlreadyClean', 'info');
    } else {
      showToast('toastCacheSuccess', 'success');
    }
  } else {
    showToast('toastCacheError', 'error');
  }
}

function renderServers() {
  serversGrid.innerHTML = '';
  
  const serverList = appConfig.servers || [];

  if (serverList.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  const dict = window.i18n.translations[appConfig.language] || window.i18n.translations['en'];

  serverList.forEach(server => {
    const card = document.createElement('div');
    card.className = 'server-card';
    
    const hasBuild = server.gamebuild && server.gamebuild !== 'default' && server.gamebuild.trim() !== '';
    const buildBadge = hasBuild ? `<span class="gamebuild-badge">b${server.gamebuild}</span>` : '';
    const descText = server.description ? server.description : '';

    card.innerHTML = `
      <div class="card-top">
        <h3 class="server-name" title="${server.name}">${server.name}</h3>
        ${buildBadge}
      </div>
      <div class="server-address">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
        <span>${server.address}</span>
      </div>
      <p class="server-desc">${descText}</p>
      <div class="card-actions">
        <div class="action-left">
          <button class="icon-btn btn-edit" data-id="${server.id}" title="${dict.serverCardEdit}">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          <button class="icon-btn icon-btn-delete btn-delete" data-id="${server.id}" title="${dict.serverCardDelete}">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
        <button class="btn btn-primary btn-card-play" data-id="${server.id}">
          <svg width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
          <span>${dict.serverCardPlay}</span>
        </button>
      </div>
    `;

    card.querySelector('.btn-edit').addEventListener('click', (e) => {
      e.stopPropagation();
      openServerModal(server);
    });

    card.querySelector('.btn-delete').addEventListener('click', (e) => {
      e.stopPropagation();
      handleDeleteServer(server.id);
    });

    card.querySelector('.btn-card-play').addEventListener('click', (e) => {
      e.stopPropagation();
      launchServer(server);
    });

    serversGrid.appendChild(card);
  });
}

function openServerModal(server = null) {
  serverModal.classList.remove('hidden');
  const dict = window.i18n.translations[appConfig.language] || window.i18n.translations['en'];
  
  if (server) {
    modalTitle.innerText = dict.modalEditTitle;
    serverIdInput.value = server.id;
    serverNameInput.value = server.name;
    serverAddressInput.value = server.address;
    serverBuildInput.value = server.gamebuild || '';
    serverDescInput.value = server.description || '';
  } else {
    modalTitle.innerText = dict.modalAddTitle;
    serverIdInput.value = '';
    serverForm.reset();
    serverBuildInput.value = 'default';
  }
}

function closeServerModal() {
  serverModal.classList.add('hidden');
}

async function handleServerFormSubmit(e) {
  e.preventDefault();
  
  const id = serverIdInput.value;
  const name = serverNameInput.value.trim();
  const address = serverAddressInput.value.trim();
  const gamebuild = serverBuildInput.value.trim();
  const description = serverDescInput.value.trim();

  if (!name || !address) {
    showToast('toastErrorEmptyFields', 'error');
    return;
  }

  if (id) {
    const index = appConfig.servers.findIndex(s => s.id === id);
    if (index !== -1) {
      appConfig.servers[index] = { id, name, address, gamebuild, description };
    }
  } else {
    const newServer = {
      id: Date.now().toString(),
      name,
      address,
      gamebuild,
      description
    };
    appConfig.servers.push(newServer);
  }

  await saveConfig();
  closeServerModal();
  renderServers();
  showToast('toastConfigSaved', 'success');
}

async function handleDeleteServer(id) {
  const dict = window.i18n.translations[appConfig.language] || window.i18n.translations['en'];
  const confirmed = await showConfirmModal(dict.confirmDelete);
  if (confirmed) {
    appConfig.servers = appConfig.servers.filter(s => s.id !== id);
    await saveConfig();
    renderServers();
    showToast('toastConfigSaved', 'success');
  }
}

async function launchServer(server) {
  if (!appConfig.fivemPath) {
    showToast('toastErrorInvalidPath', 'error');
    switchPage('settings');
    return;
  }

  let gamebuild = server.gamebuild;
  if (!gamebuild || gamebuild === 'default' || gamebuild.trim() === '') {
    gamebuild = appConfig.defaultGamebuild;
  }

  showToast('toastLaunching', 'info');

  await window.electronAPI.launchGame({
    fivemPath: appConfig.fivemPath,
    serverAddress: server.address,
    gamebuild: gamebuild
  });
}

async function handleQuickLaunch() {
  const address = quickAddressInput.value.trim();
  if (!address) {
    showToast('toastErrorEmptyFields', 'error');
    return;
  }

  if (!appConfig.fivemPath) {
    showToast('toastErrorInvalidPath', 'error');
    switchPage('settings');
    return;
  }

  const gamebuild = quickBuildInput.value.trim();
  
  showToast('toastLaunching', 'info');

  await window.electronAPI.launchGame({
    fivemPath: appConfig.fivemPath,
    serverAddress: address,
    gamebuild: !gamebuild ? appConfig.defaultGamebuild : gamebuild
  });
}

async function saveConfig() {
  await window.electronAPI.saveConfig(appConfig);
}

async function handleDetectGTAV() {
  const detected = await window.electronAPI.detectGTAVPath();
  if (detected) {
    appConfig.gtavPath = detected;
    await saveConfig();
    updateSettingsUI();
    showToast('toastGTAVPathSaved', 'success');
  } else {
    showToast('toastGTAVNotFound', 'warning');
    gtavPathWarning.classList.remove('hidden');
  }
}

async function handleBrowseGTAV() {
  const result = await window.electronAPI.selectGTAVPath();
  if (!result) return;
  if (result.error) {
    showToast('toastGTAVInvalidPath', 'error');
    return;
  }
  appConfig.gtavPath = result;
  await saveConfig();
  updateSettingsUI();
  showToast('toastGTAVPathSaved', 'success');
}

async function handleCleanGTAV() {
  if (!appConfig.gtavPath) {
    showToast('toastGTAVInvalidPath', 'error');
    return;
  }

  const dict = window.i18n.translations[appConfig.language] || window.i18n.translations['en'];
  const msg = appConfig.language === 'fr'
    ? 'Cette action va supprimer définitivement vos mods, ENB, ReShade et autres fichiers tiers de GTA V. Continuer ?'
    : 'This will permanently delete your mods, ENB, ReShade and other third-party files from GTA V. Continue?';
  
  const confirmed = await showConfirmModal(msg);
  if (!confirmed) return;

  btnCleanGTAV.disabled = true;
  const originalHtml = btnCleanGTAV.innerHTML;
  const loadingText = appConfig.language === 'fr' ? 'Nettoyage...' : 'Cleaning...';
  btnCleanGTAV.innerHTML = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path></svg><span>${loadingText}</span>`;

  const result = await window.electronAPI.cleanGTAV(appConfig.gtavPath);

  btnCleanGTAV.disabled = false;
  btnCleanGTAV.innerHTML = originalHtml;

  if (!result.success) {
    if (result.error === 'game_running') {
      showToast('toastCleanRunning', 'error');
    } else {
      showToast('toastCleanError', 'error');
    }
    gtavCleanResult.classList.add('hidden');
    return;
  }

  if (result.count === 0) {
    showToast('toastCleanNothingFound', 'info');
    gtavCleanResult.classList.add('hidden');
    return;
  }

  showToast('toastCleanSuccess', 'success');
  gtavCleanResult.classList.remove('hidden');
  gtavCleanResult.innerHTML = `<strong>${dict.cleanResultPrefix} ${result.count} élément(s)</strong>${result.deletedItems.join('<br>')}`;
}

function showToast(msgKey, type = 'info') {
  const dict = window.i18n.translations[appConfig.language] || window.i18n.translations['en'];
  const text = dict[msgKey] || msgKey;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  let iconSvg = '';
  if (type === 'success') {
    iconSvg = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
  } else if (type === 'error') {
    iconSvg = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;
  } else if (type === 'warning') {
    iconSvg = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
  } else {
    iconSvg = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
  }

  toast.innerHTML = `
    <span class="toast-icon">${iconSvg}</span>
    <span class="toast-message">${text}</span>
  `;

  toastContainer.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('removing');
    toast.addEventListener('transitionend', () => {
      toast.remove();
    });
  }, 4000);
}

function showConfirmModal(message) {
  return new Promise((resolve) => {
    const modal = document.getElementById('confirm-modal');
    const msgEl = document.getElementById('confirm-message');
    const btnClose = document.getElementById('btn-close-confirm');
    const btnCancel = document.getElementById('btn-confirm-cancel');
    const btnOk = document.getElementById('btn-confirm-ok');

    const currentLang = (appConfig && appConfig.language) ? appConfig.language : 'fr';
    const dict = window.i18n.translations[currentLang] || window.i18n.translations['fr'];
    document.getElementById('confirm-title').innerText = dict.confirmTitle || 'Confirmation';
    btnCancel.innerText = dict.modalBtnCancel || 'Annuler';
    btnOk.innerText = dict.modalBtnConfirm || 'Confirmer';

    msgEl.innerText = message;
    modal.classList.remove('hidden');

    const cleanup = (result) => {
      modal.classList.add('hidden');
      btnClose.removeEventListener('click', onCancel);
      btnCancel.removeEventListener('click', onCancel);
      btnOk.removeEventListener('click', onOk);
      resolve(result);
    };

    const onCancel = () => cleanup(false);
    const onOk = () => cleanup(true);

    btnClose.addEventListener('click', onCancel);
    btnCancel.addEventListener('click', onCancel);
    btnOk.addEventListener('click', onOk);
  });
}

async function handleCheckUpdate() {
  if (btnCheckUpdate) btnCheckUpdate.disabled = true;
  showToast(appConfig.language === 'fr' ? 'Vérification des mises à jour...' : 'Checking for updates...', 'info');

  try {
    const res = await window.electronAPI.checkUpdates();
    if (res && res.hasUpdate) {
      const msg = appConfig.language === 'fr'
        ? `Une nouvelle version (${res.latestVersion}) est disponible ! Télécharger et installer la mise à jour maintenant ?`
        : `A new version (${res.latestVersion}) is available! Download and install update now?`;
      const confirmed = await showConfirmModal(msg);
      if (confirmed) {
        showToast(appConfig.language === 'fr' ? 'Téléchargement de la mise à jour...' : 'Downloading update...', 'info');
        window.electronAPI.startUpdateDownload();
      }
    } else {
      showToast('toastNoUpdate', 'success');
    }
  } catch (e) {
    showToast('toastNoUpdate', 'info');
  } finally {
    if (btnCheckUpdate) btnCheckUpdate.disabled = false;
  }
}
