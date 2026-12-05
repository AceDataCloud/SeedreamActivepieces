import { createAction, Property } from '@activepieces/pieces-framework';
import { pieceAuth } from './auth';
import { invoke } from './client';
import { seedreamModels } from './contracts';

const layerModelChoices = [
  { label: 'Seedream 5.5', value: seedreamModels.seedream55 },
  { label: 'Seedream 5.0 Flash', value: seedreamModels.flash },
  { label: 'Seedream 5.0 Pro', value: seedreamModels.pro },
];

const imageModelChoices = [
  ...layerModelChoices,
  { label: 'Seedream 5.0 Lite', value: seedreamModels.lite },
  { label: 'Seedream 4.5', value: seedreamModels.v45 },
  { label: 'Seedream 4.0', value: seedreamModels.v40 },
];

const imageModel = Property.StaticDropdown({
  displayName: 'Model',
  description: 'The selected Seedream model determines the available image options.',
  required: false,
  defaultValue: seedreamModels.lite,
  options: { options: imageModelChoices },
});

const layerOptions = Property.Json({
  displayName: 'Layer options (Seedream 5.5)',
  description: 'Optional max_images (2–100, including the base image) and text_recognition (true or false). Use with layer decomposition.',
  required: false,
});

const imageBackground = Property.StaticDropdown({
  displayName: 'Background',
  description: 'Transparent or opaque for 5.5, 5.0 Pro, and 5.0 Flash. Auto is available with 5.5.',
  required: false,
  options: { options: [
    { label: 'Auto (Seedream 5.5)', value: 'auto' },
    { label: 'Transparent', value: 'transparent' },
    { label: 'Opaque', value: 'opaque' },
  ] },
});

export const seedream_decompose_image = createAction({
  name: "seedream_decompose_image",
  displayName: "Seedream Decompose Image",
  description: "Split one image into a base plus editable transparent layers.",
  auth: pieceAuth,
  props: {
    model: Property.StaticDropdown({
      displayName: 'Model',
      description: 'Choose a model that supports layer decomposition.',
      required: false,
      defaultValue: seedreamModels.pro,
      options: { options: layerModelChoices },
    }),
    "prompt": Property.LongText({ displayName: "Elements", description: "Optional elements or <bbox> regions; omit for automatic decomposition.", required: false }),
    "image": Property.LongText({ displayName: "Image", description: "One PNG or JPEG URL, Base64 string, or single-item JSON array.", required: false }),
    layer_decomposition_options: layerOptions,
    "size": Property.ShortText({ displayName: "Size", description: "auto, 1K, 1.5K, or 2K.", required: false, defaultValue: "auto" }),
    "sequential_image_generation": Property.StaticDropdown({ displayName: "Sequential Image Generation", description: "Set sequential image generation.", required: false, options: { options: [{"label":"auto","value":"auto"},{"label":"disabled","value":"disabled"}] } }),
    "sequential_image_generation_options": Property.LongText({ displayName: "Sequential Image Generation Options", description: "Set sequential image generation options. Enter a JSON object. Enter a JSON array or object where applicable.", required: false }),
    "watermark": Property.Checkbox({ displayName: "Watermark", description: "Add an AI watermark.", required: false }),
    "output_format": Property.StaticDropdown({ displayName: "Base format", description: "Base jpeg/png; layers are always PNG.", required: false, options: { options: [{"label":"jpeg","value":"jpeg"},{"label":"png","value":"png"}] } }),
    "tools": Property.LongText({ displayName: "Tools", description: "Set tools. Enter a JSON array. Enter a JSON array or object where applicable.", required: false }),
    "optimize_prompt_options": Property.LongText({ displayName: "Optimize Prompt Options", description: "Set optimize prompt options. Enter a JSON object. Enter a JSON array or object where applicable.", required: false }),
    "callback_url": Property.ShortText({ displayName: "Callback Url", description: "Set callback url for this operation.", required: false }),
    "background": Property.StaticDropdown({ displayName: "Background", description: "Set background.", required: false, options: { options: [{"label":"transparent","value":"transparent"},{"label":"opaque","value":"opaque"}] } }),
  },
  async run(context) {
    return invoke("seedream_decompose_image", context.propsValue as Record<string, unknown>, context.auth.secret_text);
  },
});

