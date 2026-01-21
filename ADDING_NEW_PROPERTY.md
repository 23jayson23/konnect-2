# Adding a New Property to KOD 2.0

This guide explains how to add a new casino property/brand to the Konnect Kontrol Panel (KOD 2.0).

## Overview

Adding a new property involves:
1. Adding configuration to the deployment script (`kod.js`)
2. Creating brand-specific assets and configurations
3. Testing the setup locally
4. Deploying to the appropriate environment

---

## Step 1: Add Property Configuration to `kod.js`

Open [kod.js](kod.js) and add a new entry to the `s3` object with your property configuration.

### Configuration Structure

```javascript
"property-name": {
    url: {
        env1: 's3-bucket-url.koinpayments.com',
        env2: 's3-bucket-url.koinpayments.com',
    },
    dist_id: {
        env1: 'CLOUDFRONT_DISTRIBUTION_ID',
        env2: '', // Empty if not yet created
    },
    api: {
        env1: 'https://api-endpoint.koinpayments.com/kontrol',
        env2: 'https://api-endpoint.koinpayments.com/kontrol',
    }[env],
    encryption: {
        ID: "",
        SECRET: "",
        API_KEY: ""
    }
}
```

### Example: Adding `gli-422`

```javascript
"gli-422": {
    url: {
        cert: 'cert-synkros42-kod2.koinpayments.com',
    },
    dist_id: {
        cert: '', // Will be populated after CloudFront setup
    },
    api: {
        cert: 'https://cert-konnect-kontrol-synkros42.koinpayments.com/kontrol',
    }[env],
    encryption: {
        ID: "",
        SECRET: "",
        API_KEY: ""
    }
}
```

### Configuration Fields

| Field | Description | Example |
|-------|-------------|---------|
| `url` | S3 bucket URL for each environment | `cert-synkros42-kod2.koinpayments.com` |
| `dist_id` | CloudFront distribution ID (if applicable) | `E3L0IYJN7CVFLG` or empty `''` |
| `api` | Backend API endpoint for the environment | `https://cert-konnect-kontrol-synkros42.koinpayments.com/kontrol` |
| `encryption` | Encryption credentials (usually empty for Konami properties) | Empty strings or specific values |

### Common Environment Names

- `dev` - Development environment
- `qa` - Quality assurance/testing environment
- `cert` - Certification environment (for GLI, regulatory testing)
- `rc` - Release candidate/staging environment
- `prod` - Production environment
- `uat` - User acceptance testing environment

---

## Step 2: Create Branding Assets

### 2.1 Choose a Template

Find an existing property with similar requirements to use as a template. Good options:
- **morongo** - Standard Konami setup with cert environment
- **golden** - Multi-environment setup
- **ellis42** - Simple setup

### 2.2 Copy Branding Folder

```bash
# Copy from template property
cp -r src/branding/morongo src/branding/property-name

# Example:
cp -r src/branding/morongo src/branding/gli-422
```

### 2.3 Branding Folder Structure

```
src/branding/property-name/
├── config/
│   ├── env.cert.json       # Environment-specific config
│   └── metadata.json       # Brand metadata (titles, colors, etc.)
├── images/
│   ├── favicon.png         # Browser tab icon
│   ├── favicon.webp        # Modern favicon format
│   ├── logo/               # Logo files
│   └── background/         # Background images
└── mixins.scss            # Custom SCSS styling
```

---

## Step 3: Update Configuration Files

### 3.1 Update `env.<environment>.json`

Location: `src/branding/property-name/config/env.<environment>.json`

```json
{
    "endPoint": "https://cert-konnect-kontrol-synkros42.koinpayments.com/kontrol",
    "env": "cert",
    "program": "gli-422",
    "version": "KOD 2.0 KSC v1.2.1.3",
    "code": "KONAMI",
    "dashboardVersion": "V3",
    "walletId": "KOIN"
}
```

**Important:** These values will be automatically updated by `kod.js` during build, but having correct defaults is helpful.

### 3.2 Update `metadata.json`

Location: `src/branding/property-name/config/metadata.json`

```json
{
    "mode": "cert",
    "client": "gli-422",
    "title": "KOD 2.0",
    "home": {
        "title": "KOD 2.0"
    },
    "receipt": {
        "title": "KOD 2.0"
    },
    "footer": {
        "copyright": "Copyright © 2022 KOD 2.0",
        "privacy": "https://www.koinpayments.com/privacy-policy"
    },
    "players": {
        "thresholdConfigUnderwriting": { /* ... */ },
        "thresholdConfigColor": { "color": "#056937" },
        "thresholdConfigPercentage": { "color": "#faad15" }
    },
    "dashboard": {
        "doughnut": { /* ... */ }
    }
}
```

**Key fields to update:**
- `mode` - The environment mode (dev, qa, cert, prod)
- `client` - The property identifier (must match folder name)
- `title` - Display name for the dashboard
- `footer.copyright` - Copyright text for footer

