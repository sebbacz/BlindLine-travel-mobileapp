// SPANISH
export const es = {
  translation: {
    landing: {
      appName: "BlindLine",
      tagline: "Viaja juntos, viaja libremente",
      description:
        "Conectamos a viajeros ciegos y con baja visión con voluntarios para permitir viajes en tren sin dificultades por toda Bélgica",
      needAssistance: {
        title: "Necesito ayuda",
        description:
          "Encuentra un voluntario acompañante que viaje contigo en tu trayecto en tren",
        button: "Solicitar un viaje"
      },
      wantToHelp: {
        title: "Quiero ayudar",
        description:
          "Ofrece tu tiempo para acompañar a una persona con discapacidad visual en su viaje",
        button: "Hazte voluntario"
      },
      howItWorks: {
        title: "Cómo funciona",
        planYourTrip: {
          title: "Planifica tu viaje",
          description:
            "Introduce la estación de salida, destino y la hora de salida preferida"
        },
        getMatched: {
          title: "Encuentra coincidencia",
          description:
            "Nuestra plataforma encontrará un voluntario verificado que viaje por la misma ruta"
        },
        connectAndConfirm: {
          title: "Conecta y confirma",
          description:
            "Habla por chat con la persona emparejada y confirma el punto de encuentro"
        },
        travelTogether: {
          title: "Viajen juntos",
          description:
            "Encuéntrense en la estación y viaja con confianza y tranquilidad"
        }
      },
      partner: {
        initiative: "Iniciativa Markgrave",
        accessibleTravel: "Colaboración para viajes accesibles"
      }
    },

    home: {
      tagline_traveler: "Tu viaje, nuestro apoyo",
      tagline_volunteer: "Marca la diferencia hoy",
      needAssistance: {
        title: "Necesito ayuda",
        description:
          "Encuentra un voluntario acompañante que viaje contigo en tu trayecto en tren",
        button: "Solicitar un viaje"
      },
      wantToHelp: {
        title: "Quiero ayudar",
        description:
          "Ofrece tu tiempo para acompañar a una persona con discapacidad visual en su viaje",
        button: "Ver viajes disponibles"
      }
    },

    profile: {
      title: "Perfil",
      user_type: {
        traveler: "Viajero",
        volunteer: "Voluntario"
      },
      no_email: "Sin correo electrónico",
      sections: {
        info: "Información del perfil",
        preferences: "Preferencias",
        volunteer: "Perfil de voluntario"
      },
      fields: {
        email: "Correo electrónico",
        phone: "Teléfono",
        not_set: "No establecido",
        placeholder_email: "Introduce el correo electrónico",
        placeholder_phone: "Introduce el número de teléfono"
      },
      actions: {
        edit: "Editar",
        cancel: "Cancelar",
        save_changes: "Guardar cambios",
        saving: "Guardando...",
        save_preferences: "Guardar preferencias",
        save_volunteer: "Guardar perfil de voluntario",
        logout: "Cerrar sesión"
      },
      alerts: {
        saved_title: "Guardado",
        traveler_msg: "Tus preferencias han sido actualizadas.",
        volunteer_msg: "Tu perfil de voluntario ha sido actualizado.",
        error_profile: "No se pudo guardar el perfil",
        error_prefs: "No se pudieron guardar las preferencias",
        error_volunteer: "No se pudo guardar el perfil de voluntario",
        error_logout: "No se pudo cerrar sesión"
      },

      volunteer_info: {
        why_title: "Por qué es importante",
        why_text:
          "Tu perfil nos ayuda a emparejarte con viajeros que necesitan ayuda de última hora, sin reservas de 24 horas de NMBS. Establece tu disponibilidad y estaciones preferidas para que podamos encontrar viajes adecuados para ti.",
        availability_title: "Disponibilidad",
        availability_hint: "Añade franjas horarias cuando puedas ser voluntario",
        routes_title: "Rutas preferidas",
        routes_hint: "Añade pares de estaciones donde puedas ayudar",
        languages_title: "Idiomas que hablas",
        languages_hint: "Selecciona todos los que correspondan",
        assisting_title: "Me siento cómodo ayudando con",
        assisting_hint: "Selecciona todos los que correspondan",
        contact_title: "Contacto preferido",
        add_window: "Añadir horario",
        add_route: "Añadir ruta",
        close_route: "Cerrar",
        add_route_btn: "Añadir ruta"
      },

      availability_form: {
        day: "Día",
        from: "Desde",
        to: "Hasta",
        error_day_title: "Selecciona un día",
        error_day_msg: "Selecciona un día de la semana.",
        error_time_title: "Selecciona horas",
        error_time_msg: "Selecciona la hora de inicio y fin.",
        error_range_title: "Rango inválido",
        error_range_msg:
          "La hora de finalización debe ser posterior a la de inicio."
      },

      route_form: {
        from: "Desde",
        to: "Hasta",
        error_dep_title: "Selecciona estación de salida",
        error_dep_msg: "Selecciona una estación de salida.",
        error_arr_title: "Selecciona estación de llegada",
        error_arr_msg: "Selecciona una estación de llegada.",
        error_dup_title: "Duplicado",
        error_dup_msg: "Esta ruta ya fue añadida."
      },

      days: ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"],

      contact_methods: {
        chat: "Chat en la aplicación",
        phone: "Llamada telefónica",
        sms: "SMS"
      }
    },

    request_trip: {
      header: "Solicitar un viaje",
      subtitle:
        "Dinos a dónde quieres ir y encontraremos un voluntario que te acompañe",
      labels: {
        departure: "Estación de salida",
        arrival: "Estación de llegada",
        date: "Fecha de salida",
        time: "Hora de salida"
      },
      placeholders: {
        departure: "Selecciona estación de salida",
        arrival: "Selecciona estación de llegada"
      },
      validation: {
        error_dep: "Selecciona estación de salida",
        error_arr: "Selecciona estación de llegada",
        error_same: "Las estaciones no pueden ser iguales",
        error_future: "Selecciona una fecha y hora futuras"
      },
      alerts: {
        success_title: "¡Viaje enviado!",
        success_msg:
          "Tu solicitud de viaje ha sido enviada. Te avisaremos cuando encontremos un voluntario.",
        error_title: "Error",
        error_msg:
          "No se pudo enviar la solicitud. Inténtalo de nuevo."
      },
      button: "Enviar solicitud",
      next_steps: {
        title: "¿Qué sigue?",
        step1:
          "Tu solicitud es visible para todos los voluntarios disponibles",
        step2:
          "Un voluntario que viaje por una ruta similar ofrecerá ayuda",
        step3:
          "Recibirás una notificación y podrás ver la coincidencia en “Mis viajes”"
      }
    },

    login: {
      welcome: "Bienvenido de nuevo",
      signInContinue: "Inicia sesión para continuar tu viaje",
      emailLabel: "Correo electrónico",
      emailPlaceholder: "Introduce tu correo electrónico",
      passwordLabel: "Contraseña",
      passwordPlaceholder: "Introduce tu contraseña",
      showPassword: "Mostrar contraseña",
      hidePassword: "Ocultar contraseña",
      errorFillFields: "Por favor completa todos los campos.",
      errorLoginFailed: "Error al iniciar sesión",
      forgotPassword: "¿Olvidaste tu contraseña?",
      signInButton: "Iniciar sesión",
      signingInButton: "Iniciando sesión...",
      noAccount: "¿No tienes cuenta?",
      signUpLink: "Regístrate"
    }
  }
};

export default es;