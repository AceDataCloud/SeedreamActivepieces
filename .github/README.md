<!-- Generated from README.md by AceDataCloud/Index plans/plugin-readme-audit/render_channel_readmes.py. -->

# Seedream for Activepieces

Use Seedream through Ace Data Cloud in a self-hosted Activepieces workflow. [中文指南](../README.zh-CN.md)

**Distribution**. Install the [published version](https://www.npmjs.com/package/@acedatacloud/piece-seedream) as a custom Piece from NPM Registry in Activepieces 0.92.2 or newer. The source and bundled quickstart target `0.1.7`. For earlier releases, use the quickstart from the corresponding Git tag. Custom Piece installation uses the platform administrator’s catalogue.

## Setup

1. In **Platform Admin → Catalogue → Pieces → Install Piece → NPM Registry**, enter `@acedatacloud/piece-seedream` and the published version.
2. Register or sign in at [Ace Data Cloud Applications](https://platform.acedata.cloud/console/applications?utm_source=github&utm_medium=referral&utm_campaign=evergreen). The page prepares your **General Application** card automatically. If the card has no key, select **Create API Key** first. Use the **General Application** card and confirm your account has **Seedream** access. A General key can access the services your account is entitled to use; a service-specific key is limited to that service.
3. Click the copy button beside **API KEY** on the application card, or choose **Manage Keys → Create** to create a separate key named `Activepieces Seedream`. Set expiry and usage limits as needed. If you restrict **Allowed APIs**, include both `/seedream/images` and `/seedream/tasks`, then copy the key.
4. Create an Activepieces connection and enter only the API key, without `Bearer `. A `platform-...` management token is not a generation API key. Keep the key in the connection, never in a flow export. Check [current pricing](https://platform.acedata.cloud/models?utm_source=github&utm_medium=referral&utm_campaign=evergreen) before generation. If the General Application balance is low, click **Top Up** on that card.
5. Import [the credential-free quickstart](../examples/quickstart.json). It selects **Seedream Generate Image**, uses a text prompt with one non-sequential generation, and maps the returned task ID into **Seedream Retrieve Task**. Both connections are empty; select your own connection for each action before running. Paid creation retries are disabled. Run creation once; if the result is pending, repeat only the lookup with that same task ID. Image editing and decomposition need reference images and are separate actions.

## Actions

| Action | API |
| --- | --- |
| `seedream_decompose_image` | `POST /seedream/images` |
| `seedream_edit_image` | `POST /seedream/images` |
| `seedream_generate_image` | `POST /seedream/images` |
| `seedream_task_retrieve` | `POST /seedream/tasks` |
| `seedream_tasks_retrieve_batch` | `POST /seedream/tasks` |

Generate and Edit offer Seedream 5.5, 5.0 Flash, 5.0 Pro, 5.0 Lite, 4.5, and 4.0. Both keep 5.0 Lite as the default for saved flows. The image fields accept a reference URL, Base64 string, or JSON array. [Seedream Images API](https://platform.acedata.cloud/api/v1/apis/86ad30f3-0bc8-4b9b-b019-b9fa5b05672e/?utm_source=github)

Decompose takes one PNG or JPEG. Its model can be 5.5, 5.0 Flash, or 5.0 Pro (the default). With 5.5, the optional **Layer options** field accepts a JSON object such as `{"max_images": 20, "text_recognition": true}`. The total includes the base image and ranges from 2 to 100. Results use URLs. The task output preserves layer position, stacking order, recognized text, and usage when the API returns them.

Async submission returns a `task_id` when accepted. Use the task retrieval action with that **same ID** until `status=succeeded`, `partial`, or `failed`; pending previews are not final media. A timeout does not prove the request was rejected. Inspect [request history](https://platform.acedata.cloud/console/usages?utm_source=github&utm_medium=referral&utm_campaign=evergreen) before submitting again. No paid action is automatically retried. Delete/archive operations require **Confirm**.

Batch lookup accepts 1–50 original task IDs, one per line, comma-separated, or as a JSON array. Results preserve the requested order; missing tasks are `not_found`. The batch is successful only when every task succeeded. A `partial` image group exposes successful images but not failed-item previews; pending or failed tasks do not expose preview media as final output.

Only your API key and selected inputs are sent to `https://api.acedata.cloud`. Results remove credential and internal routing fields. Do not put keys in exported flows. The Piece does not fetch reference URLs itself. API billing is recorded in Credits in your Ace Data Cloud account; workflow runs are not a billing ledger.

## Development

```sh
npm ci --legacy-peer-deps --ignore-scripts
npm test
npm pack --dry-run
```

Source: https://github.com/AceDataCloud/SeedreamActivepieces · Issues: https://github.com/AceDataCloud/SeedreamActivepieces/issues · Contact: dev@acedata.cloud · License: MIT

API requests verify HTTPS certificates and stay on `api.acedata.cloud`. Transport failures and HTTP errors are not retried automatically; inspect request history before resubmitting a creation. HTTPS proxy configuration is not supported by this transport.

## Visual setup references

![Copy a key or open Manage Keys: real redacted Ace console](../docs/screenshots/get-api-key-en.png)
![Create a dedicated key: real redacted Ace console](../docs/screenshots/create-api-key-en.png)
![Official Activepieces generic installation dialog](../docs/screenshots/install-piece.png)

References reused on 2026-10-18; [fixed sources and limits](../docs/screenshots/onboarding-source.json). The installation picture is an official generic reference, not proof this Piece is in the shared catalog. After administrator installation, search the service name, select **Seedream** from the installed `@acedatacloud/piece-seedream` package, and keep the raw API key in the action connection. Source PR, immutable npm release, official shared-catalog acceptance and first use are separate stages.
