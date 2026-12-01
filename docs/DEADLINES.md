# Deadlines

Dates outside this project that force work on it. Every session checks this list
against today's date (see `CLAUDE.md`, section 2) and reminds the owner of anything
due within 3 months or already past. At each reminder, re-check the sources: Adobe
may move dates.

| When | What happens | What we must do | Confirmed by |
|------|--------------|-----------------|--------------|
| March 2027 (migration center says Q2 2027) | The Adobe Marketplace stops accepting **new** CEP plugins for Photoshop. Existing ones can still be updated. | The public release (M2) must be a UXP plugin. | Adobe developer blog, Sept 2026 |
| December 2027 | Photoshop **disables CEP panels by default**. Users can turn them back on. | Before then: tell the owner how to turn CEP back on, and have the UXP version ready or close. | Adobe developer blog, Sept 2026 |
| Around December 2029 (not confirmed by Adobe's own text) | CEP is no longer shipped with Photoshop; CEP panels stop working. | Be fully on UXP. | Secondary sources only |

Not affected: ExtendScript (`.jsx` scripts). Adobe says "ExtendScript is not affected
by this migration".

Sources (checked 2026-12-01):
- [Adobe developer blog: CEP to UXP migration timeline](https://blog.developer.adobe.com/en/publish/2026/09/investing-in-the-future-of-creative-cloud-extensibility-uxp-comes-to-our-flagship-applications)
- [Adobe: CEP to UXP Migration Center](https://developer.adobe.com/uxp/migration-center/)
- [D.S.L: official date for the end of CEP](https://note.com/ds_scripts_lab/n/nd6a27f0b887e?hl=en)
- [Retouching Academy Lab: legacy CEP panels and UXP](https://retouchingacademylab.com/important-update-legacy-ra-panels-cep-and-the-new-uxp-upgrade/)
