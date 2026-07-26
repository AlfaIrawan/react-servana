import * as SimpleIcons from 'simple-icons'

export type SimpleIconData = { title: string; hex: string; path: string }

function getSi(key: string): SimpleIconData | null {
  const icon = (SimpleIcons as Record<string, { title: string; hex: string; path: string } | undefined>)[key]
  return icon ? { title: icon.title, hex: icon.hex, path: icon.path } : null
}

/**
 * Resolves a brand logo (Simple Icons) from dataset type + connection string when possible.
 */
export function getDatasetBrandIcon(dataset: {
  type: 'database' | 'file' | 'object-storage'
  connectionString?: string
}): SimpleIconData | null {
  const cs = (dataset.connectionString ?? '').toLowerCase()

  if (dataset.type === 'database') {
    if (cs.includes('postgresql') || cs.includes('postgres://')) return getSi('siPostgresql')
    if (cs.includes('mariadb')) return getSi('siMariadb')
    if (cs.includes('mysql')) return getSi('siMysql')
    if (cs.includes('oracle') || cs.includes('jdbc:oracle')) return getSi('siOracle')
    if (cs.includes('sqlserver') || cs.includes('microsoft') || cs.includes('jdbc:sqlserver')) {
      return getSi('siMicrosoftsqlserver')
    }
    if (cs.includes('bolt:') || cs.includes('neo4j')) return getSi('siNeo4j')
    if (cs.includes('influx')) return getSi('siInfluxdb')
    if (cs.includes('mongodb') || cs.includes('mongo')) return getSi('siMongodb')
    if (cs.includes('redis')) return getSi('siRedis')
    if (cs.includes('cassandra')) return getSi('siApachecassandra')
    // Default: generic SQL / DB icon
    return getSi('siPostgresql')
  }

  if (dataset.type === 'file') {
    return getSi('siFiles')
  }

  if (dataset.type === 'object-storage') {
    if (cs.includes('s3') || cs.includes('amazonaws') || cs.includes('aws')) return getSi('siAmazonaws')
    if (cs.includes('azure') || cs.includes('blob')) return getSi('siMicrosoftazure')
    if (cs.includes('gcs') || cs.includes('google')) return getSi('siGooglecloud')
    return getSi('siAmazonaws')
  }

  return null
}

export function DatasetBrandIconSvg({
  icon,
  size = 18,
  className,
}: {
  icon: SimpleIconData
  size?: number
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={`#${icon.hex}`}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden
    >
      <path d={icon.path} />
    </svg>
  )
}
