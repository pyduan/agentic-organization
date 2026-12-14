# textes-juridiques-fr

Un agent qui cite un article de loi doit l'avoir lu. Or EUR-Lex et Légifrance refusent toute requête hors navigateur : EUR-Lex répond par une page vide (contrôle anti-robot), Légifrance par un 403. L'agent se rabat alors sur un navigateur piloté, lent et fragile, ou cite de mémoire, ce qui est pire.

Ce pack lit les mêmes textes à leur source ouverte, en ligne de commande.

- **Droit de l'UE** : CELLAR, la base de l'Office des publications, sert le texte d'EUR-Lex sans compte. Le SPARQL public donne les versions consolidées.
- **Droit français, texte du jour** : l'API Légifrance de la DILA, sur PISTE. Compte gratuit.
- **Droit français, sans compte** : le jeu LEGI publié par la DINUM sur data.gouv.fr, hébergé sur Hugging Face. DuckDB n'en lit que les lignes utiles, sans télécharger le jeu. C'est un instantané : le script affiche sa date à chaque appel.

## Installer

1. Copier `packs/textes-juridiques-fr/` dans votre projet. Il faut `uv` : il fournit DuckDB à l'exécution, sans rien installer.
2. Pour EUR-Lex et le jeu LEGI, rien d'autre.
3. Pour l'API Légifrance :
   1. créer un compte sur piste.gouv.fr ;
   2. créer une application ;
   3. accepter les CGU de l'API Légifrance (Licence Ouverte 2.0, quotas fixés par la DILA) ;
   4. cocher Légifrance en production dans l'application.
4. Les secrets à reprendre sont ceux du tableau **Identifiants Oauth** de l'onglet Authentification, **pas l'API Key** du tableau du dessus : avec elle, l'API répond `invalid_client`. Ces secrets ne vont jamais dans un fichier du projet. Ils vivent dans l'environnement (`PISTE_CLIENT_ID`, `PISTE_CLIENT_SECRET`) ou, sur macOS, au Trousseau (`piste-legifrance-client-id`, `piste-legifrance-client-secret`).

## Utiliser

```
scripts/textes-juridiques.py eurlex 32016R0679 --article 5        # RGPD, article 5
scripts/textes-juridiques.py eurlex 32016R0679 --consolide        # dernière consolidation
scripts/textes-juridiques.py eurlex-versions 32016R0679
scripts/textes-juridiques.py legifrance "Code civil" 1240         # texte du jour
scripts/textes-juridiques.py legi "Code civil" 1240 --historique   # sans compte, toutes versions
```

La sortie est du texte brut. Elle commence par la provenance : source, identifiant, état, lien public à citer.

## Ce que ça ne fait pas

- Pas de recherche plein texte : on part d'un numéro CELEX ou d'un code et d'un article. Pour trouver le texte, la recherche reste à faire ailleurs. Celle de l'API Hugging Face n'indexe qu'une partie du jeu LEGI et renvoie 0 sur un numéro d'article : ne pas s'y fier.
- Pas de jurisprudence ni de Journal officiel. L'API PISTE les sert aussi ; le script ne les appelle pas encore.
- Ce n'est pas un avis juridique : le pack donne le texte, pas sa lecture.
