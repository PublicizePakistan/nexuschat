export const FREE_MODELS = [
  {
    group: 'Meta Llama',
    models: [
      { id: 'meta-llama/llama-3.3-70b-instruct:free', name: 'Llama 3.3 70B' },
      { id: 'meta-llama/llama-3.1-8b-instruct:free',  name: 'Llama 3.1 8B'  },
      { id: 'meta-llama/llama-3.2-3b-instruct:free',  name: 'Llama 3.2 3B'  },
    ],
  },
  {
    group: 'Google Gemma',
    models: [
      { id: 'google/gemma-3-27b-it:free', name: 'Gemma 3 27B' },
      { id: 'google/gemma-3-12b-it:free', name: 'Gemma 3 12B' },
      { id: 'google/gemma-3-4b-it:free',  name: 'Gemma 3 4B'  },
    ],
  },
  {
    group: 'Mistral',
    models: [
      { id: 'mistralai/mistral-7b-instruct:free', name: 'Mistral 7B' },
    ],
  },
  {
    group: 'Qwen',
    models: [
      { id: 'qwen/qwen3-14b:free',              name: 'Qwen3 14B'   },
      { id: 'qwen/qwen3-8b:free',               name: 'Qwen3 8B'    },
      { id: 'qwen/qwen-2.5-7b-instruct:free',   name: 'Qwen 2.5 7B' },
    ],
  },
  {
    group: 'DeepSeek',
    models: [
      { id: 'deepseek/deepseek-r1-0528:free',      name: 'DeepSeek R1'  },
      { id: 'deepseek/deepseek-chat-v3-0324:free', name: 'DeepSeek V3'  },
    ],
  },
]

export const DEFAULT_MODEL = 'meta-llama/llama-3.3-70b-instruct:free'

export function getModelName(id: string): string {
  for (const group of FREE_MODELS) {
    const m = group.models.find(m => m.id === id)
    if (m) return m.name
  }
  return id
}
