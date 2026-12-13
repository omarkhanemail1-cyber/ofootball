# Online
Day 29: prototype multiplayer, authoritative state, privacy and abuse prevention. No backend chosen or deployed.

Session 2 adds a closed policy for a future server. Call prepareMessage using server-owned sender and recipient permissions only, after authorization and block checks. Unknown ages and all new profiles use defaultPrivacy. Never forward or log raw input. No transport exists. Keep chat disabled until backend and parental controls are reviewed. This policy rejects all free text, including password disclosures, regardless of language.

Use authorizePreset as the future server entry point. It requires a trusted permission loader, an explicit negative block check, both participants' preset permissions, and an affirmative moderation result. Missing services, timeouts, exceptions and unexpected results deny access. Pass only the returned text on success. Never pass user input directly to delivery. Free text and verification codes have no accepted representation. There is no active chat transport.
