const translations = {
  fr: {
    navDashboard: "Mes Serveurs",
    navQuickConnect: "Connexion Rapide",
    navSettings: "Paramètres",
    
    tooltipMinimize: "Réduire",
    tooltipMaximize: "Agrandir",
    tooltipClose: "Fermer",

    dashboardTitle: "Mes Serveurs",
    dashboardSubtitle: "Enregistrez vos serveurs préférés et connectez-vous en un clic.",
    addServerBtn: "Ajouter un Serveur",
    noServersMessage: "Aucun serveur enregistré. Cliquez sur 'Ajouter un Serveur' pour commencer !",
    serverCardPlay: "Rejoindre",
    serverCardEdit: "Modifier",
    serverCardDelete: "Supprimer",

    quickTitle: "Connexion Rapide",
    quickSubtitle: "Connectez-vous directement à un serveur à l'aide de son adresse IP ou de son code Cfx.",
    quickInputLabel: "Adresse IP / Code Cfx.re",
    quickInputPlaceholder: "Ex: 192.168.1.50:30120 ou cfx.re/join/abcde1",
    quickBuildLabel: "Version de Gamebuild à forcer (Optionnel)",
    quickLaunchBtn: "Se Connecter",

    settingsTitle: "Paramètres du Launcher",
    settingsSubtitle: "Configurez l'emplacement de votre jeu, les builds par défaut et gérez vos données de cache.",
    
    labelLanguage: "Langue de l'interface",
    descLanguage: "Choisissez la langue d'affichage du launcher.",
    
    labelFivemPath: "Chemin d'installation de FiveM.exe",
    descFivemPath: "Nécessaire pour démarrer FiveM automatiquement. Le launcher tente de le localiser au premier démarrage.",
    btnDetect: "Auto-Détecter",
    btnBrowse: "Parcourir",
    pathNotFound: "Non détecté. Veuillez le définir manuellement.",
    
    labelDefaultBuild: "Gamebuild par Défaut",
    descDefaultBuild: "La version de GTA V appliquée par défaut si le serveur n'en spécifie pas (ex: b3095).",
    buildDefault: "Par défaut (Recommandé)",
    placeholderGamebuild: "Ex: 2699 ou 3095 (Optionnel)",
    
    labelCache: "Vider le Cache FiveM",
    descCache: "Supprime les dossiers de cache temporaires de FiveM (cache, server-cache, server-cache-priv). Résout la plupart des erreurs de chargement de mods.",
    btnClearCache: "Nettoyer le Cache",

    labelUpdate: "Mises à jour automatiques",
    descUpdate: "Vérifie automatiquement si une nouvelle version est disponible sur GitHub Releases.",
    btnCheckUpdate: "Vérifier les mises à jour",

    dividerGTAV: "Nettoyeur GTA V",
    labelGTAVPath: "Dossier d'installation de GTA V",
    descGTAVPath: "Nécessaire pour utiliser l'outil de nettoyage. Le dossier doit contenir GTA5.exe.",
    gtavPathNotFound: "Non détecté. Veuillez sélectionner manuellement le dossier de GTA V.",
    labelCleanGTAV: "Nettoyeur GTA V (Remove Tool)",
    descCleanGTAV: "Supprime les mods, ENB, ReShade, ScriptHook, trainers et autres fichiers tiers. Remet GTA V dans son état d'origine.",
    btnCleanGTAV: "Nettoyer GTA V",
    toastGTAVPathSaved: "Dossier GTA V enregistré !",
    toastGTAVNotFound: "GTA V non détecté. Veuillez le définir manuellement.",
    toastGTAVInvalidPath: "Dossier GTA V invalide. Vérifiez qu'il contient GTA5.exe.",
    toastCleanRunning: "GTA V est en cours d'exécution. Fermez-le d'abord.",
    toastCleanSuccess: "GTA V nettoyé avec succès !",
    toastCleanNothingFound: "Aucun mod ou fichier tiers détecté. GTA V est déjà propre.",
    toastCleanError: "Erreur lors du nettoyage. Vérifiez que GTA V est fermé.",
    cleanResultPrefix: "Supprimé :",
    
    modalAddTitle: "Ajouter un Serveur",
    modalEditTitle: "Modifier le Serveur",
    modalLabelName: "Nom du Serveur",
    modalLabelAddress: "Adresse de Connexion (IP:Port ou Code Cfx)",
    modalLabelBuild: "Gamebuild Spécifique (Optionnel)",
    modalLabelDesc: "Notes / Description",
    modalBtnSave: "Enregistrer",
    modalBtnCancel: "Annuler",
    modalBtnConfirm: "Confirmer",
    confirmTitle: "Confirmation",
    confirmDelete: "Voulez-vous vraiment supprimer ce serveur ?",

    toastConfigSaved: "Paramètres enregistrés avec succès !",
    toastCacheCleaning: "Nettoyage du cache en cours...",
    toastCacheSuccess: "Cache FiveM vidé avec succès !",
    toastCacheAlreadyClean: "Le cache est déjà propre !",
    toastCacheError: "Erreur: Assurez-vous que FiveM est fermé et réessayez.",
    toastLaunching: "Lancement de FiveM... Bon jeu !",
    toastPathSaved: "Chemin de FiveM enregistré !",
    toastErrorInvalidPath: "Chemin de FiveM.exe invalide. Veuillez le configurer dans les paramètres.",
    toastErrorEmptyFields: "Veuillez renseigner le nom et l'adresse du serveur.",
    toastNoUpdate: "Vous utilisez déjà la dernière version de FiveLaunch !",
    toastUpdateAvailable: "Mise à jour disponible !"
  },
  en: {
    navDashboard: "My Servers",
    navQuickConnect: "Quick Connect",
    navSettings: "Settings",

    tooltipMinimize: "Minimize",
    tooltipMaximize: "Maximize",
    tooltipClose: "Close",

    dashboardTitle: "My Saved Servers",
    dashboardSubtitle: "Save your favorite servers and connect in a single click.",
    addServerBtn: "Add Server",
    noServersMessage: "No servers added yet. Click 'Add Server' to get started!",
    serverCardPlay: "Join",
    serverCardEdit: "Edit",
    serverCardDelete: "Delete",

    quickTitle: "Quick Connect",
    quickSubtitle: "Connect directly to a server using its IP address or Cfx.re join code.",
    quickInputLabel: "IP Address / Cfx.re Join Code",
    quickInputPlaceholder: "E.g., 192.168.1.50:30120 or cfx.re/join/abcde1",
    quickBuildLabel: "Enforce Gamebuild Version (Optional)",
    quickLaunchBtn: "Connect Now",

    settingsTitle: "Launcher Settings",
    settingsSubtitle: "Configure game directories, default builds, and manage cache data.",
    
    labelLanguage: "Interface Language",
    descLanguage: "Choose the launcher display language.",
    
    labelFivemPath: "FiveM.exe Executable Path",
    descFivemPath: "Required to start the game automatically. The launcher tries to auto-detect this.",
    btnDetect: "Auto Detect",
    btnBrowse: "Browse",
    pathNotFound: "Not found. Please set manually.",
    
    labelDefaultBuild: "Default Gamebuild",
    descDefaultBuild: "The GTA V build version enforced if the server configuration does not specify one (e.g. b3095).",
    buildDefault: "Default (Recommended)",
    placeholderGamebuild: "E.g., 2699 or 3095 (Optional)",
    
    labelCache: "Clear FiveM Cache",
    descCache: "Deletes FiveM's temporary cache folders (cache, server-cache, server-cache-priv). Solves most asset errors.",
    btnClearCache: "Clear Cache",

    labelUpdate: "Automatic Updates",
    descUpdate: "Automatically checks for newer releases published on GitHub.",
    btnCheckUpdate: "Check for Updates",

    dividerGTAV: "GTA V Cleaner",
    labelGTAVPath: "GTA V Installation Folder",
    descGTAVPath: "Required to use the GTA V cleaning tool. The folder must contain GTA5.exe.",
    gtavPathNotFound: "Not detected. Please manually select your GTA V folder.",
    labelCleanGTAV: "GTA V Cleaner (Remove Tool)",
    descCleanGTAV: "Removes mods, ENB, ReShade, ScriptHook, trainers and other third-party files. Restores GTA V to its original state.",
    btnCleanGTAV: "Clean GTA V",
    toastGTAVPathSaved: "GTA V folder saved!",
    toastGTAVNotFound: "GTA V not detected. Please set it manually.",
    toastGTAVInvalidPath: "Invalid GTA V folder. Make sure it contains GTA5.exe.",
    toastCleanRunning: "GTA V is running. Close it first.",
    toastCleanSuccess: "GTA V cleaned successfully!",
    toastCleanNothingFound: "No mods or third-party files detected. GTA V is already clean.",
    toastCleanError: "Error during cleanup. Make sure GTA V is closed.",
    cleanResultPrefix: "Removed:",

    modalAddTitle: "Add New Server",
    modalEditTitle: "Edit Server Details",
    modalLabelName: "Server Name",
    modalLabelAddress: "Connection Address (IP:Port or Cfx Code)",
    modalLabelBuild: "Specific Gamebuild (Optional)",
    modalLabelDesc: "Notes / Description",
    modalBtnSave: "Save Server",
    modalBtnCancel: "Cancel",
    modalBtnConfirm: "Confirm",
    confirmTitle: "Confirmation",
    confirmDelete: "Are you sure you want to delete this server?",

    toastConfigSaved: "Settings saved successfully!",
    toastCacheCleaning: "Cleaning cache directories...",
    toastCacheSuccess: "FiveM cache cleared successfully!",
    toastCacheAlreadyClean: "Cache is already clean!",
    toastCacheError: "Error: Make sure FiveM is closed and try again.",
    toastLaunching: "Launching FiveM... Have fun!",
    toastPathSaved: "FiveM path updated!",
    toastErrorInvalidPath: "Invalid FiveM.exe path. Please set it in Settings first.",
    toastErrorEmptyFields: "Please enter both server name and address.",
    toastNoUpdate: "You are already using the latest version of FiveLaunch!",
    toastUpdateAvailable: "New update available!"
  }
};

function translatePage(lang) {
  const dictionary = translations[lang] || translations['en'];
  
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const key = element.getAttribute('data-i18n');
    if (dictionary[key]) {
      element.innerText = dictionary[key];
    }
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
    const key = element.getAttribute('data-i18n-placeholder');
    if (dictionary[key]) {
      element.placeholder = dictionary[key];
    }
  });

  document.querySelectorAll('[data-i18n-title]').forEach(element => {
    const key = element.getAttribute('data-i18n-title');
    if (dictionary[key]) {
      element.title = dictionary[key];
    }
  });
}

window.i18n = {
  translations,
  translatePage
};
