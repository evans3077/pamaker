export interface KenyanTrustSignal {
  id:
    | 'ardhisasa'
    | 'tenancy_verified'
    | 'pamaker_advisory'
    | 'backup_utilities'
    | 'privacy_zone'
    | 'sectional';
  label: string;
  shortLabel: string;
  explanation: string;
}

export const KENYAN_TRUST_SIGNALS: Record<
  KenyanTrustSignal['id'],
  KenyanTrustSignal
> = {
  ardhisasa: {
    id: 'ardhisasa',
    label: 'Ardhisasa Title Screened',
    shortLabel: 'Verified Title',
    explanation:
      'Title deed ownership, encumbrances, and county land rates verified via the Ministry of Lands Ardhisasa platform before listing.',
  },
  tenancy_verified: {
    id: 'tenancy_verified',
    label: 'Landlord Mandate & Tenancy Vetted',
    shortLabel: 'Vetted Tenancy',
    explanation:
      'Property ownership mandate, caretaker access, and residential tenancy or short-stay terms verified before listing.',
  },
  pamaker_advisory: {
    id: 'pamaker_advisory',
    label: 'Pamaker Verified Advisory',
    shortLabel: 'Zero Viewing Fees',
    explanation:
      'Curated by Pamaker Homes & Properties Kenya (@pamaker_ke) with zero viewing fees, verified developer credentials, and transparent KES/USD terms.',
  },
  backup_utilities: {
    id: 'backup_utilities',
    label: 'Borehole & Backup Power Audited',
    shortLabel: 'Full Backup & Borehole',
    explanation:
      'Physical inspection verifies on-site borehole water supply and full backup generator coverage across residences and common lifts.',
  },
  privacy_zone: {
    id: 'privacy_zone',
    label: '400m Privacy Zone',
    shortLabel: 'Privacy Radius',
    explanation:
      'To protect homeowner privacy, public map coordinates show the nearest landmark junction; exact gate pin unlocks upon scheduling.',
  },
  sectional: {
    id: 'sectional',
    label: 'Sectional Title Act Compliant',
    shortLabel: 'Sectional Title',
    explanation:
      'Individual apartment and penthouse units registered under the Sectional Properties Act (2020) for clear mortgageability and clean resale.',
  },
};
