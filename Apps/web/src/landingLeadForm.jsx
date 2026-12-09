import React from 'react';
import { createRoot } from 'react-dom/client';
import LeadForm from './components/LeadForm.jsx';

document.querySelectorAll('[data-lead-form]').forEach((container) => {
  const area = container.dataset.area;
  createRoot(container).render(<LeadForm area={area} />);
});