---

## Step 4: Add Brand Images

### Required Images

1. **Favicon** (`favicon.png` and `favicon.webp`)
   - Location: `src/branding/property-name/images/`
   - Dimensions: 32x32px or 48x48px
   - Use property/casino logo

2. **Logo Files** (`logo/` folder)
   - Main logo for header
   - Various sizes/formats as needed

3. **Background Images** (optional)
   - Login page background
   - Dashboard backgrounds

### Using Default Images

If no custom branding is available, you can:
- Copy images from the `morongo` or `golden` folders
- Use placeholder images temporarily
- Request brand assets from the casino/property

---

## Step 5: Test Locally

### 5.1 Build and Serve

```bash
# Serve the new property
yarn kod property-name serve environment

# Example:
yarn kod gli-422 serve cert
```

### 5.2 Verify Configuration

Once the server starts, check:

1. **Environment file generated**: `src/assets/config/env.cert.json`
2. **Correct API endpoint**: Check network tab in browser DevTools
3. **Branding loads**: Logo, favicon, colors display correctly
4. **No console errors**: Check browser console

### 5.3 Access the Application

Navigate to `http://localhost:4200` and verify:
- [ ] Logo displays correctly
- [ ] Favicon appears in browser tab
- [ ] Title shows correct property name
- [ ] API calls go to correct endpoint
- [ ] Login page displays properly

---

## Step 6: Build for Deployment

### 6.1 Create Production Build

```bash
# Build for specific environment
yarn kod property-name build environment

# Example:
yarn kod gli-422 build cert
```

This creates an optimized build in the `/dist` folder.

### 6.2 Create Deployment Package (Optional)

```bash
# Create a zip file with timestamp and git hash
yarn kod property-name zip environment

# Example:
yarn kod gli-422 zip cert
# Creates: cert-synkros42-kod2-20260122-abc1234.zip
```

---

## Step 7: Deploy to AWS

### Prerequisites

- AWS CLI installed and configured
- `koin` AWS profile set up with appropriate permissions
- S3 bucket created (matching `url` in kod.js)
- CloudFront distribution created (optional, for caching)

### 7.1 Deploy to S3

```bash
# Build and deploy to S3 (+ CloudFront invalidation if dist_id exists)
yarn kod property-name sync environment

# Example:
yarn kod gli-422 sync cert
```

This command will:
1. Build the application
2. Upload files to S3 bucket
3. Invalidate CloudFront cache (if `dist_id` is configured)

### 7.2 Upload to Update Bucket (Optional)

```bash
# Create zip and upload to koin-update-bucket
yarn kod property-name upload environment

# Example:
yarn kod gli-422 upload cert
```

---

## Common Issues & Solutions

### Issue: "Program not defined"
**Cause:** Property name in command doesn't match entry in `kod.js`
**Solution:** Check spelling and ensure property exists in `s3` object

### Issue: "No s3 bucket defined"
**Cause:** Environment not configured for the property
**Solution:** Add the environment to the property's `url` object in `kod.js`

### Issue: API calls fail with CORS errors
**Cause:** API endpoint incorrect or not configured for CORS
**Solution:** Verify `api` URL in `kod.js` and check backend CORS settings

### Issue: Branding not loading
**Cause:** Missing image files or incorrect paths
**Solution:** Ensure all files exist in `src/branding/property-name/images/`

### Issue: Build succeeds but page is blank
**Cause:** Environment configuration issues
**Solution:** Check `src/assets/config/env.<environment>.json` for correct values

---

## Checklist

Use this checklist when adding a new property:

- [ ] Add configuration entry to `kod.js` with correct URLs and API endpoints
- [ ] Create branding folder: `src/branding/property-name/`
- [ ] Copy and customize `config/metadata.json`
- [ ] Create `config/env.<environment>.json` for each environment
- [ ] Add favicon images: `favicon.png` and `favicon.webp`
- [ ] Add logo images to `images/logo/` folder
- [ ] Test locally: `yarn kod property-name serve environment`
- [ ] Verify API endpoint in browser network tab
- [ ] Check branding displays correctly
- [ ] Create production build: `yarn kod property-name build environment`
- [ ] Deploy to S3: `yarn kod property-name sync environment`
- [ ] Test deployed application
- [ ] Update CloudFront distribution ID in `kod.js` (if applicable)
- [ ] Document any property-specific configurations or requirements

---

## Additional Resources

- [Main README](README.md) - Project overview and quick start
- [kod.js](kod.js) - Deployment script with all property configurations
- `src/branding/` - Examples of existing property configurations

---

## Need Help?

If you encounter issues:

1. Check existing properties in `src/branding/` for reference
2. Verify `kod.js` configuration matches your requirements
3. Test locally before deploying to AWS
4. Reach out to the KOD development team

**Maintained by:** Koin Development Team
