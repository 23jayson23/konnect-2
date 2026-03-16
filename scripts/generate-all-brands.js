/**
 * generate-all-brands.js
 *
 * Reads every brand's mixins.scss, extracts CSS custom properties, finds the
 * common base (variables identical across ALL brands), and generates a compact
 * _active.scss that:
 *
 *   1. Sets shared variables on :root  (the ~150 vars that are the same everywhere)
 *   2. Per-brand [data-brand] selectors with ONLY the overrides that differ
 *   3. Per-brand extra style blocks (.menu, #top-searchbar, etc.)
 *
 * This reduces the file from ~5000+ lines to a few hundred.
 *
 * Usage:  node scripts/generate-all-brands.js
 */

const fs = require('fs')
const path = require('path')

const brandingDir = path.resolve(__dirname, '../src/branding')
const outputFile = path.join(brandingDir, '_active.scss')

// ---------------------------------------------------------------------------
// 1. Parse every brand
// ---------------------------------------------------------------------------

const brands = fs.readdirSync(brandingDir).filter(entry =>
  fs.statSync(path.join(brandingDir, entry)).isDirectory()
)

const parsed = [] // { name, fontImport, vars: Map<name,value>, extraBlocks: string }

for (const brand of brands) {
  const mixinPath = path.join(brandingDir, brand, 'mixins.scss')
  if (!fs.existsSync(mixinPath)) continue

  const src = fs.readFileSync(mixinPath, 'utf-8')

  // Extract @import url(...) lines (font imports)
  const fontImport = (src.match(/^@import url\([^)]+\);/gm) || [])[0] || ''

  // Extract CSS custom properties from inside :root { ... }
  // Match lines like:  --some-var: value;
  // IMPORTANT: Only capture variables at the root level (depth 0).
  // Nested blocks like .menu .title { --kit-color-dark: white; } must be
  // skipped — they are handled separately as "extra blocks".
  const vars = new Map()
  const rootMatch = src.match(/:root\s*\{([\s\S]*)\}/)
  if (rootMatch) {
    const rootBody = rootMatch[1]
    let depth = 0
    for (const line of rootBody.split('\n')) {
      // Track brace depth so we ignore variables inside nested selectors
      const opens = (line.match(/\{/g) || []).length
      const closes = (line.match(/\}/g) || []).length
      depth += opens - closes

      // Only parse variable declarations at depth 0 (direct children of :root)
      if (depth === 0 && opens === 0) {
        const m = line.match(/^\s*(--[\w-]+)\s*:\s*(.+?)\s*;?\s*$/)
        if (m) {
          vars.set(m[1], m[2].replace(/;$/, '').trim())
        }
      }
    }
  }

  // Extract extra style blocks (anything inside :root that isn't a variable declaration)
  // These are nested selectors like .menu { ... } and #top-searchbar { ... }
  let extraBlocks = ''
  if (rootMatch) {
    const rootBody = rootMatch[1]
    const lines = rootBody.split('\n')
    let insideBlock = false
    let depth = 0
    let blockLines = []

    for (const line of lines) {
      // Skip variable declarations
      if (!insideBlock && /^\s*--[\w-]+\s*:/.test(line)) continue
      // Skip empty lines when not inside a block
      if (!insideBlock && /^\s*$/.test(line)) continue

      // Detect start of a nested selector block
      if (!insideBlock && /^\s*[.#&]/.test(line)) {
        insideBlock = true
        depth = 0
      }

      if (insideBlock) {
        blockLines.push(line)
        depth += (line.match(/\{/g) || []).length
        depth -= (line.match(/\}/g) || []).length
        if (depth <= 0) {
          insideBlock = false
          extraBlocks += blockLines.join('\n') + '\n'
          blockLines = []
        }
      }
    }
  }

  parsed.push({ name: brand, fontImport, vars, extraBlocks: extraBlocks.trim() })
  console.log(`✅  Parsed: ${brand} (${vars.size} vars${extraBlocks ? ' + extra blocks' : ''})`)
}

// ---------------------------------------------------------------------------
// 1b. Fix image URL paths — use ABSOLUTE paths so webpack doesn't hash them
// ---------------------------------------------------------------------------
// Original brand files use relative paths like url('../../assets/images/...')
// which webpack resolves, copies, and renames with content hashes.
// At runtime entrypoint.sh copies the correct brand's images to /assets/images/.
// Using absolute paths (/assets/...) tells webpack to leave them untouched —
// the browser fetches them as-is from nginx.

