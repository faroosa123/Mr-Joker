export interface NationalityItem {
  demonymEn: string;
  demonymAr: string;
  code: string;
}

// Complete, alphabetically sorted list of nationalities worldwide (demonyns, NO EMOJIS)
export const ALL_NATIONALITIES: NationalityItem[] = [
  { demonymEn: 'Afghan', demonymAr: 'أفغاني', code: 'AF' },
  { demonymEn: 'Albanian', demonymAr: 'ألباني', code: 'AL' },
  { demonymEn: 'Algerian', demonymAr: 'جزائري', code: 'DZ' },
  { demonymEn: 'American', demonymAr: 'أمريكي', code: 'US' },
  { demonymEn: 'Andorran', demonymAr: 'أندوري', code: 'AD' },
  { demonymEn: 'Angolan', demonymAr: 'أنغولي', code: 'AO' },
  { demonymEn: 'Argentine', demonymAr: 'أرجنتيني', code: 'AR' },
  { demonymEn: 'Armenian', demonymAr: 'أرميني', code: 'AM' },
  { demonymEn: 'Australian', demonymAr: 'أسترالي', code: 'AU' },
  { demonymEn: 'Austrian', demonymAr: 'نمساوي', code: 'AT' },
  { demonymEn: 'Azerbaijani', demonymAr: 'أذربيجاني', code: 'AZ' },
  { demonymEn: 'Bahamian', demonymAr: 'باهامي', code: 'BS' },
  { demonymEn: 'Bahraini', demonymAr: 'بحريني', code: 'BH' },
  { demonymEn: 'Bangladeshi', demonymAr: 'بنغلاديشي', code: 'BD' },
  { demonymEn: 'Barbadian', demonymAr: 'باربادوسي', code: 'BB' },
  { demonymEn: 'Belarusian', demonymAr: 'بيلاروسي', code: 'BY' },
  { demonymEn: 'Belgian', demonymAr: 'بلجيكي', code: 'BE' },
  { demonymEn: 'Belizean', demonymAr: 'بليزي', code: 'BZ' },
  { demonymEn: 'Beninese', demonymAr: 'بنيني', code: 'BJ' },
  { demonymEn: 'Bhutanese', demonymAr: 'بوتاني', code: 'BT' },
  { demonymEn: 'Bolivian', demonymAr: 'بوليفي', code: 'BO' },
  { demonymEn: 'Bosnian', demonymAr: 'بوسني', code: 'BA' },
  { demonymEn: 'Botswanan', demonymAr: 'بوتسواني', code: 'BW' },
  { demonymEn: 'Brazilian', demonymAr: 'برازيلي', code: 'BR' },
  { demonymEn: 'British', demonymAr: 'بريطاني', code: 'GB' },
  { demonymEn: 'Bruneian', demonymAr: 'بروناوي', code: 'BN' },
  { demonymEn: 'Bulgarian', demonymAr: 'بلغاري', code: 'BG' },
  { demonymEn: 'Burkinabe', demonymAr: 'بوركينابي', code: 'BF' },
  { demonymEn: 'Burundian', demonymAr: 'بوروندي', code: 'BI' },
  { demonymEn: 'Cambodian', demonymAr: 'كمبودي', code: 'KH' },
  { demonymEn: 'Cameroonian', demonymAr: 'كاميروني', code: 'CM' },
  { demonymEn: 'Canadian', demonymAr: 'كندي', code: 'CA' },
  { demonymEn: 'Cape Verdean', demonymAr: 'كاب فيردي', code: 'CV' },
  { demonymEn: 'Central African', demonymAr: 'أفريقيا الوسطى', code: 'CF' },
  { demonymEn: 'Chadian', demonymAr: 'تشادي', code: 'TD' },
  { demonymEn: 'Chilean', demonymAr: 'تشيلي', code: 'CL' },
  { demonymEn: 'Chinese', demonymAr: 'صيني', code: 'CN' },
  { demonymEn: 'Colombian', demonymAr: 'كولومبي', code: 'CO' },
  { demonymEn: 'Comoran', demonymAr: 'قمري', code: 'KM' },
  { demonymEn: 'Congolese', demonymAr: 'كونغولي', code: 'CG' },
  { demonymEn: 'Costa Rican', demonymAr: 'كوستاريكي', code: 'CR' },
  { demonymEn: 'Croatian', demonymAr: 'كرواتي', code: 'HR' },
  { demonymEn: 'Cuban', demonymAr: 'كوبي', code: 'CU' },
  { demonymEn: 'Cypriot', demonymAr: 'قبرصي', code: 'CY' },
  { demonymEn: 'Czech', demonymAr: 'تشيكي', code: 'CZ' },
  { demonymEn: 'Danish', demonymAr: 'دنماركي', code: 'DK' },
  { demonymEn: 'Djiboutian', demonymAr: 'جيبوتي', code: 'DJ' },
  { demonymEn: 'Dominican', demonymAr: 'دومينيكاني', code: 'DO' },
  { demonymEn: 'Dutch', demonymAr: 'هولندي', code: 'NL' },
  { demonymEn: 'Ecuadorian', demonymAr: 'إكوادوري', code: 'EC' },
  { demonymEn: 'Egyptian', demonymAr: 'مصري', code: 'EG' },
  { demonymEn: 'Emirati', demonymAr: 'إماراتي', code: 'AE' },
  { demonymEn: 'Equatorial Guinean', demonymAr: 'غيني استوائي', code: 'GQ' },
  { demonymEn: 'Eritrean', demonymAr: 'إريتري', code: 'ER' },
  { demonymEn: 'Estonian', demonymAr: 'إستوني', code: 'EE' },
  { demonymEn: 'Ethiopian', demonymAr: 'إثيوبي', code: 'ET' },
  { demonymEn: 'Fijian', demonymAr: 'فيجي', code: 'FJ' },
  { demonymEn: 'Filipino', demonymAr: 'فلبيني', code: 'PH' },
  { demonymEn: 'Finnish', demonymAr: 'فنلندي', code: 'FI' },
  { demonymEn: 'French', demonymAr: 'فرنسي', code: 'FR' },
  { demonymEn: 'Gabonese', demonymAr: 'غابوني', code: 'GA' },
  { demonymEn: 'Gambian', demonymAr: 'غامبي', code: 'GM' },
  { demonymEn: 'Georgian', demonymAr: 'جورجي', code: 'GE' },
  { demonymEn: 'German', demonymAr: 'ألماني', code: 'DE' },
  { demonymEn: 'Ghanaian', demonymAr: 'غاني', code: 'GH' },
  { demonymEn: 'Greek', demonymAr: 'يوناني', code: 'GR' },
  { demonymEn: 'Grenadian', demonymAr: 'غرينادي', code: 'GD' },
  { demonymEn: 'Guatemalan', demonymAr: 'غواتيمالي', code: 'GT' },
  { demonymEn: 'Guinean', demonymAr: 'غيني', code: 'GN' },
  { demonymEn: 'Guyanese', demonymAr: 'غياني', code: 'GY' },
  { demonymEn: 'Haitian', demonymAr: 'هايتي', code: 'HT' },
  { demonymEn: 'Honduran', demonymAr: 'هندوراسي', code: 'HN' },
  { demonymEn: 'Hungarian', demonymAr: 'مجري', code: 'HU' },
  { demonymEn: 'Icelandic', demonymAr: 'آيسلندي', code: 'IS' },
  { demonymEn: 'Indian', demonymAr: 'هندي', code: 'IN' },
  { demonymEn: 'Indonesian', demonymAr: 'إندونيسي', code: 'ID' },
  { demonymEn: 'Iranian', demonymAr: 'إيراني', code: 'IR' },
  { demonymEn: 'Iraqi', demonymAr: 'عراقي', code: 'IQ' },
  { demonymEn: 'Irish', demonymAr: 'أيرلندي', code: 'IE' },
  { demonymEn: 'Italian', demonymAr: 'إيطالي', code: 'IT' },
  { demonymEn: 'Ivorian', demonymAr: 'إيفواري', code: 'CI' },
  { demonymEn: 'Jamaican', demonymAr: 'جامايكي', code: 'JM' },
  { demonymEn: 'Japanese', demonymAr: 'ياباني', code: 'JP' },
  { demonymEn: 'Jordanian', demonymAr: 'أردني', code: 'JO' },
  { demonymEn: 'Kazakhstani', demonymAr: 'كازاخستاني', code: 'KZ' },
  { demonymEn: 'Kenyan', demonymAr: 'كيني', code: 'KE' },
  { demonymEn: 'Kuwaiti', demonymAr: 'كويتي', code: 'KW' },
  { demonymEn: 'Kyrgyz', demonymAr: 'قيرغيزستاني', code: 'KG' },
  { demonymEn: 'Laotian', demonymAr: 'لاوسي', code: 'LA' },
  { demonymEn: 'Latvian', demonymAr: 'لاتفي', code: 'LV' },
  { demonymEn: 'Lebanese', demonymAr: 'لبناني', code: 'LB' },
  { demonymEn: 'Liberian', demonymAr: 'ليبيري', code: 'LR' },
  { demonymEn: 'Libyan', demonymAr: 'ليبي', code: 'LY' },
  { demonymEn: 'Liechtensteiner', demonymAr: 'ليختنشتايني', code: 'LI' },
  { demonymEn: 'Lithuanian', demonymAr: 'ليتواني', code: 'LT' },
  { demonymEn: 'Luxembourgish', demonymAr: 'لوكسمبورغي', code: 'LU' },
  { demonymEn: 'Macedonian', demonymAr: 'مقدوني', code: 'MK' },
  { demonymEn: 'Malagasy', demonymAr: 'مدغشقري', code: 'MG' },
  { demonymEn: 'Malawian', demonymAr: 'مالاوي', code: 'MW' },
  { demonymEn: 'Malaysian', demonymAr: 'ماليزي', code: 'MY' },
  { demonymEn: 'Maldivian', demonymAr: 'مالديفي', code: 'MV' },
  { demonymEn: 'Malian', demonymAr: 'مالي', code: 'ML' },
  { demonymEn: 'Maltese', demonymAr: 'مالطي', code: 'MT' },
  { demonymEn: 'Mauritanian', demonymAr: 'موريتاني', code: 'MR' },
  { demonymEn: 'Mauritian', demonymAr: 'موريشيوسي', code: 'MU' },
  { demonymEn: 'Mexican', demonymAr: 'مكسيكي', code: 'MX' },
  { demonymEn: 'Moldovan', demonymAr: 'مولدوفي', code: 'MD' },
  { demonymEn: 'Monacan', demonymAr: 'موناكي', code: 'MC' },
  { demonymEn: 'Mongolian', demonymAr: 'منغولي', code: 'MN' },
  { demonymEn: 'Montenegrin', demonymAr: 'مونتينيغري', code: 'ME' },
  { demonymEn: 'Moroccan', demonymAr: 'مغربي', code: 'MA' },
  { demonymEn: 'Mozambican', demonymAr: 'موزمبيقي', code: 'MZ' },
  { demonymEn: 'Namibian', demonymAr: 'ناميبي', code: 'NA' },
  { demonymEn: 'Nepalese', demonymAr: 'نيبالي', code: 'NP' },
  { demonymEn: 'New Zealander', demonymAr: 'نيوزيلندي', code: 'NZ' },
  { demonymEn: 'Nicaraguan', demonymAr: 'نيكاراغوي', code: 'NI' },
  { demonymEn: 'Nigerian', demonymAr: 'نيجيري', code: 'NG' },
  { demonymEn: 'Norwegian', demonymAr: 'نرويجي', code: 'NO' },
  { demonymEn: 'Omani', demonymAr: 'عماني', code: 'OM' },
  { demonymEn: 'Pakistani', demonymAr: 'باكستاني', code: 'PK' },
  { demonymEn: 'Palestinian', demonymAr: 'فلسطيني', code: 'PS' },
  { demonymEn: 'Panamanian', demonymAr: 'بنمي', code: 'PA' },
  { demonymEn: 'Paraguayan', demonymAr: 'باراغواياني', code: 'PY' },
  { demonymEn: 'Peruvian', demonymAr: 'بيروفي', code: 'PE' },
  { demonymEn: 'Polish', demonymAr: 'بولندي', code: 'PL' },
  { demonymEn: 'Portuguese', demonymAr: 'برتغالي', code: 'PT' },
  { demonymEn: 'Qatari', demonymAr: 'قطري', code: 'QA' },
  { demonymEn: 'Romanian', demonymAr: 'روماني', code: 'RO' },
  { demonymEn: 'Russian', demonymAr: 'روسي', code: 'RU' },
  { demonymEn: 'Rwandan', demonymAr: 'رواندي', code: 'RW' },
  { demonymEn: 'Saint Lucian', demonymAr: 'سانت لوسياني', code: 'LC' },
  { demonymEn: 'Saudi', demonymAr: 'سعودي', code: 'SA' },
  { demonymEn: 'Senegalese', demonymAr: 'سنغالي', code: 'SN' },
  { demonymEn: 'Serbian', demonymAr: 'صربي', code: 'RS' },
  { demonymEn: 'Seychellois', demonymAr: 'سيشلي', code: 'SC' },
  { demonymEn: 'Sierra Leonean', demonymAr: 'سيراليوني', code: 'SL' },
  { demonymEn: 'Singaporean', demonymAr: 'سنغافوري', code: 'SG' },
  { demonymEn: 'Slovak', demonymAr: 'سلوفاكي', code: 'SK' },
  { demonymEn: 'Slovenian', demonymAr: 'سلوفيني', code: 'SI' },
  { demonymEn: 'Somali', demonymAr: 'صومالي', code: 'SO' },
  { demonymEn: 'South African', demonymAr: 'جنوب أفريقي', code: 'ZA' },
  { demonymEn: 'South Korean', demonymAr: 'كوري جنوبي', code: 'KR' },
  { demonymEn: 'Spanish', demonymAr: 'إسباني', code: 'ES' },
  { demonymEn: 'Sri Lankan', demonymAr: 'سريلانكي', code: 'LK' },
  { demonymEn: 'Sudanese', demonymAr: 'سوداني', code: 'SD' },
  { demonymEn: 'Swedish', demonymAr: 'سويدي', code: 'SE' },
  { demonymEn: 'Swiss', demonymAr: 'سويسري', code: 'CH' },
  { demonymEn: 'Syrian', demonymAr: 'سوري', code: 'SY' },
  { demonymEn: 'Tajik', demonymAr: 'طاجيكي', code: 'TJ' },
  { demonymEn: 'Tanzanian', demonymAr: 'تنزاني', code: 'TZ' },
  { demonymEn: 'Thai', demonymAr: 'تايلاندي', code: 'TH' },
  { demonymEn: 'Togolese', demonymAr: 'توغولي', code: 'TG' },
  { demonymEn: 'Tunisian', demonymAr: 'تونسي', code: 'TN' },
  { demonymEn: 'Turkish', demonymAr: 'تركي', code: 'TR' },
  { demonymEn: 'Turkmen', demonymAr: 'تركمانستاني', code: 'TM' },
  { demonymEn: 'Ugandan', demonymAr: 'أوغندي', code: 'UG' },
  { demonymEn: 'Ukrainian', demonymAr: 'أوكراني', code: 'UA' },
  { demonymEn: 'Uruguayan', demonymAr: 'أوروغواياني', code: 'UY' },
  { demonymEn: 'Uzbek', demonymAr: 'أوزبكي', code: 'UZ' },
  { demonymEn: 'Venezuelan', demonymAr: 'فنزويلي', code: 'VE' },
  { demonymEn: 'Vietnamese', demonymAr: 'فيتنامي', code: 'VN' },
  { demonymEn: 'Yemeni', demonymAr: 'يمني', code: 'YE' },
  { demonymEn: 'Zambian', demonymAr: 'زامبي', code: 'ZM' },
  { demonymEn: 'Zimbabwean', demonymAr: 'زيمبابوي', code: 'ZW' },
];

