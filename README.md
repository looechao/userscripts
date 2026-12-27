# Userscripts

在装有 Tampermonkey 的浏览器中点击下表的「安装」，确认后启用自动更新。自维护脚本从 GitHub 的 `main` 分支更新，无需运行本机服务。

**从本机服务迁移** — 在每台设备上重新安装已使用的脚本，确认替换同名版本。检查脚本头部的 `@updateURL` 和 `@downloadURL` 均指向 `raw.githubusercontent.com`。脚本设置和数据不会随更新同步。

<!-- catalog -->
## 自维护脚本

| 网站 | 源码 | 仓库版本 | 安装入口 |
| --- | --- | --- | --- |
| bilibili | [Bilibili Tabview](bilibili/better-bilibili.user.js) | 1.8.4 | [安装](https://raw.githubusercontent.com/looechao/BetterYoutube/main/bilibili/better-bilibili.user.js) |
| nodeseek | [NodeSeek Plaintext](nodeseek/nodeseek-plaintext.user.js) | 3.3.2 | [安装](https://raw.githubusercontent.com/looechao/BetterYoutube/main/nodeseek/nodeseek-plaintext.user.js) |
| weread | [WeRead Plain](weread/weread-plain.user.js) | 1.17 | [安装](https://raw.githubusercontent.com/looechao/BetterYoutube/main/weread/weread-plain.user.js) |
| wikipedia | [Wikipedia Donation Banner Remover](wikipedia/donation-off.user.js) | 1.0.2 | [安装](https://raw.githubusercontent.com/looechao/BetterYoutube/main/wikipedia/donation-off.user.js) |
| youtube | [Better YouTube](youtube/better-youtube.user.js) | 1.0.2 | [安装](https://raw.githubusercontent.com/looechao/BetterYoutube/main/youtube/better-youtube.user.js) |

## 第三方收藏

安装链接指向 Greasy Fork 上游，实际版本可能比仓库快照新。

| 网站 | 源码 | 仓库版本 | 安装入口 |
| --- | --- | --- | --- |
| youtube | [YouTube CPU Tamer by AnimationFrame](third-party/youtube/cpu-tamer.user.js) | 2025.02.24.0 | [安装](https://update.greasyfork.org/scripts/431573/YouTube%20CPU%20Tamer%20by%20AnimationFrame.user.js) |
| youtube | [YouTube - Non-Rounded Design](third-party/youtube/non-rounded-design.user.js) | 5.6.5 | [安装](https://update.greasyfork.org/scripts/453802/YouTube%20-%20Non-Rounded%20Design.user.js) |
| youtube | [🚫 ShortsOff! - YouTube Shorts Remover](third-party/youtube/shorts-off.user.js) | 1.1 | [安装](https://update.greasyfork.org/scripts/517805/%F0%9F%9A%AB%20ShortsOff%21%20-%20YouTube%20Shorts%20Remover.user.js) |
| youtube | [Youtube UI Fix](third-party/youtube/ui-fix.user.js) | 2.4.16 | [安装](https://update.greasyfork.org/scripts/11485/Youtube%20UI%20Fix.user.js) |

<!-- catalog -->

## 发布

1. 自维护脚本按 `网站名/脚本名.user.js` 存放。保留原有 `@name` 和 `@namespace`，修改时递增 `@version`。回滚也要发布更高版本。
2. 将 `@updateURL` 和 `@downloadURL` 都设为 `https://raw.githubusercontent.com/looechao/BetterYoutube/main/网站名/脚本名.user.js`。
3. 新文件先用 `git add` 加入版本控制，再用 Node.js 22 运行 `node tools/catalog.mjs` 检查语法和更新地址，生成安装目录。
4. 将脚本和 README 提交并推送至 `main`。GitHub Actions 会复查并补齐目录更新。Tampermonkey 在下次检查更新时获取新版本。

## 停用旧版 macOS 服务

仅在曾安装本机服务的设备上，完成迁移后执行以下命令。

```sh
launchctl bootout "gui/$(id -u)/com.looechao.userscripts"
rm "$HOME/Library/LaunchAgents/com.looechao.userscripts.plist"
```

## 许可

各脚本的作者和许可见文件头。ShortsOff（Boon!）使用 [GPL v3](LICENSES/GPL-3.0.txt)，标注 MIT 的脚本适用 [MIT 许可](LICENSES/MIT.txt)。
