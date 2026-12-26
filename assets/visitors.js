// 中英文页面统一按站点根路径统计。GitHub Pages 同一域名下还可能有其他项目。
(() => {
  const link = document.querySelector(".site-foot .visitors");
  const root = link?.dataset.site;
  if (!root || !location.href.startsWith(root) ||
      navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;

  async function showVisitors() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch("https://bsz.iirose.cn/api", {
        method: "POST",
        headers: { "x-bsz-referer": root },
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      if (!response.ok) return;
      const result = await response.json();
      // page_uv 对应上报的根路径，site_uv 会合并整个域名的访客。
      const count = result.data?.page_uv;
      if (result.success !== true || !Number.isSafeInteger(count) || count < 1) return;
      link.querySelector("b").textContent = count.toLocaleString(document.documentElement.lang);
      link.hidden = false;
    } catch {
      // 计数服务不可用时保持隐藏，不影响阅读。
    } finally {
      clearTimeout(timer);
    }
  }

  if (document.prerendering) {
    document.addEventListener("prerenderingchange", showVisitors, { once: true });
  } else {
    showVisitors();
  }
})();
