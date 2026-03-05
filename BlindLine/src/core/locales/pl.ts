// POLISH
export const pl = {
  translation: {
    landing: {
      appName: "BlindLine",
      tagline: "Podróżuj razem, podróżuj swobodnie",
      description:
        "Łączymy niewidomych i słabowidzących podróżnych z wolontariuszami, aby umożliwić płynne podróże pociągiem po całej Belgii",
      needAssistance: {
        title: "Potrzebuję pomocy",
        description:
          "Znajdź wolontariusza-opiekuna, który pojedzie z Tobą w podróży pociągiem",
        button: "Złóż prośbę o przejazd"
      },
      wantToHelp: {
        title: "Chcę pomóc",
        description:
          "Poświęć swój czas, aby towarzyszyć osobie z ograniczeniem wzroku w podróży",
        button: "Zostań wolontariuszem"
      },
      howItWorks: {
        title: "Jak to działa",
        planYourTrip: {
          title: "Zaplanuj podróż",
          description:
            "Wpisz stację początkową, docelową i preferowaną godzinę wyjazdu"
        },
        getMatched: {
          title: "Zostań dopasowany",
          description:
            "Nasza platforma znajdzie zweryfikowanego wolontariusza podróżującego tą samą trasą"
        },
        connectAndConfirm: {
          title: "Połącz się i potwierdź",
          description:
            "Porozmawiaj na czacie z dopasowaną osobą i potwierdź miejsce spotkania"
        },
        travelTogether: {
          title: "Podróżujcie razem",
          description:
            "Spotkajcie się na stacji i podróżuj pewnie oraz spokojnie"
        }
      },
      partner: {
        initiative: "Inicjatywa Markgrave",
        accessibleTravel: "Współpraca na rzecz dostępnych podróży"
      }
    },
    home: {
      tagline_traveler: "Twoja podróż, nasze wsparcie",
      tagline_volunteer: "Zrób dziś różnicę",
      needAssistance: {
        title: "Potrzebuję pomocy",
        description:
          "Znajdź wolontariusza-opiekuna, który pojedzie z Tobą w podróży pociągiem",
        button: "Złóż prośbę o przejazd"
      },
      wantToHelp: {
        title: "Chcę pomóc",
        description:
          "Poświęć swój czas, aby towarzyszyć osobie z ograniczeniem wzroku w podróży",
        button: "Zobacz dostępne przejazdy"
      }
    },
    profile: {
      title: "Profil",
      user_type: {
        traveler: "Podróżny",
        volunteer: "Wolontariusz"
      },
      no_email: "Brak e-maila",
      sections: {
        info: "Informacje o profilu",
        preferences: "Preferencje",
        volunteer: "Profil wolontariusza"
      },
      fields: {
        email: "E-mail",
        phone: "Telefon",
        not_set: "Nie ustawiono",
        placeholder_email: "Wpisz e-mail",
        placeholder_phone: "Wpisz numer telefonu"
      },
      actions: {
        edit: "Edytuj",
        cancel: "Anuluj",
        save_changes: "Zapisz zmiany",
        saving: "Zapisywanie...",
        save_preferences: "Zapisz preferencje",
        save_volunteer: "Zapisz profil wolontariusza",
        logout: "Wyloguj"
      },
      alerts: {
        saved_title: "Zapisano",
        traveler_msg: "Twoje preferencje zostały zaktualizowane.",
        volunteer_msg: "Twój profil wolontariusza został zaktualizowany.",
        error_profile: "Nie udało się zapisać profilu",
        error_prefs: "Nie udało się zapisać preferencji",
        error_volunteer: "Nie udało się zapisać profilu wolontariusza",
        error_logout: "Nie udało się wylogować"
      },
      volunteer_info: {
        why_title: "Dlaczego to ważne",
        why_text:
          "Twój profil pomaga nam dopasować Cię do podróżnych, którzy potrzebują pomocy w ostatniej chwili, bez 24-godzinnych rezerwacji NMBS. Ustaw swoją dostępność i preferowane stacje, abyśmy mogli znaleźć dla Ciebie odpowiednie przejazdy.",
        availability_title: "Dostępność",
        availability_hint: "Dodaj przedziały czasu, gdy możesz wolontariować",
        routes_title: "Preferowane trasy",
        routes_hint: "Dodaj pary stacji, na których możesz pomóc",
        languages_title: "Języki, którymi mówisz",
        languages_hint: "Zaznacz wszystkie pasujące",
        assisting_title: "Czuję się komfortowo pomagając w",
        assisting_hint: "Zaznacz wszystkie pasujące",
        contact_title: "Preferowany kontakt",
        add_window: "Dodaj przedział",
        add_route: "Dodaj trasę",
        close_route: "Zamknij",
        add_route_btn: "Dodaj trasę"
      },
      availability_form: {
        day: "Dzień",
        from: "Od",
        to: "Do",
        error_day_title: "Wybierz dzień",
        error_day_msg: "Wybierz dzień tygodnia.",
        error_time_title: "Wybierz godziny",
        error_time_msg: "Wybierz godzinę rozpoczęcia i zakończenia.",
        error_range_title: "Nieprawidłowy zakres",
        error_range_msg: "Godzina zakończenia musi być po godzinie rozpoczęcia."
      },
      route_form: {
        from: "Z",
        to: "Do",
        error_dep_title: "Wybierz stację początkową",
        error_dep_msg: "Wybierz stację początkową.",
        error_arr_title: "Wybierz stację docelową",
        error_arr_msg: "Wybierz stację docelową.",
        error_dup_title: "Duplikat",
        error_dup_msg: "Ta trasa została już dodana."
      },
      days: ["Nd", "Pn", "Wt", "Śr", "Cz", "Pt", "So"],
      contact_methods: {
        chat: "Czat w aplikacji",
        phone: "Rozmowa telefoniczna",
        sms: "SMS"
      }
    },
    request_trip: {
      header: "Złóż prośbę o podróż",
      subtitle:
        "Powiedz nam, dokąd chcesz jechać, a my znajdziemy wolontariusza, który Cię poprowadzi",
      labels: {
        departure: "Stacja początkowa",
        arrival: "Stacja docelowa",
        date: "Data wyjazdu",
        time: "Godzina wyjazdu"
      },
      placeholders: {
        departure: "Wybierz stację początkową",
        arrival: "Wybierz stację docelową"
      },
      validation: {
        error_dep: "Wybierz stację początkową",
        error_arr: "Wybierz stację docelową",
        error_same: "Stacje początkowa i docelowa nie mogą być takie same",
        error_future: "Wybierz datę i godzinę z przyszłości"
      },
      alerts: {
        success_title: "Podróż zgłoszona!",
        success_msg:
          "Twoja prośba o przejazd została wysłana. Dajemy znać, gdy znajdziemy wolontariusza.",
        error_title: "Błąd",
        error_msg:
          "Nie udało się zgłosić podróży. Spróbuj ponownie."
      },
      button: "Zgłoś podróż",
      next_steps: {
        title: "Co dalej?",
        step1: "Twoja prośba jest widoczna dla wszystkich dostępnych wolontariuszy",
        step2: "Wolontariusz podróżujący podobną trasą zaoferuje pomoc",
        step3:
          "Otrzymasz powiadomienie i będziesz mógł/mogła zobaczyć dopasowanie w „Moje podróże”"
      }
    },
    login: {
      welcome: "Witaj ponownie",
      signInContinue: "Zaloguj się, aby kontynuować podróż",
      emailLabel: "E-mail",
      emailPlaceholder: "Wpisz swój adres e-mail",
      passwordLabel: "Hasło",
      passwordPlaceholder: "Wpisz swoje hasło",
      showPassword: "Pokaż hasło",
      hidePassword: "Ukryj hasło",
      errorFillFields: "Proszę uzupełnić wszystkie pola.",
      errorLoginFailed: "Logowanie nie powiodło się",
      forgotPassword: "Nie pamiętasz hasła?",
      signInButton: "Zaloguj się",
      signingInButton: "Logowanie...",
      noAccount: "Nie masz konta?",
      signUpLink: "Zarejestruj się"
    },
    welcome: {
      title: "Witamy w BlindLine!",
      description:
        "Skonfigurujmy Twój profil, abyśmy mogli dopasować Cię do najlepszych wolontariuszy na Twoje podróże pociągiem.",
      subtitle: "Zadamy Ci 4 szybkie pytania o Twoje potrzeby i preferencje.",
      button: "Zaczynajmy"
    },
    onboarding_vision: {
      progress: "Krok 1 z 4",
      question: "Jaki masz rodzaj ograniczenia wzroku?",
      options: {
        completely_blind: "Całkowicie niewidomy/a",
        low_vision: "Słabowidzący/a",
        skip: "Wolę nie mówić"
      },
      nextButton: "Dalej"
    },
    onboarding_mobility: {
      progress: "Krok 2 z 4",
      question: "Czy używasz pomocy mobilnych?",
      hint: "Zaznacz wszystkie pasujące",
      options: {
        white_cane: "Biała laska",
        guide_dog: "Pies przewodnik",
        wheelchair: "Wózek inwalidzki",
        skip: "Pomiń"
      },
      nextButton: "Dalej"
    },
    onboarding_assistance: {
      progress: "Krok 3 z 4",
      question: "Jakiej pomocy potrzebujesz podczas podróży?",
      hint: "Zaznacz wszystkie pasujące",
      options: {
        finding_platform: "Odnalezienie peronu",
        boarding_train: "Wejście do pociągu",
        finding_seat: "Znalezienie miejsca",
        guidance_station: "Prowadzenie po stacji",
        announcements: "Pomoc przy komunikatach"
      },
      nextButton: "Dalej"
    },
    onboarding_language: {
      progress: "Krok 4 z 4",
      question: "Jaki jest Twój preferowany język?",
      options: {
        dutch: "Niderlandzki",
        english: "Angielski",
        french: "Francuski",
        skip: "Pomiń"
      },
      completeButton: "Zakończ",
      savingButton: "Zapisywanie...",
      error: "Nie udało się zapisać profilu"
    },
    volunteer_home: {
      loading_trips: "Wczytywanie dostępnych przejazdów...",
      availability: {
        available: "Jesteś dostępny/a!",
        set_available: "Ustaw jako dostępny/a",
        showing_trips: "Pokazywanie dostępnych przejazdów",
        turn_on: "Włącz, aby zobaczyć prośby o przejazd",
        alert_available_title: "Jesteś dostępny/a!",
        alert_available_msg:
          "Jesteś teraz dostępny/a, aby pomagać podróżnym. Zobacz dostępne przejazdy!",
        alert_unavailable_title: "Status zaktualizowany",
        alert_unavailable_msg:
          "Nie jesteś już dostępny/a. Nie zobaczysz nowych próśb o przejazd.",
        error_update: "Nie udało się zaktualizować dostępności"
      },
      header: {
        title: "Pomóż podróżnemu",
        subtitle:
          "Zobacz prośby o przejazd od osób z ograniczeniem wzroku, które potrzebują opiekuna"
      },
      stats: {
        available_trips: "Dostępne przejazdy"
      },
      trips_section: {
        title: "Podróże wymagające pomocy",
        from: "Z",
        to: "Do",
        traveler_needs: "Podróżny potrzebuje pomocy",
        offer_button: "Zaoferuj pomoc",
        time_in_days: "za {{count}} dzień",
        time_in_days_plural: "za {{count}} dni",
        time_in_hours: "za {{count}} godzinę",
        time_in_hours_plural: "za {{count}} godzin",
        time_soon: "Wkrótce"
      },
      offer_help: {
        alert_title: "Zaoferuj pomoc",
        alert_msg:
          "Czy chcesz towarzyszyć podróżnemu z {{departure}} do {{arrival}}?",
        cancel: "Anuluj",
        confirm: "Tak, pomogę",
        success_title: "Sukces!",
        success_msg:
          "Zostałeś/aś dopasowany/a do podróżnego. Sprawdź „Moje podróże”, aby zobaczyć szczegóły.",
        error_offer: "Nie udało się zaoferować pomocy"
      },
      empty_state: {
        not_available_title: "Nie jesteś dostępny/a",
        not_available_msg:
          "Włącz przełącznik dostępności powyżej, aby zobaczyć podróżnych i pomagać.",
        no_trips_title: "Brak dostępnych podróży",
        no_trips_msg:
          "Wszyscy podróżni mają obecnie opiekę. Wróć później lub przeciągnij w dół, aby odświeżyć."
      },
      tips: {
        title: "Wskazówki dla wolontariuszy",
        tip1: "Spotkajcie się 10 minut wcześniej w ustalonym miejscu",
        tip2: "Zaproponuj łokieć, którego podróżny może się trzymać",
        tip3: "Opisuj otoczenie i ewentualne przeszkody"
      }
    },
    volunteer_trips: {
      loading: "Wczytywanie Twoich podróży...",
      mobility_labels: {
        white_cane: "Biała laska",
        guide_dog: "Pies przewodnik",
        wheelchair: "Wózek inwalidzki"
      },
      assistance_labels: {
        finding_platform: "Odnalezienie peronu",
        boarding_train: "Wejście do pociągu",
        finding_seat: "Znalezienie miejsca",
        guidance_station: "Prowadzenie po stacji",
        announcements: "Komunikaty"
      },
      status: {
        pending: "Czeka na Twoją odpowiedź",
        matched: "Dopasowano",
        completed: "Zakończono",
        canceled: "Anulowano",
        unknown: "Nieznany"
      },
      sections: {
        pending: "Oczekujące prośby",
        active: "Aktywne zobowiązania",
        past: "Poprzednie podróże"
      },
      labels: {
        from: "Z",
        to: "Do",
        needs_help: "Podróżny potrzebuje Twojej pomocy",
        helping: "Pomagasz",
        helped: "Pomogłeś/aś",
        needs_prefix: "Potrzeby: "
      },
      actions: {
        accept: "Akceptuj",
        decline: "Odrzuć",
        complete: "Zakończ podróż",
        cancel: "Anuluj"
      },
      alerts: {
        accept_title: "Akceptuj podróż",
        accept_msg: "Akceptować pomoc w podróży z {{departure}} do {{arrival}}?",
        accept_success_title: "Zaakceptowano!",
        accept_success_msg: "Potwierdziłeś/aś tę podróż. Podróżny otrzyma powiadomienie.",
        decline_title: "Odrzuć podróż",
        decline_msg:
          "Czy na pewno? System spróbuje znaleźć innego wolontariusza dla tego podróżnego.",
        decline_success_title: "Odrzucono",
        decline_success_msg: "Podróż została odrzucona.",
        cancel_title: "Anuluj asystę",
        cancel_msg:
          "Czy na pewno chcesz anulować swoją ofertę pomocy przy tej podróży?",
        cancel_success_title: "Anulowano",
        cancel_success_msg: "Twoja oferta została anulowana.",
        complete_title: "Zakończ podróż",
        complete_msg: "Oznaczyć tę podróż jako zakończoną?",
        complete_success_title: "Podróż zakończona",
        complete_success_msg:
          "Dziękujemy za pomoc! Twoje wsparcie robi prawdziwą różnicę."
      },
      empty: {
        no_active: "Brak aktywnych podróży",
        no_active_hint_pending: "Zaakceptuj oczekującą prośbę powyżej, aby zacząć",
        no_active_hint_none: "Zobacz dostępne podróże, aby zaoferować pomoc",
        no_past: "Brak poprzednich podróży"
      },
      impact: {
        title: "Twój wpływ",
        trips_completed: "Zakończone podróże",
        thank_you: "Dziękujemy!"
      }
    },
    traveler_trips: {
      loading: "Wczytywanie Twoich podróży...",
      plan_new_trip: "Zaplanuj nową podróż",
      sections: {
        upcoming: "Nadchodzące podróże",
        past: "Poprzednie podróże"
      },
      status: {
        matched: "Dopasowano",
        pending: "Oczekuje",
        completed: "Zakończono",
        canceled: "Anulowano",
        waiting: "Czekamy na dopasowanie wolontariusza..."
      },
      labels: {
        traveling_with: "Podróżujesz z",
        traveled_with: "Podróżowałeś/aś z"
      },
      actions: {
        cancel_trip: "Anuluj podróż"
      },
      alerts: {
        cancel_title: "Anuluj podróż",
        cancel_msg: "Czy na pewno chcesz anulować tę prośbę o przejazd?",
        cancel_success_title: "Anulowano",
        cancel_success_msg: "Twoja podróż została anulowana.",
        error_cancel: "Nie udało się anulować"
      },
      empty: {
        no_upcoming: "Brak nadchodzących podróży",
        no_upcoming_hint: "Naciśnij „Zaplanuj nową podróż”, aby zacząć",
        no_past: "Brak poprzednich podróży"
      }
    }
  }
};
export default pl;