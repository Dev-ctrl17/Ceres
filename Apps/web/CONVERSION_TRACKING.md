# Google Tag Manager and lead tracking

## Build configuration

Set `GTM_ID` in the deployment environment if the container changes. The default is `GTM-K8SWPNLJ`. In Vercel, `GTM_ID` must be `GTM-K8SWPNLJ` or unset. The site installs this GTM container once and sends tracking data through `dataLayer`; analytics and Ads conversions are handled by GTM, with no direct `gtag.js` load or `gtag` conversion calls from the app.

The app also pushes `virtual_page_view` after React Router navigation. Clicks on WhatsApp and telephone links push `whatsapp_click` or `call_click`, followed by one `generate_lead` event. Click IDs (`gclid`, `gbraid`, `wbraid`) and every landing-page `utm_*` parameter are retained in session storage and added to subsequent dataLayer events.

The five paid-search landing pages embed the Google Form directly; its iframe is not blocked by a cookie-consent check. A `generate_lead` event with `source: google_form` is pushed only after the iframe's second load (the submitted-response page), with its landing area and page path. GTM loads unconditionally. The only consent-specific code found is the `_vt_consent=true` check in `public/tracker.js`; that script is not included by the app or landing pages. `scheduleThirdParties()` delays Clarity and Elfsight until interaction or idle time, but that is not consent gating. This repository does not include a consent-management banner or a choice signal for GTM, so connect an approved consent mechanism to GTM Consent Mode and keep marketing tags consent-restricted until that integration is available. Do not gate the form iframe on marketing consent.

## Configure the GTM container

1. In [Google Tag Manager](https://tagmanager.google.com/), open container `GTM-K8SWPNLJ`.
2. Create Custom Event triggers:
   - Event name `whatsapp_click`, trigger name `CE - WhatsApp click`.
   - Event name `call_click`, trigger name `CE - Call click`.
   - Event name `generate_lead`, trigger name `CE - Generate lead`.
   - Event name `virtual_page_view`, trigger name `CE - Virtual page view`.
3. If you need event parameters in tags, create Data Layer Variables for `page_path`, `page_title`, `link_url`, `area`, `button_location`, `lead_type`, `property_slug`, `gclid`, `gbraid`, `wbraid`, and the UTM fields used by your campaigns.
4. Create a **Conversion Linker** tag and set its trigger to **All Pages**.
5. After receiving the Google Ads conversion action details, create one **Google Ads Conversion Tracking** tag:
   - **Conversion ID:** enter the numeric ID only (omit the `AW-` prefix).
   - **Conversion Label:** enter the exact label from the conversion action.
   - **Trigger:** `CE - Generate lead`.

   Trigger the Ads conversion tag on `generate_lead` only. Both click-specific events and the lead event are emitted for a click; triggering on all of them would count one enquiry more than once.
6. If the GTM container has a GA4 property, create GA4 Event tags for `whatsapp_click`, `call_click`, and `generate_lead`, each with its matching Custom Event trigger. Map the data layer variables that are useful as event parameters. For SPA page views, send GA4 `page_view` from the `virtual_page_view` trigger, mapping `page_path` and `page_title`; disable automatic page-view sending on the GA4 Google tag to avoid duplicates.
7. Click **Preview**, enter the site URL, and connect Tag Assistant. Verify the event sequence and that the expected tags fire before submitting the container. After review, click **Submit**, add a version name, and **Publish**.

## Test after deployment

1. Open GTM Preview / Tag Assistant for the deployed site. Confirm one GTM container loads and the Conversion Linker fires on the initial page load.
2. In the browser console, inspect the landing attribution:

   ```js
   JSON.parse(sessionStorage.getItem('_lpl_ad_attribution_v1'))
   ```

   With a URL such as `?gclid=test123&utm_source=google&utm_campaign=ikoyi-ad`, the object should contain those values. `gbraid`, `wbraid`, and all `utm_*` keys are captured the same way.
3. Click a WhatsApp link and a `tel:` link. The console logs `[tracking] dataLayer.push` for `whatsapp_click` / `call_click` and `generate_lead`. In Tag Assistant, verify the corresponding event rows and confirm the Ads conversion tag fires once on `generate_lead`. WhatsApp text should be contextual and include a short ref such as `Ref: ikoyi-ad`.
4. On each ad landing page, submit the embedded Google Form. In Tag Assistant, verify there is no lead event on the initial iframe load and that the second iframe load pushes exactly one `generate_lead` event with `source: google_form`, the expected `area`, and `page_path`. Verify the Google Ads conversion tag fires once for that event.
5. Navigate to another SPA route without reloading. Confirm one `virtual_page_view` event with the new `page_path` and `page_title`.
6. In Google Ads, open **Goals → Conversions → Summary** and inspect the conversion action's status/diagnostics. After an eligible conversion reaches Google Ads, the status should show **Recording conversions**. Allow several hours (occasionally up to 24 hours) for status updates. Tag Assistant firing confirms the tag sent; it does not by itself guarantee Google Ads has processed a conversion.

The repository does not contain a GA4 Measurement ID or the Ads conversion ID/label. The GTM container may already contain a GA4 Google tag, so inspect its existing tags before adding another. If you use `virtual_page_view` for GA4 page views, also disable any existing History Change / enhanced-measurement page-change tracking that sends duplicate `page_view` events. Supply the Ads ID and label before configuring the conversion tag.
