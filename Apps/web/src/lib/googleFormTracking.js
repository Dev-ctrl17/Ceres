export function pushGoogleFormLeadAfterResponse(loadCount, { area, pagePath, dataLayer }) {
  loadCount.current += 1;
  if (loadCount.current !== 2) return;

  dataLayer.push({
    event: 'generate_lead',
    source: 'google_form',
    area,
    page_path: pagePath,
  });
}