export const seedream_edit_image = createAction({
  name: "seedream_edit_image",
  displayName: "Seedream Edit Image",
  description: "Edit image(s) with Ace Data Cloud Seedream Images API.",
  auth: pieceAuth,
  props: {
    model: imageModel,
    "prompt": Property.LongText({ displayName: "Prompt", description: "Text prompt describing the edit.", required: false }),
    "image": Property.LongText({ displayName: "Image", description: "Set image. Enter a JSON array or object where applicable.", required: false }),
    "size": Property.ShortText({ displayName: "Size", description: "Optional image size.", required: false, defaultValue: "2K" }),
    "sequential_image_generation": Property.StaticDropdown({ displayName: "Sequential image generation", description: "Optional. Use disabled/auto depending on model support.", required: false, options: { options: [{"label":"auto","value":"auto"},{"label":"disabled","value":"disabled"}] } }),
    "sequential_image_generation_options": Property.LongText({ displayName: "Sequential Image Generation Options", description: "Set sequential image generation options. Enter a JSON object. Enter a JSON array or object where applicable.", required: false }),
    "watermark": Property.Checkbox({ displayName: "Watermark", description: "Optional. Add watermark or not.", required: false }),
    "output_format": Property.StaticDropdown({ displayName: "Output format", description: "JPEG or PNG for Seedream 5.5 and the 5.0 models.", required: false, options: { options: [{"label":"jpeg","value":"jpeg"},{"label":"png","value":"png"}] } }),
    "tools": Property.LongText({ displayName: "Tools", description: "Set tools. Enter a JSON array. Enter a JSON array or object where applicable.", required: false }),
    "optimize_prompt_options": Property.LongText({ displayName: "Optimize Prompt Options", description: "Set optimize prompt options. Enter a JSON object. Enter a JSON array or object where applicable.", required: false }),
    "callback_url": Property.ShortText({ displayName: "Callback Url", description: "Set callback url for this operation.", required: false }),
    "layer_decomposition": Property.Checkbox({ displayName: "Layer Decomposition", description: "Set layer decomposition for this operation.", required: false }),
    background: imageBackground,
    layer_decomposition_options: layerOptions,
  },
  async run(context) {
    return invoke("seedream_edit_image", context.propsValue as Record<string, unknown>, context.auth.secret_text);
  },
});

export const seedream_generate_image = createAction({
  name: "seedream_generate_image",
  displayName: "Seedream Generate Image",
  description: "Generate image(s) with Ace Data Cloud Seedream Images API.",
  auth: pieceAuth,
  props: {
    model: imageModel,
    "prompt": Property.LongText({ displayName: "Prompt", description: "Text prompt used to generate the image(s).", required: false }),
    "image": Property.LongText({ displayName: "Image", description: "Set image. Enter a JSON array or object where applicable.", required: false }),
    "size": Property.ShortText({ displayName: "Size", description: "Optional image size like 1K/2K/4K or 2048x2048 depending on model.", required: false, defaultValue: "2K" }),
    "sequential_image_generation": Property.StaticDropdown({ displayName: "Sequential image generation", description: "Optional. Use disabled/auto depending on model support.", required: false, options: { options: [{"label":"auto","value":"auto"},{"label":"disabled","value":"disabled"}] } }),
    "sequential_image_generation_options": Property.LongText({ displayName: "Sequential Image Generation Options", description: "Set sequential image generation options. Enter a JSON object. Enter a JSON array or object where applicable.", required: false }),
    "watermark": Property.Checkbox({ displayName: "Watermark", description: "Optional. Add watermark or not.", required: false }),
    "output_format": Property.StaticDropdown({ displayName: "Output format", description: "JPEG or PNG for Seedream 5.5 and the 5.0 models.", required: false, options: { options: [{"label":"jpeg","value":"jpeg"},{"label":"png","value":"png"}] } }),
    "tools": Property.LongText({ displayName: "Tools", description: "Set tools. Enter a JSON array. Enter a JSON array or object where applicable.", required: false }),
    "optimize_prompt_options": Property.LongText({ displayName: "Optimize Prompt Options", description: "Set optimize prompt options. Enter a JSON object. Enter a JSON array or object where applicable.", required: false }),
    "callback_url": Property.ShortText({ displayName: "Callback Url", description: "Set callback url for this operation.", required: false }),
    "layer_decomposition": Property.Checkbox({ displayName: "Layer Decomposition", description: "Set layer decomposition for this operation.", required: false }),
    background: imageBackground,
    layer_decomposition_options: layerOptions,
  },
  async run(context) {
    return invoke("seedream_generate_image", context.propsValue as Record<string, unknown>, context.auth.secret_text);
  },
});

export const seedream_task_retrieve = createAction({
  name: "seedream_task_retrieve",
  displayName: "Seedream Retrieve Task",
  description: "Retrieve one task, optionally waiting up to 240 seconds.",
  auth: pieceAuth,
  props: {
    "task_id": Property.ShortText({ displayName: "Task ID", description: "Use the task ID or IDs returned by earlier submissions.", required: true }),
    "wait_seconds": Property.Number({ displayName: "Wait up to seconds", description: "0 queries once; 1–240 waits for the same task to finish. Pending is not complete.", required: false, defaultValue: 0 }),
  },
  async run(context) {
    return invoke("seedream_task_retrieve", context.propsValue as Record<string, unknown>, context.auth.secret_text);
  },
});

export const seedream_tasks_retrieve_batch = createAction({
  name: "seedream_tasks_retrieve_batch",
  displayName: "Seedream Retrieve Tasks",
  description: "Retrieve existing tasks by ID without repeating generation.",
  auth: pieceAuth,
  props: {
    "ids": Property.LongText({ displayName: "Task IDs", description: "1–50 original task IDs, one per line, comma-separated, or a JSON array.", required: true }),
  },
  async run(context) {
    return invoke("seedream_tasks_retrieve_batch", context.propsValue as Record<string, unknown>, context.auth.secret_text);
  },
});

export const actions = [seedream_decompose_image, seedream_edit_image, seedream_generate_image, seedream_task_retrieve, seedream_tasks_retrieve_batch];
