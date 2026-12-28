// Local estimates only. No location permission, IP lookup or external requests.
// ECB reference rates per euro, 2026-12-28. See README for the update source.
(() => {
  const markets = {
    US: ['USD', 1.0677],
    JP: ['JPY', 173.58],
    CZ: ['CZK', 24.518],
    DK: ['DKK', 7.4747],
    GB: ['GBP', 0.83538],
    HU: ['HUF', 365.85],
    PL: ['PLN', 4.4430],
    RO: ['RON', 5.3487],
    SE: ['SEK', 11.2335],
    CH: ['CHF', 0.9237],
    IS: ['ISK', 135.60],
    NO: ['NOK', 10.6288],
    TR: ['TRY', 55.1446],
    AU: ['AUD', 1.6424],
    BR: ['BRL', 6.0621],
    CA: ['CAD', 1.5321],
    CN: ['CNY', 7.1355],
    HK: ['HKD', 8.3699],
    ID: ['IDR', 19696.93],
    IL: ['ILS', 3.55],
    IN: ['INR', 99.8255],
    KR: ['KRW', 1430.08],
    MX: ['MXN', 21.3089],
    MY: ['MYR', 4.4496],
    NZ: ['NZD', 1.9853],
    PH: ['PHP', 68.815],
    SG: ['SGD', 1.3892],
    TH: ['THB', 36.345],
    ZA: ['ZAR', 19.0743],
  };

  // IANA zone.tab plus legacy browser names. A French or English language
  // preference alone doesn't tell us where the visitor is.
  const zones = {
    US: 'America/Adak America/Anchorage America/Boise America/Chicago America/Denver America/Detroit America/Indiana/Indianapolis America/Indiana/Knox America/Indiana/Marengo America/Indiana/Petersburg America/Indiana/Tell_City America/Indiana/Vevay America/Indiana/Vincennes America/Indiana/Winamac America/Indianapolis America/Juneau America/Kentucky/Louisville America/Kentucky/Monticello America/Los_Angeles America/Louisville America/Menominee America/Metlakatla America/New_York America/Nome America/North_Dakota/Beulah America/North_Dakota/Center America/North_Dakota/New_Salem America/Phoenix America/Sitka America/Yakutat Pacific/Honolulu US/Central US/Eastern US/Mountain US/Pacific',
    JP: 'Asia/Tokyo',
    CZ: 'Europe/Prague',
    DK: 'Europe/Copenhagen',
    GB: 'Europe/London',
    HU: 'Europe/Budapest',
    PL: 'Europe/Warsaw',
    RO: 'Europe/Bucharest',
    SE: 'Europe/Stockholm',
    CH: 'Europe/Zurich',
    IS: 'Atlantic/Reykjavik',
    NO: 'Europe/Oslo',
    TR: 'Europe/Istanbul',
    AU: 'Antarctica/Macquarie Australia/Adelaide Australia/Brisbane Australia/Broken_Hill Australia/Darwin Australia/Eucla Australia/Hobart Australia/Lindeman Australia/Lord_Howe Australia/Melbourne Australia/Perth Australia/Sydney',
    BR: 'America/Araguaina America/Bahia America/Belem America/Boa_Vista America/Campo_Grande America/Cuiaba America/Eirunepe America/Fortaleza America/Maceio America/Manaus America/Noronha America/Porto_Velho America/Recife America/Rio_Branco America/Santarem America/Sao_Paulo',
    CA: 'America/Atikokan America/Blanc-Sablon America/Cambridge_Bay America/Coral_Harbour America/Creston America/Dawson America/Dawson_Creek America/Edmonton America/Fort_Nelson America/Glace_Bay America/Goose_Bay America/Halifax America/Inuvik America/Iqaluit America/Moncton America/Montreal America/Rankin_Inlet America/Regina America/Resolute America/St_Johns America/Swift_Current America/Toronto America/Vancouver America/Whitehorse America/Winnipeg America/Yellowknife',
    CN: 'Asia/Shanghai Asia/Urumqi',
    HK: 'Asia/Hong_Kong',
    ID: 'Asia/Jakarta Asia/Jayapura Asia/Makassar Asia/Pontianak',
    IL: 'Asia/Jerusalem Asia/Tel_Aviv',
    IN: 'Asia/Calcutta Asia/Kolkata',
    KR: 'Asia/Seoul',
    MX: 'America/Bahia_Banderas America/Cancun America/Chihuahua America/Ciudad_Juarez America/Hermosillo America/Matamoros America/Mazatlan America/Merida America/Mexico_City America/Monterrey America/Ojinaga America/Tijuana',
    MY: 'Asia/Kuala_Lumpur Asia/Kuching',
    NZ: 'Pacific/Auckland Pacific/Chatham',
    PH: 'Asia/Manila',
    SG: 'Asia/Singapore',
    TH: 'Asia/Bangkok',
    ZA: 'Africa/Johannesburg',
  };
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const region = !timeZone || /^(Etc\/)?(UTC|GMT)$/.test(timeZone)
    ? new Intl.Locale(navigator.language).region
    : Object.keys(zones).find(key => zones[key].split(' ').includes(timeZone));
  const market = markets[region];
  if (!market) return; // Keep the published euro price.

  const [currency, rate] = market;
  const locale = `${document.documentElement.lang}-${region}`;
  const format = new Intl.NumberFormat(locale, { style: 'currency', currency });
  const price = format.format(9.99 * rate);
  for (const element of document.querySelectorAll('[data-price]')) {
    element.textContent = `≈ ${price}`;
  }
  const amount = document.querySelector('.amount');
  amount.style.setProperty('--characters', amount.textContent.length);
})();
