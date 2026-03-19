# 🎰 Konnect Kontrol Panel (KOD 2.1)

A multi-brand casino management dashboard built with Angular that supports multiple casino environments and brands.

## 📋 Prerequisites

### Required Versions
- **Node.js:** 16.20.2 (see `.nvmrc`)
- **Yarn:** 1.22.22+ (package manager)
- **Angular CLI:** 11.2.19
- **AWS CLI:** Required for deployment (with `koin` profile configured)

### Environment Setup
```bash
# Use the correct Node version
nvm use

# Install dependencies
yarn install
```

---

## 🚀 Quick Start

### Interactive Development Setup
```bash
yarn start
```

This launches an interactive configuration wizard that will guide you through:

1. **Brand Selection** - Choose from available casino brands
2. **Environment Selection** - Pick development environment  
3. **Action Selection** - Choose what you want to do

### Direct Commands
```bash
# Serve a specific brand/environment directly
yarn kod <brand> serve <environment>

# Examples:
yarn kod golden serve qa
yarn kod ellis serve dev
yarn kod konnect-kontrol serve dev
```

---

## 🏢 Available Brands

The application supports multiple casino brands, each with their own configurations:

| Brand | Environments | Description |
|-------|-------------|-------------|
| `golden` | qa, rc | Golden Casino |
| `ellis` | qa | Ellis Casino |
| `acres` | dev | Acres Casino |
| `ardent` | dev, qa | Ardent Casino |
| `eclipse` | qa, prod | Eclipse Casino |
| `pauma` | prod | Casino Pauma |
| `konnect-kontrol` | dev, qa | Default Konami branding |
| `gli` | qa, uat | GLI testing environment |
| `master` | qa | Master environment |
| `morongo` | rc | Morongo Casino |

*See `src/branding/` for complete list and `kod.js` for environment configurations*

---

## �️ Available Actions

| Command | Description |
|---------|-------------|
| `serve` | Run development server at `http://localhost:4200` |
| `build` | Build application for production (outputs to `/dist`) |
| `sync` | Build and deploy to AWS S3 + CloudFront invalidation |
| `zip` | Build and create deployment zip file |
| `upload` | Build, zip, and upload to Koin S3 update bucket |

### Command Examples
```bash
# Development server
yarn kod golden serve qa

# Production build
yarn kod golden build qa

# Deploy to AWS
yarn kod golden sync qa

# Create deployment package
yarn kod golden zip qa
```

---

## 🏗️ Project Structure

```
src/
├── app/                    # Angular application code
│   ├── components/         # Reusable UI components
│   ├── pages/             # Feature modules (auth, dashboard, reports, etc.)
│   ├── services/          # Shared services and utilities
│   └── store/             # NgRx state management
├── assets/                # Static assets
│   ├── config/            # Runtime configuration files
│   ├── fonts/             # Custom fonts
│   ├── icons/             # Icon assets
│   └── images/            # Brand-specific images
├── branding/              # Brand-specific configurations
│   ├── golden/            # Golden casino branding
│   ├── ellis/             # Ellis casino branding
│   ├── konnect-kontrol/   # Default Konami branding
│   └── [other-brands]/    # Additional casino brands
└── environments/          # Angular environment configurations
```

### Brand Configuration Structure
Each brand in `src/branding/<brand>/` contains:
- `config/` - Environment-specific API endpoints and settings
- `images/` - Brand-specific logos, favicons, and imagery

---

## 🔧 Development Workflow

### 1. Choose Your Setup Method

**Option A: Interactive (Recommended for new developers)**
```bash
yarn start
# Follow the prompts to select brand, environment, and action
```

**Option B: Direct Commands (For experienced developers)**
```bash
yarn kod <brand> <action> <environment>
```

### 2. Environment Configuration

The system automatically:
- Copies brand-specific assets to the build
- Configures API endpoints based on environment
- Sets up encryption keys and authentication
- Updates favicon and branding elements

### 3. Development Server

```bash
# Starts development server with hot reload
yarn kod <brand> serve <environment>

# Access at: http://localhost:4200
```

---

## 🚀 Deployment

### Prerequisites for Deployment
- AWS CLI installed and configured
- `koin` AWS profile configured with appropriate permissions
- Access to Koin S3 buckets and CloudFront distributions

### Deployment Commands

