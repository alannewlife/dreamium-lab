# 写真手帖

从根目录运行 `npm run dev`，访问 [/prompt/](http://localhost:3000/prompt/)。页面只在浏览器本地编辑和复制提示词，生成图片需要在支持参考图的生图工具中进行。

- 首屏展示苏州目录顶层的 8 张照片。
- 台北结果区展示 t5、t1、t6、t3 四张成片，t4 仅用于操作图的穿搭参考。
- main.js 读取 Sample_台北秋日/sample_user_input.json，完整复制时将当前表单写入 V4 JSON 母模板的 user_input，另提供原版 JSON 与 Markdown 下载。
- assets 下两套字体为 Google Fonts 的 Ma Shan Zheng 和 Caveat 子集，授权见同目录 OFL 文件。增加手写标题时需同步更新字形子集。

发布前在根目录执行 `npm run build` 后执行 `npm test`。
