import console from 'node:console'
import { readFileSync, existsSync } from 'node:fs'
import process from 'node:process'

const reports = [
  {
    name: 'Jest',
    path: 'coverage/coverage-summary.json',
    thresholds: {
      statements: 95,
      branches: 90,
      functions: 95,
      lines: 95,
    },
  },
  {
    name: 'Cypress',
    path: 'coverage-e2e/coverage-summary.json',
    thresholds: {
      statements: 90,
      branches: 80,
      functions: 90,
      lines: 90,
    },
  },
]

const labels = {
  statements: 'Sentencias',
  branches: 'Ramas',
  functions: 'Funciones',
  lines: 'Lineas',
}

const results = []
let failed = false

for (const report of reports) {
  if (!existsSync(report.path)) {
    console.error(`Reporte no encontrado: ${report.path}`)
    failed = true
    continue
  }

  const data = JSON.parse(
    readFileSync(report.path, 'utf8'),
  )

  for (const [metric, minimum] of Object.entries(
    report.thresholds,
  )) {
    const percentage = data.total?.[metric]?.pct

    const passed =
      typeof percentage === 'number' &&
      Number.isFinite(percentage) &&
      percentage >= minimum

    results.push({
      Herramienta: report.name,
      Metrica: labels[metric],
      Cobertura: `${percentage ?? 'N/D'}%`,
      Umbral: `${minimum}%`,
      Estado: passed ? 'APROBADO' : 'FALLIDO',
    })

    if (!passed) {
      failed = true
    }
  }
}

console.log('\n=== CONTROL DE COBERTURA ===\n')

console.table(results)

const approved = results.filter(
  (result) => result.Estado === 'APROBADO',
).length

console.log(`\nControles aprobados: ${approved}/8`)

console.log(
  'Los reportes Jest y Cypress se evaluan de forma independiente.',
)

if (failed || approved !== 8) {
  console.error('\nCONTROL DE CALIDAD FALLIDO')
  process.exitCode = 1
} else {
  console.log('\nCONTROL DE CALIDAD APROBADO')
}