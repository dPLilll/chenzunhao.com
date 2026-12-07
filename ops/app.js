(function () {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  /* ========================================================================
     1. Exact chart datasets (verbatim from DATA.md)
     ======================================================================== */
  var DPLI_X_DATA = [
    { label: "纯媒体帖 11-27", value: 1329, accent: "green" },
    { label: "@lulumaocat 回复", value: 309, accent: "green" },
    { label: "You Can See Everything", value: 211, accent: "green" },
    { label: "personal agent 伪需求", value: 170, accent: "amber", tag: "非下表 12-04 条" },
    { label: "小红书打招呼", value: 139, accent: "green" },
    { label: "孙割 PRC", value: 55, accent: "muted", tag: "未入摘录表" },
    { label: "libtv / 可灵", value: 39, accent: "green" },
    { label: "B站学习网站", value: 32, accent: "muted", tag: "未入摘录表" }
  ];

  /* dP狸小红书：只画页面上有文字标签的占比。柱长相对 100，不补未显示的年龄余量，也不编小时观看。 */
  var DPLI_XHS_SOURCE = [
    { label: "搜索", value: 81, display: "81%", accent: "green" },
    { label: "个人主页", value: 4, display: "4%", accent: "muted" },
    { label: "其他来源", value: 15, display: "15%", accent: "green" }
  ];

  var DPLI_XHS_AGE = [
    { label: "<18", value: 3, display: "3%", accent: "muted" },
    { label: "18-24", value: 37, display: "37%", accent: "green" },
    { label: "25-34", value: 37, display: "37%", accent: "green" },
    { label: "35-44", value: 12, display: "12%", accent: "green" },
    { label: ">44", value: 9, display: "9%", accent: "green" }
  ];

  var DPLI_XHS_REGION = [
    { label: "南京", value: 36, display: "36%", accent: "green" },
    { label: "上海", value: 7, display: "7%", accent: "green" },
    { label: "北京", value: 4, display: "4%", accent: "green" },
    { label: "杭州", value: 4, display: "4%", accent: "green" },
    { label: "广州", value: 4, display: "4%", accent: "green" },
    { label: "苏州", value: 3, display: "3%", accent: "muted" }
  ];

  var ERLIU_DATA = [
    { label: "万能鸵鸟驯养指南", value: 161, accent: "green" },
    { label: "潮水和浴缸", value: 105, accent: "green" },
    { label: "听摇滚就很高级？", value: 57, accent: "green" },
    { label: "没有不会淡的疤", value: 52, accent: "green" },
    { label: "爱是最小单位的共产主义", value: 47, accent: "green" },
    { label: "陈婧霏（置顶）", value: 44, accent: "amber" },
    { label: "即使征服过大海", value: 43, accent: "green" },
    { label: "终于可以不用打开 PS", value: 42, accent: "green" },
    { label: "刘惜君没唱出来的那句词", value: 38, accent: "green" },
    { label: "我会在沿海地带等潮汐", value: 31, accent: "green" },
    { label: "张悬吉他前奏告别", value: 25, accent: "green" }
  ];

  var NUOMI_TOP3_DATA = [
    { label: "十二月求善待", value: 80, accent: "green", sub: "周期内唯一新作" },
    { label: "老糯米的高冷日常", value: 27, accent: "green", sub: "终身播放 35" },
    { label: "你想不想一夜暴富", value: 4, accent: "amber", sub: "终身 121 · 吸粉 1" }
  ];

  var NUOMI_DROP_DATA = [
    { label: "前 7 日播放", value: 1691, accent: "muted" },
    { label: "近 7 日播放（较前 7 日 −1573）", value: 118, accent: "red" }
  ];

  var FONT_SANS = '"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
  var FONT_MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';

  var COLORS = {
    green: "#2b4c7e",
    greenSoft: "rgba(43, 76, 126, 0.14)",
    pine: "#2a5a46",
    red: "#a83c32",
    redSoft: "rgba(168, 60, 50, 0.14)",
    amber: "#8a4b2f",
    amberSoft: "rgba(138, 75, 47, 0.16)",
    muted: "#9a9a94",
    track: "rgba(28, 28, 26, 0.06)",
    grid: "rgba(28, 28, 26, 0.10)",
    inkPrimary: "#1c1c1a",
    inkSecondary: "#2a2a28",
    inkMuted: "#6a6a66"
  };

  function valueTextColor(accent) {
    if (accent === "muted") return COLORS.inkMuted;
    return COLORS[accent] || COLORS.green;
  }

  function itemValueText(item) {
    if (item.display !== undefined && item.display !== null && item.display !== "") {
      return String(item.display);
    }
    return String(item.value);
  }

  function el(tag, attrs, text) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        node.setAttribute(key, String(attrs[key]));
      });
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  /* ========================================================================
     2. Responsive Horizontal Bar Chart (Pure SVG)
     ======================================================================== */
  function renderHorizontalBarChart(containerId, items, options) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var opts = options || {};
    var isCompact = window.innerWidth <= 600;
    var maxValue = opts.maxValue || Math.max.apply(null, items.map(function (d) { return d.value; }));
    if (maxValue <= 0) maxValue = 1;

    /* Match the viewBox to the card so 13px labels stay 13px when two charts share a row. */
    var measured = container.getBoundingClientRect().width;
    var svgWidth = measured > 280 ? Math.round(measured) : (isCompact ? 360 : 720);
    var rowHeight = isCompact ? 54 : 38;
    var topPad = isCompact ? 8 : 16;
    var bottomPad = isCompact ? 8 : 26;
    var svgHeight = topPad + items.length * rowHeight + bottomPad;

    var svg = el("svg", {
      class: "chart-svg",
      viewBox: "0 0 " + svgWidth + " " + svgHeight,
      role: "img",
      "aria-label": opts.ariaLabel || "柱状图"
    });

    svg.appendChild(el("title", null, opts.ariaLabel || "柱状图"));

    if (isCompact) {
      /* Mobile stacked layout: label on top-left, value on top-right, full-width bar below */
      var padX = 4;
      var barMaxW = svgWidth - padX * 2;
      var barH = 12;

      items.forEach(function (item, idx) {
        var y = topPad + idx * rowHeight;
        var g = el("g", { class: "chart-bar-group" });

        var labelStr = item.label + (item.tag ? "（" + item.tag + "）" : "");
        g.appendChild(
          el("text", {
            x: padX,
            y: y + 16,
            fill: item.accent === "amber" ? COLORS.amber : COLORS.inkPrimary,
            "font-size": "13",
            "font-weight": item.accent === "amber" ? "700" : "500",
            "font-family": FONT_SANS
          }, labelStr)
        );

        g.appendChild(
          el("text", {
            x: svgWidth - padX,
            y: y + 16,
            fill: valueTextColor(item.accent),
            "font-size": "13",
            "font-weight": "600",
            "font-family": FONT_MONO,
            "text-anchor": "end"
          }, itemValueText(item))
        );

        g.appendChild(
          el("rect", {
            x: padX,
            y: y + 25,
            width: barMaxW,
            height: barH,
            rx: 3,
            fill: COLORS.track
          })
        );

        var w = Math.max(4, (item.value / maxValue) * barMaxW);
        g.appendChild(
          el("rect", {
            x: padX,
            y: y + 25,
            width: w,
            height: barH,
            rx: 3,
            fill: COLORS[item.accent] || COLORS.green
          })
        );

        svg.appendChild(g);
      });
    } else {
      /* Desktop two-column layout: right-aligned labels + grid + bars + value labels */
      var labelColW = Math.min(
        opts.labelWidth || 215,
        Math.max(72, Math.round(svgWidth * 0.38))
      );
      var valueColW = 64;
      var chartX = labelColW + 12;
      var chartW = Math.max(80, svgWidth - chartX - valueColW);
      var barHeight = opts.barHeight || 20;

      /* Subtle vertical guide lines (0%, 25%, 50%, 75%, 100%) */
      var ticks = [0, 0.25, 0.5, 0.75, 1];
      ticks.forEach(function (ratio) {
        var gx = chartX + ratio * chartW;
        svg.appendChild(
          el("line", {
            x1: gx,
            y1: topPad - 4,
            x2: gx,
            y2: topPad + items.length * rowHeight,
            stroke: COLORS.grid,
            "stroke-width": ratio === 0 ? "1.2" : "1",
            "stroke-dasharray": ratio === 0 ? "" : "3 3"
          })
        );
      });

      /* Bottom axis baseline ticks: only 0 and exact maxValue to avoid rounded synthetic ticks */
      svg.appendChild(
        el("text", {
          x: chartX,
          y: svgHeight - 6,
          fill: COLORS.inkMuted,
          "font-size": "11",
          "font-family": FONT_MONO
        }, opts.axisStartLabel || "0")
      );

      svg.appendChild(
        el("text", {
          x: chartX + chartW,
          y: svgHeight - 6,
          fill: COLORS.inkMuted,
          "font-size": "11",
          "font-family": FONT_MONO,
          "text-anchor": "end"
        }, opts.axisEndLabel || String(maxValue))
      );

      items.forEach(function (item, idx) {
        var y = topPad + idx * rowHeight;
        var barY = y + (rowHeight - barHeight) / 2;
        var centerY = y + rowHeight / 2 + 4;
        var fillCol = COLORS[item.accent] || COLORS.green;

        var g = el("g", { class: "chart-bar-group" });

        /* Label */
        g.appendChild(
          el("text", {
            x: labelColW,
            y: centerY,
            fill: item.accent === "amber" ? COLORS.amber : COLORS.inkPrimary,
            "font-size": "13",
            "font-weight": item.accent === "amber" ? "600" : "500",
            "font-family": FONT_SANS,
            "text-anchor": "end"
          }, item.label)
        );

        /* Track */
        g.appendChild(
          el("rect", {
            x: chartX,
            y: barY,
            width: chartW,
            height: barHeight,
            rx: 3,
            fill: COLORS.track
          })
        );

        /* Bar */
        var w = Math.max(4, (item.value / maxValue) * chartW);
        g.appendChild(
          el("rect", {
            x: chartX,
            y: barY,
            width: w,
            height: barHeight,
            rx: 3,
            fill: fillCol
          })
        );

        /* Exact numeric value label */
        g.appendChild(
          el("text", {
            x: chartX + w + 10,
            y: centerY,
            fill: valueTextColor(item.accent),
            "font-size": "13",
            "font-weight": "600",
            "font-family": FONT_MONO
          }, itemValueText(item))
        );

        /* Optional inline sub-note for very short bars */
        if (item.sub && w + 80 < chartW) {
          g.appendChild(
            el("text", {
              x: chartX + w + 46,
              y: centerY,
              fill: COLORS.inkMuted,
              "font-size": "11.5",
              "font-family": FONT_SANS
            }, item.sub)
          );
        }

        svg.appendChild(g);
      });
    }

    container.innerHTML = "";
    container.appendChild(svg);
  }

  /* ========================================================================
     3. dP狸 Outlier Proportion Bar (219933 vs 2553 of 222486, no invented %)
     ======================================================================== */
  function renderOutlierComposition(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var isCompact = window.innerWidth <= 600;
    var svgW = isCompact ? 340 : 720;
    var svgH = isCompact ? 68 : 54;
    var total = 222486;
    var outlier = 219933;
    var rest = 2553;

    var barW = svgW;
    var barH = 14;
    var barY = 24;
    var restW = Math.max(8, (rest / total) * barW);
    var outlierW = barW - restW - 2;

    var svg = el("svg", {
      class: "chart-svg",
      viewBox: "0 0 " + svgW + " " + svgH,
      role: "img",
      "aria-label": "本页 25 帖展示合计 222486：小豆邀请码 219933，其余 24 帖合计 2553"
    });

    svg.appendChild(
      el("text", {
        x: 0,
        y: 14,
        fill: COLORS.red,
        "font-size": isCompact ? "11.5" : "12",
        "font-weight": "600",
        "font-family": FONT_SANS
      }, "小豆邀请码 219933")
    );

    svg.appendChild(
      el("text", {
        x: svgW,
        y: 14,
        fill: COLORS.pine,
        "font-size": isCompact ? "11.5" : "12",
        "font-weight": "600",
        "font-family": FONT_SANS,
        "text-anchor": "end"
      }, "其余 24 帖 2553")
    );

    svg.appendChild(
      el("rect", {
        x: 0,
        y: barY,
        width: outlierW,
        height: barH,
        rx: 3,
        fill: COLORS.red
      })
    );

    svg.appendChild(
      el("rect", {
        x: outlierW + 2,
        y: barY,
        width: restW,
        height: barH,
        rx: 3,
        fill: COLORS.pine
      })
    );

    svg.appendChild(
      el("text", {
        x: 0,
        y: barY + barH + 15,
        fill: COLORS.inkMuted,
        "font-size": "11",
        "font-family": FONT_SANS
      }, "本页 25 帖展示合计：222486（绿色段按最小可见宽度示意其余 24 帖 2553）")
    );

    container.innerHTML = "";
    container.appendChild(svg);
  }

  /* ========================================================================
     4. Render All Charts
     ======================================================================== */
  function renderAllCharts() {
    renderOutlierComposition("chart-dpli-outlier");

    renderHorizontalBarChart("chart-dpli-x", DPLI_X_DATA, {
      ariaLabel: "X 展示量（去掉邀请码）柱状图，共 8 条",
      labelWidth: 205
    });

    renderHorizontalBarChart("chart-dpli-xhs-source", DPLI_XHS_SOURCE, {
      ariaLabel: "近30日观看来源：搜索 81%，个人主页 4%，其他来源 15%",
      labelWidth: 120,
      maxValue: 100,
      axisStartLabel: "0%",
      axisEndLabel: "100%"
    });

    renderHorizontalBarChart("chart-dpli-xhs-age", DPLI_XHS_AGE, {
      ariaLabel: "粉丝年龄分布：小于18岁 3%，18-24岁 37%，25-34岁 37%，35-44岁 12%，44岁以上 9%。标签合计 98%，其余 2% 页面未显示",
      labelWidth: 88,
      maxValue: 100,
      axisStartLabel: "0%",
      axisEndLabel: "100%"
    });

    renderHorizontalBarChart("chart-dpli-xhs-region", DPLI_XHS_REGION, {
      ariaLabel: "粉丝地域分布：南京 36%，上海 7%，北京 4%，杭州 4%，广州 4%，苏州 3%",
      labelWidth: 72,
      maxValue: 100,
      axisStartLabel: "0%",
      axisEndLabel: "100%"
    });

    renderHorizontalBarChart("chart-erliu", ERLIU_DATA, {
      ariaLabel: "二流观众其余 11 条可见笔记点赞柱状图（不含置顶毕赣帖）",
      labelWidth: 215
    });

    renderHorizontalBarChart("chart-nuomi-drop", NUOMI_DROP_DATA, {
      ariaLabel: "前 7 日播放 1691 与近 7 日播放 118 对比",
      labelWidth: 220,
      barHeight: 16
    });

    renderHorizontalBarChart("chart-nuomi-top3", NUOMI_TOP3_DATA, {
      ariaLabel: "糯米不是傻弟弟 7 日新增播放 TOP3 柱状图",
      labelWidth: 165,
      barHeight: 22
    });
  }

  /* ========================================================================
     5. Tab Switching Helper (Accessible ARIA + Keyboard Navigation)
     ======================================================================== */
  function bindTabGroup(tabs, panels, onActivate) {
    function activate(targetIndex, moveFocus) {
      tabs.forEach(function (tab, i) {
        var isSelected = i === targetIndex;
        tab.classList.toggle("is-active", isSelected);
        tab.setAttribute("aria-selected", isSelected ? "true" : "false");
        tab.setAttribute("tabindex", isSelected ? "0" : "-1");

        var panel = panels[i];
        if (panel) {
          panel.hidden = !isSelected;
          if (isSelected) {
            panel.classList.remove("is-visible");
            /* Trigger reflow for smooth panel transition */
            void panel.offsetWidth;
            panel.classList.add("is-visible");
          } else {
            panel.classList.remove("is-visible");
          }
        }
      });

      if (moveFocus && tabs[targetIndex]) {
        tabs[targetIndex].focus();
      }
      if (typeof onActivate === "function") {
        onActivate(tabs[targetIndex], targetIndex);
      }
    }

    tabs.forEach(function (tab, idx) {
      tab.addEventListener("click", function () {
        activate(idx, false);
      });

      tab.addEventListener("keydown", function (e) {
        var nextIdx = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          nextIdx = (idx + 1) % tabs.length;
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          nextIdx = (idx - 1 + tabs.length) % tabs.length;
        } else if (e.key === "Home") {
          nextIdx = 0;
        } else if (e.key === "End") {
          nextIdx = tabs.length - 1;
        }

        if (nextIdx !== null) {
          e.preventDefault();
          activate(nextIdx, true);
        }
      });
    });

    return { activate: activate };
  }

  /* ========================================================================
     6. Init
     ======================================================================== */
  function init() {
    var accountTabs = Array.prototype.slice.call(document.querySelectorAll("[data-account]"));
    var accountPanels = accountTabs.map(function (tab) {
      return document.querySelector('[data-account-panel="' + tab.getAttribute("data-account") + '"]');
    });

    var accountSwitcher = bindTabGroup(accountTabs, accountPanels, function (activeTab) {
      var slug = activeTab.getAttribute("data-account");
      if (slug && window.history && window.history.replaceState) {
        try {
          window.history.replaceState(null, "", "#" + slug);
        } catch (err) {
          /* Ignore restricted history updates under strict file:// contexts */
        }
      }
      /* Hidden panels report 0 width; redraw once the chosen panel is visible. */
      renderAllCharts();
    });

    /* Support direct hash deep-linking (#dpli, #erliu, #nuomi) */
    function syncFromHash() {
      var targetHash = (window.location.hash || "").replace(/^#/, "");
      if (!targetHash) return;
      var hashIdx = accountTabs.findIndex(function (t) {
        return t.getAttribute("data-account") === targetHash;
      });
      if (hashIdx >= 0) {
        accountSwitcher.activate(hashIdx, false);
      }
    }
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);

    /* Nuomi content table segmented switcher */
    var nuomiTabs = Array.prototype.slice.call(document.querySelectorAll("[data-nuomi-tab]"));
    var nuomiPanels = nuomiTabs.map(function (tab) {
      return document.querySelector('[data-nuomi-panel="' + tab.getAttribute("data-nuomi-tab") + '"]');
    });
    bindTabGroup(nuomiTabs, nuomiPanels);

    /* Initial chart draw + debounced responsive redraw */
    renderAllCharts();

    var resizeTimer = null;
    var lastWidth = window.innerWidth;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (Math.abs(window.innerWidth - lastWidth) < 24) return;
        lastWidth = window.innerWidth;
        renderAllCharts();
      }, 150);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
