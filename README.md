# 沿水 · 路亚交互教材

中文十五卷路亚教材。六课入门路线从同伴五竿没口开始，经过装备辨认、无钩近投和第六竿判断，最后写下自己的岸钓决定。完成入门后可按主题继续专题课程，或回看第一次岸钓手记。

本仓库只包含教材。页面、脚本、字体和图片都在仓库根目录，并用相对路径互相引用。

- GitHub Pages 预览：https://jevenzh.github.io/alongwater/
- 计划中的公开地址：https://jevenzzh.tech/alongwater/

第二个地址要等用户站点 `jevenzh.github.io` 使用自定义域名 `jevenzzh.tech` 之后才会自动出现。在那之前，不要向本仓库添加 `CNAME`。

## 文档

- [完整设计蓝图](docs/路亚教材蓝图.md)
- [全书覆盖与验收](docs/全书覆盖与验收.md)
- [样章分镜与资料](docs/pilot-storyboard.md)
- [书签与进度迁移](docs/pilot-migration.md)
- [样章的学习顺序与知识索引](docs/pilot-learning.md)

## 本地预览

在仓库根目录运行：

```sh
python3 -m http.server 8000
```

打开 http://localhost:8000/ 。这是静态站点，不需要构建。

## 浏览器检查

安装 Playwright，或用 `NODE_PATH` 指向已有安装。使用本机 Chrome 时设置 `BROWSER_CHANNEL=chrome`。常规检查默认打开上面的本地地址，也可把别的预览地址作为第一个参数传入。

```sh
node qa/beginner.cjs
node qa/outing.cjs
node qa/outing-safety.cjs
node qa/sw-coach.cjs
node qa/sw-coach-browser.cjs
node qa/pilot.cjs
node qa/shore-animation.cjs
node qa/academy.cjs
node qa/atlas.cjs
node qa/labs-live.cjs
```

备份检查需要一个通过 `127.0.0.1` 访问的本地 HTTP 预览：

```sh
node qa/backup.cjs http://127.0.0.1:8000/
```

## 部署

GitHub Pages 把项目站点发布在 https://jevenzh.github.io/alongwater/ 。发布内容是仓库根目录。[`.nojekyll`](.nojekyll) 用来避免 GitHub Pages 启用 Jekyll，从而漏掉字体或其他文件。

[`.github/workflows/pages.yml`](.github/workflows/pages.yml) 只在 `main` 上部署。未合并的分支不会发布。

不要在本仓库添加 `CNAME`，尤其不要写入 `jevenzzh.tech`。项目仓库中的 `CNAME` 会为顶点域名申请 GitHub Pages，和个人主页、目前仍在提供教材的服务器冲突。Pages 设置里的自定义域名也要留空。

当 `jevenzh.github.io` 以后改用自定义域名 `jevenzzh.tech` 时，本项目站点会自动位于 https://jevenzzh.tech/alongwater/ ，不需要在这里再配置域名。在切换完成并核对之前，现有服务器继续提供线上教材。本仓库不修改 DNS，也不替换那台服务器上的文件。

根路径上的旧书签（`/#outline`、`/#academy`、`/#atlas`、`/#field` 等）属于个人主页，不在本教材仓库里重定向。

## 许可

仓库根目录的 [MIT LICENSE](LICENSE) 适用于教材代码与文档。`fonts/` 中的字体文件另随各自的 SIL Open Font License 声明发布。课程里的装备实拍保留原作者与许可：近照为 CC0 1.0，整套照片为 CC BY-SA 3.0。`media/species/` 中的七张目标鱼实景照片均取自 Wikimedia Commons 并保留各自原作者与知识共享许可：大口黑鲈（Totti, CC BY-SA 4.0）、翘嘴鲌（OpenCage, CC BY-SA 2.5）、鳜（Fredlyfish4, CC BY-SA 4.0）、乌鳢（Brian Gratwicke, CC BY 2.0）、马口鱼属代表种 *Opsariichthys uncirostris*（Σ64, CC BY 4.0）、黑棘鲷（Rakurakuda, 经裁切, CC BY-SA 4.0）、鲻（Diego Delso, CC BY-SA 4.0）。
