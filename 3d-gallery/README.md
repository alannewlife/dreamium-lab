# 三维交互展台 · 3D Gallery

Dreamium Lab 第 003 件实验。并排体验 Blender 导出模型与 Three.js 实时场景：工业泵拆解、折叠手机和办公建筑。支持同步旋转缩放、拆解进度、手机开合和建筑楼层选择。手机「完全拉开」会自动展平，分开内屏、中框、内部件与外壳；点「装配」回到原开合角。

- 本地：`http://localhost:3000/3d-gallery/`
- 线上：[lab.dreamium.si/3d-gallery/](https://lab.dreamium.si/3d-gallery/)
- 维护：`index.html`、`src/` 是可编辑页面源码；`assets/` 是 GLB、渲染图与 Three.js 许可。
- 发布：在仓库根目录运行 `npm run build && npm test`。和其他实验一样，推送 `main` 后由 Cloudflare Pages 构建，不手动上传 `dist/`。
- Three.js：使用独立的 `three-gallery` 版本（0.183.2），不改变软物质实验使用的 Three.js。

## 模型与制作脚本

`authoring/` 保留原展台里的导出、渲染和模型验证脚本，不进入网站发布目录。日常修改界面无须 Blender。直接运行 `node 3d-gallery/authoring/verify.mjs` 可检查工业泵的拆解关键帧。

手机与建筑的前端模型在 `src/phone.js`、`src/building.js`。需要更新 Blender 一侧时，安装 Blender 和可选的 `@napi-rs/canvas` 后，可从仓库根目录运行：

```sh
npm install --no-save --package-lock=false @napi-rs/canvas
node 3d-gallery/authoring/export-live.mjs .cache/gallery-intermediate phone
blender -b --python-exit-code 9 --python 3d-gallery/authoring/export_blender_live.py -- .cache/gallery-intermediate/phone-bridge.glb 3d-gallery/assets/phone-blender.glb
```

建筑使用同样流程，将 `phone` 改成 `building`。工业泵的 `pump-motion.glb` 保留了原 Blender 拆解动画；`export_glb.py` 用于在持有相应 Blender 工程时重新输出，网页本身不需要该工程。手机外观参照官网资料，模型和屏幕图独立重建，未重新发布 Apple 的网格或贴图。办公楼内部是创作示意，不是实楼平面图。
