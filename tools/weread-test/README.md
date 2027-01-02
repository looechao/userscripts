# 微信读书脚本回归测试

在仓库根目录使用 Node.js 20 或更新版本。首次运行需要下载 Playwright 和 Chromium。

```sh
npm --prefix tools/weread-test ci
npm --prefix tools/weread-test run browser
npm --prefix tools/weread-test test
```

依赖装好后，重复运行只需要最后一条命令。测试启动独立的无头 Chromium，每个用例使用新的浏览器上下文。页面由本地构造，外部请求被拦截，无需登录或运行开发服务器。

测试覆盖千章目录、切章时的书架查询次数、手动滚动、目录与工具栏重建、书架状态同步、宽窄屏切换和导航按钮。搜索用例检查按钮是否触发原生输入框的焦点事件。网站改版、真实搜索结果和账号同步需要另外验证。
