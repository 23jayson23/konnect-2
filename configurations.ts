import * as fs from 'fs'
import * as path from 'path'
import inquirer from 'inquirer'
import spawn from 'cross-spawn'

async function selectBrand(): Promise<string> {
  const brandingPath = path.resolve(__dirname, '../src/branding')

  if (!fs.existsSync(brandingPath)) {
    console.error(`Branding folder does not exist at ${brandingPath}`)
    process.exit(1)
  }

  const brands = fs.readdirSync(brandingPath).filter(file =>
    fs.statSync(path.join(brandingPath, file)).isDirectory()
  )

  if (brands.length === 0) {
    console.error('No brands found in src/branding/')
    process.exit(1)
  }

  const answers = await inquirer.prompt<{ brand: string }>([
    {
      type: 'list',
      name: 'brand',
      message: 'Select a branding:',
      choices: brands,
    },
  ])

  return answers.brand
}

async function selectEnvironment(brand: string): Promise<string> {
  const brandPath = path.resolve(__dirname, `../src/branding/${brand}/config`)

  if (!fs.existsSync(brandPath)) {
    console.error(`Selected brand folder does not exist at ${brandPath}`)
    process.exit(1)
  }

  const envFiles = fs.readdirSync(brandPath).filter(file => /^env\.(.+)\.json$/.test(file))

  if (envFiles.length === 0) {
    console.error(`No environment config files found in ${brandPath}`)
    process.exit(1)
  }

  const envData = envFiles.map(file => {
    const match = file.match(/^env\.(.+)\.json$/)
    if (!match) return null

    const envName = match[1]
    const filePath = path.join(brandPath, file)
    let version = 'ver unknown'

    try {
      const content = fs.readFileSync(filePath, 'utf-8')
      const parsed = JSON.parse(content)
      version = parsed.version || 'unknown'
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      console.warn(`⚠️ Failed to read version from ${file}: ${message}`)
    }

    return { envName, version }
  }).filter(Boolean) as { envName: string, version: string }[]

  const maxNameLength = Math.max(...envData.map(e => e.envName.length))

  const choices = envData.map(({ envName, version }) => ({
    name: `${envName.padEnd(maxNameLength)} - ${version}`,
    value: envName
  }))

  const answers = await inquirer.prompt<{ env: string }>([
    {
      type: 'list',
      name: 'env',
      message: 'Select an environment:',
      choices,
    },
  ])

  return answers.env
}

async function selectAction(): Promise<string> {
  const answers = await inquirer.prompt<{ action: string }>([
    {
      type: 'list',
      name: 'action',
      message: 'What do you want to do?',
      choices: [
        {
          name: 'serve  - run locally at http://localhost:4200',
          value: 'serve',
        },
        {
          name: 'build  - build KOD2 inside /dist',
          value: 'build',
        },
        {
          name: 'sync   - upload build to dev/qa environments',
          value: 'sync',
        },
        {
          name: 'zip    - build and compress KOD2',
          value: 'zip',
        },
        {
          name: 'upload - upload assets to Koin S3 bucket',
          value: 'upload',
        }
      ],
    },
  ])

  return answers.action
}

async function main() {
  const brand = await selectBrand()
  const environment = await selectEnvironment(brand)
  const action = await selectAction()

  const args = ['kod', brand, action, environment]

  const ng = spawn('yarn', args, {
    stdio: 'inherit',
    env: {
      ...process.env,
      BRAND: brand,
      ENV: environment
    },
  })

  ng.on('exit', code => {
    process.exit(code ?? 0)
  })
}

main()