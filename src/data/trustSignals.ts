export interface KenyanTrustSignal {
  id: 'ardhisasa' | 'earb' | 'power_3phase' | 'privacy_zone' | 'sectional';
  label: string;
  shortNote: string;
  explanation: string;
}

export const KENYAN_TRUST_SIGNALS: Record<
  KenyanTrustSignal['id'],
  KenyanTrustSignal
> = {
  ardhisasa: {
    id: 'ardhisasa',
    label: 'Ardhisasa Title Screened',
    shortNote: 'Official Lands Registry Search',
    explanation:
      'Title deed ownership, encumbrances, and county land rates verified via the Ministry of Lands Ardhisasa platform before listing.',
  },
  earb: {
    id: 'earb',
    label: 'EARB Cap 533 Licensed',
    shortNote: 'Zero Viewing Fees',
    explanation:
      'Managed by an Estate Agents Registration Board (Cap 533) licensed advisor. Zero upfront viewing or inspection fees charged.',
  },
  power_3phase: {
    id: 'power_3phase',
    label: '3-Phase KPLC Supply',
    shortNote: '415V Commercial & Industrial',
    explanation:
      'Equipped with dedicated 3-phase transformer capacity suitable for racking systems, manufacturing loads, and commercial HVAC.',
  },
  privacy_zone: {
    id: 'privacy_zone',
    label: '400m Privacy Zone',
    shortNote: 'Exact Pin Released on Booking',
    explanation:
      'To protect homeowner privacy, public map coordinates show the nearest landmark junction; exact gate pin unlocks upon scheduling.',
  },
  sectional: {
    id: 'sectional',
    label: 'Sectional Properties Act Ready',
    shortNote: 'Individual Unit Title',
    explanation:
      'Registered under the Sectional Properties Act with individual sub-lease/title and audited common-area management.',
  },
};
