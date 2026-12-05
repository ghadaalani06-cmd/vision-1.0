# VISION AdSense setup

VISION is currently a static HTML/CSS/JavaScript PWA (not a Next.js app). The AdSense integration is therefore implemented in the existing `index.html` without introducing a framework migration.

## Enable ads after approval

1. Apply for and get your site approved in [Google AdSense](https://adsense.google.com/).
2. In AdSense, create a **display ad unit** and copy its publisher client ID (`ca-pub-...`) and numeric ad slot ID.
3. Edit `adsense-config.js` and set:

   ```js
   window.VISION_ADSENSE_CONFIG = {
     client: "ca-pub-YOUR_PUBLISHER_ID",
     slot: "YOUR_NUMERIC_AD_SLOT_ID"
   };
   ```

4. Deploy the changes to the Vercel site and verify the ad unit in AdSense.

The landing-page ad stays hidden until both values are valid. The authenticated app/dashboard is not given an ad placement. Do not put secrets in this file; the publisher ID and slot ID are public identifiers.

## ads.txt

After AdSense provides your seller details, publish the exact line shown in the AdSense account at the site root as `/ads.txt`. Do not guess the publisher ID or seller relationship. Follow Google's [ads.txt guide](https://support.google.com/adsense/answer/12171612).

## Privacy and consent

Before enabling ads, update the privacy notice to explain Google advertising cookies/data processing and implement a consent solution where required. For traffic from the EEA, UK, and Switzerland, review Google's current CMP requirements. Never click your own ads or ask users to click them.
