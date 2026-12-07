export type LanguageCode = 'en' | 'rw' | 'fr';

export interface TranslationBundle {
  nav: {
    home: string;
    about: string;
    contact: string;
    announcements: string;
    dashboard: string;
    openDashboard: string;
  };
  hero: {
    enterPortal: string;
    quickGuide: string;
    ourServices: string;
    slideLabel: string;
  };
  home: {
    quickCheckTitle: string;
    quickCheckDesc: string;
    textureLabel: string;
    phLabel: string;
    moistureLabel: string;
    topMatchLabel: string;
    analyzeFullBtn: string;
    servicesHeading: string;
    servicesSub: string;
    guideHeading: string;
    guideSub: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    presetsTitle: string;
    meteoTitle: string;
    meteoSubtitle: string;
    sensorTitle: string;
    sensorSubtitle: string;
    resultsTitle: string;
    savedPlotsTitle: string;
    savePlotBtn: string;
    exportCsvBtn: string;
    resetBtn: string;
    optimalCropBadge: string;
    expectedYield: string;
    maturity: string;
    waterDemand: string;
    amendmentsTitle: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationBundle> = {
  en: {
    nav: {
      home: 'Home',
      about: 'About Us',
      contact: 'Contact',
      announcements: 'Announcements',
      dashboard: 'Dashboard',
      openDashboard: 'Open Dashboard',
    },
    hero: {
      enterPortal: 'ENTER PORTAL',
      quickGuide: 'QUICK GUIDE',
      ourServices: 'OUR SERVICES',
      slideLabel: 'Select Field View',
    },
    home: {
      quickCheckTitle: 'Instant Soil-to-Crop Check',
      quickCheckDesc:
        'Test how soil texture, pH acidity, and moisture immediately reshape which crops fit your land.',
      textureLabel: 'Soil Texture',
      phLabel: 'Soil pH',
      moistureLabel: 'Moisture',
      topMatchLabel: 'Best Suited Crops',
      analyzeFullBtn: 'Open Full Soil Analyzer',
      servicesHeading: 'How Soil-First Crop Prediction Works',
      servicesSub:
        'Combining Meteo Rwanda weather forecasts with All-in-One Soil Sensor readings across every planting season.',
      guideHeading: '4-Step Field Soil Testing Guide',
      guideSub: 'Simple field workflow farmers can follow before buying seeds or fertilizer.',
    },
    dashboard: {
      title: 'Meteo Rwanda & All-in-One Soil Sensor Workspace',
      subtitle:
        'Weather forecasts are pulled from your selected Meteo Rwanda station while soil nutrients, pH, and moisture come directly from your All-in-One Soil Sensor.',
      presetsTitle: 'Load Sample Soil Sensor Capture',
      meteoTitle: 'Meteo Rwanda Weather Forecast',
      meteoSubtitle: 'Select your Rwanda district station to sync seasonal rainfall & temperature.',
      sensorTitle: 'All-in-One Soil Sensor Readings',
      sensorSubtitle: 'Direct probe measurements: pH, N-P-K nutrients, moisture, and organic matter.',
      resultsTitle: 'Recommended Crops Ranked by Soil Fit',
      savedPlotsTitle: 'Saved Farm Plots',
      savePlotBtn: 'Save Plot Analysis',
      exportCsvBtn: 'Export CSV Report',
      resetBtn: 'Reset Values',
      optimalCropBadge: 'Best Soil Match',
      expectedYield: 'Expected Yield',
      maturity: 'Season Length',
      waterDemand: 'Water Need',
      amendmentsTitle: 'Soil Correction & Fertilizer Guidance',
    },
  },
  rw: {
    nav: {
      home: 'Ahabanza',
      about: 'Twebwe',
      contact: 'Twandikire',
      announcements: 'Amatangazo',
      dashboard: 'Isesengura',
      openDashboard: 'Fungura Isesengura',
    },
    hero: {
      enterPortal: 'INJIRA MURI SISITEMU',
      quickGuide: 'AMABWIRIZA YOROSHYE',
      ourServices: 'SERIVISI ZACU',
      slideLabel: 'Hitamo Ishusho',
    },
    home: {
      quickCheckTitle: 'Isuzuma Ryihuse ry’Ubutaka n’Igihingwa',
      quickCheckDesc:
        'Reba uko ubwoko bw’ubutaka, urwego rwa pH, n’ubuhehere bigena ibihingwa bikwiriye umurima wawe.',
      textureLabel: 'Ubwoko bw’Ubutaka',
      phLabel: 'pH y’Ubutaka',
      moistureLabel: 'Ubuhehere',
      topMatchLabel: 'Ibihingwa Bikwiriye Cyane',
      analyzeFullBtn: 'Fungura Isesengura Ryuzuye',
      servicesHeading: 'Uko Sisitemu Ihitamo Igihingwa Gikwiye',
      servicesSub:
        'Guhuza iteganyagihe rya Meteo Rwanda n’ibipimo by’ubutaka bivuye kuri All-in-One Soil Sensor.',
      guideHeading: 'Intambwe 4 zo Gupima Ubutaka mu Murima',
      guideSub: 'Uburyo bworoshye umuhinzi akoresha mbere yo gutera imbuto.',
    },
    dashboard: {
      title: 'Iteganyagihe rya Meteo Rwanda & All-in-One Soil Sensor',
      subtitle:
        'Amakuru y’iteganyagihe areberwa kuri sitasiyo ya Meteo Rwanda, naho ibipimo by’ubutaka (pH, NPK, ubuhehere) bikava kuri All-in-One Soil Sensor.',
      presetsTitle: 'Hitamo Urugero rw’Ibipimo bya Sensor',
      meteoTitle: 'Iteganyagihe rya Meteo Rwanda',
      meteoSubtitle: 'Hitamo akarere kawe kugira ngo uhuze imvura n’ubushyuhe bw’igihembwe.',
      sensorTitle: 'Ibipimo bya All-in-One Soil Sensor',
      sensorSubtitle: 'Ibipimo by’ubutaka bivuye ku gakoresho ka sensor: pH, NPK, ubuhehere n’ifumbire.',
      resultsTitle: 'Ibihingwa Bitangwa Hashingiwe ku Butaka',
      savedPlotsTitle: 'Imirima Yabitswe',
      savePlotBtn: 'Bika Isuzuma',
      exportCsvBtn: 'Kuramo Raporo (CSV)',
      resetBtn: 'Subiza ku Bwambere',
      optimalCropBadge: 'Igihingwa Gihuje Cyane',
      expectedYield: 'Umusaruro Utegerejwe',
      maturity: 'Igihe cyo Kwera',
      waterDemand: 'Amazi Akenewe',
      amendmentsTitle: 'Inama zo Gukosora Ubutaka n’Ifumbire',
    },
  },
  fr: {
    nav: {
      home: 'Accueil',
      about: 'À Propos',
      contact: 'Contact',
      announcements: 'Annonces',
      dashboard: 'Tableau de Bord',
      openDashboard: 'Ouvrir l’Analyse',
    },
    hero: {
      enterPortal: 'ENTRER AU PORTAIL',
      quickGuide: 'GUIDE RAPIDE',
      ourServices: 'NOS SERVICES',
      slideLabel: 'Vue Terrain',
    },
    home: {
      quickCheckTitle: 'Test Rapide Sol & Culture',
      quickCheckDesc:
        'Visualisez immédiatement comment la texture, le pH et l’humidité déterminent les cultures adaptées à votre parcelle.',
      textureLabel: 'Texture du Sol',
      phLabel: 'pH du Sol',
      moistureLabel: 'Humidité',
      topMatchLabel: 'Cultures Recommandées',
      analyzeFullBtn: 'Ouvrir l’Analyseur Complet',
      servicesHeading: 'Comment Fonctionne la Prédiction Culturale',
      servicesSub:
        'Coupler les prévisions Meteo Rwanda aux mesures directes du capteur All-in-One Soil Sensor.',
      guideHeading: 'Guide de Prélèvement en 4 Étapes',
      guideSub: 'Méthode simple à suivre au champ avant l’achat des semences.',
    },
    dashboard: {
      title: 'Prévisions Meteo Rwanda & Capteur All-in-One Soil Sensor',
      subtitle:
        'Les données climatiques proviennent de la station Meteo Rwanda sélectionnée et les paramètres du sol du capteur All-in-One Soil Sensor.',
      presetsTitle: 'Charger une Capture de Capteur',
      meteoTitle: 'Prévisions Meteo Rwanda',
      meteoSubtitle: 'Sélectionnez votre district pour synchroniser température et pluviométrie.',
      sensorTitle: 'Données All-in-One Soil Sensor',
      sensorSubtitle: 'Mesures directes de la sonde : pH, NPK, humidité et matière organique.',
      resultsTitle: 'Cultures Classées par Compatibilité',
      savedPlotsTitle: 'Parcelles Enregistrées',
      savePlotBtn: 'Enregistrer la Parcelle',
      exportCsvBtn: 'Exporter Rapport CSV',
      resetBtn: 'Réinitialiser',
      optimalCropBadge: 'Meilleure Adaptation',
      expectedYield: 'Rendement Estimé',
      maturity: 'Cycle Cultural',
      waterDemand: 'Besoin en Eau',
      amendmentsTitle: 'Conseils de Chaulage & Fertilisation',
    },
  },
};
