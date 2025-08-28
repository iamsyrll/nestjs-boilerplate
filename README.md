# NestJS Advanced Boilerplate

![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)

> A NestJS boilerplate with advanced features including request tracing, RBAC, file upload utilities, worker pools, and comprehensive documentation.

## 🚀 Features

### 🔍 Request Tracing

- **Trace ID Implementation**: Automatically captures `x-request-id` from request headers
- **Complete Logging Chain**: Trace ID is included in all NestWinston logs from request to response
- **Response Headers**: Trace ID is automatically included in response headers for request tracking

### 🔐 Authentication & Authorization

- **JWT Authentication**: Secure token-based authentication system
- **BCrypt Password Hashing**: Industry-standard password encryption
- **RBAC (Role-Based Access Control)**: Ready-to-use role-based permission system
- **Bearer Token Protection**: Endpoints can be protected with JWT bearer tokens

### 📁 File Upload System

- **Configurable Upload Utility**: Flexible file upload configuration
- **Multiple File Type Support**: Customizable file type validation
- **Size Limits**: Configurable file size restrictions
- **Easy Integration**: Simple integration with `FileInterceptor`

```typescript
@UseInterceptors(
  FileInterceptor(
    'file',
    UploadFileUtil.configGenerator('file', './uploads/ocr', 2 * 1024 * 1024, [
      'image/jpeg',
      'image/png',
    ]),
  ),
)
```

### ⚡ Worker Pool Management

- **Global Worker Pool**: Built with Piscina for high-performance task execution
- **Dynamic Worker Loading**: Automatically loads worker files based on modules
- **Type-Safe**: Full TypeScript support with generic types

```typescript
async runTask<T = any, R = any>(
  workerFilePath: string,
  workerPayload: T,
  transferList?: any[],
): Promise<R>
```

### ✅ Validation & Error Handling

- **Zod Validation**: Type-safe schema validation
- **Global Error Filter**: Comprehensive error handling and formatting
- **Consistent Error Responses**: Standardized error response format

### 📚 API Documentation

- **Swagger Integration**: Complete API documentation
- **Authentication Protected**: Swagger docs protected with login authentication
- **Interactive Documentation**: Test endpoints directly from documentation

### 🏗️ Database & ORM

- **Prisma ORM**: Modern database toolkit with type safety
- **Migration Support**: Database schema versioning and migration
- **Multiple Database Support**: PostgreSQL, MySQL, SQLite, and more

### 🚀 Production Features

- **Clustering Mode**: Multi-process support for production environments
- **Environment-Based Configuration**: Easy switching between development and production
- **Performance Optimized**: Built for high-performance applications

## 🛠️ Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd nestjs-boilerplate

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env

# Setup database
npx prisma generate
npx prisma db seed

# Start development server
npm run start:dev
```

## 🔧 Configuration

### Environment Variables

```env
# Database
DATABASE_URL="mysql://username:password@localhost:3306/db_name"

# Application
APP_PORT=8000
NODE_ENV=development
APP_VERSION=1

# Swagger Documentation
SWAGGER_USERNAME=user
SWAGGER_PASSWORD=user

# JWT Authentication
JWT_SECRET=secret

# Clustering
ENABLE_CLUSTERING=true
```

### Clustering Mode

To enable clustering mode for production:

```env
NODE_ENV=production
ENABLE_CLUSTERING=true
```

## 📖 Usage Examples

## 🏗️ Project Structure

```
src/
├── common/
│   ├── context/       # Request context
│   ├── database/      # Database configuration
│   ├── decorator/     # Custom decorators
│   ├── dto/           # Data Transfer Objects
│   ├── filters/       # Exception filters
│   ├── guard/         # Authentication guards
│   ├── interceptors/  # Custom interceptors
│   ├── interfaces/    # TypeScript interfaces
│   ├── middleware/    # Custom middlewares
│   ├── utils/         # Utility functions
│   └── worker-pool/   # Worker pool implementation
├── modules/
│   ├── auth/          # Authentication module
│   └── health/        # Health check module
└── main.ts           # Application entry point
```

## 📝 API Documentation

Access the Swagger documentation at:

- Development: `http://localhost:8000/docs`
- Production: `https://your-domain.com/docs`

_Note: Authentication is required to access the documentation._

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🙋‍♂️ Author

**[@iamsyrll](https://github.com/iamsyrll)**

---

⭐ If this boilerplate helped you, please give it a star!

## 🔗 Links

- [NestJS Documentation](https://docs.nestjs.com/)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [Piscina Documentation](https://github.com/piscinajs/piscina)
- [Zod Documentation](https://zod.dev/)
