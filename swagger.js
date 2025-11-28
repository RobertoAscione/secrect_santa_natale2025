const swaggerJsdoc = require("swagger-jsdoc");

const swaggerDefinition = {
  openapi: "3.0.0",
  info: {
    title: "Secret Santa Natale 2025 API",
    version: "1.0.0",
    description:
      "API per la gestione del Secret Santa in famiglia (Natale 2025).",
  },
  servers: [
    {
      url: "http://localhost:3001",
      description: "Server di sviluppo",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", example: "admin@secretsanta.local" },
          password: { type: "string", example: "admin123" },
        },
      },
      LoginResponse: {
        type: "object",
        properties: {
          token: { type: "string" },
          user: {
            type: "object",
            properties: {
              id: { type: "integer", example: 1 },
              name: { type: "string", example: "Admin" },
              email: { type: "string", example: "admin@secretsanta.local" },
              role: { type: "string", example: "ADMIN" },
            },
          },
        },
      },
      MeResponse: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          email: { type: "string" },
          role: { type: "string" },
          group: {
            type: "object",
            properties: {
              id: { type: "integer" },
              name: { type: "string" },
              year: { type: "integer" },
            },
          },
          family: {
            type: "object",
            properties: {
              id: { type: "integer" },
              name: { type: "string" },
            },
          },
          hasWrittenLetter: { type: "boolean" },
        },
      },
      WishLetter: {
        type: "object",
        properties: {
          text: {
            type: "string",
            example: "Caro Babbo Natale, vorrei un libro di programmazione...",
          },
          createdAt: {
            type: "string",
            format: "date-time",
            example: "2025-12-01T10:00:00.000Z",
          },
        },
      },
      CreateUserRequest: {
        type: "object",
        required: ["name", "email", "password", "groupId", "familyId"],
        properties: {
          name: { type: "string", example: "Mario Rossi" },
          email: { type: "string", example: "mario@example.com" },
          password: { type: "string", example: "mario123" },
          groupId: { type: "integer", example: 1 },
          familyId: { type: "integer", example: 2 },
          role: {
            type: "string",
            enum: ["USER", "ADMIN"],
            example: "USER",
          },
        },
      },
      CreateUserResponse: {
        type: "object",
        properties: {
          id: { type: "integer", example: 2 },
          name: { type: "string", example: "Mario Rossi" },
          email: { type: "string", example: "mario@example.com" },
          role: { type: "string", example: "USER" },
          groupId: { type: "integer", example: 1 },
          familyId: { type: "integer", example: 2 },
        },
      },
      GroupWithFamilies: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          year: { type: "integer" },
          isDrawDone: { type: "boolean" },
          families: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "integer" },
                name: { type: "string" },
                groupId: { type: "integer" },
              },
            },
          },
        },
      },
    },
  },


  paths: {
    "/health": {
      get: {
        tags: ["System"],
        summary: "Health check del servizio",
        responses: {
          200: {
            description: "Servizio attivo",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: {
                      type: "string",
                      example: "ok",
                    },
                    message: {
                      type: "string",
                      example: "Secret Santa API attiva ✅",
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Login utente",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginRequest" },
            },
          },
        },
        responses: {
          200: {
            description: "Login effettuato",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/LoginResponse" },
              },
            },
          },
          400: { description: "Dati mancanti" },
          401: { description: "Credenziali non valide" },
        },
      },
    },
    "/me": {
      get: {
        tags: ["User"],
        summary: "Informazioni utente loggato",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Dettagli utente",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/MeResponse" },
              },
            },
          },
          401: { description: "Non autenticato" },
        },
      },
    },
    "/me/letter": {
      get: {
        tags: ["User"],
        summary: "Recupera la lettera dell'utente loggato",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Lettera trovata o null",
            content: {
              "application/json": {
                schema: {
                  oneOf: [
                    { $ref: "#/components/schemas/WishLetter" },
                    { type: "null" },
                  ],
                },
              },
            },
          },
          401: { description: "Non autenticato" },
        },
      },
      post: {
        tags: ["User"],
        summary: "Crea o aggiorna la lettera dell'utente loggato",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["text"],
                properties: {
                  text: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Lettera salvata",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/WishLetter" },
              },
            },
          },
          400: { description: "Testo mancante o vuoto" },
          401: { description: "Non autenticato" },
        },
      },
    },
    "/admin/me": {
      get: {
        tags: ["Admin"],
        summary: "Informazioni sull'admin loggato",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Dettagli admin",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    id: { type: "integer" },
                    name: { type: "string" },
                    email: { type: "string" },
                    role: { type: "string" },
                  },
                },
              },
            },
          },
          401: { description: "Non autenticato" },
          403: { description: "Non autorizzato (non admin)" },
        },
      },
    },
    "/admin/groups": {
      get: {
        tags: ["Admin"],
        summary: "Elenco gruppi con famiglie",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Lista gruppi",
            content: {
              "application/json": {
                schema: {
                  type: "array",
                  items: { $ref: "#/components/schemas/GroupWithFamilies" },
                },
              },
            },
          },
          401: { description: "Non autenticato" },
          403: { description: "Non autorizzato (non admin)" },
        },
      },
    },
    "/admin/users": {
      post: {
        tags: ["Admin"],
        summary: "Crea un nuovo utente (partecipante o admin)",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/CreateUserRequest" },
            },
          },
        },
        responses: {
          201: {
            description: "Utente creato",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/CreateUserResponse" },
              },
            },
          },
          400: { description: "Dati mancanti" },
          401: { description: "Non autenticato" },
          403: { description: "Non autorizzato (non admin)" },
          409: { description: "Email già esistente" },
        },
      },
    },
  },
 };
const options = {
  swaggerDefinition,
  // Non usiamo commenti JSDoc per ora, quindi niente pattern di file
  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
