/**
 * DEMO (fake) ma'lumotlar. Nomlar Toshkentdagi joylardan olingan, lekin
 * koordinatalar TAXMINIY — haqiqiy bekat joylari emas. O'z bekat va
 * yo'nalishlaringizni API (Swagger) orqali yoki shu faylni tahrirlab kiriting.
 */
export const SEED_STOPS = [
  // Markaz
  { code: 'CHR-01', name: 'Chorsu bozori', lat: 41.3267, lng: 69.2366 },
  { code: 'KUK-02', name: 'Kukaldosh madrasasi', lat: 41.3216, lng: 69.2403 },
  { code: 'PAX-03', name: 'Paxtakor', lat: 41.3155, lng: 69.2485 },
  { code: 'NAV-04', name: 'Alisher Navoiy teatri', lat: 41.3150, lng: 69.2585 },
  { code: 'HAM-05', name: 'Hamid Olimjon', lat: 41.3195, lng: 69.2675 },
  { code: 'MUS-06', name: 'Mustaqillik maydoni', lat: 41.3098, lng: 69.2712 },
  { code: 'AMT-07', name: 'Amir Temur xiyoboni', lat: 41.3116, lng: 69.2795 },
  { code: 'KOS-08', name: 'Kosmonavtlar', lat: 41.3045, lng: 69.2850 },
  { code: 'ABQ-09', name: 'Abdulla Qodiriy', lat: 41.3245, lng: 69.2765 },
  { code: 'MIL-10', name: 'Milliy bog\'', lat: 41.3035, lng: 69.2455 },
  // Janub
  { code: 'OYB-11', name: 'Oybek', lat: 41.2985, lng: 69.2698 },
  { code: 'MIR-12', name: 'Mirobod bozori', lat: 41.2960, lng: 69.2820 },
  { code: 'VOK-13', name: 'Toshkent vokzali', lat: 41.2930, lng: 69.2880 },
  { code: 'QOY-14', name: 'Qo\'yliq bozori', lat: 41.2470, lng: 69.3200 },
  { code: 'SER-15', name: 'Sergeli', lat: 41.2250, lng: 69.2200 },
  // G'arb — Chilonzor
  { code: 'BUN-16', name: 'Bunyodkor', lat: 41.2925, lng: 69.2310 },
  { code: 'NOV-17', name: 'Novza', lat: 41.2845, lng: 69.2205 },
  { code: 'CHI-18', name: 'Chilonzor', lat: 41.2746, lng: 69.2037 },
  { code: 'MUB-19', name: 'Mirzo Ulug\'bek', lat: 41.2700, lng: 69.1940 },
  { code: 'OLM-20', name: 'Olmazor', lat: 41.2600, lng: 69.1960 },
  { code: 'FAR-21', name: 'Farhod bozori', lat: 41.2900, lng: 69.2000 },
  // Shimoli-g'arb
  { code: 'KOK-22', name: 'Ko\'kcha', lat: 41.3300, lng: 69.2200 },
  { code: 'TIN-23', name: 'Tinchlik', lat: 41.3355, lng: 69.2186 },
  { code: 'BER-24', name: 'Beruniy', lat: 41.3443, lng: 69.2056 },
  { code: 'QOR-25', name: 'Qoraqamish', lat: 41.3550, lng: 69.2090 },
  // Shimol — Yunusobod
  { code: 'MIN-26', name: 'Minor masjidi', lat: 41.3275, lng: 69.2860 },
  { code: 'BOD-27', name: 'Bodomzor', lat: 41.3385, lng: 69.2850 },
  { code: 'SHA-28', name: 'Shahriston', lat: 41.3485, lng: 69.2880 },
  { code: 'YUN-29', name: 'Yunusobod', lat: 41.3640, lng: 69.2870 },
  // Sharq
  { code: 'DOS-30', name: 'Do\'stlik', lat: 41.3005, lng: 69.3080 },
  { code: 'BIY-31', name: 'Buyuk Ipak Yo\'li', lat: 41.3255, lng: 69.3365 },
  { code: 'MAS-32', name: 'Mashinasozlar', lat: 41.3335, lng: 69.3225 },
];

