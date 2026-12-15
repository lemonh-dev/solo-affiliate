# QA (G05) & Release Operations Checklist (G06-G07)

1. Run `npx vitest run` (verify `TC-001` through `TC-004` pass with 0 critical defects).
2. Run `npx tsc --noEmit` and `npm run build` (`out/` directory generated cleanly).
3. Replace `solostack.io` with production domain in `src/data/pricing-data.json`, `public/llms.txt`, and `src/app/{about,contact,privacy,terms}/page.tsx`.
4. Configure Dub.co custom subdomain `go.[domain].com` (`CNAME` -> `cname.dub.co`, DNS-only grey cloud in Cloudflare) with 5 slugs (`bonsai`, `kit`, `systeme`, `make`, `keeper`) and Passthrough Query Params enabled.
5. Configure Kit Form (`NEXT_PUBLIC_KIT_FORM_ID`) and custom fields (`stack_annual_savings`, `recommended_tools`, `share_stack_url`).
6. Deploy `out/` via Cloudflare Pages Git integration and run post-deploy smoke test before submitting PartnerStack / Impact applications.
