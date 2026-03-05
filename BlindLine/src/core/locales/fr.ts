
// FRENCH
export const fr = {
  translation: {
    landing: {
      appName: "BlindLine",
      tagline: "Voyagez ensemble, voyagez librement",
      description:
        "Nous mettons en relation des voyageurs aveugles ou malvoyants avec des bénévoles afin de faciliter les trajets en train dans toute la Belgique",
      needAssistance: {
        title: "J'ai besoin d'aide",
        description:
          "Trouvez un bénévole accompagnateur qui voyagera avec vous",
        button: "Demander un trajet"
      },
      wantToHelp: {
        title: "Je veux aider",
        description:
          "Offrez de votre temps pour accompagner une personne malvoyante lors de son voyage",
        button: "Devenir bénévole"
      },
      howItWorks: {
        title: "Comment ça fonctionne",
        planYourTrip: {
          title: "Planifiez votre voyage",
          description:
            "Entrez la gare de départ, la gare d'arrivée et l'heure de départ souhaitée"
        },
        getMatched: {
          title: "Trouvez un accompagnateur",
          description:
            "Notre plateforme trouvera un bénévole vérifié voyageant sur le même trajet"
        },
        connectAndConfirm: {
          title: "Connectez-vous et confirmez",
          description:
            "Discutez avec la personne correspondante et confirmez le lieu de rendez-vous"
        },
        travelTogether: {
          title: "Voyagez ensemble",
          description:
            "Rencontrez-vous à la gare et voyagez en toute confiance"
        }
      },
      partner: {
        initiative: "Initiative Markgrave",
        accessibleTravel: "Collaboration pour des voyages accessibles"
      }
    },

    home: {
      tagline_traveler: "Votre voyage, notre soutien",
      tagline_volunteer: "Faites la différence aujourd'hui",
      needAssistance: {
        title: "J'ai besoin d'aide",
        description:
          "Trouvez un bénévole accompagnateur qui voyagera avec vous",
        button: "Demander un trajet"
      },
      wantToHelp: {
        title: "Je veux aider",
        description:
          "Offrez de votre temps pour accompagner une personne malvoyante lors de son voyage",
        button: "Voir les trajets disponibles"
      }
    },

    profile: {
      title: "Profil",
      user_type: {
        traveler: "Voyageur",
        volunteer: "Bénévole"
      },
      no_email: "Pas d'e-mail",
      sections: {
        info: "Informations du profil",
        preferences: "Préférences",
        volunteer: "Profil bénévole"
      },
      fields: {
        email: "E-mail",
        phone: "Téléphone",
        not_set: "Non défini",
        placeholder_email: "Entrez l'e-mail",
        placeholder_phone: "Entrez le numéro de téléphone"
      },
      actions: {
        edit: "Modifier",
        cancel: "Annuler",
        save_changes: "Enregistrer les modifications",
        saving: "Enregistrement...",
        save_preferences: "Enregistrer les préférences",
        save_volunteer: "Enregistrer le profil bénévole",
        logout: "Se déconnecter"
      },
      alerts: {
        saved_title: "Enregistré",
        traveler_msg: "Vos préférences ont été mises à jour.",
        volunteer_msg: "Votre profil bénévole a été mis à jour.",
        error_profile: "Impossible d'enregistrer le profil",
        error_prefs: "Impossible d'enregistrer les préférences",
        error_volunteer: "Impossible d'enregistrer le profil bénévole",
        error_logout: "Impossible de se déconnecter"
      },

      volunteer_info: {
        why_title: "Pourquoi c'est important",
        why_text:
          "Votre profil nous aide à vous associer avec des voyageurs ayant besoin d'aide de dernière minute, sans réservation NMBS 24 heures à l'avance. Définissez votre disponibilité et vos gares préférées.",
        availability_title: "Disponibilité",
        availability_hint:
          "Ajoutez des plages horaires où vous pouvez être bénévole",
        routes_title: "Trajets préférés",
        routes_hint:
          "Ajoutez des paires de gares où vous pouvez aider",
        languages_title: "Langues parlées",
        languages_hint: "Sélectionnez toutes celles qui s'appliquent",
        assisting_title: "Je me sens à l'aise pour aider avec",
        assisting_hint: "Sélectionnez toutes celles qui s'appliquent",
        contact_title: "Contact préféré",
        add_window: "Ajouter un créneau",
        add_route: "Ajouter un trajet",
        close_route: "Fermer",
        add_route_btn: "Ajouter un trajet"
      },

      availability_form: {
        day: "Jour",
        from: "De",
        to: "À",
        error_day_title: "Choisissez un jour",
        error_day_msg: "Veuillez choisir un jour de la semaine.",
        error_time_title: "Choisissez les heures",
        error_time_msg:
          "Veuillez choisir une heure de début et de fin.",
        error_range_title: "Plage invalide",
        error_range_msg:
          "L'heure de fin doit être après l'heure de début."
      },

      route_form: {
        from: "De",
        to: "À",
        error_dep_title: "Choisissez une gare de départ",
        error_dep_msg: "Veuillez choisir une gare de départ.",
        error_arr_title: "Choisissez une gare d'arrivée",
        error_arr_msg: "Veuillez choisir une gare d'arrivée.",
        error_dup_title: "Doublon",
        error_dup_msg: "Ce trajet a déjà été ajouté."
      },

      days: ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"],

      contact_methods: {
        chat: "Chat dans l'application",
        phone: "Appel téléphonique",
        sms: "SMS"
      }
    },

    request_trip: {
      header: "Demander un trajet",
      subtitle:
        "Dites-nous où vous voulez aller et nous trouverons un bénévole pour vous accompagner",
      labels: {
        departure: "Gare de départ",
        arrival: "Gare d'arrivée",
        date: "Date de départ",
        time: "Heure de départ"
      },
      placeholders: {
        departure: "Sélectionnez la gare de départ",
        arrival: "Sélectionnez la gare d'arrivée"
      },
      validation: {
        error_dep: "Sélectionnez une gare de départ",
        error_arr: "Sélectionnez une gare d'arrivée",
        error_same:
          "Les gares de départ et d'arrivée ne peuvent pas être identiques",
        error_future:
          "Choisissez une date et une heure dans le futur"
      },
      alerts: {
        success_title: "Trajet envoyé !",
        success_msg:
          "Votre demande a été envoyée. Nous vous informerons lorsqu'un bénévole sera trouvé.",
        error_title: "Erreur",
        error_msg:
          "Impossible d'envoyer la demande. Veuillez réessayer."
      },
      button: "Envoyer la demande",
      next_steps: {
        title: "Et ensuite ?",
        step1:
          "Votre demande est visible pour tous les bénévoles disponibles",
        step2:
          "Un bénévole voyageant sur un trajet similaire proposera son aide",
        step3:
          "Vous recevrez une notification et pourrez voir la correspondance dans « Mes voyages »"
      }
    },

    login: {
      welcome: "Bon retour",
      signInContinue:
        "Connectez-vous pour continuer votre voyage",
      emailLabel: "E-mail",
      emailPlaceholder: "Entrez votre e-mail",
      passwordLabel: "Mot de passe",
      passwordPlaceholder: "Entrez votre mot de passe",
      showPassword: "Afficher le mot de passe",
      hidePassword: "Masquer le mot de passe",
      errorFillFields:
        "Veuillez remplir tous les champs.",
      errorLoginFailed: "Échec de la connexion",
      forgotPassword: "Mot de passe oublié ?",
      signInButton: "Se connecter",
      signingInButton: "Connexion...",
      noAccount: "Vous n'avez pas de compte ?",
      signUpLink: "S'inscrire"
    }
  }
};

export default fr;
