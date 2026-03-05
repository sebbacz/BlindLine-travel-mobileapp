const languages = {
  en: {
    translation: {
      landing: {
        appName: "BlindLine",
        tagline: "Travel together, travel freely",
        description: "Connecting visually impaired travelers with volunteers for seamless train journeys across Belgium",
        needAssistance: { title: "I Need Assistance", description: "Find a volunteer companion to travel with you on your train journey", button: "Request a Trip" },
        wantToHelp: { title: "I Want to Help", description: "Volunteer your time to accompany a visually impaired traveler", button: "Become a Volunteer" },
        howItWorks: {
          title: "How It Works",
          planYourTrip: { title: "Plan Your Trip", description: "Enter your departure, destination, and preferred travel time" },
          getMatched: { title: "Get Matched", description: "Our platform finds a verified volunteer traveling the same route" },
          connectAndConfirm: { title: "Connect & Confirm", description: "Chat with your match and confirm the meeting point" },
          travelTogether: { title: "Travel Together", description: "Meet at the station and enjoy your journey with confidence" }
        },
        partner: { initiative: "A Markgrave Initiative", accessibleTravel: "Working together for accessible travel" }
      },
      home: {
        tagline_traveler: "Your journey, our support",
        tagline_volunteer: "Make a difference today",
        needAssistance: {
          title: "I Need Assistance",
          description: "Find a volunteer companion to travel with you on your train journey",
          button: "Request a Trip"
        },
        wantToHelp: {
          title: "I Want to Help",
          description: "Volunteer your time to accompany a visually impaired traveler",
          button: "View Available Trips"
        }
      },
      profile: {
        title: "Profile",
        user_type: {
          traveler: "Traveler",
          volunteer: "Volunteer"
        },
        no_email: "No email",
        sections: {
          info: "Profile Information",
          preferences: "Preferences",
          volunteer: "Volunteer Profile"
        },
        fields: {
          email: "Email",
          phone: "Phone",
          not_set: "Not set",
          placeholder_email: "Enter email",
          placeholder_phone: "Enter phone number"
        },
        actions: {
          edit: "Edit",
          cancel: "Cancel",
          save_changes: "Save Changes",
          saving: "Saving...",
          save_preferences: "Save Preferences",
          save_volunteer: "Save Volunteer Profile",
          logout: "Log Out"
        },
        alerts: {
          saved_title: "Saved",
          traveler_msg: "Your preferences have been updated.",
          volunteer_msg: "Your volunteer profile has been updated.",
          error_profile: "Failed to save profile",
          error_prefs: "Failed to save preferences",
          error_volunteer: "Failed to save volunteer profile",
          error_logout: "Failed to log out"
        },
        volunteer_info: {
          why_title: "Why this matters",
          why_text: "Your profile helps match you with travelers who need last-minute assistance without NMBS 24-hour reservations. Set your availability and preferred stations so we can find the right trips for you.",
          availability_title: "Availability windows",
          availability_hint: "Add time slots when you can volunteer",
          routes_title: "Preferred routes",
          routes_hint: "Add station pairs you can help with",
          languages_title: "Languages you speak",
          languages_hint: "Select all that apply",
          assisting_title: "Comfortable assisting with",
          assisting_hint: "Select all that apply",
          contact_title: "Preferred contact",
          add_window: "Add Window",
          add_route: "Add a route",
          close_route: "Close",
          add_route_btn: "Add Route"
        },
        availability_form: {
          day: "Day",
          from: "From",
          to: "To",
          error_day_title: "Select a day",
          error_day_msg: "Please pick a day of the week.",
          error_time_title: "Select times",
          error_time_msg: "Please pick a start and end time.",
          error_range_title: "Invalid range",
          error_range_msg: "End time must be after start time."
        },
        route_form: {
          from: "From",
          to: "To",
          error_dep_title: "Select departure",
          error_dep_msg: "Please pick a departure station.",
          error_arr_title: "Select arrival",
          error_arr_msg: "Please pick an arrival station.",
          error_dup_title: "Duplicate",
          error_dup_msg: "This route is already added."
        },
        days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        contact_methods: {
          chat: "In-app chat",
          phone: "Phone call",
          sms: "SMS"
        }
      },
      request_trip: {
        header: "Request a Trip",
        subtitle: "Tell us where you want to go and we'll find a volunteer to accompany you",
        labels: {
          departure: "Departure Station",
          arrival: "Arrival Station",
          date: "Departure Date",
          time: "Departure Time"
        },
        placeholders: {
          departure: "Select departure station",
          arrival: "Select arrival station"
        },
        validation: {
          error_dep: "Please select a departure station",
          error_arr: "Please select an arrival station",
          error_same: "Departure and arrival stations cannot be the same",
          error_future: "Please select a future date and time"
        },
        alerts: {
          success_title: "Trip Requested!",
          success_msg: "Your trip request has been submitted. We will notify you when a volunteer is matched.",
          error_title: "Error",
          error_msg: "Failed to create trip request. Please try again."
        },
        button: "Request Trip",
        next_steps: {
          title: "What happens next?",
          step1: "Your request will be visible to all available volunteers",
          step2: "A volunteer traveling a similar route will offer to help",
          step3: "You'll be notified and can view your match in \"My Trips\""
        }
      },
      login: {
        welcome: "Welcome Back",
        signInContinue: "Sign in to continue your journey",
        emailLabel: "Email",
        emailPlaceholder: "Enter your email",
        passwordLabel: "Password",
        passwordPlaceholder: "Enter your password",
        showPassword: "Show password",
        hidePassword: "Hide password",
        errorFillFields: "Please fill in all fields.",
        errorLoginFailed: "Login failed",
        forgotPassword: "Forgot Password?",
        signInButton: "Sign In",
        signingInButton: "Signing in...",
        noAccount: "Don't have an account?",
        signUpLink: "Sign Up"
      },
      welcome: {
        title: "Welcome to BlindLine!",
        description: "Let's set up your profile so we can match you with the best volunteers for your train journeys.",
        subtitle: "We'll ask you 4 quick questions about your needs and preferences.",
        button: "Get Started"
      },
      onboarding_vision: {
        progress: "Step 1 of 4",
        question: "What type of visual impairment do you have?",
        options: {
          completely_blind: "Completely blind",
          low_vision: "Low vision",
          skip: "Prefer not to say"
        },
        nextButton: "Next"
      },
      onboarding_mobility: {
        progress: "Step 2 of 4",
        question: "Do you use any mobility aids?",
        hint: "Select all that apply",
        options: {
          white_cane: "White cane",
          guide_dog: "Guide dog",
          wheelchair: "Wheelchair",
          skip: "Skip"
        },
        nextButton: "Next"
      },
      onboarding_assistance: {
        progress: "Step 3 of 4",
        question: "What assistance do you need during travel?",
        hint: "Select all that apply",
        options: {
          finding_platform: "Finding the platform",
          boarding_train: "Boarding the train",
          finding_seat: "Finding a seat",
          guidance_station: "Guidance inside station",
          announcements: "Assistance with announcements"
        },
        nextButton: "Next"
      },
      onboarding_language: {
        progress: "Step 4 of 4",
        question: "What is your preferred language?",
        options: {
          dutch: "Dutch",
          english: "English",
          french: "French",
          skip: "Skip"
        },
        completeButton: "Complete",
        savingButton: "Saving...",
        error: "Failed to save profile"
      },
      volunteer_home: {
        loading_trips: "Loading available trips...",
        availability: {
          available: "You're Available!",
          set_available: "Set Available",
          showing_trips: "Showing available trips",
          turn_on: "Turn on to see trip requests",
          alert_available_title: "You're Available!",
          alert_available_msg: "You are now available to help travelers. Check for available trips!",
          alert_unavailable_title: "Status Updated",
          alert_unavailable_msg: "You are no longer available. You won't see new trip requests.",
          error_update: "Failed to update availability"
        },
        header: {
          title: "Help a Traveler",
          subtitle: "Browse trip requests from visually impaired travelers who need a companion"
        },
        stats: {
          available_trips: "Available Trips"
        },
        trips_section: {
          title: "Trips Needing Help",
          from: "From",
          to: "To",
          traveler_needs: "Traveler needs assistance",
          offer_button: "Offer to Help",
          time_in_days: "in {{count}} day",
          time_in_days_plural: "in {{count}} days",
          time_in_hours: "in {{count}} hour",
          time_in_hours_plural: "in {{count}} hours",
          time_soon: "Soon"
        },
        offer_help: {
          alert_title: "Offer Help",
          alert_msg: "Would you like to accompany the traveler from {{departure}} to {{arrival}}?",
          cancel: "Cancel",
          confirm: "Yes, I'll Help",
          success_title: "Success!",
          success_msg: "You have been matched with the traveler. Check \"My Trips\" for details.",
          error_offer: "Failed to offer help"
        },
        empty_state: {
          not_available_title: "You're Not Available",
          not_available_msg: "Toggle the availability switch above to start seeing and helping travelers.",
          no_trips_title: "No Trips Available",
          no_trips_msg: "All travelers currently have companions. Check back later or pull down to refresh."
        },
        tips: {
          title: "Volunteer Tips",
          tip1: "Meet at the designated meeting point 10 minutes early",
          tip2: "Offer your elbow for the traveler to hold",
          tip3: "Describe the surroundings and any obstacles"
        }
      },
      volunteer_trips: {
        loading: "Loading your trips...",
        mobility_labels: {
          white_cane: "White cane",
          guide_dog: "Guide dog",
          wheelchair: "Wheelchair"
        },
        assistance_labels: {
          finding_platform: "Finding platform",
          boarding_train: "Boarding train",
          finding_seat: "Finding a seat",
          guidance_station: "Station guidance",
          announcements: "Announcements"
        },
        status: {
          pending: "Awaiting Your Response",
          matched: "Matched",
          completed: "Completed",
          canceled: "Canceled",
          unknown: "Unknown"
        },
        sections: {
          pending: "Pending Requests",
          active: "Active Commitments",
          past: "Past Trips"
        },
        labels: {
          from: "From",
          to: "To",
          needs_help: "Traveler needs your help",
          helping: "You are helping",
          helped: "You helped",
          needs_prefix: "Needs: "
        },
        actions: {
          accept: "Accept",
          decline: "Decline",
          complete: "Complete Trip",
          cancel: "Cancel"
        },
        alerts: {
          accept_title: "Accept Trip",
          accept_msg: "Accept to help with the trip from {{departure}} to {{arrival}}?",
          accept_success_title: "Accepted!",
          accept_success_msg: "You have confirmed this trip. The traveler will be notified.",
          decline_title: "Decline Trip",
          decline_msg: "Are you sure? The system will try to find another volunteer for this traveler.",
          decline_success_title: "Declined",
          decline_success_msg: "The trip has been declined.",
          cancel_title: "Cancel Assistance",
          cancel_msg: "Are you sure you want to cancel your offer to help with this trip?",
          cancel_success_title: "Cancelled",
          cancel_success_msg: "Your offer has been cancelled.",
          complete_title: "Complete Trip",
          complete_msg: "Mark this trip as completed?",
          complete_success_title: "Trip Completed",
          complete_success_msg: "Thank you for helping! Your assistance makes a real difference."
        },
        empty: {
          no_active: "No active trips",
          no_active_hint_pending: "Accept a pending request above to get started",
          no_active_hint_none: "Browse available trips to offer your help",
          no_past: "No past trips yet"
        },
        impact: {
          title: "Your Impact",
          trips_completed: "Trips Completed",
          thank_you: "Thank You!"
        }
      },
      location_sharing: {
        screen_title: 'Traveler Location',
        share_label: 'Share My Location',
        sharing_active: 'Sharing active',
        track_button: 'Track Traveler',
        waiting: "Waiting for traveler's location...",
        last_updated: 'Last updated',
        seconds_ago: '{{count}}s ago',
        permission_denied_title: 'Location Permission Denied',
        permission_denied_msg: 'Please enable location access in your device settings.',
        error_share: 'Failed to share location',
      },
      traveler_trips: {
        loading: "Loading your trips...",
        plan_new_trip: "Plan New Trip",
        sections: {
          upcoming: "Upcoming Trips",
          past: "Past Trips"
        },
        status: {
          matched: "Matched",
          pending: "Pending",
          completed: "Completed",
          canceled: "Canceled",
          waiting: "Waiting for a volunteer match..."
        },
        labels: {
          traveling_with: "Traveling with",
          traveled_with: "Traveled with"
        },
        actions: {
          cancel_trip: "Cancel Trip"
        },
        alerts: {
          cancel_title: "Cancel Trip",
          cancel_msg: "Are you sure you want to cancel this trip request?",
          cancel_success_title: "Cancelled",
          cancel_success_msg: "Your trip has been cancelled.",
          error_cancel: "Failed to cancel"
        },
        empty: {
          no_upcoming: "No upcoming trips",
          no_upcoming_hint: "Tap \"Plan New Trip\" to get started",
          no_past: "No past trips"
        }
      }
    },
  },
  nl: {
    translation: {
      landing: {
        appName: "BlindLine",
        tagline: "Samen reizen, vrij reizen",
        description: "Blinde en slechtziende reizigers verbinden met vrijwilligers voor naadloze treinreizen door heel België",
        needAssistance: { title: "Ik heb hulp nodig", description: "Vind een vrijwillige begeleider om met je mee te reizen op je treinreis", button: "Een ritaanvraag" },
        wantToHelp: { title: "Ik wil helpen", description: "Stel je tijd beschikbaar om een visueel beperkte reiziger te begeleiden", button: "Word vrijwilliger" },
        howItWorks: {
          title: "Hoe het werkt",
          planYourTrip: { title: "Plan je reis", description: "Voer je vertrek, bestemming en gewenste reistijd in" },
          getMatched: { title: "Word gekoppeld", description: "Ons platform vindt een geverifieerde vrijwilliger die dezelfde route reist" },
          connectAndConfirm: { title: "Maak verbinding en bevestig", description: "Chat met je match en bevestig het ontmoetingspunt" },
          travelTogether: { title: "Samen reizen", description: "Ontmoet elkaar op het station en geniet vol vertrouwen van je reis" }
        },
        partner: { initiative: "Een initiatief van Markgrave", accessibleTravel: "Samenwerken voor toegankelijk reizen" }
      },
      home: {
        tagline_traveler: "Jouw reis, onze steun",
        tagline_volunteer: "Maak vandaag een verschil",
        needAssistance: {
          title: "Ik heb hulp nodig",
          description: "Vind een vrijwillige begeleider om met je mee te reizen op je treinreis",
          button: "Een ritaanvraag"
        },
        wantToHelp: {
          title: "Ik wil helpen",
          description: "Stel je tijd beschikbaar om een visueel beperkte reiziger te begeleiden",
          button: "Bekijk beschikbare reizen"
        }
      },
      profile: {
        title: "Profiel",
        user_type: {
          traveler: "Reiziger",
          volunteer: "Vrijwilliger"
        },
        no_email: "Geen e-mail",
        sections: {
          info: "Profielinformatie",
          preferences: "Voorkeuren",
          volunteer: "Vrijwilligersprofiel"
        },
        fields: {
          email: "E-mail",
          phone: "Telefoon",
          not_set: "Niet ingesteld",
          placeholder_email: "Voer e-mail in",
          placeholder_phone: "Voer telefoonnummer in"
        },
        actions: {
          edit: "Bewerken",
          cancel: "Annuleren",
          save_changes: "Wijzigingen opslaan",
          saving: "Opslaan...",
          save_preferences: "Voorkeuren opslaan",
          save_volunteer: "Vrijwilligersprofiel opslaan",
          logout: "Uitloggen"
        },
        alerts: {
          saved_title: "Opgeslagen",
          traveler_msg: "Je voorkeuren zijn bijgewerkt.",
          volunteer_msg: "Je vrijwilligersprofiel is bijgewerkt.",
          error_profile: "Profiel opslaan mislukt",
          error_prefs: "Voorkeuren opslaan mislukt",
          error_volunteer: "Vrijwilligersprofiel opslaan mislukt",
          error_logout: "Uitloggen mislukt"
        },
        volunteer_info: {
          why_title: "Waarom dit belangrijk is",
          why_text: "Je profiel helpt ons je te koppelen aan reizigers die op het laatste moment hulp nodig hebben zonder NMBS 24-uurs reserveringen. Stel je beschikbaarheid en voorkeursstations in zodat we de juiste reizen voor je kunnen vinden.",
          availability_title: "Beschikbaarheid",
          availability_hint: "Voeg tijdsloten toe wanneer je kunt vrijwilligen",
          routes_title: "Voorkeursroutes",
          routes_hint: "Voeg stationparen toe waarmee je kunt helpen",
          languages_title: "Talen die je spreekt",
          languages_hint: "Selecteer alles wat van toepassing is",
          assisting_title: "Comfortabel bij het helpen met",
          assisting_hint: "Selecteer alles wat van toepassing is",
          contact_title: "Voorkeurscontact",
          add_window: "Venster toevoegen",
          add_route: "Route toevoegen",
          close_route: "Sluiten",
          add_route_btn: "Route toevoegen"
        },
        availability_form: {
          day: "Dag",
          from: "Van",
          to: "Tot",
          error_day_title: "Selecteer een dag",
          error_day_msg: "Kies een dag van de week.",
          error_time_title: "Selecteer tijden",
          error_time_msg: "Kies een begin- en eindtijd.",
          error_range_title: "Ongeldig bereik",
          error_range_msg: "Eindtijd moet na begintijd liggen."
        },
        route_form: {
          from: "Van",
          to: "Naar",
          error_dep_title: "Selecteer vertrek",
          error_dep_msg: "Kies een vertrekstation.",
          error_arr_title: "Selecteer aankomst",
          error_arr_msg: "Kies een aankomststation.",
          error_dup_title: "Duplicaat",
          error_dup_msg: "Deze route is al toegevoegd."
        },
        days: ["Zo", "Ma", "Di", "Wo", "Do", "Vr", "Za"],
        contact_methods: {
          chat: "In-app chat",
          phone: "Telefoongesprek",
          sms: "SMS"
        }
      },
      request_trip: {
        header: "Een Reis Aanvragen",
        subtitle: "Vertel ons waar je heen wilt en wij vinden een vrijwilliger om je te begeleiden",
        labels: {
          departure: "Vertrekstation",
          arrival: "Aankomststation",
          date: "Vertrekdatum",
          time: "Vertrektijd"
        },
        placeholders: {
          departure: "Selecteer vertrekstation",
          arrival: "Selecteer aankomststation"
        },
        validation: {
          error_dep: "Selecteer een vertrekstation",
          error_arr: "Selecteer een aankomststation",
          error_same: "Vertrek- en aankomststations kunnen niet hetzelfde zijn",
          error_future: "Selecteer een datum en tijd in de toekomst"
        },
        alerts: {
          success_title: "Reis Aangevraagd!",
          success_msg: "Je ritaanvraag is ingediend. We laten het je weten als er een vrijwilliger is gevonden.",
          error_title: "Fout",
          error_msg: "Aanvragen van de reis mislukt. Probeer het opnieuw."
        },
        button: "Reis Aanvragen",
        next_steps: {
          title: "Wat gebeurt er nu?",
          step1: "Je aanvraag is zichtbaar voor alle beschikbare vrijwilligers",
          step2: "Een vrijwilliger die een vergelijkbare route reist, zal hulp aanbieden",
          step3: "Je krijgt bericht en kunt je match bekijken in \"Mijn reizen\""
        }
      },
      login: {
        welcome: "Welkom terug",
        signInContinue: "Meld je aan om je reis voort te zetten",
        emailLabel: "E-mail",
        emailPlaceholder: "Voer je e-mailadres in",
        passwordLabel: "Wachtwoord",
        passwordPlaceholder: "Voer je wachtwoord in",
        showPassword: "Wachtwoord tonen",
        hidePassword: "Wachtwoord verbergen",
        errorFillFields: "Vul alstublieft alle velden in.",
        errorLoginFailed: "Inloggen mislukt",
        forgotPassword: "Wachtwoord vergeten?",
        signInButton: "Aanmelden",
        signingInButton: "Aanmelden...",
        noAccount: "Heb je geen account?",
        signUpLink: "Registreren"
      },
      welcome: {
        title: "Welkom bij BlindLine!",
        description: "Laten we je profiel instellen zodat we je kunnen koppelen aan de beste vrijwilligers voor je treinreizen.",
        subtitle: "We stellen je 4 snelle vragen over je behoeften en voorkeuren.",
        button: "Beginnen"
      },
      onboarding_vision: {
        progress: "Step 1 van 4",
        question: "Welk type visuele beperking heeft u?",
        options: {
          completely_blind: "Volledig blind",
          low_vision: "Lage visie",
          skip: "Zeg ik liever niet"
        },
        nextButton: "Volgende"
      },
      onboarding_mobility: {
        progress: "Step 2 van 4",
        question: "Gebruikt u mobiliteitshulpmiddelen?",
        hint: "Selecteer alles wat van toepassing is",
        options: {
          white_cane: "Witte stok",
          guide_dog: "Geleidehond",
          wheelchair: "Rolstoel",
          skip: "Overslaan"
        },
        nextButton: "Volgende"
      },
      onboarding_assistance: {
        progress: "Step 3 van 4",
        question: "Welke assistentie heeft u nodig tijdens het reizen?",
        hint: "Selecteer alles wat van toepassing is",
        options: {
          finding_platform: "Het perron vinden",
          boarding_train: "Instappen in de trein",
          finding_seat: "Een zitplaats vinden",
          guidance_station: "Begeleiding in het station",
          announcements: "Hulp bij aankondigingen"
        },
        nextButton: "Volgende"
      },
      onboarding_language: {
        progress: "Step 4 van 4",
        question: "Wat is uw voorkeurstaal?",
        options: {
          dutch: "Nederlands",
          english: "Engels",
          french: "Frans",
          skip: "Overslaan"
        },
        completeButton: "Voltooien",
        savingButton: "Opslaan...",
        error: "Profiel opslaan mislukt"
      },
      volunteer_home: {
        loading_trips: "Beschikbare reizen laden...",
        availability: {
          available: "Je bent beschikbaar!",
          set_available: "Beschikbaar instellen",
          showing_trips: "Beschikbare reizen tonen",
          turn_on: "Zet aan om ritaanvragen te zien",
          alert_available_title: "Je bent beschikbaar!",
          alert_available_msg: "Je bent nu beschikbaar om reizigers te helpen. Bekijk beschikbare reizen!",
          alert_unavailable_title: "Status bijgewerkt",
          alert_unavailable_msg: "Je bent niet meer beschikbaar. Je ziet geen nieuwe ritaanvragen.",
          error_update: "Bijwerken beschikbaarheid mislukt"
        },
        header: {
          title: "Help een reiziger",
          subtitle: "Bekijk ritaanvragen van visueel beperkte reizigers die een begeleider nodig hebben"
        },
        stats: {
          available_trips: "Beschikbare reizen"
        },
        trips_section: {
          title: "Reizen die hulp nodig hebben",
          from: "Van",
          to: "Naar",
          traveler_needs: "Reiziger heeft hulp nodig",
          offer_button: "Hulp aanbieden",
          time_in_days: "over {{count}} dag",
          time_in_days_plural: "over {{count}} dagen",
          time_in_hours: "over {{count}} uur",
          time_in_hours_plural: "over {{count}} uur",
          time_soon: "Binnenkort"
        },
        offer_help: {
          alert_title: "Hulp aanbieden",
          alert_msg: "Wilt u de reiziger begeleiden van {{departure}} naar {{arrival}}?",
          cancel: "Annuleren",
          confirm: "Ja, ik help",
          success_title: "Succes!",
          success_msg: "Je bent gekoppeld aan de reiziger. Kijk bij \"Mijn reizen\" voor details.",
          error_offer: "Hulp aanbieden mislukt"
        },
        empty_state: {
          not_available_title: "Je bent niet beschikbaar",
          not_available_msg: "Zet de beschikbaarheidsschakelaar hierboven aan om reizigers te zien en te helpen.",
          no_trips_title: "Geen reizen beschikbaar",
          no_trips_msg: "Alle reizigers hebben momenteel begeleiding. Kom later terug of trek naar beneden om te vernieuwen."
        },
        tips: {
          title: "Tips voor vrijwilligers",
          tip1: "Ontmoet elkaar 10 minuten van tevoren op het afgesproken punt",
          tip2: "Bied je elleboog aan die de reiziger kan vasthouden",
          tip3: "Beschrijf de omgeving en eventuele obstakels"
        }
      },
      volunteer_trips: {
        loading: "Je reizen laden...",
        mobility_labels: {
          white_cane: "Witte stok",
          guide_dog: "Geleidehond",
          wheelchair: "Rolstoel"
        },
        assistance_labels: {
          finding_platform: "Perron vinden",
          boarding_train: "Instappen trein",
          finding_seat: "Zitplaats vinden",
          guidance_station: "Begeleiding station",
          announcements: "Aankondigingen"
        },
        status: {
          pending: "Wacht op uw reactie",
          matched: "Gekoppeld",
          completed: "Voltooid",
          canceled: "Geannuleerd",
          unknown: "Onbekend"
        },
        sections: {
          pending: "In afwachting van aanvragen",
          active: "Actieve verplichtingen",
          past: "Eerdere reizen"
        },
        labels: {
          from: "Van",
          to: "Naar",
          needs_help: "Reiziger heeft uw hulp nodig",
          helping: "U helpt",
          helped: "U heeft geholpen",
          needs_prefix: "Behoeften: "
        },
        actions: {
          accept: "Accepteren",
          decline: "Weigeren",
          complete: "Reis voltooien",
          cancel: "Annuleren"
        },
        alerts: {
          accept_title: "Reis accepteren",
          accept_msg: "Accepteren om te helpen met de reis van {{departure}} naar {{arrival}}?",
          accept_success_title: "Geaccepteerd!",
          accept_success_msg: "U heeft deze reis bevestigd. De reiziger krijgt bericht.",
          decline_title: "Reis weigeren",
          decline_msg: "Weet u het zeker? Het systeem zal proberen een andere vrijwilliger voor deze reiziger te vinden.",
          decline_success_title: "Geweigerd",
          decline_success_msg: "De reis is geweigerd.",
          cancel_title: "Assistentie annuleren",
          cancel_msg: "Weet u zeker dat u uw aanbod om te helpen bij deze reis wilt annuleren?",
          cancel_success_title: "Geannuleerd",
          cancel_success_msg: "Uw aanbod is geannuleerd.",
          complete_title: "Reis voltooien",
          complete_msg: "Deze reis als voltooid markeren?",
          complete_success_title: "Reis voltooid",
          complete_success_msg: "Bedankt voor je hulp! Uw hulp maakt een echt verschil."
        },
        empty: {
          no_active: "Geen actieve reizen",
          no_active_hint_pending: "Accepteer een lopende aanvraag hierboven om te beginnen",
          no_active_hint_none: "Bekijk beschikbare reizen om uw hulp aan te bieden",
          no_past: "Nog geen eerdere reizen"
        },
        impact: {
          title: "Je impact",
          trips_completed: "Reizen voltooid",
          thank_you: "Bedankt!"
        }
      },
      location_sharing: {
        screen_title: 'Locatie reiziger',
        share_label: 'Mijn locatie delen',
        sharing_active: 'Actief gedeeld',
        track_button: 'Reiziger volgen',
        waiting: 'Wachten op locatie van de reiziger...',
        last_updated: 'Laatste update',
        seconds_ago: '{{count}}s geleden',
        permission_denied_title: 'Locatietoegang geweigerd',
        permission_denied_msg: 'Schakel locatietoegang in via je apparaatinstellingen.',
        error_share: 'Locatie delen mislukt',
      },
      traveler_trips: {
        loading: "Je reizen laden...",
        plan_new_trip: "Nieuwe reis plannen",
        sections: {
          upcoming: "Aankomende reizen",
          past: "Eerdere reizen"
        },
        status: {
          matched: "Gekoppeld",
          pending: "In afwachting",
          completed: "Voltooid",
          canceled: "Geannuleerd",
          waiting: "Wachten op een vrijwilligersmatch..."
        },
        labels: {
          traveling_with: "Reist met",
          traveled_with: "Gereisd met"
        },
        actions: {
          cancel_trip: "Reis annuleren"
        },
        alerts: {
          cancel_title: "Reis annuleren",
          cancel_msg: "Weet je zeker dat je deze ritaanvraag wilt annuleren?",
          cancel_success_title: "Geannuleerd",
          cancel_success_msg: "Je reis is geannuleerd.",
          error_cancel: "Annuleren mislukt"
        },
        empty: {
          no_upcoming: "Geen aankomende reizen",
          no_upcoming_hint: "Tik op \"Nieuwe reis plannen\" om te beginnen",
          no_past: "Geen eerdere reizen"
        }
      }
    }
  }
};

export default languages;
