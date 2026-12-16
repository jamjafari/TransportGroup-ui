# Help content schema

Each file in this folder default-exports an array of **topics**. `index.js` merges them.

```js
export default [
  {
    id: 'drivers-list',              // unique, kebab-case
    group: 'fleet',                  // general | admin | fleet | maintenance | fuel | expenses | masterData | import | reports | ai | driver
    paths: ['/drivers'],             // route patterns this topic documents (':id' allowed)
    permission: 'Driver.View',       // optional — same string the route/menu uses
    feature: 'aiAnalytics',          // optional — 'aiAnalytics' | 'vehicleRequests'
    title:   { fa: 'فهرست رانندگان', en: 'Drivers list' },
    summary: { fa: 'یک یا دو جمله…',  en: 'One or two sentences…' },
    sections: [
      {
        kind: 'buttons',             // buttons | fields | columns | tabs | steps | tips
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'افزودن راننده', en: 'Add Driver' }, // exactly as shown on screen
            text:  { fa: 'توضیح…',        en: 'Explanation…' },
            required: true,          // optional, fields only
          },
        ],
      },
    ],
    keywords: { fa: ['گواهینامه'], en: ['licence', 'license'] }, // optional extra search terms
  },
];
```

Rules:
- `label.fa` is the Persian text the UI shows; `label.en` is its translation from
  `src/i18n/locales/en.json` (so users can search for what they see on screen).
- Describe what a field or button does and any rule behind it (required, format,
  validation, side effects), not just restate the label.
- Plain JS strings only, no JSX, no imports.
