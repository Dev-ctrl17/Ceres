import React, { useRef } from 'react';
import { pushGoogleFormLeadAfterResponse } from '../lib/googleFormTracking.js';

const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdew5Mni2F83LvU2__jybI1xbV6KFE3cNe_dz70XSXfKoVAAg/viewform?embedded=true';
const AREAS = new Set(['ikoyi', 'banana-island', 'victoria-island', 'lekki', 'other']);

export default function LeadForm({ area }) {
  const loadCount = useRef(0);
  if (!AREAS.has(area)) {
    throw new Error(`Unsupported lead form area: ${area}`);
  }

  function handleLoad() {
    window.dataLayer = window.dataLayer || [];
    pushGoogleFormLeadAfterResponse(loadCount, {
      area,
      pagePath: window.location.pathname,
      dataLayer: window.dataLayer,
    });
  }

  return (
    <iframe
      src={GOOGLE_FORM_URL}
      title={`Google Form enquiry for ${area}`}
      onLoad={handleLoad}
      loading="eager"
      style={{ width: '100%', height: '1000px', border: 0 }}
    />
  );
}