// Helper to format any nationality (whether entered as "Egypt", "Egyptian", "EG", "مصر", etc.)
export function formatNationality(val: string | undefined | null, lang: 'en' | 'ar'): string {
  if (!val) return lang === 'ar' ? 'غير محدد' : 'Unspecified';
  const clean = val.trim().toLowerCase();

  // Common direct mappings
  if (clean === 'egypt' || clean === 'egyptian' || clean === 'eg' || clean === 'مصر' || clean === 'مصري') {
    return lang === 'ar' ? 'مصري' : 'Egyptian';
  }
  if (clean === 'qatar' || clean === 'qatari' || clean === 'qa' || clean === 'قطر' || clean === 'قطري') {
    return lang === 'ar' ? 'قطري' : 'Qatari';
  }
  if (clean === 'saudi arabia' || clean === 'saudi' || clean === 'ksa' || clean === 'sa' || clean === 'سعودي' || clean === 'السعودية') {
    return lang === 'ar' ? 'سعودي' : 'Saudi';
  }
  if (clean.includes('emirates') || clean === 'emirati' || clean === 'uae' || clean === 'ae' || clean === 'إماراتي' || clean.includes('الإمارات')) {
    return lang === 'ar' ? 'إماراتي' : 'Emirati';
  }

  const match = ALL_NATIONALITIES.find(
    (n) =>
      n.demonymEn.toLowerCase() === clean ||
      n.demonymAr === val ||
      n.code.toLowerCase() === clean
  );

  if (match) {
    return lang === 'ar' ? match.demonymAr : match.demonymEn;
  }

  return val;
}