for (const b of parsed) {
  for (const [key, val] of b.vars) {
    if (val.includes('../../assets/')) {
      b.vars.set(key, val.replace(/url\(['"]?\.\.\/\.\.\/assets\//g, "url('/assets/"))
    }
  }
  if (b.extraBlocks.includes('../../assets/')) {
    b.extraBlocks = b.extraBlocks.replace(/url\(['"]?\.\.\/\.\.\/assets\//g, "url('/assets/")
  }
}
// ---------------------------------------------------------------------------

// Collect all variable names
const allVarNames = new Set()
for (const b of parsed) {
  for (const key of b.vars.keys()) allVarNames.add(key)
}

// For each variable, find the most common value across brands
const baseVars = new Map()
for (const varName of allVarNames) {
  const counts = new Map()
  let definedCount = 0
  for (const b of parsed) {
    const val = b.vars.get(varName)
    if (val !== undefined) {
      definedCount++
      counts.set(val, (counts.get(val) || 0) + 1)
    }
  }

  // ONLY include in base if ALL brands define this variable.
  // Variables that only some brands define (like --kit-color-menu-text)
  // must stay in per-brand overrides — otherwise brands that never had
  // them would inherit an unintended value from :root.
  if (definedCount < parsed.length) {
    continue // skip — will be handled per-brand
  }

  // Pick the value with highest count
  let bestVal = ''
  let bestCount = 0
  for (const [val, count] of counts) {
    if (count > bestCount) {
      bestVal = val
      bestCount = count
    }
  }
  baseVars.set(varName, bestVal)
}

// ---------------------------------------------------------------------------
// 3. Compute per-brand overrides (only vars that differ from base)
// ---------------------------------------------------------------------------

const brandOverrides = []
for (const b of parsed) {
  const overrides = new Map()
  for (const [varName, varVal] of b.vars) {
    if (!baseVars.has(varName)) {
      // Variable not in base (partial — not all brands have it) → always override
      overrides.set(varName, varVal)
    } else if (baseVars.get(varName) !== varVal) {
      // Variable in base but this brand's value differs
      overrides.set(varName, varVal)
    }
  }
  brandOverrides.push({ name: b.name, overrides, extraBlocks: b.extraBlocks })
}

// ---------------------------------------------------------------------------
// 4. Collect unique font imports
// ---------------------------------------------------------------------------

const uniqueFonts = [...new Set(parsed.map(b => b.fontImport).filter(Boolean))]

// ---------------------------------------------------------------------------
// 5. Generate output
// ---------------------------------------------------------------------------

let output = '// AUTO-GENERATED — do not edit manually.\n'
output += '// Generated by scripts/generate-all-brands.js\n'
output += '// Base variables on :root, per-brand overrides on [data-brand]\n\n'

// Font imports (deduplicated)
for (const font of uniqueFonts) {
  output += font + '\n'
}
output += '\n'

// Base :root block
output += '// ===== Shared base (identical across all brands) =====\n'
output += ':root {\n'
for (const [varName, varVal] of baseVars) {
  output += `  ${varName}: ${varVal};\n`
}
output += '}\n\n'

// Per-brand overrides
let brandsWithOverrides = 0
for (const { name, overrides, extraBlocks } of brandOverrides) {
  if (overrides.size === 0 && !extraBlocks) continue
  brandsWithOverrides++

  output += `// ===== ${name} =====\n`
  output += `html[data-brand="${name}"] {\n`
  for (const [varName, varVal] of overrides) {
    output += `  ${varName}: ${varVal};\n`
  }
  if (extraBlocks) {
    output += '\n' + extraBlocks + '\n'
  }
  output += '}\n\n'
}

// Also emit empty-override brands as a comment for documentation
const noOverrideBrands = brandOverrides.filter(b => b.overrides.size === 0 && !b.extraBlocks)
if (noOverrideBrands.length > 0) {
  output += `// Brands using base theme with no overrides: ${noOverrideBrands.map(b => b.name).join(', ')}\n`
}

fs.writeFileSync(outputFile, output, 'utf-8')

const baseCount = baseVars.size
const totalLines = output.split('\n').length
console.log(`\n📦  Generated ${outputFile}`)
console.log(`    ${baseCount} base variables on :root`)
console.log(`    ${brandsWithOverrides} brands with overrides`)
console.log(`    ${noOverrideBrands.length} brands using base as-is`)
console.log(`    ${totalLines} total lines (was ~5300)`)
