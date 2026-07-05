import type { Projection, SubProjection } from '~/types/tablespace'

export type MetricKey = 'density' | 'none'

export interface ViewerLevel {
  projection: Projection
  selectedCell: string | null
}

export interface ViewerState {
  stack: Ref<ViewerLevel[]>
  activeMetric: Ref<MetricKey>
  currentLevel: ComputedRef<ViewerLevel | null>
  selectedCell: ComputedRef<string | null>
  breadcrumbs: ComputedRef<{ label: string; index: number }[]>
  selectCell: (levelIndex: number, cellKey: string) => void
  drill: (fromLevelIndex: number, cellKey: string, sub: SubProjection) => void
  navigateTo: (levelIndex: number) => void
  setMetric: (metric: MetricKey) => void
  cellDensity: (projection: Projection, cellKey: string) => number
}

const METRIC_FNS: Record<MetricKey, (projection: Projection, cellKey: string) => number> = {
  density: (projection, cellKey) => {
    const cell = projection.cells[cellKey]
    if (!cell) return 0
    const max = Math.max(...Object.values(projection.cells).map(c => c.names.length), 1)
    return cell.names.length / max
  },
  none: () => 0,
}

export function useViewer(rootProjection: Projection): ViewerState {
  const stack = ref<ViewerLevel[]>([
    { projection: rootProjection, selectedCell: null },
  ])

  const activeMetric = ref<MetricKey>('none')

  const currentLevel = computed(() => stack.value[stack.value.length - 1] ?? null)

  const selectedCell = computed(() => currentLevel.value?.selectedCell ?? null)

  const breadcrumbs = computed(() =>
    stack.value.map((level, index) => ({
      label: index === 0
        ? level.projection.title
        : level.selectedCell
          ? `${level.selectedCell.replace(':', ' × ')}`
          : level.projection.title,
      index,
    })),
  )

  function selectCell(levelIndex: number, cellKey: string) {
    const level = stack.value[levelIndex]
    if (!level) return
    // Toggle off if same cell
    level.selectedCell = level.selectedCell === cellKey ? null : cellKey
    // Truncate any deeper drill levels when selection changes
    stack.value = stack.value.slice(0, levelIndex + 1)
  }

  function drill(fromLevelIndex: number, cellKey: string, sub: SubProjection) {
    // Truncate stack above this level first
    stack.value = stack.value.slice(0, fromLevelIndex + 1)
    stack.value[fromLevelIndex]!.selectedCell = cellKey

    // Build a mini Projection from the SubProjection data
    const subAsProjection: Projection = {
      id: `${rootProjection.id}:${cellKey}`,
      title: sub.title,
      description: '',
      rowAxis: {
        id: 'row',
        name: 'row',
        labels: sub.rowLabels.map(k => ({ key: k, label: k })),
      },
      colAxis: {
        id: 'col',
        name: 'col',
        labels: sub.colLabels.map(k => ({ key: k, label: k })),
      },
      cells: Object.fromEntries(
        sub.rowLabels.flatMap(row =>
          sub.colLabels.map(col => [
            `${row}:${col}`,
            { names: [sub.data[`${row}:${col}`] ?? ''], meta: '' },
          ]),
        ),
      ),
    }

    stack.value.push({ projection: subAsProjection, selectedCell: null })
  }

  function navigateTo(levelIndex: number) {
    stack.value = stack.value.slice(0, levelIndex + 1)
  }

  function setMetric(metric: MetricKey) {
    activeMetric.value = metric
  }

  function cellDensity(projection: Projection, cellKey: string): number {
    return METRIC_FNS[activeMetric.value](projection, cellKey)
  }

  return {
    stack,
    activeMetric,
    currentLevel,
    selectedCell,
    breadcrumbs,
    selectCell,
    drill,
    navigateTo,
    setMetric,
    cellDensity,
  }
}
