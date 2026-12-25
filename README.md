# Userscripts

个人 Tampermonkey 脚本库。GitHub 私有仓库保存源码和版本历史。

自维护脚本通过本机服务安装和更新。首次使用请先完成下方配置。旧版脚本请从表格重新安装一次，确认替换同名版本，并在 Tampermonkey 中启用更新检查。

<!-- catalog -->
## 自维护脚本

| 网站 | 源码 | 仓库版本 | 安装入口 |
| --- | --- | --- | --- |
| bilibili | [Bilibili Tabview](bilibili/better-bilibili.user.js) | 1.8.3 | [安装](http://127.0.0.1:18437/bilibili/better-bilibili.user.js) |
| nodeseek | [NodeSeek Plaintext](nodeseek/nodeseek-plaintext.user.js) | 3.3.1 | [安装](http://127.0.0.1:18437/nodeseek/nodeseek-plaintext.user.js) |
| weread | [WeRead Plain](weread/weread-plain.user.js) | 1.16 | [安装](http://127.0.0.1:18437/weread/weread-plain.user.js) |
| wikipedia | [Wikipedia Donation Banner Remover](wikipedia/donation-off.user.js) | 1.0.1 | [安装](http://127.0.0.1:18437/wikipedia/donation-off.user.js) |
| youtube | [Better YouTube](youtube/better-youtube.user.js) | 1.0.1 | [安装](http://127.0.0.1:18437/youtube/better-youtube.user.js) |

## 第三方收藏

安装链接指向 Greasy Fork 上游，实际版本可能比仓库快照新。

| 网站 | 源码 | 仓库版本 | 安装入口 |
| --- | --- | --- | --- |
| youtube | [YouTube CPU Tamer by AnimationFrame](third-party/youtube/cpu-tamer.user.js) | 2025.02.24.0 | [安装](https://update.greasyfork.org/scripts/431573/YouTube%20CPU%20Tamer%20by%20AnimationFrame.user.js) |
| youtube | [YouTube - Non-Rounded Design](third-party/youtube/non-rounded-design.user.js) | 5.6.5 | [安装](https://update.greasyfork.org/scripts/453802/YouTube%20-%20Non-Rounded%20Design.user.js) |
| youtube | [🚫 ShortsOff! - YouTube Shorts Remover](third-party/youtube/shorts-off.user.js) | 1.1 | [安装](https://update.greasyfork.org/scripts/517805/%F0%9F%9A%AB%20ShortsOff%21%20-%20YouTube%20Shorts%20Remover.user.js) |
| youtube | [Youtube UI Fix](third-party/youtube/ui-fix.user.js) | 2.4.16 | [安装](https://update.greasyfork.org/scripts/11485/Youtube%20UI%20Fix.user.js) |

<!-- catalog -->

## 在另一台 Mac 上安装

需要 Git、Node.js 22、Python 3 和该仓库的 SSH 读取权限。

```sh
git clone git@github.com:looechao/userscripts.git
cd userscripts
bash tools/install-macos.sh
```

登录后服务自动启动，仅监听 127.0.0.1:18437。每 15 分钟尝试拉取 main，离线时保留上次取得的版本。需要 SSH 密钥可在后台使用。移动仓库或更换 Node 路径后重新运行安装命令。

每台设备单独运行服务。脚本更新不会同步浏览器设置、脚本数据或已安装列表。GitHub 私有 Raw 地址匿名访问会返回 404。

## 发布

自维护脚本使用 网站名/脚本名.user.js，保留原有 @name 和 @namespace。修改时递增 @version，@updateURL 和 @downloadURL 均使用本机服务的对应路径。新增文件先 git add，再运行 node tools/catalog.mjs 生成目录并检查语法。推送到 main 后，GitHub Actions 也会自动更新目录。

服务只读取 origin/main，未提交的编辑不会影响安装。需要回滚时，还原脚本内容并发布一个更高版本。

## 停用本机服务

```sh
launchctl bootout "gui/$(id -u)/com.looechao.userscripts"
rm "$HOME/Library/LaunchAgents/com.looechao.userscripts.plist"
```

[原 YouTube 效果截图](imgs/screenshot.png)
