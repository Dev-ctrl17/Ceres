# Conversion tracking setup and test

## Environment

Set these in the build environment (for example, Vercel Project Settings):

- `VITE_GOOGLE_TAG_ID`: the site-wide Google tag ID (`GT-...`). The existing `VITE_GTM_CONTAINER_ID` name remains a compatibility fallback, but its configured value is a Google tag ID, not a GTM container ID.
- `GOOGLE_ADS_ID`: Google Ads destination ID (`AW-...`).
- `GOOGLE_ADS_CONV_LABEL`: the conversion action label from Google Ads.

The Google tag must be connected to the GA4 property that marketing uses for DebugView. The Ads ID and conversion label are intentionally not given code defaults. Until both Ads variables are configured, `generate_lead` events can be sent to the configured Google tag, but Google Ads conversion events are disabled and the browser console warns.

## Manual verification

1. Publish a build with the three environment variables set. In Tag Assistant, connect to the production site and confirm the configured `GT-...` Google tag loads once.
2. Open a landing page with test attribution, for example `/landing/luxury-house-for-sale-ikoyi?utm_source=google&utm_campaign=ikoyi-ad`. In DevTools, run:

   ```js
   JSON.parse(sessionStorage.getItem('_lpl_ad_attribution_v1'))
   ```

   The stored object should include `utm_source` and `utm_campaign`. Click the WhatsApp CTA; the prefilled message should end with `Ref: google-ikoyi-ad`.
3. In GA4 DebugView (or Tag Assistant's event view), verify one `generate_lead` event for the click. Check `page_path`, `area`, `button_location`, and `lead_type`; `property_slug` is included on a property detail route. Repeat with a `tel:` link and confirm `lead_type` is `phone`.
4. Confirm the corresponding Google Ads conversion event is sent to `GOOGLE_ADS_ID/GOOGLE_ADS_CONV_LABEL` in Tag Assistant. In Google Ads, the conversion action should move to **Recording conversions** after a real conversion is received; status updates can take several hours and sometimes up to 24 hours.
5. Navigate between two SPA routes and check that each route emits one `page_view` with its new `page_path`. Verify the click ID parameters (`gclid`, `gbraid`, `wbraid`) remain in the same session's attribution object after navigation.
