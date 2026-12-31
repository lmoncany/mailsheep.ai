import type { AccountMailEntry, AccountMailKind, MailPhraseKey } from "../account-mail.js";

export const fr = {
  welcome: {
    subject: "Bienvenue sur Mailsheep",
    body: [
      "Bonjour {name}, votre compte est prêt.",
      "Ajoutez d’abord un domaine d’envoi et publiez ses enregistrements DNS. Les envois partent dès qu’il est vérifié, et un domaine enregistré récemment commence avec une limite quotidienne qui augmente au fil des premières semaines.",
      "Créez ensuite une clé API dans Clés API. Elle n’est affichée qu’une fois, et c’est avec elle que les SDK, le SMTP et le serveur MCP envoient.",
    ],
    button: "Ajouter un domaine",
    muted: ["Documentation : {docsUrl}"],
  },
  password_changed: {
    subject: "Votre mot de passe Mailsheep a été changé",
    body: [
      "Le mot de passe de {email} vient d’être changé et toutes les autres sessions ont été déconnectées.",
      "Si c’était vous, il n’y a rien à faire. Sinon, réinitialisez-le maintenant, ce qui déconnecte la personne qui l’a changé, puis vérifiez vos clés API et vos applications connectées.",
    ],
    button: "Réinitialiser le mot de passe",
  },
  "mcp.connected": {
    subject: "Une application est connectée à votre compte Mailsheep",
    body: [
      "Vous avez autorisé {app} à agir sur {team} par le serveur MCP de Mailsheep avec ces autorisations : {scopes}.",
      "Elle peut y faire ce que vous pouvez faire, en votre nom, {until}.",
    ],
    button: "Voir les applications connectées",
    muted: ["Vous n’avez pas autorisé cet accès ? Révoquez-le maintenant."],
    extra: {
      allTeams: "toutes vos équipes",
      untilDisconnected: "jusqu’à ce que vous la déconnectiez",
      untilDate: "jusqu’au {date}",
    },
  },
  "api_key.created": {
    subject: "Une nouvelle clé API a été créée",
    body: [
      "{actor} a créé la clé API « {name} » ({prefix}…{last4}, {permission}{scope}) dans {team}.",
      "Toute personne qui la possède peut envoyer depuis les domaines vérifiés de l’équipe. Vous ne vous y attendiez pas ? Révoquez-la dans Clés API.",
    ],
    button: "Ouvrir les clés API",
    extra: {
      scope: ", limitée à {domain}",
      full_access: "accès complet",
      sending_access: "accès à l’envoi",
      apiKeyActor: "Une clé API",
      mcpActor: "Un client MCP",
      systemActor: "Mailsheep",
    },
  },
  "webhook.secret_rotated": {
    subject: "Le secret de signature d’un webhook a été renouvelé",
    body: ["{actor} a renouvelé le secret de signature de {url} dans {team}.", "{deadline}"],
    button: "Ouvrir l’endpoint",
    extra: {
      overlap:
        "L’ancien secret reste valable jusqu’à {until} ; mettez le récepteur à jour avant, sinon ses livraisons commenceront à échouer.",
      immediately:
        "L’ancien secret a cessé d’être valable tout de suite ; les livraisons échouent tant que le récepteur n’utilise pas le nouveau.",
    },
  },
  "member.joined": {
    subject: "Un nouveau membre a rejoint votre équipe",
    body: [
      "{name} ({email}) a accepté l’invitation et est maintenant {role} de {team}.",
      "Les membres envoient et lisent les journaux ; les administrateurs gèrent aussi les domaines, les clés et les webhooks. Si c’est une erreur, retirez cette personne dans Paramètres → Équipe.",
    ],
    button: "Ouvrir les paramètres de l’équipe",
    extra: { member: "membre", admin: "administrateur", owner: "propriétaire" },
  },
  "domain.verified": {
    subject: "Votre domaine est vérifié",
    body: [
      "Les enregistrements DNS de {domain} sont corrects. Il peut envoyer depuis toutes ses adresses, par l’API, le SMTP et les campagnes.",
      "{limit}",
      "{moving}",
      "Nous continuons de vérifier les enregistrements et vous préviendrons si l’un d’eux disparaît.",
    ],
    button: "Ouvrir le domaine",
    extra: {
      limit:
        "Il a été enregistré récemment et commence donc avec une limite quotidienne : jusqu’à {perDay} e-mails aujourd’hui, plus chaque jour, et sans limite à partir du {date}. Les e-mails au-delà de la limite du jour attendent et partent le lendemain, tout seuls.",
      limitUnknownAge:
        "Il commence avec une limite quotidienne de {perDay} e-mails pour le moment, qui augmente à mesure qu’il se construit un historique d’envoi. Les e-mails au-delà de la limite du jour attendent et partent le lendemain, tout seuls.",
      moving:
        "Vous transférez vers ce domaine des e-mails que vous envoyez déjà ailleurs ? Répondez à cet e-mail avant de basculer et nous regarderons.",
    },
  },
  "domain.lost": {
    subject: "Un domaine a perdu sa vérification",
    body: [
      "Un enregistrement DNS obligatoire de {domain} (DKIM ou MAIL FROM) ne répond plus. Les envois depuis ce domaine sont donc refusés jusqu’à son retour : les appels à l’API échouent et les campagnes programmées s’arrêtent au moment de l’envoi.",
      "Rétablissez l’enregistrement chez votre fournisseur DNS ; la vérification revient toute seule au prochain contrôle ou quand vous cliquez sur Vérifier.",
    ],
    button: "Ouvrir le domaine",
  },
  "domain.lost.identity": {
    subject: "Un domaine a perdu sa vérification",
    body: [
      "SES a abandonné {domain} : son identité a disparu, ou ses enregistrements DKIM sont restés absents au-delà de 72 heures. Les envois depuis ce domaine sont refusés ; ajoutez-le à nouveau pour continuer à l’utiliser.",
    ],
    button: "Ouvrir les domaines",
  },
  "domain.waiting": {
    subject: "Votre nouveau domaine a atteint la limite du jour",
    heading: "{waiting}",
    body: [
      "{reached} Rien n’est cassé. Les autres attendent et partent tout seuls après 00:00 UTC, inutile de les renvoyer.",
      "{schedule}",
      "Les nouveaux domaines commencent petit, car les messageries se méfient de leurs e-mails. Un forfait supérieur n’y change rien. Vous transférez des e-mails que vous envoyez déjà ailleurs ? Répondez à cet e-mail et nous regarderons.",
    ],
    button: "Voir les e-mails en attente",
    muted: [
      "Vous recevez cet e-mail au plus une fois par jour et par domaine tant que des e-mails attendent.",
    ],
    extra: {
      "waiting.one": "1 e-mail en attente",
      "waiting.other": "{n} e-mails en attente",
      "reached.domain": "{domain} a atteint sa limite quotidienne de {cap} e-mails.",
      "reached.pool":
        "{domain} et vos autres nouveaux domaines ont envoyé les {cap} e-mails qu’ils se partagent aujourd’hui.",
      schedule:
        "La limite augmente chaque jour, et le domaine envoie sans limite à partir du {date}.",
      scheduleUnknownAge:
        "La limite augmente à mesure que le domaine se construit un historique d’envoi.",
    },
  },
  "domain.limit_lifted": {
    subject: "La limite quotidienne de votre domaine est levée",
    body: [
      "{domain} envoie maintenant sans la limite quotidienne des nouveaux domaines. Les e-mails qui attendaient partent en ce moment.",
    ],
    button: "Ouvrir le domaine",
  },
  "domain.limit_kept": {
    subject: "Nous avons examiné votre demande de limite quotidienne",
    body: [
      "{domain} garde sa limite quotidienne pour le moment.{grows} Répondez à cet e-mail si vous avez des questions.",
    ],
    button: "Ouvrir le domaine",
    extra: { grows: " Elle augmente toute seule et disparaît à partir du {date}." },
  },
  "domain.limit_requested": {
    subject: "Une équipe demande une limite quotidienne plus élevée",
    body: [
      "{team} demande de lever la limite de nouveau domaine sur {domain}.",
      "Demande : environ {perDay} e-mails par jour. Envois : {sends}. Partent aujourd’hui : {source}.",
      "{noteLine}",
      "Acceptez-la avec Faire confiance sur le domaine, ou refusez-la, depuis la page d’examen de l’équipe. L’équipe est prévenue par e-mail dans les deux cas.",
    ],
    button: "Ouvrir l’examen",
    muted: ["Envoyé à l’opérateur de l’instance une fois par demande."],
    extra: {
      "sends.account": "e-mails d’inscription et de compte",
      "sends.notifications": "reçus et notifications",
      "sends.marketing": "newsletters et marketing",
      "sends.mix": "un mélange de tout cela",
      "source.new": "de nulle part encore, c’est un nouveau produit",
      "source.other_provider": "par un autre fournisseur e-mail",
      "source.own_servers": "depuis ses propres serveurs",
      note: "Leur note : {note}",
    },
  },
  "broadcast.sent": {
    subject: "Votre campagne est partie vers {count} destinataires",
    body: [
      "« {subject} » a été remis à {count} contacts de {team} ; les adresses bloquées et désabonnées ont été ignorées.{failed}",
      "Les ouvertures, les clics et les rebonds apparaissent sur la page de la campagne au fur et à mesure.",
    ],
    button: "Ouvrir la campagne",
    extra: { failed: " {n} n’ont pas pu être envoyés." },
  },
  "broadcast.sending": {
    subject: "Votre campagne part sur {days} jours",
    body: [
      "{progress}",
      "Les e-mails transactionnels de {team} n’attendent pas derrière cette campagne.",
    ],
    button: "Ouvrir la campagne",
    muted: [
      "Vous recevez cet e-mail une fois par campagne qui prend plus d’un jour. L’heure de fin est une estimation et peut changer.",
    ],
    extra: {
      wave: "{first} e-mails sur {count} sont partis dans la première vague. La suite part dès que de la capacité se libère, et le dernier part vers le {finishesAt}.",
      warmup:
        "{domain} est en préchauffage : il envoie un peu plus chaque jour, en commençant par les contacts les plus actifs. Le dernier e-mail part vers le {finishesAt}.",
    },
  },
  "broadcast.held_quota": {
    subject: "{parked} destinataires de la campagne sur {count} attendent à cause du quota",
    body: [
      "{sent} e-mails sont partis ; {parked} sont en attente parce que {team} a atteint son quota de {limit}.",
      "{release}",
    ],
    button: "Voir votre forfait",
    extra: {
      releaseDaily:
        "Ils partent après la réinitialisation à {resetsAt} UTC, ou quelques minutes après le passage à un forfait supérieur.",
      releaseMonthly:
        "Ils partent au renouvellement de la période le {date}, dès que le dépassement est activé dans Facturation, ou quelques minutes après le passage à un forfait supérieur.",
      releasePaused:
        "Un paiement est en retard, le dépassement est donc en pause. Ils partent quelques minutes après le règlement de la facture impayée dans Facturation, ou au renouvellement de la période le {date}.",
    },
  },
  "broadcast.held": {
    subject: "Votre campagne attend de partir",
    body: [
      "« {name} » attend de partir. La distribution est en pause pour le moment et reprend automatiquement, vous n’avez donc rien à faire ; les e-mails transactionnels continuent de partir.",
      "Vous recevrez le rapport d’envoi habituel une fois l’envoi terminé.",
    ],
    button: "Ouvrir la campagne",
  },
  "advice.use_broadcasts": {
    subject: "Vous envoyez une newsletter ? Les campagnes sont faites pour ça",
    body: [
      "{team} a envoyé {count} e-mails par l’API au cours de la dernière journée, pour la plupart des copies du même message à un destinataire chacun. Cela ressemble à une newsletter ou à une campagne, et la section Campagnes est le meilleur outil pour cela.",
      "Chaque e-mail de campagne permet au destinataire de se désabonner en un clic (en-têtes List-Unsubscribe de la RFC 8058 et page de désabonnement hébergée) et respecte ses choix de thèmes. Un e-mail envoyé par l’API sans thème ignore ces désabonnements : les personnes qui ont refusé votre marketing continuent donc de le recevoir, ce qui est un risque de conformité.",
      "Les campagnes contiennent aussi les en-têtes de liste que les messageries attendent des envois en masse (List-Id et Precedence: bulk), partent à un rythme maîtrisé, suivent le préchauffage de votre domaine et ont leur propre page de statistiques.",
      "Et elles passent après les e-mails transactionnels : vos reçus et vos réinitialisations de mot de passe n’attendent jamais derrière une campagne. Envoyée par l’API, une campagne se trouve dans la même file que ces e-mails.",
      "Si vous devez continuer à passer par l’API, ajoutez un topic_id et envoyez chaque e-mail à une seule adresse enregistrée comme contact : ces destinataires auront alors le même désabonnement en un clic. Fonctionnement des campagnes : {docs}",
    ],
    button: "Ouvrir les campagnes",
    muted: ["Vous recevez cet e-mail une fois par équipe."],
  },
  "quota.warning": {
    subject: "80 % du quota d’envoi du jour utilisé",
    body: [
      "{team} a utilisé {used} de ses {limit} e-mails du jour.",
      "{shared}",
      "Les envois continuent jusqu’à {tolerance} au-delà du quota ; ensuite ils attendent sa réinitialisation à {resetsAt}. Un forfait supérieur augmente le quota quotidien tout de suite.",
    ],
    button: "Voir votre forfait",
    muted: [
      "Vous recevez cet e-mail une fois par jour quand une équipe que vous possédez approche de son quota.",
    ],
    extra: {
      shared:
        "Avec le forfait Free, toutes les équipes Free créées par la même personne partagent cette limite quotidienne : le total ci-dessus les comprend toutes.",
    },
  },
  "quota.reached": {
    subject: "Quota d’envoi du jour atteint",
    body: [
      "{team} a utilisé ses {limit} e-mails du jour ({used} acceptés).",
      "{shared}",
      "{headroom} de plus partent encore aujourd’hui (les envois passent jusqu’à {tolerance} au-delà du quota) ; au-delà, ils attendent et partent après la réinitialisation du quota à {resetsAt}. Un forfait supérieur augmente le quota quotidien tout de suite et libère les e-mails en attente en quelques minutes.",
    ],
    button: "Voir votre forfait",
    muted: [
      "Vous recevez cet e-mail une fois par jour quand une équipe que vous possédez atteint son quota.",
    ],
    extra: {
      shared:
        "Avec le forfait Free, toutes les équipes Free créées par la même personne partagent cette limite quotidienne : le total ci-dessus les comprend toutes.",
    },
  },
  "quota.paused": {
    subject: "Envoi en pause jusqu’à la réinitialisation du quota",
    body: [
      "{team} a utilisé {used} e-mails aujourd’hui, {tolerance} au-delà de son quota de {limit} : les nouveaux envois sont mis en attente au lieu de partir.",
      "{shared}",
      "Les e-mails en attente partent après la réinitialisation du quota à {resetsAt}. Un forfait supérieur augmente le quota quotidien tout de suite et libère la file en quelques minutes.",
    ],
    button: "Voir votre forfait",
    muted: [
      "Vous recevez cet e-mail une fois par jour quand une équipe que vous possédez dépasse le plafond de son quota.",
    ],
    extra: {
      shared:
        "Avec le forfait Free, toutes les équipes Free créées par la même personne partagent cette limite quotidienne : le total ci-dessus les comprend toutes.",
    },
  },
  "quota.monthly_warning": {
    subject: "80 % du quota d’envoi de la période utilisé",
    body: [
      "{team} a utilisé {used} des {limit} e-mails inclus dans son forfait pour cette période de facturation, qui se renouvelle le {renewsAt}.",
      "{advice}",
    ],
    button: "Voir votre forfait",
    muted: [
      "Vous recevez cet e-mail une fois par période de facturation quand une équipe que vous possédez approche de son quota.",
    ],
    extra: {
      overage:
        "Les envois au-delà du quota sont facturés au tarif de dépassement de votre forfait et figurent sur la prochaine facture. Un forfait supérieur inclut plus d’e-mails à un tarif plus bas.",
      noOverage:
        "Une fois le quota atteint, les nouveaux envois par l’API sont refusés et les campagnes attendent le renouvellement de la période. Activez le dépassement dans Facturation pour continuer à envoyer, ou passez à un forfait supérieur.",
      overagePaused:
        "Un paiement est en retard, le dépassement est donc en pause : une fois le quota atteint, les nouveaux envois par l’API sont refusés et les campagnes attendent le règlement de la facture impayée. Mettez la carte à jour dans Facturation pour lever la pause.",
    },
  },
  "quota.monthly_reached": {
    subject: "Quota d’envoi de la période atteint",
    body: [
      "{team} a utilisé les {limit} e-mails inclus dans son forfait pour cette période de facturation ({used} acceptés).",
      "{advice}",
    ],
    button: "Voir votre forfait",
    muted: [
      "Vous recevez cet e-mail une fois par période de facturation quand une équipe que vous possédez atteint son quota.",
    ],
    extra: {
      overage:
        "Les envois au-delà du quota sont maintenant facturés au tarif de dépassement de votre forfait et figurent sur la prochaine facture. Ils s’arrêtent à {hardCap} fois le volume inclus ({stopAt}) jusqu’au renouvellement de la période le {renewsAt} ; un forfait supérieur inclut plus d’e-mails à un tarif plus bas.",
      noOverage:
        "Les nouveaux envois par l’API sont refusés jusqu’au renouvellement de la période le {renewsAt} ou jusqu’à l’activation du dépassement dans Facturation ; les campagnes attendent d’ici là. Un forfait supérieur augmente le quota tout de suite et libère les e-mails en attente en quelques minutes.",
      overagePaused:
        "Un paiement est en retard, le dépassement est donc en pause : les nouveaux envois par l’API sont refusés et les campagnes attendent le règlement de la facture impayée. Mettez la carte à jour dans Facturation ; les e-mails en attente partent quelques minutes après le paiement.",
    },
  },
  "deliverability.warning": {
    subject: "Votre {metric} est à risque",
    body: [
      "Pour {team}, le {metric} {window} est de {rate}, au-dessus du seuil de risque de {limit}. L’envoi continue, mais les campagnes sont ralenties tant qu’il y reste.",
      "{shared}",
      "{advice}",
    ],
    button: "Ouvrir les statistiques",
    muted: [
      "Vous recevez cet e-mail une fois par épisode ; il se termine quand le taux repasse sous le seuil.",
    ],
    extra: {
      bounce: "taux de rebonds définitifs",
      complaint: "taux de plaintes",
      bounceWindow: "sur les {days} derniers jours",
      complaintWindow: "sur les e-mails envoyés ces {days} derniers jours",
      bounceAdvice:
        "Les rebonds définitifs viennent d’adresses qui n’existent pas. Retirez de vos listes les adresses anciennes ou non vérifiées ; chaque adresse en rebond est déjà sur votre liste de blocage.",
      complaintAdvice:
        "Les plaintes viennent de destinataires qui ne s’attendaient pas à l’e-mail. N’écrivez qu’aux personnes qui se sont inscrites, gardez le lien de désabonnement visible et mettez en pause les listes que vous n’avez pas contactées depuis des mois.",
      shared:
        "Avec le forfait Free, toutes les équipes Free créées par la même personne partagent un même historique de rebonds et de plaintes, équipes supprimées comprises : ce taux les compte toutes, et les campagnes de chacune sont ralenties.",
    },
  },
  "deliverability.paused": {
    subject: "Envoi en pause ({metric})",
    body: [
      "Pour {team}, le {metric} {window} a atteint {rate}, au niveau ou au-dessus du seuil de pause de {limit}. Les nouveaux envois sont refusés jusqu’à ce qu’il redescende.",
      "{shared}",
      "La pause se lève toute seule quand le taux repasse sous le seuil. Nettoyez d’abord la liste de destinataires, sinon les prochains envois la déclencheront à nouveau.",
    ],
    button: "Ouvrir les statistiques",
    muted: ["Vous recevez cet e-mail une fois par épisode."],
    extra: {
      bounce: "taux de rebonds définitifs",
      complaint: "taux de plaintes",
      bounceWindow: "sur les {days} derniers jours",
      complaintWindow: "sur les e-mails envoyés ces {days} derniers jours",
      shared:
        "Avec le forfait Free, toutes les équipes Free créées par la même personne partagent un même historique de rebonds et de plaintes, équipes supprimées comprises : ce taux les compte toutes, et la pause concerne chacune.",
    },
  },
  "warmup.paused": {
    subject: "Le préchauffage de votre domaine est en pause",
    body: [
      "{domain} a cessé d’envoyer des campagnes après son dernier contrôle. {signals}",
      "{waiting}",
      "Vérifiez à qui vous envoyez, puis reprenez depuis l’onglet Préchauffage du domaine.",
    ],
    button: "Ouvrir le préchauffage",
    extra: {
      delays: "Gmail a retardé {pct} des e-mails du jour.",
      opens: "Les ouvertures Gmail ont atteint {pct} de celles des autres messageries.",
      hardBounces: "{pct} des adresses ont produit un rebond.",
      mailboxFull: "{pct} des boîtes étaient pleines ou inactives.",
      complaints: "{pct} des personnes l’ont marqué comme spam.",
      "waiting.one": "1 e-mail attend votre reprise.",
      "waiting.other": "{n} e-mails attendent votre reprise.",
    },
  },
  "warmup.done": {
    subject: "Le préchauffage de votre domaine est terminé",
    body: [
      "{domain} a envoyé {volume} e-mails en un jour avec une bonne distribution. Le préchauffage est terminé, ses campagnes partent donc maintenant à vitesse normale.",
    ],
    button: "Ouvrir le domaine",
  },
  "webhook.failing": {
    subject: "Les livraisons d’un webhook échouent",
    body: [
      "Les {streak} dernières livraisons vers {url} ont échoué à chaque tentative : {team} manque donc des événements.",
      "Vérifiez que le récepteur est en marche, répond vite en 2xx et utilise le secret de signature actuel. Les tentatives continuent toutes seules ; après {disableAfter} livraisons échouées d’affilée, l’endpoint est désactivé.",
    ],
    button: "Ouvrir l’endpoint",
    muted: [
      "Vous recevez cet e-mail une fois par épisode ; il se termine quand une livraison réussit.",
    ],
  },
  "webhook.auto_disabled": {
    subject: "Un endpoint de webhook a été désactivé après des échecs répétés",
    body: [
      "{url} a été désactivé automatiquement après {after} livraisons d’affilée échouées à chaque tentative. Les événements ne sont plus mis en file pour lui.",
      "Réparez le récepteur, puis réactivez l’endpoint depuis sa page. Les événements survenus pendant sa désactivation ne sont pas renvoyés.",
    ],
    button: "Ouvrir l’endpoint",
    muted: [
      "Vous recevez cet e-mail chaque fois qu’un endpoint d’une équipe que vous possédez est désactivé automatiquement.",
    ],
  },
  "webhook.backlog": {
    subject: "Les livraisons d’un webhook s’accumulent",
    body: [
      "{queued} livraisons vers {url} sont en attente ; la plus ancienne attend depuis {age}. Le récepteur est lent, limite le débit ou échoue, et les événements lui arrivent donc en retard.",
      "Les livraisons de plus de 24 heures sont abandonnées. Accélérez le récepteur, ou n’abonnez l’endpoint qu’aux événements dont il a besoin.",
    ],
    button: "Ouvrir l’endpoint",
    muted: ["Vous recevez cet e-mail au plus une fois par jour et par endpoint."],
    extra: { moreThan: "Plus de {n}" },
  },
  "inbox.attention": {
    subject: "Vos boîtes de réception ont besoin de vous",
    body: ["Aujourd’hui pour l’instant : {counts}.", "Regardez-les dans le tableau de bord."],
    button: "Voir les boîtes de réception",
    extra: {
      "quarantined.one": "{n} e-mail en quarantaine",
      "quarantined.other": "{n} e-mails en quarantaine",
      "drafts.one": "{n} brouillon en attente d’approbation",
      "drafts.other": "{n} brouillons en attente d’approbation",
      "refused.one": "{n} envoi refusé par les règles de vos boîtes",
      "refused.other": "{n} envois refusés par les règles de vos boîtes",
    },
  },
  "billing.payment_failed": {
    subject: "Échec du paiement de votre forfait {plan}",
    body: [
      "Pour {team}, nous n’avons pas pu débiter la carte enregistrée pour le forfait {plan}.",
      "{retry} Pour le moment, {team} garde son forfait {plan} ({cap}){overage}. Si la facture reste impayée, Stripe annule l’abonnement et {team} revient au forfait Free ({freeCap} e-mails par jour).",
    ],
    button: "Payer la facture",
    muted: ["Ou mettez la carte à jour dans Facturation : {billingUrl}"],
    extra: {
      retryOn: "Stripe réessaie le {date}.",
      noRetry: "Stripe ne réessaie pas tout seul.",
      overagePaused:
        ", mais le dépassement est en pause jusqu’au règlement de la facture : les envois s’arrêtent donc au volume inclus",
    },
  },
  "billing.plan_activated": {
    subject: "Votre équipe est en {plan}",
    body: [
      "Votre abonnement est actif : {plan} permet d’envoyer {cap}, et les e-mails retenus par l’ancienne limite ne l’attendent plus.",
      "Les reçus et les factures viennent de Stripe ; l’abonnement se gère dans Facturation.",
    ],
    button: "Ouvrir la facturation",
  },
  "billing.plan_changed": {
    subject: "Votre équipe est passée de {old} à {new}",
    body: [
      "{team} est maintenant en {new}, qui permet d’envoyer {cap}. Avec une limite plus basse, les envois déjà acceptés ne changent pas ; au-delà de la nouvelle limite, les forfaits quotidiens attendent le jour UTC suivant et les forfaits mensuels facturent le dépassement (s’il est activé) ou refusent les nouveaux envois par l’API jusqu’au renouvellement de la période.",
      "Un passage à un forfait supérieur est facturé tout de suite pour le reste de la période, avec le dépassement déjà utilisé ; un passage à un forfait inférieur s’applique au renouvellement, sans remboursement.",
    ],
    button: "Ouvrir la facturation",
  },
  "billing.cancel_scheduled": {
    subject: "Votre forfait {plan} se termine le {date}",
    body: [
      "{team} reste en {plan} jusqu’au {date} ; ensuite, retour au forfait Free ({freeCap} e-mails par jour).",
      "Vous avez changé d’avis ? Reprenez le forfait dans Facturation avant cette date et rien ne change.",
    ],
    button: "Ouvrir la facturation",
  },
  "billing.cancel_reminder": {
    subject: "Rappel : votre forfait {plan} se termine le {date}",
    body: [
      "Le {date}, {team} revient au forfait Free : {freeCap} e-mails par jour, et tout ce qui dépasse la limite attend le lendemain.",
      "Reprenez le forfait dans Facturation pour rester en {plan} ({cap}).",
    ],
    button: "Ouvrir la facturation",
  },
  "billing.downgraded": {
    subject: "Votre équipe est maintenant en Free",
    body: [
      "Le forfait {plan} s’est terminé le {date}. À partir d’aujourd’hui, {team} est en Free : jusqu’à {freeCap} e-mails par jour, le reste attend le jour UTC suivant, et les campagnes au-delà de la limite partent en plusieurs fois.",
      "Les domaines vérifiés, les contacts et les clés API ne changent pas. Reprenez un forfait dans Facturation dès que vous avez besoin de plus.",
    ],
    button: "Ouvrir la facturation",
  },
  "team.broadcasts_paused": {
    subject: "Campagnes en pause pour votre équipe",
    body: [
      "L’opérateur de l’instance a mis en pause les campagnes de {team} : {reason}",
      "Les e-mails transactionnels continuent de partir par l’API et le SMTP. Les campagnes programmées attendent, et aucune nouvelle ne peut partir, jusqu’à ce que l’opérateur les reprenne. Répondez à cet e-mail si vous avez des questions.",
    ],
    button: "Ouvrir les campagnes",
    extra: {
      complaints:
        "le taux de plaintes sur les e-mails envoyés ces 7 derniers jours a dépassé 0,1 %.",
      report: "un signalement d’abus a été reçu.",
      manual: "voir la note ci-dessous.",
      note: "Note de l’opérateur : {note}",
    },
  },
  "team.suspended": {
    subject: "Votre équipe est suspendue",
    body: [
      "L’opérateur de l’instance a suspendu {team} : {reason}",
      "Tous les envois sont refusés et les campagnes sont en attente. Les clés API, les domaines, les contacts et l’historique ne changent pas, et une équipe rétablie envoie de nouveau en moins d’une minute. Répondez à cet e-mail pour régler la situation.",
    ],
    button: "Ouvrir le tableau de bord",
    extra: {
      reputation:
        "ses taux de rebonds ou de plaintes menacent la réputation d’envoi que partage la plateforme.",
      non_payment: "une facture est restée impayée.",
      manual: "voir la note ci-dessous.",
      note: "Note de l’opérateur : {note}",
    },
  },
  "team.reinstated": {
    subject: "Votre équipe est rétablie",
    body: [
      "L’opérateur de l’instance a rétabli {team}. Les envois repartent, et les campagnes en attente reprennent toutes seules dans les 15 minutes.",
    ],
    button: "Ouvrir le tableau de bord",
  },
  "team.sending_pause_lifted": {
    subject: "La pause de vos envois est levée",
    body: [
      "Nous avons levé la pause d’envoi de {team}. Les nouveaux envois sont de nouveau acceptés, et les rebonds définitifs à l’origine de la pause ne comptent plus dans son taux de rebonds.{waiting}",
      "Les e-mails refusés pendant la pause n’ont pas été conservés. Renvoyez ceux qui sont encore utiles.",
      "Tous les rebonds comptent à partir de maintenant. Si le taux de rebonds définitifs atteint de nouveau {limit}, l’envoi se remet en pause et reprend tout seul quand le taux repasse sous le seuil. Répondez à cet e-mail si vous avez des questions.",
    ],
    button: "Ouvrir les statistiques",
    extra: { waiting: " Les e-mails qui attendaient partent en ce moment." },
  },
  "monitor.alert": {
    subject: "Surveillance du contenu : une équipe à regarder",
    body: [
      "Pour {team}, le risque de la surveillance du contenu a atteint {risk} (niveau {tier}, {samples} échantillons jugés ces 7 derniers jours, {flagged} au-dessus du seuil de signalement). Le modèle lit un échantillon des e-mails acceptés ; cette alerte, à elle seule, ne met rien en pause et ne retient rien.",
      "Ouvrez la page d’examen pour voir les verdicts, les contrôles du contenu et l’historique de l’équipe, puis décidez. Cet avis se répète au plus une fois par jour et par équipe tant que le risque reste au-dessus du seuil.",
    ],
    button: "Ouvrir l’examen",
    extra: {
      new: "nouvelle",
      probation: "probation",
      established: "établie",
      trusted: "de confiance",
      exempt: "exemptée",
    },
  },
  "monitor.new_account_held": {
    subject: "Les e-mails d’une nouvelle équipe attendent à cause de la limite de nouveau compte",
    body: [
      "{team}, créée le {createdAt}, a atteint la limite de nouveau compte après {sent} envois. Ses e-mails sont acceptés et attendent ; ils partent dès que la limite le permet.",
      "Ouvrez la page d’examen pour regarder l’équipe et, si vous la connaissez, y contourner la limite.",
    ],
    button: "Ouvrir l’examen",
    muted: ["Envoyé à l’opérateur de l’instance une fois par équipe."],
  },
  "monitor.broadcasts_paused": {
    subject: "La surveillance du contenu a mis en pause les campagnes d’une équipe",
    body: [
      "{team} est au niveau Nouvelle : un message échantillonné a obtenu {score} et son risque est de {risk}. Selon la règle de pause, ses campagnes sont maintenant en attente ; les e-mails transactionnels partent toujours.",
      "L’équipe voit ses campagnes en pause dans l’attente d’un examen. Ouvrez la page d’examen pour lire les verdicts et reprendre, suspendre ou lever.",
    ],
    button: "Ouvrir l’examen",
  },
  "monitor.team_held": {
    subject: "La surveillance du contenu a retenu une équipe pour examen",
    body: [
      "{team} est au niveau Nouvelle et un message échantillonné a obtenu {score} ({verdict}). {rule} Selon la règle de retenue, rien de l’équipe ne part : les e-mails qu’elle envoie par l’API et le SMTP sont acceptés et mis en attente, les e-mails en file et les campagnes attendent, les nouvelles campagnes sont refusées, et son tenant SES est désactivé là où les tenants sont activés. Un message jugé avant son envoi attend avec les autres ; un message jugé après était déjà parti.",
      "Le propriétaire n’est pas prévenu par e-mail : le tableau de bord indique que l’envoi est en pause dans l’attente d’un examen, et l’API et le SMTP répondent comme pour tout envoi accepté. Ouvrez la page d’examen pour libérer l’équipe, ce qui envoie les e-mails retenus, ou pour la suspendre pour hameçonnage.",
    ],
    button: "Ouvrir l’examen",
    extra: {
      score: "Ce seul verdict a retenu l’équipe : le score de retenue est de {line}.",
      young_domain:
        "Ce seul verdict a retenu l’équipe : il a atteint {line} alors que le domaine d’envoi de l’équipe avait moins de 7 jours, ou un âge inconnu.",
      young_link:
        "Ce seul verdict a retenu l’équipe : il a atteint {line} sur un e-mail avec un lien vers une nouvelle destination enregistrée il y a moins de 7 jours.",
      repeat:
        "Ce verdict a retenu l’équipe : c’est son verdict de type hameçonnage numéro {n} à {line} ou plus en 7 jours.",
    },
  },
  "monitor.team_linked": {
    subject: "Une nouvelle équipe correspond à une équipe suspendue pour hameçonnage",
    body: [
      "{team} correspond à {linked}, une équipe que vous avez suspendue pour hameçonnage, sur : {matches}. {held}",
      "Ouvrez la page d’examen pour voir ce qui correspond, puis libérez l’équipe ou suspendez-la pour hameçonnage.",
    ],
    button: "Ouvrir l’examen",
    extra: {
      held: "Elle est retenue pour examen : ses e-mails attendent votre décision, et son propriétaire voit l’envoi en pause dans l’attente d’un examen, sans e-mail à ce sujet.",
      notHeld:
        "Elle n’est pas retenue : une correspondance retient une nouvelle équipe quand elle envoie, et seulement si elle comprend une adresse e-mail, une carte ou deux types d’indices et que la retenue automatique est activée.",
      display_name: "nom de l’expéditeur",
      subject: "objet",
      sending_domain: "nom de domaine",
      link_domain: "domaine de lien",
      phone: "numéro de téléphone",
      text_hash: "texte de l’e-mail",
      card: "carte",
      ip: "adresse IP",
      address: "adresse e-mail",
    },
  },
  "monitor.degraded": {
    subject: "Surveillance du contenu : {rate} des échantillons non jugés depuis une heure",
    body: [
      "{unjudged} échantillons sur {samples} tirés depuis une heure n’ont pas été jugés ({provider} · {model}). Un échantillon non jugé ne change aucun risque et n’ouvre aucun signalement. Tant que le juge échoue, les e-mails d’une nouvelle équipe depuis un domaine d’envoi de moins de 7 jours, ou d’âge inconnu, attendent : le juge est réessayé pendant quelques minutes, puis l’e-mail vous attend dans Confiance et sécurité, où {parked} attendent en ce moment. Tout le reste est envoyé puis jugé ensuite.",
      "Les causes courantes sont un fournisseur limité ou injoignable, une clé API invalide ou révoquée, ou des réponses que la surveillance n’a pas pu lire. La carte Santé de la console affiche la part non jugée.",
    ],
    button: "Ouvrir la console",
    muted: [
      "Envoyé à l’opérateur de l’instance au plus une fois toutes les six heures tant que la part reste au-dessus de 20 %, que le fournisseur refuse la clé API, ou que l’analyse avant envoi abandonne des e-mails.",
    ],
  },
  "monitor.media_blocked": {
    subject: "Surveillance du contenu : le lecteur d’images a refusé les images d’un e-mail",
    body: [
      "Amazon Bedrock a refusé de lire les images d’un e-mail de {team} (HTTP 400). Bedrock répond ainsi quand sa détection d’abus bloque une image, ce qui comprend les contenus pédocriminels. Aucun aperçu de ces images n’est conservé.",
      "L’e-mail a été jugé après son envoi et était déjà distribué. Cela seul ne retient pas l’équipe, et l’équipe n’est pas prévenue. Un e-mail refusé avant l’envoi attend dans Confiance et sécurité et figure plutôt dans le résumé quotidien.",
    ],
    button: "Ouvrir la liste d’examen",
    muted: ["Envoyé à l’opérateur de l’instance au plus une fois par jour et par équipe."],
  },
  "monitor.digest": {
    subject: "Surveillance du contenu : résumé quotidien",
    body: [
      "Depuis le dernier résumé, la surveillance du contenu a enregistré ces avis. Aucun n’a retenu une équipe ni mis ses campagnes en pause : ces cas sont envoyés tout de suite.",
    ],
    button: "Ouvrir la liste d’examen",
    muted: [
      "Envoyé à l’opérateur de l’instance une fois par jour, seulement s’il y a quelque chose à signaler. Il ne donne que des totaux : les e-mails, les destinations et les verdicts sont sur la page d’examen de chaque équipe.",
    ],
    extra: {
      team: "{team} : {counts}. {page}",
      "destination_parked.one": "{n} mise en attente d’e-mails vers une nouvelle destination",
      "destination_parked.other": "{n} mises en attente d’e-mails vers de nouvelles destinations",
      "destination_revoked.one": "{n} e-mail qui a retiré la validation d’une destination",
      "destination_revoked.other": "{n} e-mails qui ont retiré la validation de destinations",
      "media_blocked.one": "{n} e-mail dont le lecteur d’images a refusé les images",
      "media_blocked.other": "{n} e-mails dont le lecteur d’images a refusé les images",
      vouch_ending: "{team} : la caution pour son contenu se termine le {date} (UTC). {page}",
    },
  },
} as const satisfies Record<AccountMailKind, AccountMailEntry>;

/** Sentences several kinds share, filled by the builders. */
export const frPhrases = {
  capUpToDay: "jusqu’à {n} e-mails par jour",
  capUpToMonth: "jusqu’à {n} e-mails par mois",
  capNone: "sans limite d’envoi",
} as const satisfies Record<MailPhraseKey, string>;
