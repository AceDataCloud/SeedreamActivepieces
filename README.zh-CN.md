# Seedream Activepieces Piece

本 Piece 通过 Ace Data Cloud 提供 Seedream 动作。Activepieces 0.92.2 及以上版本可由管理员在 **Catalogue → Pieces → Install Piece → NPM Registry** 安装 `@acedatacloud/piece-seedream`。当前源码与内置示例对应 `0.1.7`。安装前查看 [npm 正式版本](https://www.npmjs.com/package/@acedatacloud/piece-seedream)，使用旧版时从对应 Git tag 取示例。管理员从实例目录安装自定义 Piece。

1. 在 [Ace Data Cloud Applications](https://platform.acedata.cloud/console/applications?utm_source=opensource&utm_medium=referral&utm_campaign=evergreen) 注册或登录。页面会自动准备好**通用应用**卡片。若卡片尚无 Key，请先选择**创建 API Key**。
2. 使用**通用应用**卡片，并确认账号具备 **Seedream** 权限。通用 Key 可访问账号已获授权的服务；专用 Key 仅限对应服务。
3. 点击应用卡片上 **API KEY** 旁的复制按钮，或通过 **Manage Keys → Create** 创建名为 `Activepieces Seedream` 的独立 Key，按需设置有效期与用量限制。若启用 **Allowed APIs**，应同时包含 `/seedream/images` 与 `/seedream/tasks`，创建后复制 Key。
4. 创建 Activepieces 连接，只填写 API Key，不带 `Bearer `。`platform-...` 管理 Token 不是生成 API Key。Key 留在连接中，不写入流程导出；生成前确认服务权限、[当前价格](https://platform.acedata.cloud/models?utm_source=opensource&utm_medium=referral&utm_campaign=evergreen)。通用应用余额不足时，点击该卡片上的**充值**。
5. [无密钥样例](examples/quickstart.json)选择 **Seedream Generate Image**，用文本提示词生成图片并关闭连续出图，再把任务 ID 映射给 **Seedream Retrieve Task**。两个连接均为空，运行前分别选择自己的连接。创建只运行一次且不自动重试；若返回 pending，只用同一 ID 重复查询。图片编辑与分解是另外的动作，需要参考图。

异步创建只表示任务已受理。保存 `task_id`，用查询动作反复读取同一个任务；仅终态成功后使用 `media_urls`。超时后先查看[请求记录](https://platform.acedata.cloud/console/usages?utm_source=opensource&utm_medium=referral&utm_campaign=evergreen)，避免重复付费。删除/归档需显式确认。

批量查询支持 1–50 个原任务 ID，可逐行、逗号分隔或使用 JSON 数组。结果按请求顺序返回，缺失任务标为 `not_found`；只有全部任务成功才算整体成功。组图 `partial` 只返回成功图片，不暴露失败项预览；未完成或失败任务的预览不会当最终结果返回。

生成和编辑支持 Seedream 5.5、5.0 Flash、5.0 Pro、5.0 Lite、4.5 和 4.0，默认仍为 5.0 Lite。图像字段接受 URL、Base64 或 JSON 数组。 [动作列表](README.md) · [Seedream Images API](https://platform.acedata.cloud/api/v1/apis/86ad30f3-0bc8-4b9b-b019-b9fa5b05672e/)

拆层支持 5.5、5.0 Flash 和 5.0 Pro，默认仍为 Pro，只接收一张 PNG 或 JPEG。5.5 可在 **Layer options** 输入 `{"max_images": 20, "text_recognition": true}`，总数范围为 2–100，包含底图。结果使用 URL，查询保留 API 返回的图层坐标、堆叠顺序、识别文字和用量。

API 请求验证 HTTPS 证书，且仅访问 `api.acedata.cloud`。网络失败与 HTTP 错误不自动重试；重新创建前先查请求历史。此传输方式不支持 HTTPS 代理配置。

## 图文配置参考

![复制 Key 或管理密钥：真实脱敏 Ace 控制台](docs/screenshots/get-api-key-en.png)
![创建独立 Key：真实脱敏 Ace 控制台](docs/screenshots/create-api-key-en.png)
![官方 Activepieces 通用安装弹窗](docs/screenshots/install-piece.png)

2026-10-18 复用的真实/官方参考图，[固定来源与边界](docs/screenshots/onboarding-source.json)保留。安装图不是本 Piece 已被官方共享目录收录的证明。管理员安装后按服务名搜索并核对 **Seedream** 和已安装的 `@acedatacloud/piece-seedream` 包；Key 只放动作连接。源码 PR、npm 发版、官方目录收录与真实首用分别验收。
