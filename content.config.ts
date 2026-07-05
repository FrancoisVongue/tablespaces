import { defineContentConfig, defineCollection, z } from '@nuxt/content'

const axisLabel = z.object({
  key: z.string(),
  label: z.string(),
  sublabel: z.string().optional(),
  group: z.string().optional(),
  outside: z.boolean().optional(),
})

const cellData = z.object({
  names: z.array(z.string()),
  meta: z.string().optional(),
  tags_emitted: z.array(z.string()).optional(),
})

export default defineContentConfig({
  collections: {
    maps: defineCollection({
      type: 'data',
      source: 'maps/*.yml',
      schema: z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
        tags: z.array(z.string()).optional(),
        rowAxis: z.object({
          id: z.string(),
          name: z.string(),
          labels: z.array(axisLabel),
        }),
        colAxis: z.object({
          id: z.string(),
          name: z.string(),
          labels: z.array(axisLabel),
        }),
        cells: z.record(z.string(), cellData),
        subProjections: z.record(z.string(), z.object({
          title: z.string(),
          rowLabels: z.array(z.string()),
          colLabels: z.array(z.string()),
          data: z.record(z.string(), z.string()),
        })).optional(),
      }),
    }),

    cells: defineCollection({
      type: 'page',
      source: 'maps/**/*.md',
    }),
  },
})
