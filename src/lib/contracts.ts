// Seedream API contract. The public image operation is linked from README.md.
export type EndpointSpec = {
  method: string; path: string; operation: string; schema: Record<string, unknown>;
  properties: Record<string, Record<string, unknown>>; parameters?: Array<{ name: string; in: string; required?: boolean; schema?: Record<string, unknown> }>;
  defaults?: Record<string, unknown>; fixed?: Record<string, unknown>; allow_empty?: string[]; query_actions?: string[];
  media_response?: boolean; selector?: Record<string, string>; selector_default?: string; read_only?: boolean;
  asynchronous?: boolean; destructive?: boolean;
};
export const serviceName = 'Seedream';
export const taskPath = '/seedream/tasks';

export const seedreamModels = {
  pro: 'doubao-seedream-5-0-pro-260628',
  lite: 'doubao-seedream-5-0-lite-260128',
  seedream55: 'doubao-seedream-5-5-261028',
  flash: 'doubao-seedream-5-0-flash-260915',
  v40: 'doubao-seedream-4-0-250828',
  v45: 'doubao-seedream-4-5-251128',
};

export const layerModels = [seedreamModels.pro, seedreamModels.seedream55, seedreamModels.flash];

const imageProperties = {
  model: { type: 'string', enum: Object.values(seedreamModels) },
  prompt: { type: 'string' },
  image: {
    oneOf: [
      { type: 'string' },
      { type: 'array', items: { type: 'string' }, maxItems: 14 },
    ],
  },
  size: { type: 'string', pattern: '^(1K|1\\.5K|2K|3K|4K|auto|[0-9]+x[0-9]+)$' },
  sequential_image_generation: { type: 'string', enum: ['auto', 'disabled'] },
  sequential_image_generation_options: {
    type: 'object',
    properties: { max_images: { type: 'integer', minimum: 1, maximum: 15 } },
  },
  stream: { type: 'boolean' },
  response_format: { type: 'string', enum: ['url', 'b64_json'] },
  watermark: { type: 'boolean' },
  output_format: { type: 'string', enum: ['jpeg', 'png'] },
  tools: {
    type: 'array',
    items: { type: 'object', properties: { type: { type: 'string', enum: ['web_search'] } } },
  },
  optimize_prompt_options: {
    type: 'object',
    properties: { mode: { type: 'string', enum: ['standard', 'fast'] } },
  },
  callback_url: { type: 'string' },
  async: { type: 'boolean' },
  layer_decomposition: { type: 'boolean' },
  layer_decomposition_options: {
    type: 'object',
    properties: {
      max_images: { type: 'integer', minimum: 2, maximum: 100 },
      text_recognition: { type: 'boolean' },
    },
  },
  background: { type: 'string', enum: ['auto', 'transparent', 'opaque'] },
};

const imageSchema = {
  type: 'object',
  properties: imageProperties,
  required: ['model'],
  oneOf: [
    {
      required: ['image', 'layer_decomposition'],
      properties: {
        model: { enum: layerModels },
        layer_decomposition: { const: true },
        size: { pattern: '^(auto|1K|1\\.5K|2K)$' },
      },
    },
    {
      required: ['prompt'],
      properties: {
        model: { enum: layerModels },
        layer_decomposition: { const: false },
        size: { pattern: '^(1K|1\\.5K|2K|[0-9]+x[0-9]+)$' },
        image: {
          oneOf: [
            { type: 'string' },
            { type: 'array', items: { type: 'string' }, maxItems: 10 },
          ],
        },
      },
    },
    {
      required: ['prompt'],
      properties: {
        model: { const: seedreamModels.lite },
        size: { pattern: '^(2K|3K|4K|[0-9]+x[0-9]+)$' },
        optimize_prompt_options: { properties: { mode: { const: 'standard' } } },
      },
    },
    {
      required: ['prompt'],
      properties: { model: { enum: [seedreamModels.v40, seedreamModels.v45] } },
      not: { anyOf: [{ required: ['output_format'] }, { required: ['tools'] }] },
    },
  ],
};

const imageEndpoint = {
  method: 'POST',
  path: '/seedream/images',
  schema: imageSchema,
  properties: imageProperties,
  defaults: { model: seedreamModels.lite, size: '2K' },
  media_response: true,
};

export const endpoints: Record<string, EndpointSpec> = {
  seedream_generate_image: { ...imageEndpoint, operation: 'generate' },
  seedream_edit_image: { ...imageEndpoint, operation: 'edit' },
  seedream_decompose_image: {
    ...imageEndpoint,
    operation: 'decompose',
    defaults: { model: seedreamModels.pro, size: 'auto' },
    fixed: { layer_decomposition: true },
  },
  "seedream_task_retrieve": {
    "method": "POST",
    "path": "/seedream/tasks",
    "operation": "task",
    "schema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "ids": {
          "type": "array",
          "items": {
            "type": "string"
          }
        },
        "action": {
          "enum": [
            "retrieve",
            "retrieve_batch"
          ],
          "type": "string"
        }
      }
    },
    "properties": {
      "id": {
        "type": "string"
      },
      "ids": {
        "type": "array",
        "items": {
          "type": "string"
        }
      },
      "action": {
        "enum": [
          "retrieve",
          "retrieve_batch"
        ],
        "type": "string"
      }
    },
    "parameters": [],
    "defaults": {
      "wait_seconds": 0
    },
    "fixed": {},
    "allow_empty": [],
    "query_actions": [
      "retrieve",
      "retrieve_batch",
      "list",
      "presets"
    ],
    "media_response": false
  },
  "seedream_tasks_retrieve_batch": {
    "method": "POST",
    "path": "/seedream/tasks",
    "operation": "batch",
    "schema": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string"
        },
        "ids": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "minItems": 1
        },
        "action": {
          "enum": [
            "retrieve",
            "retrieve_batch"
          ],
          "type": "string"
        }
      },
      "required": [
        "action",
        "ids"
      ]
    },
    "properties": {
      "id": {
        "type": "string"
      },
      "ids": {
        "type": "array",
        "items": {
          "type": "string"
        },
        "minItems": 1
      },
      "action": {
        "enum": [
          "retrieve",
          "retrieve_batch"
        ],
        "type": "string"
      }
    },
    "parameters": [],
    "defaults": {},
    "fixed": {
      "action": "retrieve_batch"
    },
    "allow_empty": [],
    "query_actions": [
      "retrieve",
      "retrieve_batch",
      "list",
      "presets"
    ],
    "media_response": false
  }
};
