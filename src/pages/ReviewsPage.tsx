import React from 'react';
import { ReviewsSection } from '../components/ReviewsSection';
import { FaqSection } from '../components/FaqSection';

interface ReviewsPageProps {
  onBackToProperties: () => void;
}

export const ReviewsPage: React.FC<ReviewsPageProps> = (props) => {
  return (
    <>
      <ReviewsSection {...props} />
      <FaqSection pageContext="reviews" />
    </>
  );
};
