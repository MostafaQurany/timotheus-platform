"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const config_1 = require("@nestjs/config");
const node_path_1 = require("node:path");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule, {
        rawBody: true,
    });
    const configService = app.get(config_1.ConfigService);
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
    }));
    const allowedOrigins = configService
        .get('CORS_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173')
        .split(',')
        .map((origin) => origin.trim())
        .filter(Boolean);
    app.enableCors({
        origin: allowedOrigins,
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        credentials: true,
    });
    app.useStaticAssets((0, node_path_1.resolve)(configService.get('UPLOADS_DIR', 'uploads')), { prefix: '/uploads/' });
    const config = new swagger_1.DocumentBuilder()
        .setTitle('Timothy Academy (أكاديمية تيموثاوس) API')
        .setDescription('Backend REST APIs for Mobile Application and Admin Dashboard')
        .setVersion('1.0.0')
        .addBearerAuth()
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api/docs', app, document);
    const port = configService.get('PORT') || 3000;
    await app.listen(port);
    console.log(`🚀 Timothy Academy Backend is running on: http://localhost:${port}`);
    console.log(`📚 Swagger API Documentation is available on: http://localhost:${port}/api/docs`);
}
bootstrap();
//# sourceMappingURL=main.js.map