export interface SeedRoute {
  code: string;
  name: string;
  avgSpeedKmh: number;
  dwellSeconds: number;
  stopCodes: string[];
  buses: number;
}

export const SEED_ROUTES: SeedRoute[] = [
  {
    code: '1',
    name: 'Chorsu — Toshkent vokzali',
    avgSpeedKmh: 19,
    dwellSeconds: 25,
    stopCodes: ['CHR-01', 'KUK-02', 'PAX-03', 'NAV-04', 'MUS-06', 'AMT-07', 'KOS-08', 'MIR-12', 'VOK-13'],
    buses: 5,
  },
  {
    code: '8',
    name: 'Chilonzor — Minor',
    avgSpeedKmh: 21,
    dwellSeconds: 25,
    stopCodes: ['CHI-18', 'NOV-17', 'BUN-16', 'MIL-10', 'PAX-03', 'NAV-04', 'HAM-05', 'ABQ-09', 'MIN-26'],
    buses: 4,
  },
  {
    code: '15',
    name: 'Sergeli — Yunusobod',
    avgSpeedKmh: 24,
    dwellSeconds: 20,
    stopCodes: ['SER-15', 'QOY-14', 'MIR-12', 'OYB-11', 'MUS-06', 'AMT-07', 'MIN-26', 'BOD-27', 'SHA-28', 'YUN-29'],
    buses: 7,
  },
  {
    code: '93',
    name: 'Yunusobod — Sergeli',
    avgSpeedKmh: 24,
    dwellSeconds: 20,
    stopCodes: ['YUN-29', 'SHA-28', 'BOD-27', 'MIN-26', 'AMT-07', 'OYB-11', 'MIR-12', 'QOY-14', 'SER-15'],
    buses: 6,
  },
  {
    code: '27',
    name: 'Beruniy — Chilonzor',
    avgSpeedKmh: 20,
    dwellSeconds: 30,
    stopCodes: ['BER-24', 'TIN-23', 'KOK-22', 'CHR-01', 'KUK-02', 'PAX-03', 'MIL-10', 'BUN-16', 'NOV-17', 'CHI-18'],
    buses: 4,
  },
  {
    code: '45',
    name: 'Qoraqamish — Yunusobod',
    avgSpeedKmh: 22,
    dwellSeconds: 25,
    stopCodes: ['QOR-25', 'BER-24', 'TIN-23', 'CHR-01', 'HAM-05', 'ABQ-09', 'BOD-27', 'YUN-29'],
    buses: 3,
  },
  {
    code: '51',
    name: 'Amir Temur — Mashinasozlar',
    avgSpeedKmh: 18,
    dwellSeconds: 25,
    stopCodes: ['AMT-07', 'KOS-08', 'DOS-30', 'BIY-31', 'MAS-32', 'ABQ-09'],
    buses: 3,
  },
  {
    code: '67',
    name: 'Mirzo Ulug\'bek — Toshkent vokzali',
    avgSpeedKmh: 20,
    dwellSeconds: 25,
    stopCodes: ['MUB-19', 'OLM-20', 'CHI-18', 'FAR-21', 'BUN-16', 'OYB-11', 'VOK-13'],
    buses: 3,
  },
];

const PLATE_LETTERS = 'ABCDEHKLMNOPSTUXYZ';

/** Noyob fake davlat raqami: "01 A 123 BC" ko'rinishida */
export function makePlate(index: number): string {
  const l = (n: number) => PLATE_LETTERS[n % PLATE_LETTERS.length];
  const digits = String(100 + ((index * 137) % 900)).padStart(3, '0');
  return `01 ${l(index)} ${digits} ${l(index * 7 + 3)}${l(index * 11 + 5)}`;
}
