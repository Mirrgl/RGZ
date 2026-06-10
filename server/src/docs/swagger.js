import swaggerJSDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
const spec = swaggerJSDoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "API системы мониторинга КПП",
      version: "1.0.0",
      description: "REST API веб-приложения мониторинга КПП. Аутентификация через JWT в httpOnly-cookie, защита от CSRF (double-submit), ролевая авторизация (admin/ГБР/Охрана)."
    },
    servers: [{ url: "/", description: "Текущий сервер" }],
    tags: [
      { name: "Auth", description: "Аутентификация и авторизация" },
      { name: "Audit", description: "Журнал действий" },
      { name: "Users", description: "Пользователи и заявки на регистрацию" },
      { name: "Events", description: "Мероприятия" },
      { name: "Checkpoints", description: "Контрольно-пропускные пункты" },
      { name: "Objects", description: "Объекты" },
      { name: "Incidents", description: "Инциденты и критические ситуации" },
      { name: "Reference", description: "Справочные данные" }
    ],
    components: {
      securitySchemes: {
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "token",
          description: "JWT access token в httpOnly cookie 'token'. Для мутаций также требуется CSRF-токен в заголовке X-CSRF-Token."
        }
      },
      schemas: {
        PublicUser: {
          type: "object",
          properties: {
            id: { type: "integer" },
            username: { type: "string" },
            fullName: { type: "string" },
            email: { type: "string", format: "email" },
            role: { type: "string" },
            eventId: { type: "integer", nullable: true },
            eventName: { type: "string", nullable: true },
            checkpointId: { type: "integer", nullable: true },
            checkpointName: { type: "string", nullable: true },
            checkpointStatus: { type: "string", nullable: true },
            objectId: { type: "integer", nullable: true },
            objectName: { type: "string", nullable: true },
            objectAddress: { type: "string", nullable: true }
          }
        },
        User: { allOf: [{ $ref: "#/components/schemas/PublicUser" }] },
        Event: {
          type: "object",
          properties: {
            id: { type: "integer" },
            name: { type: "string" },
            startDate: { type: "string", format: "date-time", nullable: true },
            endDate: { type: "string", format: "date-time", nullable: true },
            objectId: { type: "integer", nullable: true },
            objectName: { type: "string", nullable: true }
          }
        },
        ObjectModel: {
          type: "object",
          properties: {
            id: { type: "integer" },
            name: { type: "string" },
            address: { type: "string", nullable: true },
            description: { type: "string", nullable: true }
          }
        },
        Checkpoint: {
          type: "object",
          properties: {
            id: { type: "integer" },
            eventId: { type: "integer" },
            name: { type: "string" },
            type: { type: "string", nullable: true },
            status: { type: "string", enum: ["active", "inactive", "emergency"] },
            checkpointLocation: { type: "string", nullable: true },
            location: { type: "string", nullable: true },
            startDate: { type: "string", format: "date-time", nullable: true },
            endDate: { type: "string", format: "date-time", nullable: true },
            objectId: { type: "integer", nullable: true },
            objectName: { type: "string", nullable: true }
          }
        },
        Incident: {
          type: "object",
          properties: {
            id: { type: "integer" },
            checkpointId: { type: "integer" },
            eventId: { type: "integer", nullable: true },
            datetime: { type: "string", format: "date-time" },
            type: { type: "string", nullable: true },
            threatLevel: { type: "string", enum: ["Низкая", "Средняя", "Высокая"], nullable: true },
            state: { type: "string" },
            description: { type: "string", nullable: true },
            createdBy: { type: "integer", nullable: true },
            authorName: { type: "string", nullable: true }
          }
        },
        IncidentInput: {
          type: "object",
          required: ["checkpointId"],
          properties: {
            checkpointId: { type: "integer", example: 1, description: "ID КПП (обязательно)" },
            eventId: { type: "integer", example: 1, description: "Устаревшее совместимое поле, используется как checkpointId" },
            datetime: { type: "string", format: "date-time", readOnly: true, description: "Дата создания задаётся сервером автоматически" },
            type: { type: "string", example: "Подозрительный предмет" },
            threatLevel: { type: "string", enum: ["Низкая", "Средняя", "Высокая"], example: "Высокая" },
            state: { type: "string", readOnly: true, example: "Новый", description: "При создании всегда устанавливается сервером" },
            description: { type: "string", example: "Бесхозная сумка возле КПП" }
          }
        },
        CheckpointInput: {
          type: "object",
          required: ["eventId", "name"],
          properties: {
            eventId: { type: "integer", example: 1, description: "ID мероприятия (обязательно)" },
            name: { type: "string", example: "Главный вход", description: "Название КПП" },
            type: { type: "string", example: "Пешеходный КПП" },
            status: { type: "string", enum: ["active", "inactive", "emergency"], example: "active" },
            checkpointLocation: { type: "string", example: "Центральный вход" }
          }
        },
        AuditLog: {
          type: "object",
          properties: {
            id: { type: "integer" },
            userId: { type: "integer" },
            userName: { type: "string", nullable: true },
            checkpointId: { type: "integer", nullable: true },
            incidentId: { type: "integer", nullable: true },
            action: { type: "string" },
            createdAt: { type: "string", format: "date-time" }
          }
        },
        RegistrationRequest: {
          type: "object",
          properties: {
            id: { type: "integer" },
            username: { type: "string" },
            full_name: { type: "string" },
            email: { type: "string" },
            code: { type: "string" },
            email_verified: { type: "boolean" },
            createdAt: { type: "string", format: "date-time" }
          }
        },
        Error: {
          type: "object",
          properties: {
            error: {
              type: "object",
              properties: {
                status: { type: "integer", example: 400 },
                message: { type: "string", example: "Ошибка валидации данных" },
                details: { type: "object" }
              }
            }
          }
        }
      }
    }
  },
  apis: ["./src/routes/*.js"]
});
export function mountSwagger(app) {
  app.get("/api/docs.json", (_req, res) => res.json(spec));
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(spec, {
    customSiteTitle: "API мониторинга КПП — Swagger"
  }));
}
