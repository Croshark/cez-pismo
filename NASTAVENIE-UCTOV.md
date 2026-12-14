# CEZ PÍSMO 3.0 – účty a pozvánky

Aplikácia zostáva na GitHub Pages. Účty využívajú **samostatný Supabase projekt**; nepoužívajte databázu BOZP Audit.

## Aktivácia
1. V https://supabase.com/dashboard vytvorte nový projekt (napr. cez-pismo, EÚ).
2. V SQL Editor spustite celý súbor `supabase/schema.sql`.
3. Authentication → Users → Add user: vytvorte účet prvého správcu (vlastný e-mail a silné heslo; potvrďte ho). Podľa komentára na konci SQL súboru vložte jeho členstvo s role admin. Nepovoľujte samoregistráciu (Authentication → konfigurácia sign-ups: vypnúť nové registrácie). Pozvánky od administrátora cez Auth Admin API zostávajú možné.
4. Authentication → URL Configuration: Site URL a povolený Redirect URL: https://croshark.github.io/cez-pismo/
5. Nastavte vlastné SMTP v Authentication → SMTP. Bez neho Supabase obmedzuje odosielanie mimo členov projektového tímu. Použite overeného odosielateľa a otestujte doručenie.
6. Edge Functions → Deploy new function → názov `cp-invite`, vložte obsah `supabase/functions/cp-invite/index.ts`. Funkcia sama overuje JWT cez Auth getUser a rolu v cp_members. Pri nasadení s novými podpisovými kľúčmi nastavte Verify JWT gateway na vypnuté (funkcia vykonáva povinné overenie tokenu); CLI: supabase functions deploy cp-invite --no-verify-jwt. SUPABASE_URL a SUPABASE_SERVICE_ROLE_KEY patria výlučne do serverového prostredia.
7. Project Connect / API Keys: skopírujte Project URL a verejný publishable key (alebo legacy anon key). Upravte `auth-config.js`, vyplňte url, publishableKey a enabled:true. Nikdy nezverejňujte service_role, secret key, heslo ani SMTP kľúč.
8. Po nasadení sa hosťovský režim nahradí povinným prihlásením. Pred aktiváciou odporúčame export starého pokroku cez Profil. Po prihlásení je možné explicitne importovať zálohu do vlastného účtu.

## Kontrola
- správca pozve nový e-mail v Profile → Správa používateľov;
- člen otvorí e-mailový odkaz, nastaví heslo alebo použije prihlasovací odkaz; nemá prístup k správe;
- používateľ A a B majú oddelené XP, hviezdy, vlastné verše a úrovne;
- prihlásenie toho istého účtu na inom zariadení načíta jeho uložený postup;
- súčasná zmena na dvoch zariadeniach vyvolá konflikt, nie tiché prepísanie; vyberte cloudovú verziu po exporte lokálnej zálohy.
- RLS zakazuje prístup k stavu iných používateľov aj správcovi. Správca vidí zoznam členov, nie ich súkromné verše.
- XP sú zatiaľ klientsky vyhodnocované; nejde o súťažný serverom overený rebríček.
- Cloudové účty vyžadujú internet pri prihlásení; nesynchronizované zmeny sa uchovajú v prehliadači pod ID používateľa.
