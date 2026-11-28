import React from 'react';
import { ServicesTrustSection } from '../components/ServicesTrustSection';
import { FaqSection } from '../components/FaqSection';

interface ServicesPageProps {
  onOpenListProperty: () => void;
  onOpenBooking: () => void;
  onBackToProperties: () => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = (props) => {
  return (
    <>
      <ServicesTrustSection {...props} />
      <FaqSection pageContext="services" />
    </>
  );
};
