import React from 'react';
import { CurrencyCode, Property, PropertyCategory } from '../types/property';
import { LocationsPage as LocationsView } from '../components/LocationsPage';
import { FaqSection } from '../components/FaqSection';

interface LocationsPageProps {
  properties: Property[];
  activeNodes: string[];
  currency: CurrencyCode;
  onSelectLocationNode: (nodeName: string) => void;
  onSelectVertical: (category: Exclude<PropertyCategory, 'all'>) => void;
  onBackToProperties: () => void;
}

export const LocationsPage: React.FC<LocationsPageProps> = (props) => {
  return (
    <>
      <LocationsView {...props} />
      <FaqSection pageContext="locations" />
    </>
  );
};