```bash
# Deploy to development/QA environment
yarn kod <brand> sync <environment>

# Create deployment package only
yarn kod <brand> zip <environment>

# Upload to update bucket
yarn kod <brand> upload <environment>
```

### What Happens During Deployment
1. **Build** - Creates optimized production build
2. **Upload** - Syncs files to brand-specific S3 bucket
3. **Invalidate** - Clears CloudFront cache for immediate updates

---

## 🔑 Configuration Files

### Environment Configuration
- Location: `src/branding/<brand>/config/env.<environment>.json`
- Contains: API endpoints, encryption keys, version info
- Auto-generated during build process

### Example Configuration
```json
{
  "endPoint": "https://api-example.koinpayments.com/kontrol",
  "env": "qa", 
  "program": "golden",
  "version": "KOD 2.1",
  "ENCRYPTION_ID": "...",
  "ENCRYPTION_SECRET": "...",
  "API_KEY": "..."
}
```

---

## 🐳 Docker Support

```bash
# Build Docker image
docker build -t konnect-kontrol-panel .

# Run container
docker run -p 80:80 konnect-kontrol-panel
```

---

## 🧪 Testing

The project uses **Karma** as the test runner and **Jasmine** as the testing framework. Test files live alongside the source code they cover using the `*.spec.ts` naming convention.

### Running Tests

```bash
# Run all tests in headless mode (single run, no browser window — ideal for CI or quick checks)
yarn test:ci

# Run all tests in watch mode (opens a Chrome window, re-runs on file changes)
yarn test

# Run tests for a specific file or directory
yarn ng test --no-watch --browsers=ChromeHeadless --include='src/app/pages/koin-life/reports/**/*.spec.ts'

# Run a single spec file
yarn ng test --no-watch --browsers=ChromeHeadless --include='src/app/pages/koin-life/reports/report-data-transform.service.spec.ts'
```

### Writing Tests

Test files should be co-located with the code they test:

```
src/app/pages/koin-life/reports/
├── reports.component.ts
├── reports.component.spec.ts          ← component test
├── report-data-transform.service.ts
├── report-data-transform.service.spec.ts  ← service test
└── dynamic-report-table/
    ├── dynamic-report-table.component.ts
    ├── dynamic-report-table.component.spec.ts
    └── report-header/
        ├── report-header.component.ts
        └── report-header.component.spec.ts
```

**Key conventions:**
- Use `NO_ERRORS_SCHEMA` or template overrides when testing components that import heavy ng-zorro modules to avoid deep dependency issues.
- Use `jasmine.createSpyObj` to mock injected services.
- Use `provideNoopAnimations()` when a component under test uses ng-zorro modules that depend on Angular animations (e.g., `NzSelectModule`).
- For standalone components, use `TestBed.overrideComponent()` to replace `imports` and `template` when the real template pulls in unregistered icons or complex dependencies.

### Test Configuration

| File | Purpose |
|------|---------|
| `src/karma.conf.js` | Karma runner configuration (browsers, reporters, plugins) |
| `src/tsconfig.spec.json` | TypeScript config for test compilation |
| `src/test.ts` | Test environment bootstrap (initializes Angular testing module) |

---

## 📚 Key Technologies

- **Angular 20** - Frontend framework
- **NgRx 20** - State management
- **ng-zorro-antd 20** - UI component library
- **Karma + Jasmine** - Unit testing
- **Chart.js** - Data visualization
- **RxJS** - Reactive programming

---

## 🔍 Troubleshooting

### Common Issues

**Build Failures**
- Ensure correct Node version: `nvm use`
- Clear dependencies: `rm -rf node_modules && yarn install`

**AWS Deployment Issues**
- Verify AWS CLI configuration: `aws configure list --profile koin`
- Check S3 bucket permissions
- Ensure CloudFront distribution exists

**Brand/Environment Not Found**
- Check if brand exists in `src/branding/`
- Verify environment config file exists: `src/branding/<brand>/config/env.<env>.json`

---

## 👥 Contributing

1. Create feature branch from `kod-2.0`
2. Follow existing code style and patterns
3. Update configurations for new brands/environments
4. Test builds across multiple brands
5. Submit pull request with clear description

### Adding New Properties

See [ADDING_NEW_PROPERTY.md](ADDING_NEW_PROPERTY.md) for a complete guide on adding new casino properties/brands to the system.

---

📄 **Maintained by:** Koin Development Team
