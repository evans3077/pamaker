import React from 'react';
import { PropertyCategory } from '../types/property';
import { GuidesPage as GuidesView } from '../components/GuidesPage';
import { FaqSection } from '../components/FaqSection';

interface GuidesPageProps {
  onSelectVertical: (category: PropertyCategory) => void;
  onBackToProperties: () => void;
}

export const GuidesPage: React.FC<GuidesPageProps> = (props) => {
  return (
    <>
      <GuidesView {...props} />
      <FaqSection pageContext="guides" />
    </>
  );
};
