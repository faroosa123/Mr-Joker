import { ALL_COUNTRIES, CountryData, calculateVisaFee } from './countries';

export { ALL_COUNTRIES, calculateVisaFee };
export type { CountryData };

export const COMPANY_DETAILS = {
  nameEn: 'Mr Joker Visa Services',
  nameAr: 'مستر جوكر لخدمات التأشيرات',
  branchEn: 'First Floor, Ezdan Mall Al Gharafa, Doha, Qatar',
  branchAr: 'الدور الأول، إزدان مول الغرافة، الدوحة، قطر',
  phone: '+974 3330 1048',
  phoneEn: '+974 3330 1048',
  phoneAr: '+974 3330 1048',
  fawranNumber: '224515',
  fawranBeneficiary: 'Mr Joker Visa Services',
  whatsappUrl: 'https://wa.me/97433301048',
  turnaroundEn: '1–3 Business Days Guaranteed',
  turnaroundAr: 'خلال 1–3 أيام عمل مضمونة 100%',
};

export function getVisaPrice(age: number): number {
  return calculateVisaFee(age);
}
