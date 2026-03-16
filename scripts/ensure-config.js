/**
 * ensure-config.js
 *
 * Creates placeholder env config files and image assets if they don't exist.
 * These files are gitignored so they won't be present in a fresh CI checkout.
 *
 * - /src/assets/config/*         (env JSON files for Angular fileReplacements)
 * - /src/assets/images/logo/*    (logo images referenced by brand CSS url())
 * - /src/assets/images/background/* (background images referenced by brand CSS url())
 *
 * For images, copies from a default brand (konnect-kontrol) so webpack can
 * resolve the url() references in _active.scss at build time. At container
 * runtime, entrypoint.sh copies the correct brand's images over these.
 *
 * Usage:  node scripts/ensure-config.js
 */

const fs = require('fs')
const path = require('path')

const projectRoot = path.resolve(__dirname, '..')
const configDir = path.join(projectRoot, 'src/assets/config')
const imageLogoDir = path.join(projectRoot, 'src/assets/images/logo')
const imageBgDir = path.join(projectRoot, 'src/assets/images/background')

// Ensure gitignored directories exist
;[configDir, imageLogoDir, imageBgDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
    console.log(`Created directory: ${dir}`)
  }
})

// --- ENV CONFIG FILES ---

const placeholder = {
  endPoint: 'ENDPOINT_PLACEHOLDER',
  env: 'ENV_TYPE_PLACEHOLDER',
  program: 'PROPERTY_PLACEHOLDER',
  version: 'VERSION_PLACEHOLDER',
  isKD: 'IS_KD_BOOLEAN_PLACEHOLDER',
  ENCRYPTION_ID: 'ENCRYPTION_ID_PLACEHOLDER',
  ENCRYPTION_SECRET: 'ENCRYPTION_SECRET_PLACEHOLDER',
  API_KEY: 'API_KEY_PLACEHOLDER',
}

// List of env config files that angular.json fileReplacements may reference.
// Each configuration (dev, qa, prod, etc.) swaps env.json with env.<name>.json.
// Both the source (env.json) and the target must exist for the build to succeed.
const envFiles = [
  'env.json',
  'env.dev.json',
  'env.qa.json',
  'env.prod.json',
  'env.uat.json',
  'env.local.json',
  'env.cert.json',
  'env.demo.json',
  'env.acsc.json',
  'env.itl.json',
  'env.sds.json',
  'env.uw.json',
  'env.macau.json',
  'env.g2e.json',
  'env.fra.json',
  'env.aus.json',
  'env.rsa.json',
  'env.rc.json',
  'env.sample.json',
]

envFiles.forEach(file => {
  const filePath = path.join(configDir, file)
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(placeholder, null, 2), 'utf-8')
    console.log(`Created placeholder: ${filePath}`)
  }
})

// Also ensure metadata.json exists (needed by some brands)
const metadataPath = path.join(configDir, 'metadata.json')
if (!fs.existsSync(metadataPath)) {
  const metadataPlaceholder = {
    mode: 'dev',
    client: 'PROPERTY_PLACEHOLDER',
    title: 'VERSION_PLACEHOLDER',
    home: { title: 'VERSION_PLACEHOLDER' },
    receipt: { title: 'VERSION_PLACEHOLDER' },
    footer: { copyright: '', privacy: '' },
  }
  fs.writeFileSync(metadataPath, JSON.stringify(metadataPlaceholder, null, 2), 'utf-8')
  console.log(`Created placeholder: ${metadataPath}`)
}

// --- PLACEHOLDER IMAGES ---
// The _active.scss url() references resolve to src/assets/images/logo/* and
// src/assets/images/background/* — both gitignored. Copy from a default brand
// so webpack can resolve them at build time.

const DEFAULT_BRAND = 'konnect-kontrol'
const brandImgDir = path.join(projectRoot, 'src/branding', DEFAULT_BRAND, 'images')

function copyDirIfEmpty(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return

  const destFiles = fs.existsSync(destDir) ? fs.readdirSync(destDir) : []
  if (destFiles.length > 0) return // already has files, don't overwrite

  fs.mkdirSync(destDir, { recursive: true })
  for (const file of fs.readdirSync(srcDir)) {
    const srcFile = path.join(srcDir, file)
    const destFile = path.join(destDir, file)
    if (fs.statSync(srcFile).isFile()) {
      fs.copyFileSync(srcFile, destFile)
      console.log(`Copied placeholder image: ${destFile}`)
    }
  }
}

copyDirIfEmpty(path.join(brandImgDir, 'logo'), imageLogoDir)
copyDirIfEmpty(path.join(brandImgDir, 'background'), imageBgDir)

// Also copy favicon if missing
const faviconDest = path.join(projectRoot, 'src/favicon.png')
const faviconSrc = path.join(brandImgDir, 'favicon.png')
if (!fs.existsSync(faviconDest) && fs.existsSync(faviconSrc)) {
  fs.copyFileSync(faviconSrc, faviconDest)
  console.log(`Copied placeholder favicon: ${faviconDest}`)
}

console.log('✅ Config and assets ensured.')
