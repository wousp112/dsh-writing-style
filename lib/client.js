window.__ModuleLoader__.load({
  id: "dsh-writing-style",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.jsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);
var import_react = __toESM(require("react"), 1);
var import_react_dom = require("react-dom");

// src/client/style.css
var style_default = `/* 语言风格卡。颜色、圆角、阴影全部用 DSH 的设计变量，跟随浅色和深色主题。间距都落在 4px 网格上。 */

/* ---- 回复下方的入口 ---- */
.sc-action {
  display: inline-flex; align-items: center; justify-content: center;
  width: calc(28px + var(--dsh-content-font-delta, 0px)); height: calc(28px + var(--dsh-content-font-delta, 0px));
  padding: 6px; border: none; border-radius: var(--dsw-radius-sm);
  background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer;
}
.sc-action svg { width: calc(15px + var(--dsh-content-font-delta, 0px)); height: calc(15px + var(--dsh-content-font-delta, 0px)); }
.sc-action:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); }

.sc-tail { display: flex; margin: 4px 0 8px; }
.sc-tail-btn {
  display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px;
  border: 0.5px solid var(--dsw-alias-border-l4); border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 13px; cursor: pointer; transition: background-color 120ms ease;
}
.sc-tail-btn svg { width: 14px; height: 14px; color: var(--dsw-alias-label-secondary); }
.sc-tail-btn:hover { background: var(--dsw-alias-interactive-bg-hover); }

/* ---- 通用 ---- */
.sc-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
.sc-row-between { justify-content: space-between; width: 100%; }
.sc-row-end { justify-content: flex-end; width: 100%; }
/* 页面里的按钮靠左排，主按钮在最前。 */
.sc-row-lead { flex-direction: row-reverse; justify-content: flex-end; }
.sc-grow { flex: 1; }
.sc-btn {
  height: 28px; padding: 0 12px; border: 0.5px solid var(--dsw-alias-border-l4); border-radius: var(--dsw-radius-sm);
  background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap;
  transition: background-color 120ms ease, opacity 120ms ease;
}
.sc-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.sc-btn:disabled { opacity: 0.4; cursor: default; }
.sc-btn-primary { border-color: var(--dsw-alias-button-primary-fill); background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); }
.sc-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-fill); opacity: 0.88; }
.sc-btn-lg { height: 36px; padding: 0 16px; border-radius: var(--dsw-radius-md); font-size: 14px; font-weight: 500; }
.sc-btn-danger { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }
.sc-btn-sm { height: 24px; padding: 0 8px; font-size: 12px; }
.sc-btn-new { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 12px 0 8px; border-radius: var(--dsw-radius-md); color: var(--dsw-alias-label-secondary); }
/* 文字按钮：没有边框，但有按钮的高度和悬停底色。 */
.sc-link { align-self: flex-start; height: 28px; padding: 0 8px; border: none; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; transition: background-color 120ms ease, color 120ms ease, opacity 120ms ease; }
.sc-link:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.sc-link-edge { margin-left: -8px; }
/* 只有图标的按钮。 */
.sc-icon-btn { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 28px; height: 28px; padding: 0; border: none; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; transition: background-color 120ms ease, color 120ms ease; }
.sc-icon-btn svg { width: 16px; height: 16px; }
.sc-icon-btn:hover, .sc-icon-btn[aria-expanded="true"] { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.sc-icon-btn-lg { width: 32px; height: 32px; border-radius: var(--dsw-radius-md); color: var(--dsw-alias-label-secondary); }
.sc-row-tight { display: flex; gap: 2px; align-items: center; flex: none; }
.sc-link:disabled { opacity: 0.4; cursor: default; }
.sc-link-danger:hover:not(:disabled) { color: var(--dsw-alias-state-error-primary); }
/* 次要操作平时不显示，指到那一行才出现；键盘聚焦时也出现。 */
.sc-quiet { opacity: 0; }
.sc-quiet { transition: opacity 120ms ease; }
.sc-rule:hover .sc-quiet, .sc-item:hover .sc-quiet, .sc-quiet:focus-visible { opacity: 1; }
.sc-btn:focus-visible, .sc-link:focus-visible, .sc-annotate-input:focus-visible, .sc-icon-btn:focus-visible, .sc-rest:focus-visible, .sc-tab:focus-visible, .sc-chip:focus-visible, .sc-tail-btn:focus-visible, .sc-action:focus-visible, .sc-menu-item:focus-visible, .sc-input:focus-visible, .sc-textarea:focus-visible {
  outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px;
}
.sc-error { color: var(--dsw-alias-state-error-primary); font-size: 13px; }
.sc-sub { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 20px; }
.sc-empty { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 14px; line-height: 22px; }
.sc-input { height: 32px; min-width: 0; padding: 0 12px; box-sizing: border-box; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
.sc-textarea {
  display: block; width: 100%; min-height: clamp(160px, 40vh, 480px); max-height: 60vh; resize: vertical; box-sizing: border-box;
  padding: 12px 16px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 15px; line-height: 1.7; transition: border-color 120ms ease;
}
.sc-textarea-sm { min-height: 120px; font-size: 14px; }
.sc-textarea-hero { min-height: 200px; padding: 16px 20px; border-radius: var(--dsw-radius-lg); }
.sc-drop { border-color: var(--dsw-alias-button-primary-fill); }
.sc-textarea::placeholder, .sc-input::placeholder { color: var(--dsw-alias-label-tertiary); }

/* ---- 编辑框 ---- */
.sc-editor.sc-editor { width: min(760px, 100%); }
.sc-editor-body { display: flex; flex-direction: column; gap: 8px; }
.sc-hint { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 20px; }

/* ---- 改稿：右侧面板里的一页，面板用不了时在弹窗里 ---- */
.sc-pane { height: 100%; box-sizing: border-box; display: flex; flex-direction: column; padding: 16px 20px 20px; color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 22px; }
.sc-pane-empty { align-items: center; justify-content: center; }
.sc-draft { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 12px; }
/* 成稿：像一页纸。外面这层滚动，里面的输入框跟着内容长高，所以垫在下面的那层永远对得齐。 */
.sc-doc-scroll { flex: 1; min-height: 120px; overflow-y: auto; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); transition: border-color 120ms ease; }
.sc-doc-scroll:focus-within { border-color: var(--dsw-alias-border-l4); }
.sc-editor .sc-doc-scroll { flex: none; min-height: 200px; max-height: 56vh; }
.sc-doc { display: grid; min-height: 100%; }
.sc-doc > * { grid-area: 1 / 1; box-sizing: border-box; min-width: 0; margin: 0; padding: 16px 20px; border: none; font: inherit; font-size: 15px; line-height: 1.7; letter-spacing: normal; white-space: pre-wrap; word-break: break-word; overflow-wrap: anywhere; }
.sc-doc-mirror { color: transparent; pointer-events: none; user-select: none; }
/* 被批注的句子：淡淡的底色。 */
.sc-doc-mirror mark { color: transparent; border-radius: 2px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d99a00) 30%, transparent); }
.sc-doc-area { display: block; width: 100%; height: 100%; resize: none; overflow: hidden; background: transparent; color: var(--dsw-alias-label-primary); outline: none; }
/* 选中文字后浮在旁边的「批注」。 */
.sc-annotate { position: fixed; z-index: 10000; padding: 4px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0, 0, 0, 0.18)); }
.sc-annotate .sc-row { flex-wrap: nowrap; gap: 4px; }
.sc-annotate-input { width: 220px; height: 28px; }
.sc-notes { flex: none; display: flex; flex-direction: column; max-height: 30%; overflow-y: auto; }
.sc-note { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; padding: 8px 0; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.sc-note:first-child { border-top: none; }
.sc-note-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sc-note-quote { padding-left: 8px; border-left: 2px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d99a00) 60%, transparent); color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 20px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; word-break: break-word; }
.sc-note-text { color: var(--dsw-alias-label-primary); word-break: break-word; }
.sc-draft-bar, .sc-revised { flex: none; }
.sc-draft > .sc-hint, .sc-draft > .sc-error { flex: none; }
.sc-result-title { margin: 0; font-size: 15px; line-height: 24px; font-weight: 500; }
.sc-draft-result .sc-list { flex: 1; min-height: 0; overflow-y: auto; }
.sc-draft-result .sc-rule { gap: 8px; }

/* ---- 右下角的提示与确认 ---- */
.sc-float {
  position: fixed; right: 20px; bottom: 96px; z-index: 50; width: min(360px, calc(100vw - 40px)); max-height: calc(100vh - 140px); overflow-y: auto;
  display: flex; flex-direction: column; gap: 8px; padding: 16px; box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0, 0, 0, 0.18));
  font-size: 13px; line-height: 20px;
}
.sc-float-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; font-weight: 500; }
.sc-x { flex: none; border: none; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; font-size: 16px; line-height: 20px; padding: 0 4px; }
.sc-x:hover { color: var(--dsw-alias-label-primary); }

/* ---- 一条写法 ---- */
.sc-list { display: flex; flex-direction: column; }
.sc-rule { display: flex; flex-direction: column; gap: 4px; padding: 12px 0; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.sc-list > .sc-rule:first-child, .sc-list > .sc-item:first-child, .sc-list > .sc-check:first-child { border-top: none; }
.sc-float .sc-rule { gap: 8px; }
.sc-float .sc-rule:last-child { padding-bottom: 0; }
.sc-rule-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; min-height: 28px; }
.sc-rule-head > .sc-rule-title { padding: 4px 0; }
.sc-rule-title { color: var(--dsw-alias-label-primary); }
.sc-rule-off .sc-rule-title { text-decoration: line-through; color: var(--dsw-alias-label-tertiary); }
.sc-pair { display: flex; flex-wrap: wrap; gap: 4px 8px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; white-space: pre-wrap; word-break: break-word; }
.sc-pair s { color: var(--dsw-alias-label-tertiary); }
/* 整段重写时原句很长：各留四行，悬停看全。 */
.sc-pair s, .sc-pair > span:not([aria-hidden]) { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; overflow: hidden; }
/* 学到的写法：一处改动一组，上面是改前改后，下面是从这一处学到的几条，各带一个勾。 */
.sc-group { display: flex; flex-direction: column; gap: 8px; padding: 12px 0; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.sc-list > .sc-group:first-child { border-top: none; padding-top: 4px; }
.sc-pick { display: flex; gap: 10px; align-items: flex-start; cursor: pointer; }
.sc-pick input { flex: none; margin: 4px 0 0; cursor: pointer; }
.sc-pick-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sc-pick-off .sc-rule-title { color: var(--dsw-alias-label-tertiary); }
.sc-added::before { content: '+ '; color: var(--dsw-alias-label-tertiary); }
.sc-times { margin-left: 8px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.sc-float .sc-list { max-height: min(50vh, 420px); overflow-y: auto; }
.sc-pair > span[aria-hidden] { color: var(--dsw-alias-label-tertiary); }
.sc-conflict { display: flex; flex-direction: column; gap: 4px; padding: 8px 12px; border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 16px; }
.sc-conflict-old { color: var(--dsw-alias-label-tertiary); text-decoration: line-through; }
.sc-source { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 16px; }

/* ---- 输入框旁的切卡入口 ---- */
.sc-chip-wrap { position: relative; display: inline-flex; }
.sc-chip { display: inline-flex; align-items: center; gap: 8px; height: 28px; max-width: 200px; padding: 0 8px; border: none; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.sc-chip:hover, .sc-chip[aria-expanded="true"] { background: var(--dsw-alias-interactive-bg-hover); }
.sc-menu {
  position: absolute; left: 0; bottom: calc(100% + 8px); z-index: 60; min-width: 220px; max-width: 320px; padding: 4px;
  display: flex; flex-direction: column; gap: 2px;
  border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0, 0, 0, 0.18));
}
.sc-menu-title { padding: 4px 8px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.sc-menu-item { display: flex; flex-direction: column; align-items: flex-start; padding: 4px 8px; border: none; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; line-height: 20px; text-align: left; cursor: pointer; }
.sc-menu-item small { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 16px; }
.sc-menu-item:hover, .sc-menu-on { background: var(--dsw-alias-interactive-bg-hover); }

/* ---- 风格卡页面 ---- */
/* 版式照 DSH 自带的「插件」「自动化任务」页：内容宽 960，标题左上，主操作右上。 */
.sc-page { width: 100%; height: 100%; overflow-y: auto; box-sizing: border-box; container-type: inline-size; padding: clamp(16px, 4vh, 32px) clamp(16px, 4vw, 48px) clamp(24px, 6vh, 64px); color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 22px; }
.sc-page-inner { width: 100%; max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 32px; }
.sc-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
.sc-page h1 { margin: 0 0 4px; font-size: 22px; line-height: 28px; font-weight: 500; }
.sc-page h2 { display: flex; align-items: baseline; gap: 8px; margin: 0; font-size: 15px; line-height: 24px; font-weight: 500; }
/* 查找和导入时，这一块占满页面剩余的高度：列表或输入框在里面伸缩，按钮始终在底部看得见。 */
.sc-page-inner.sc-fill { height: 100%; gap: 24px; }
.sc-flow { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 12px; }
/* 工具栏右边的文字按钮贴齐列表右边。 */
.sc-toolbar > .sc-row { margin-right: -8px; gap: 0; }
/* 列表在里面滚动时，底部按钮上方有一条线，看得出列表还没完。 */
.sc-flow .sc-scroll + .sc-row, .sc-flow .sc-scroll ~ .sc-row:last-child { padding-top: 12px; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.sc-flow > .sc-import { flex: 1; min-height: 0; }
/* 列表有多少占多少，放不下才在里面滚动；这样篇数少时按钮紧跟着内容。 */
.sc-flow .sc-scroll { flex: 0 1 auto; min-height: 0; max-height: none; }
.sc-flow .sc-textarea { flex: 1; min-height: 160px; max-height: none; }
/* 空状态：在内容区居中，一句话加按钮。 */
.sc-blank { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: clamp(48px, 18vh, 160px) 0 clamp(24px, 8vh, 64px); text-align: center; }
.sc-blank-title { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 15px; line-height: 24px; }
.sc-count { color: var(--dsw-alias-label-tertiary); font-size: 13px; font-weight: 400; font-variant-numeric: tabular-nums; }


/* 风格卡一栏：标签在左，「更多」在右。 */
.sc-cardbar { display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.sc-tabs { display: flex; gap: 4px; flex-wrap: wrap; align-items: center; min-width: 0; }
.sc-scene { margin-top: -20px; }
.sc-tab { display: inline-flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px; border: 0.5px solid transparent; border-radius: var(--dsw-radius-md); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; cursor: pointer; white-space: nowrap; transition: background-color 120ms ease; }
.sc-tab:hover { background: var(--dsw-alias-interactive-bg-hover); }
.sc-tab-on { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.sc-badge { min-width: 16px; padding: 0 4px; box-sizing: border-box; border-radius: 8px; background: var(--dsw-alias-button-primary-fill); color: var(--dsw-alias-label-primary-foreground); font-size: 11px; line-height: 16px; text-align: center; font-variant-numeric: tabular-nums; }
.sc-form { display: flex; flex-direction: column; gap: 16px; }
.sc-field { display: flex; flex-direction: column; gap: 8px; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.sc-field .sc-input { width: 100%; height: 36px; border-radius: var(--dsw-radius-md); font-size: 14px; }
.sc-dialog.sc-dialog { width: min(480px, 100%); }
.sc-dialog-actions { display: flex; justify-content: flex-end; gap: 8px; }
.sc-mask { position: fixed; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; padding: 20px; background: rgba(0, 0, 0, 0.32); }
.sc-dialog-box { width: min(480px, 100%); display: flex; flex-direction: column; gap: 16px; padding: 20px; box-sizing: border-box; border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0, 0, 0, 0.18)); }
.sc-toast { position: fixed; left: 50%; top: 24px; z-index: 90; transform: translateX(-50%); padding: 8px 16px; border-radius: var(--dsw-radius-md); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0, 0, 0, 0.18)); font-size: 13px; line-height: 20px; }
.sc-menu-end { left: auto; right: 0; bottom: auto; top: calc(100% + 4px); min-width: 160px; }
.sc-menu-danger { color: var(--dsw-alias-state-error-primary); }
.sc-section { display: flex; flex-direction: column; gap: 4px; }
.sc-section > .sc-empty { padding: 8px 0; }
.sc-section-hl { gap: 8px; padding: 16px; border: 0.5px solid var(--dsw-alias-border-l4); border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-1); }
.sc-import { display: flex; flex-direction: column; gap: 12px; }
.sc-check, .sc-item { display: flex; gap: 12px; align-items: flex-start; padding: 12px 0; border-top: 0.5px solid var(--dsw-alias-border-l2); }
.sc-item { justify-content: space-between; }
.sc-item-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sc-item-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
/* 来源标签：灰底小标签，和标题在同一行。 */
.sc-tag { flex: none; height: 20px; padding: 0 6px; border-radius: 4px; background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 20px; white-space: nowrap; }
.sc-check input { flex: none; margin: 4px 0 0; }
.sc-check-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.sc-flag { color: var(--dsw-alias-state-warn-primary, var(--dsw-alias-label-tertiary)); font-size: 12px; line-height: 16px; }
.sc-text { color: var(--dsw-alias-label-secondary); white-space: pre-wrap; word-break: break-word; }
.sc-clamp { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }

/* ---- 自动查找 ---- */
.sc-cand-title { display: flex; align-items: center; gap: 8px; min-width: 0; color: var(--dsw-alias-label-primary); }
.sc-scroll { max-height: 44vh; overflow-y: auto; }
.sc-progress { margin: 0; color: var(--dsw-alias-label-secondary); font-size: 14px; font-variant-numeric: tabular-nums; }
.sc-bar { height: 4px; border-radius: 2px; background: var(--dsw-alias-interactive-bg-hover); overflow: hidden; }
.sc-bar span { display: block; height: 100%; border-radius: 2px; background: var(--dsw-alias-button-primary-fill); }
.sc-clamp-3 { -webkit-line-clamp: 3; }
/* 悬停预览：盖在列表上，不占位置。鼠标可以移进来滚着看全文，移出去就收起。 */
.sc-peek {
  position: fixed; z-index: 70; box-sizing: border-box; display: flex; flex-direction: column; gap: 8px; padding: 12px 16px; overflow: hidden;
  border: 0.5px solid var(--dsw-alias-border-l3); border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary);
  box-shadow: var(--dsw-elevation-prominent, 0 8px 28px rgba(0, 0, 0, 0.18));
  font-size: 14px; line-height: 22px;
}
.sc-peek-text { flex: 1; min-height: 0; overflow-y: auto; overscroll-behavior: contain; white-space: pre-wrap; word-break: break-word; outline: none; }
.sc-peek-foot { display: flex; justify-content: space-between; gap: 16px; color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 16px; }
.sc-peek-foot span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.sc-quiet:focus-within { opacity: 1; }
/* 展开和收起：占一整行，和列表的行对齐。 */
.sc-rest { align-self: stretch; padding: 12px 0; border: none; border-top: 0.5px solid var(--dsw-alias-border-l2); background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 13px; line-height: 20px; text-align: left; cursor: pointer; transition: color 120ms ease; }
.sc-rest:hover { color: var(--dsw-alias-label-primary); }

/* ---- 窄窗口 ---- */
@container (max-width: 560px) {
  .sc-head { flex-direction: column; }
}
`;

// src/client/i18n.js
var EXACT = {
  "语言风格卡": "Style Card",
  "让 DSH 学你的写法": "Teach DSH how you write",
  "从你亲手写过的文字里学": "It learns from things you wrote yourself",
  "从你写过的文字和每次改稿中学习你的写法": "Learns how you write from your own texts and your edits",
  "还没有学到你的写法": "Nothing learned about your writing yet",
  "自动查找": "Find automatically",
  "手动导入": "Import manually",
  "也可以跳过，在会话里让它写一篇，直接改它的稿": "Or skip this: ask it to write something, then edit its draft",
  "改稿": "Edit",
  "成稿": "Draft",
  "批注": "Comment",
  "这里想怎么改": "What should change here",
  "添加": "Add",
  "删除批注": "Remove comment",
  "直接修改，或选中文字添加批注": "Edit directly, or select text to add a comment",
  "按批注修改": "Revise from comments",
  "正在修改…": "Revising…",
  "撤销": "Undo",
  "这篇稿已经关闭": "This draft is closed",
  "已复制终稿。这次改的是内容，没有新写法": "Copied. You changed content, not style",
  "改成你会发出的版本": "Edit it into what you would send",
  "复制终稿 & 记住改法": "Copy & remember",
  "还原初稿": "Reset to draft",
  "重新复制": "Copy again",
  "无法复制，请重试或手动全选复制": "Could not copy. Try again, or select all and copy by hand",
  "终稿": "Final text",
  "关闭": "Close",
  "已复制终稿，正在分析你的修改…": "Copied. Looking at what you changed…",
  "正在分析你的修改…": "Looking at what you changed…",
  "无法提炼这次的改法": "Could not learn from this edit",
  "已复制终稿": "Copied",
  "加入风格卡": "Add to card",
  "忽略": "Ignore",
  "重试": "Try again",
  "全部忽略": "Ignore all",
  "；": "; ",
  "已复制终稿。这次的改法风格卡里都有了": "Copied. The card already has what you changed",
  "将替换下面这条写法，可随时恢复": "Replaces this earlier rule. You can restore it any time",
  "写法": "Rules",
  "范文": "Your writing",
  "待确认": "To confirm",
  "还没有写法。在会话里改它写的稿，学到的写法会显示在这里": "No rules yet. Edit a draft it writes and what it learns will appear here",
  "还没有范文。导入你写过的文字，会显示在这里": "No writing yet. Import things you wrote and they will appear here",
  "编辑": "Edit",
  "删除": "Delete",
  "恢复": "Restore",
  "保存": "Save",
  "取消": "Cancel",
  "收起": "Hide",
  "移除": "Remove",
  "已删除": "Deleted",
  "新建": "New",
  "新建风格卡": "New style card",
  "编辑风格卡": "Edit style card",
  "更多": "More",
  "风格卡": "Style cards",
  "复制数据路径": "Copy data path",
  "复制成功": "Copied",
  "本机文件": "Local file",
  "无法复制": "Could not copy",
  "名称": "Name",
  "适用场景": "Use it for",
  "不适用场景": "Not for",
  "例如：英文职场邮件": "e.g. Work email",
  "例如：给同事和客户写英文邮件": "e.g. Emails to colleagues and clients",
  "例如：中文帖子、代码": "e.g. Posts, code",
  "删除后，其中的写法和范文将一并移除。": "Its rules and writing will be removed with it.",
  "创建": "Create",
  "设为默认": "Make default",
  "确认删除": "Delete",
  "风格卡：自动": "Style card: auto",
  "本会话使用的风格卡": "Style card for this session",
  "选择本会话使用的风格卡": "Choose the style card for this session",
  "自动": "Auto",
  "按内容自动选择": "Picked by content",
  "导入": "Import",
  "选择文件": "Choose files",
  "返回": "Back",
  "正在导入…": "Importing…",
  "粘贴你写过的文字": "Paste things you wrote",
  "粘贴文字，或拖入 .md / .txt 文件\n多篇之间用单独一行 --- 分隔": "Paste here, or drop .md / .txt files\nSeparate pieces with a line containing only ---",
  "无法自动检查，请手动勾选要导入的段落": "Could not check automatically. Tick what to import",
  "疑似转发或引用": "Looks forwarded or quoted",
  "疑似 AI 生成": "Looks AI-written",
  "正在查找…": "Looking…",
  "开始": "Start",
  "其他文件夹": "Another folder",
  "文件夹的完整路径": "Full path of the folder",
  "只在本机读取。挑选时会把每篇的开头发给你当前的模型": "Files are read on this machine. To pick, the opening of each piece is sent to your current model",
  "没有在常见位置找到文字。可以指定一个文件夹，或手动导入": "Nothing found in the usual places. Name a folder, or import manually",
  "这些地方没有找到合适的文字": "Nothing suitable found there",
  "无法自动挑选，请手动勾选": "Could not pick automatically. Tick the ones you want",
  "插件已更新，重启 DeepSeek Harness 后生效": "The plugin was just updated. Restart DeepSeek Harness to finish",
  "换一批": "Another batch",
  "没有找到你写过的文字": "Nothing you wrote was found",
  "全选": "All",
  "取消全选": "None",
  // Host 给的固定名字
  "备忘录": "Apple Notes",
  "文档": "Documents",
  "桌面": "Desktop",
  "文档和桌面": "Documents & Desktop",
  "文件夹": "Folder",
  "我的语言风格": "My writing style"
};
var PATTERNS = [
  [/^(\d+) 篇里有 (\d+) 篇像你写的，已选中$/, (m) => `${m[2]} of ${m[1]} read like you and are selected`],
  [/^看了 (\d+) 篇，挑出 (\d+) 篇$/, (m) => `Looked at ${m[1]}, picked ${m[2]}`],
  [/^看了 (\d+) 篇，没有找到像你写的$/, (m) => `Looked at ${m[1]}, none read like you`],
  [/^展开其余 (\d+) 篇$/, (m) => `${m[1]} more`],
  [/^备忘录 · (.+)$/, (m) => `Apple Notes · ${m[1]}`],
  [/^正在挑选 (\d+) \/ (\d+)$/, (m) => `Picking ${m[1]} / ${m[2]}`],
  [/^(\d+) 篇$/, (m) => `${m[1]} found`],
  [/^导入 (\d+) [篇段]$/, (m) => `Import ${m[1]}`],
  [/^共 (\d+) 字，这里显示开头$/, (m) => `${m[1]} characters, showing the beginning`],
  [/^共 (\d+) 字$/, (m) => `${m[1]} characters`],
  [/^第 (\d+) 稿$/, (m) => `Draft ${m[1]}`],
  [/^已按 (\d+) 条批注修改$/, (m) => m[1] === "1" ? "Revised from 1 comment" : `Revised from ${m[1]} comments`],
  [/^已复制终稿，学到 (\d+) 条写法$/, (m) => m[1] === "1" ? "Copied. Learned 1 rule" : `Copied. Learned ${m[1]} rules`],
  [/^无法提炼这次的改法：(.+)$/, (m) => `Could not learn from this edit: ${m[1]}`],
  [/^学到 (\d+) 条写法$/, (m) => m[1] === "1" ? "Learned 1 rule" : `Learned ${m[1]} rules`],
  [/^正在逐句对比 (\d+) 句改动，大约半分钟$/, (m) => `Going through ${m[1]} changed sentences, about half a minute`],
  [/^已加入 (\d+) 条写法$/, (m) => m[1] === "1" ? "Added 1 rule" : `Added ${m[1]} rules`],
  [/^共 (\d+) 处改动$/, (m) => m[1] === "1" ? "1 change" : `${m[1]} changes`],
  [/^共 (\d+) 处改动，(\d+) 处改的是内容$/, (m) => `${m[1]} changes, ${m[2]} of them content`],
  [/^(\d+) 条风格卡里已有$/, (m) => `${m[1]} already on the card`],
  [/^(\d+) 处$/, (m) => `×${m[1]}`],
  [/^已停用 (\d+) 条$/, (m) => `${m[1]} inactive`],
  [/^有 (\d+) 段疑似不是你写的，默认不导入$/, (m) => `${m[1]} do not read like you and are left out`],
  [/^来自 (\d+) 月 (\d+) 日的一次改稿$/, (m) => `From an edit on ${m[1]}/${m[2]}`],
  [/^适用场景：(.+)$/, (m) => `For: ${m[1]}`],
  [/^已被替代：(.+)$/, (m) => `Replaced by: ${m[1]}`],
  [/^将加入「(.+)」$/, (m) => `Goes to “${tr(m[1])}”`],
  [/^删除「(.+)」？$/, (m) => `Delete “${tr(m[1])}”?`],
  [/^请求失败（(\d+)）$/, (m) => `Request failed (${m[1]})`]
];
function isChinese() {
  try {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
    return /^zh(?:-|$)/i.test(langs[0] ?? "");
  } catch {
    return true;
  }
}
function tr(text) {
  if (typeof text !== "string" || text === "" || isChinese()) return text;
  if (Object.hasOwn(EXACT, text)) return EXACT[text];
  for (const [re, fn] of PATTERNS) {
    const m = re.exec(text);
    if (m) return fn(m);
  }
  return text;
}
var TEXT_PROPS = ["placeholder", "aria-label", "title", "label", "closeLabel", "description"];
function localize(createElement) {
  const child = (c) => typeof c === "string" ? tr(c) : Array.isArray(c) ? c.map(child) : c;
  return (type, props, ...children) => {
    let next = props;
    if (props && !isChinese()) {
      for (const key of TEXT_PROPS) {
        if (typeof props[key] === "string") {
          if (next === props) next = { ...props };
          next[key] = tr(props[key]);
        }
      }
    }
    return createElement(type, next, ...children.map(child));
  };
}

// src/shared/pick.js
var seriesOf = (item) => item.title ? `${item.source}|${String(item.title).replace(/\d+/g, "#")}` : `id|${item.id}`;
var SERIES_CAP = 2;
function shortlist(items, cap = 18) {
  const groups = /* @__PURE__ */ new Map();
  for (const item of items) {
    if (item.recommend !== true) continue;
    if (!groups.has(item.source)) groups.set(item.source, []);
    groups.get(item.source).push(item);
  }
  const queues = [...groups.values()].map((g) => g.map((item, i) => ({ item, i })).sort((a, b) => (b.item.score ?? 0) - (a.item.score ?? 0) || a.i - b.i).map((x) => x.item));
  const out = /* @__PURE__ */ new Set();
  const taken = /* @__PURE__ */ new Map();
  for (let progressed = true; progressed && out.size < cap; ) {
    progressed = false;
    for (const q of queues) {
      while (q.length > 0 && (taken.get(seriesOf(q[0])) ?? 0) >= SERIES_CAP) q.shift();
      if (q.length === 0 || out.size >= cap) continue;
      const item = q.shift();
      taken.set(seriesOf(item), (taken.get(seriesOf(item)) ?? 0) + 1);
      out.add(item.id);
      progressed = true;
    }
  }
  return out;
}

// src/shared/draft.js
var PROSE = /* @__PURE__ */ new Set(["", "text", "txt", "plain", "plaintext", "markdown", "md", "post", "email", "mail", "message", "tweet", "文本", "正文", "成稿", "帖子", "邮件"]);
function extractDrafts(reply) {
  const text = String(reply ?? "").replace(/\r\n/g, "\n");
  const drafts = [];
  const fence = /(?:^|\n)[ \t]*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n[ \t]*\1[ \t]*(?=\n|$)/g;
  for (const m of text.matchAll(fence)) {
    const lang = m[2].trim().toLowerCase();
    const body = m[3].replace(/^\n+|\s+$/g, "");
    if (body !== "" && PROSE.has(lang)) drafts.push(body);
  }
  if (drafts.length > 0) return drafts;
  const whole = stripLead(text.trim());
  return whole === "" ? [] : [whole];
}
function draftBlocks(reply) {
  const text = String(reply ?? "").replace(/\r\n/g, "\n");
  const blocks = [];
  for (const m of text.matchAll(/(?:^|\n)[ \t]*(`{3,}|~{3,})([^\n]*)\n([\s\S]*?)\n[ \t]*\1[ \t]*(?=\n|$)/g)) {
    const lang = m[2].trim().toLowerCase();
    if (m[3].trim() !== "" && PROSE.has(lang)) blocks.push({ lang, body: m[3] });
  }
  return blocks;
}
function looksLikeCode(body) {
  const lines = String(body ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) return true;
  if (/^[{[<]/.test(lines[0])) return true;
  const codey = lines.filter((l) => /^(\$|#!|>>>|\/\/|npm |pnpm |yarn |npx |git |cd |ls |cat |curl |sudo |brew |pip3? |python3? |node |docker |dsh |export |echo |import |from |const |let |var |function |def |class |return |if \(|for \(|at )/.test(l) || /[;{}]$|=>|<\/|^\[?\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}|^\d{2}:\d{2}:\d{2}|^[\w.-]+\s*[:=]\s*\S+$/.test(l)).length;
  if (codey / lines.length >= 0.5) return true;
  const text = lines.join("\n");
  const sentences = (text.match(/[。！？!?]|[.,，、；：]\s|[.,，、；：]$/gm) ?? []).length;
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  return sentences === 0 && cjk < 10;
}
function isDelivery(reply, { loadedNow = false } = {}) {
  const blocks = draftBlocks(reply);
  if (blocks.length === 0) return false;
  if (loadedNow) return true;
  return blocks.some((b) => b.lang !== "" || !looksLikeCode(b.body));
}
function stripLead(text) {
  const at = text.indexOf("\n");
  if (at === -1) return text;
  const first = text.slice(0, at).trim();
  const rest = text.slice(at + 1).trim();
  if (rest !== "" && first.length <= 40 && /[:：]$/.test(first)) return rest;
  return text;
}
function commentRanges(text, comments) {
  const ranges = [];
  for (const c of comments) {
    if (!c?.quote) continue;
    const at = text.indexOf(c.quote);
    if (at !== -1) ranges.push([at, at + c.quote.length]);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const r of ranges) {
    const last = out[out.length - 1];
    if (last && r[0] < last[1]) last[1] = Math.max(last[1], r[1]);
    else out.push([...r]);
  }
  return out;
}

// src/shared/changes.js
var CLOSERS = `"'”’』」）)\\]`;
var LIST_MARK = /^\s*(?:[-*•·]|\d+[.、)）])\s+/;
var SENTENCE_BREAK = new RegExp(`(?<=[。！？；…][${CLOSERS}]*)(?![。！？；…${CLOSERS}])|(?<=[.!?][${CLOSERS}]*)\\s+(?=[A-Z"“'‘(\\[])`);
var ENDS_WITH_PUNCT = new RegExp(`[。.！!？?…][${CLOSERS}]*$`);
function splitLine(line) {
  const mark = line.match(LIST_MARK)?.[0] ?? "";
  const body = line.slice(mark.length);
  const out = [];
  for (const p of body.split(SENTENCE_BREAK).map((s) => s.trim()).filter(Boolean)) {
    if (out.length > 0 && !/[\p{L}\p{N}]/u.test(p)) out[out.length - 1] += ` ${p}`;
    else out.push(p);
  }
  if (out.length === 0) return body.trim() === "" ? [] : [line.trim()];
  out[0] = mark.trimStart() + out[0];
  return out;
}
function splitUnits(text) {
  const units = [];
  String(text ?? "").replace(/\r\n/g, "\n").split("\n").forEach((line, row) => {
    if (line.trim() === "") return;
    for (const part of splitLine(line.trim())) units.push({ text: part, row });
  });
  return units;
}
var squash = (s) => s.replace(/\s+/g, "");
var sameKey = (s) => squash(s).replace(/[。.！!？?…，,；;：:、~～]+$/u, "");
function keptIndexes(a, b) {
  const n = a.length, m = b.length;
  const table = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i2 = n - 1; i2 >= 0; i2--) {
    for (let j2 = m - 1; j2 >= 0; j2--) {
      table[i2][j2] = a[i2] === b[j2] ? table[i2 + 1][j2 + 1] + 1 : Math.max(table[i2 + 1][j2], table[i2][j2 + 1]);
    }
  }
  const keptA = /* @__PURE__ */ new Set(), keptB = /* @__PURE__ */ new Set();
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      keptA.add(i);
      keptB.add(j);
      i++;
      j++;
    } else if (table[i + 1][j] >= table[i][j + 1]) i++;
    else j++;
  }
  return [keptA, keptB];
}
function retag(text, units, tags) {
  const rows = String(text ?? "").replace(/\r\n/g, "\n").split("\n");
  const byRow = /* @__PURE__ */ new Map();
  units.forEach((u, k) => {
    const piece = tags.has(k) ? `【${tags.get(k)}】${u.text}` : u.text;
    const prev = byRow.get(u.row);
    byRow.set(u.row, prev === void 0 ? piece : `${prev}${/[\x21-\x7e]$/.test(prev) ? " " : ""}${piece}`);
  });
  return rows.map((_, row) => byRow.get(row) ?? "").join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
var MAX_UNITS = 400;
function markChanges(draft, final) {
  const a = splitUnits(draft).slice(0, MAX_UNITS);
  const b = splitUnits(final).slice(0, MAX_UNITS);
  const [keptA, keptB] = keptIndexes(a.map((u) => sameKey(u.text)), b.map((u) => sameKey(u.text)));
  const removed = [], added = [];
  const tagsA = /* @__PURE__ */ new Map(), tagsB = /* @__PURE__ */ new Map();
  a.forEach((u, k) => {
    if (!keptA.has(k)) {
      const id = `D${removed.length + 1}`;
      removed.push({ id, text: u.text, row: u.row });
      tagsA.set(k, id);
    }
  });
  b.forEach((u, k) => {
    if (!keptB.has(k)) {
      const id = `F${added.length + 1}`;
      added.push({ id, text: u.text, row: u.row });
      tagsB.set(k, id);
    }
  });
  return { removed, added, draftTagged: retag(draft, a, tagsA), finalTagged: retag(final, b, tagsB) };
}

// src/client/index.jsx
var name = "style-card-client";
var inject = ["slots"];
var PAGE_ID = "dsh-writing-style.cards";
var TAB_ID = "dsh-writing-style/draft";
var TAB_KIND = "style-card-draft";
var VERSION = true ? "0.9.1" : "";
var h = localize(import_react.default.createElement);
function primitives() {
  try {
    return require("@deepseek-ai/dsh-client-ui-primitives") ?? {};
  } catch {
    return {};
  }
}
async function api(op, body = {}) {
  const base = document.baseURI.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
  const res = await fetch(new URL(`api/style-card/${op}`, base), {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => null);
  if (res.status === 404) throw new Error("插件已更新，重启 DeepSeek Harness 后生效");
  if (data === null || data.ok !== true) throw new Error(data?.error ?? `请求失败（${res.status}）`);
  return data;
}
function createStore(initial) {
  let state = initial;
  const listeners = /* @__PURE__ */ new Set();
  return {
    getSnapshot: () => state,
    subscribe: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    set: (patch) => {
      state = { ...state, ...typeof patch === "function" ? patch(state) : patch };
      for (const fn of listeners) fn();
    }
  };
}
var plain = (text) => text.replace(/^\s{0,3}(?:#{1,6}|>+|[-*+]|\d+\.)\s+/gm, "").replace(/^\s*[-*_]{3,}\s*$/gm, "").replace(/\*\*|__|`|\[\[|\]\]/g, "").replace(/\s+/g, " ").trim();
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
  }
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.cssText = "position:fixed;opacity:0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  } catch {
    return false;
  }
}
function findTail(snapshot, match) {
  try {
    for (const key of snapshot.order ?? []) {
      const node = snapshot.nodes.get(key);
      if (node?.kind === "turn-tail" && match(node.data)) return node.data;
    }
  } catch {
  }
  return void 0;
}
var blocksText = (closing) => (closing?.blocks ?? []).flatMap((b) => b.kind === "text" ? [b.text ?? ""] : []).join("").trim();
var replyText = (snapshot, messageId) => blocksText(findTail(snapshot, (d) => d.closing?.finalNode?.messageId === messageId)?.closing);
function turnUsedCard(snapshot, turn) {
  try {
    for (const key of snapshot.order ?? []) {
      const node = snapshot.nodes.get(key);
      const root = node?.data?.root;
      if (node?.kind === "tool-call" && root?.name === "style_card_load" && (root.turn ?? 0) <= turn) return true;
    }
  } catch {
  }
  return false;
}
var PencilIcon = () => h(
  "svg",
  { viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
  h("path", { d: "M10.9 2.6l2.5 2.5-7.6 7.6-3.1.6.6-3.1 7.6-7.6z" }),
  h("path", { d: "M9.6 3.9l2.5 2.5" })
);
var CardIcon = ({ size = 16 }) => h(
  "svg",
  { width: size, height: size, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
  h("rect", { x: 2.2, y: 3, width: 11.6, height: 10, rx: 2 }),
  h("path", { d: "M5 6.5h6M5 9.5h3.5" })
);
var PlusIcon = () => h(
  "svg",
  { width: 14, height: 14, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round", "aria-hidden": true },
  h("path", { d: "M8 3v10M3 8h10" })
);
var MoreIcon = () => h(
  "svg",
  { width: 16, height: 16, viewBox: "0 0 16 16", fill: "currentColor", "aria-hidden": true },
  h("circle", { cx: 3.5, cy: 8, r: 1.1 }),
  h("circle", { cx: 8, cy: 8, r: 1.1 }),
  h("circle", { cx: 12.5, cy: 8, r: 1.1 })
);
var CloseIcon = () => h(
  "svg",
  { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round", "aria-hidden": true },
  h("path", { d: "M4 4l8 8M12 4l-8 8" })
);
var TrashIcon = () => h(
  "svg",
  { width: 16, height: 16, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true },
  h("path", { d: "M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5M6.8 7v3.5M9.2 7v3.5" })
);
function icon(name2, Fallback) {
  const Host = primitives()[name2];
  return Host ? h(Host, {}) : h(Fallback);
}
function IconBtn({ label, onClick, children }) {
  const { Tooltip } = primitives();
  const button = h("button", { type: "button", className: "sc-icon-btn", "aria-label": label, onClick }, children);
  return Tooltip ? h(Tooltip, { label, side: "bottom" }, button) : button;
}
function MoreMenu({ label, items }) {
  const [open, setOpen] = (0, import_react.useState)(false);
  const rootRef = (0, import_react.useRef)(null);
  const { Menu, MenuItemButton } = primitives();
  const hosted = Boolean(Menu && MenuItemButton);
  (0, import_react.useEffect)(() => {
    if (!open || hosted) return void 0;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, hosted]);
  const anchor = h(
    "button",
    { type: "button", className: "sc-icon-btn sc-icon-btn-lg", "aria-label": label, "aria-haspopup": "menu", "aria-expanded": open, onClick: () => setOpen((v) => !v) },
    icon("IconEllipsisOutlineRegular", MoreIcon)
  );
  const pick = (item) => () => {
    setOpen(false);
    item.onSelect();
  };
  if (hosted) {
    return h(
      Menu,
      { open, onClose: () => setOpen(false), align: "end", portal: true, autoFocus: true, anchor },
      items.map((item) => h(MenuItemButton, { key: item.id, danger: item.danger === true ? true : void 0, onSelect: pick(item) }, item.label))
    );
  }
  return h(
    "div",
    { className: "sc-chip-wrap", ref: rootRef },
    anchor,
    open && h(
      "div",
      { className: "sc-menu sc-menu-end", role: "menu" },
      items.map((item) => h("button", { key: item.id, type: "button", role: "menuitem", className: `sc-menu-item${item.danger ? " sc-menu-danger" : ""}`, onClick: pick(item) }, item.label))
    )
  );
}
function Dialog({ title, description, onClose, footer, children }) {
  const { Modal } = primitives();
  if (Modal) return h(Modal, { open: true, title, description, closeLabel: "关闭", onClose, className: "sc-dialog", footer }, children);
  return (0, import_react_dom.createPortal)(h(
    "div",
    { className: "sc-mask", onMouseDown: (e) => {
      if (e.target === e.currentTarget) onClose();
    } },
    h(
      "div",
      { className: "sc-dialog-box", role: "dialog", "aria-modal": true, "aria-label": title },
      h("div", { className: "sc-float-head" }, h("span", null, title), h("button", { type: "button", className: "sc-x", "aria-label": "关闭", onClick: onClose }, "×")),
      description && h("p", { className: "sc-sub" }, description),
      children,
      footer
    )
  ), document.body);
}
function Notice({ text, ok, onDone }) {
  const { Toast } = primitives();
  if (Toast) return h(Toast, { text: tr(text), tone: ok ? "success" : "error", onDone });
  return (0, import_react_dom.createPortal)(h("div", { className: "sc-toast", role: "status" }, text), document.body);
}
function turnLoadedCard(snapshot, turn) {
  try {
    let loaded = false;
    for (const key of snapshot.order ?? []) {
      const node = snapshot.nodes.get(key);
      if (node?.kind === "tool-call" && node.data?.root?.name === "style_card_load") loaded = true;
      if (node?.kind === "turn-tail") {
        if (node.data?.turn === turn) return loaded;
        loaded = false;
      }
    }
  } catch {
  }
  return false;
}
function lastTurn(snapshot) {
  let max = -1;
  try {
    for (const key of snapshot.order ?? []) {
      const node = snapshot.nodes.get(key);
      if (node?.kind === "turn-tail" && typeof node.data?.turn === "number") max = Math.max(max, node.data.turn);
    }
  } catch {
  }
  return max;
}
function EditAction({ messageId, useChat, openEditor }) {
  const text = useChat((snapshot) => replyText(snapshot, messageId));
  const usedCard = useChat((snapshot) => {
    const data = findTail(snapshot, (d) => d.closing?.finalNode?.messageId === messageId);
    return data !== void 0 && turnUsedCard(snapshot, data.turn);
  });
  const { Tooltip } = primitives();
  if (!text || usedCard) return null;
  const button = h("button", {
    type: "button",
    className: "sc-action",
    "aria-label": "改稿",
    onClick: () => openEditor({ messageId, reply: text })
  }, h(PencilIcon));
  return Tooltip ? h(Tooltip, { label: "改稿", side: "bottom" }, button) : button;
}
function TailEdit({ turn: location, useChat, openEditor, isFresh }) {
  const turn = typeof location === "number" ? location : location?.turn;
  const usedCard = useChat((snapshot) => turnUsedCard(snapshot, turn));
  const loadedNow = useChat((snapshot) => turnLoadedCard(snapshot, turn));
  const isLast = useChat((snapshot) => lastTurn(snapshot) === turn);
  const messageId = useChat((snapshot) => findTail(snapshot, (d) => d.turn === turn)?.closing?.finalNode?.messageId ?? "");
  const text = useChat((snapshot) => blocksText(findTail(snapshot, (d) => d.turn === turn)?.closing));
  const endedAt = useChat((snapshot) => findTail(snapshot, (d) => d.turn === turn)?.time);
  const delivers = (loadedNow || usedCard) && isDelivery(text, { loadedNow });
  (0, import_react.useEffect)(() => {
    if (!messageId || !text) return void 0;
    const timer = setTimeout(() => {
      if (isLast && delivers && isFresh(messageId, endedAt)) openEditor({ messageId, reply: text, auto: true });
    }, 1200);
    return () => clearTimeout(timer);
  }, [messageId, text, delivers, isLast]);
  if (!usedCard || !messageId || !text) return null;
  return h(
    "div",
    { className: "sc-tail" },
    h("button", { type: "button", className: "sc-tail-btn", onClick: () => openEditor({ messageId, reply: text }) }, h(PencilIcon), "改稿")
  );
}
function groupByChange(items) {
  const groups = [];
  for (const item of items) {
    const key = item.before || item.after ? `${item.before}\0${item.after}` : "";
    const last = groups[groups.length - 1];
    if (key !== "" && last?.key === key) last.items.push(item);
    else groups.push({ key, before: item.before, after: item.after, items: [item] });
  }
  return groups;
}
function Learned({ items, cardId, onDone, barClass = "sc-row", listClass = "sc-list" }) {
  const [off, setOff] = (0, import_react.useState)(() => /* @__PURE__ */ new Set());
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const picked = items.filter((i) => !off.has(i.id));
  const toggle = (id) => setOff((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
  });
  const resolve = async (accept) => {
    const yes = accept ? picked.map((i) => i.id) : [];
    setBusy(true);
    setError(null);
    try {
      await api("pending/resolve-all", { cardId, accept: yes, ignore: items.filter((i) => !yes.includes(i.id)).map((i) => i.id) });
      setBusy(false);
      onDone({ accepted: yes.length });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };
  return h(
    import_react.default.Fragment,
    null,
    h("div", { className: listClass }, groupByChange(items).map((g, k) => h(
      "div",
      { key: g.items[0].id, className: "sc-group" },
      (g.before || g.after) && h(
        "p",
        { className: "sc-pair" },
        g.before && h("s", { title: g.before }, g.before),
        g.before && g.after && h("span", { "aria-hidden": true }, "→"),
        // 整句新加的没有改前，前面加个加号，免得看着像一句普通的话。
        g.after && h("span", { title: g.after, className: g.before ? void 0 : "sc-added" }, g.after)
      ),
      g.items.map((item) => h(
        "label",
        { key: item.id, className: `sc-pick${off.has(item.id) ? " sc-pick-off" : ""}` },
        h("input", { type: "checkbox", checked: !off.has(item.id), disabled: busy, onChange: () => toggle(item.id) }),
        h(
          "span",
          { className: "sc-pick-body" },
          h("span", { className: "sc-rule-title" }, item.rule, item.count > 1 && h("span", { className: "sc-times" }, `${item.count} 处`)),
          !item.before && !item.after && item.evidence && h("span", { className: "sc-sub" }, item.evidence),
          item.conflicts?.length > 0 && h(
            "span",
            { className: "sc-conflict" },
            h("span", null, "将替换下面这条写法，可随时恢复"),
            item.conflicts.map((c) => h("span", { key: c.rule_id, className: "sc-conflict-old" }, c.rule ?? c.rule_id))
          )
        )
      ))
    ))),
    error && h("span", { className: "sc-error" }, error),
    h(
      "div",
      { className: barClass },
      h("button", { type: "button", className: "sc-btn sc-btn-lg", disabled: busy, onClick: () => resolve(false) }, items.length > 1 ? "全部忽略" : "忽略"),
      h("button", { type: "button", className: "sc-btn sc-btn-primary sc-btn-lg", disabled: busy || picked.length === 0, onClick: () => resolve(true) }, "加入风格卡")
    )
  );
}
function learnedNote(r, cards) {
  const s = r.summary;
  const parts = [];
  if (s?.changes > 0) parts.push(s.content > 0 ? `共 ${s.changes} 处改动，${s.content} 处改的是内容` : `共 ${s.changes} 处改动`);
  if (s?.known > 0) parts.push(`${s.known} 条风格卡里已有`);
  if (r.candidates.length > 0 && cards.length > 1) parts.push(`将加入「${cards.find((c) => c.id === r.cardId)?.name ?? r.cardId}」`);
  return parts.length === 0 ? null : h("span", { className: "sc-sub" }, ...parts.flatMap((p, k) => k === 0 ? [p] : ["；", p]));
}
function learnedTitle(r, inPanel) {
  if (r.candidates.length > 0) return inPanel ? `已复制终稿，学到 ${r.candidates.length} 条写法` : `学到 ${r.candidates.length} 条写法`;
  if (r.added > 0) return `已加入 ${r.added} 条写法`;
  if (r.unchanged) return "已复制终稿";
  return r.summary?.known > 0 ? "已复制终稿。这次的改法风格卡里都有了" : "已复制终稿。这次改的是内容，没有新写法";
}
function rangeRect(mirror, start, end) {
  try {
    const range = document.createRange();
    const walker = document.createTreeWalker(mirror, NodeFilter.SHOW_TEXT);
    let pos = 0;
    let started = false;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const len = node.data.length;
      if (!started && start <= pos + len) {
        range.setStart(node, start - pos);
        started = true;
      }
      if (started && end <= pos + len) {
        range.setEnd(node, end - pos);
        return range.getClientRects()[0] ?? range.getBoundingClientRect();
      }
      pos += len;
    }
  } catch {
  }
  return null;
}
function DraftText({ text, comments, readOnly, onChange, onAnnotate }) {
  const mirrorRef = (0, import_react.useRef)(null);
  const areaRef = (0, import_react.useRef)(null);
  const noteRef = (0, import_react.useRef)(null);
  const popRef = (0, import_react.useRef)(null);
  const [sel, setSel] = (0, import_react.useState)(null);
  const [note, setNote] = (0, import_react.useState)(null);
  const marks = sel && note !== null ? [...comments, { quote: sel.quote }] : comments;
  const parts = [];
  let at = 0;
  commentRanges(text, marks).forEach(([a, b], i) => {
    if (a > at) parts.push(text.slice(at, a));
    parts.push(import_react.default.createElement("mark", { key: i }, text.slice(a, b)));
    at = b;
  });
  parts.push(text.slice(at));
  const closeSel = () => {
    setSel(null);
    setNote(null);
  };
  const readSelection = () => {
    if (note !== null) return;
    const area = areaRef.current;
    if (!area || readOnly) return;
    const { selectionStart: start, selectionEnd: end } = area;
    const quote = text.slice(start, end);
    if (start === end || quote.trim() === "") {
      setSel(null);
      return;
    }
    const rect = rangeRect(mirrorRef.current, start, end);
    if (!rect) {
      setSel(null);
      return;
    }
    const left = Math.min(Math.max(8, rect.left), window.innerWidth - 280);
    const top = rect.top > 52 ? rect.top - 44 : rect.bottom + 8;
    setSel({ quote: quote.trim().slice(0, 300), left, top });
  };
  const submit = () => {
    if (!sel || !note || note.trim() === "") return;
    onAnnotate({ quote: sel.quote, note: note.trim() });
    closeSel();
  };
  (0, import_react.useEffect)(() => {
    if (note !== null) noteRef.current?.focus();
  }, [note !== null]);
  (0, import_react.useEffect)(() => {
    if (sel === null) return void 0;
    const onDown = (e) => {
      if (!popRef.current?.contains(e.target)) closeSel();
    };
    document.addEventListener("mousedown", onDown, true);
    return () => document.removeEventListener("mousedown", onDown, true);
  }, [sel === null]);
  const popover = sel && (0, import_react_dom.createPortal)(h(
    "div",
    { ref: popRef, className: "sc-annotate", style: { left: sel.left, top: sel.top }, onMouseDown: (e) => {
      if (e.target.tagName !== "INPUT") e.preventDefault();
    } },
    note === null ? h("button", { type: "button", className: "sc-btn sc-btn-sm", onClick: () => setNote("") }, "批注") : h(
      "form",
      { className: "sc-row", onSubmit: (e) => {
        e.preventDefault();
        submit();
      } },
      h("input", { ref: noteRef, className: "sc-input sc-annotate-input", "aria-label": "批注", placeholder: "这里想怎么改", value: note, maxLength: 500, onChange: (e) => setNote(e.target.value), onKeyDown: (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          closeSel();
          const area = areaRef.current;
          if (area) {
            area.focus();
            area.setSelectionRange(area.selectionEnd, area.selectionEnd);
          }
        }
      } }),
      h("button", { type: "submit", className: "sc-btn sc-btn-primary sc-btn-sm", disabled: note.trim() === "" }, "添加")
    )
  ), document.body);
  return h(
    "div",
    { className: "sc-doc-scroll", onScroll: () => {
      if (note === null) setSel(null);
    } },
    h(
      "div",
      { className: "sc-doc" },
      // 垫在下面的那层：字是透明的，只露出批注的底色。末尾补一个零宽字符，最后一行是空行时高度才对得上。
      import_react.default.createElement("div", { className: "sc-doc-mirror", "aria-hidden": true, ref: mirrorRef }, ...parts, "​"),
      h("textarea", {
        ref: areaRef,
        className: "sc-doc-area",
        "aria-label": "成稿",
        autoFocus: true,
        spellCheck: false,
        value: text,
        readOnly,
        onChange: (e) => {
          setSel(null);
          onChange(e.target.value);
        },
        onSelect: readSelection,
        onMouseUp: readSelection,
        onKeyUp: readSelection,
        onBlur: () => {
          if (note === null) setTimeout(() => setSel((s) => document.activeElement === noteRef.current ? s : null), 120);
        }
      })
    ),
    popover
  );
}
function DraftEditor({ editing, actions }) {
  const pending = editing.comments;
  const changed = editing.text !== editing.draft || pending.length > 0 || editing.applied.length > 0;
  const busy = editing.revising === true;
  return h(
    "div",
    { className: "sc-draft" },
    editing.drafts.length > 1 && h(
      "div",
      { className: "sc-tabs", role: "tablist", "aria-label": "成稿" },
      editing.drafts.map((_, i) => h("button", { key: i, type: "button", role: "tab", "aria-selected": i === editing.index, className: `sc-tab${i === editing.index ? " sc-tab-on" : ""}`, disabled: busy, onClick: () => actions.pickDraft(i) }, `第 ${i + 1} 稿`))
    ),
    h(DraftText, { key: `${editing.messageId}:${editing.index}`, text: editing.text, comments: pending, readOnly: busy || editing.copyFailed === true, onChange: actions.setText, onAnnotate: actions.addComment }),
    pending.length === 0 && editing.applied.length === 0 && h("p", { className: "sc-hint" }, "直接修改，或选中文字添加批注"),
    pending.length > 0 && h(
      "div",
      { className: "sc-notes" },
      pending.map((c) => h(
        "div",
        { key: c.id, className: "sc-note" },
        h(
          "div",
          { className: "sc-note-body" },
          import_react.default.createElement("span", { className: "sc-note-quote" }, c.quote),
          import_react.default.createElement("span", { className: "sc-note-text" }, c.note)
        ),
        !busy && h(IconBtn, { label: "删除批注", onClick: () => actions.removeComment(c.id) }, icon("IconCloseOutlineRegular", CloseIcon))
      ))
    ),
    editing.undo && h(
      "div",
      { className: "sc-row sc-row-between sc-revised" },
      h("span", { className: "sc-sub" }, `已按 ${editing.applied.length} 条批注修改`),
      h("button", { type: "button", className: "sc-link", onClick: actions.undoRevise }, "撤销")
    ),
    editing.error && h("span", { className: "sc-error" }, editing.error),
    editing.copyFailed === true ? h(
      "div",
      { className: "sc-row sc-row-between sc-draft-bar" },
      h("span", { className: "sc-error" }, "无法复制，请重试或手动全选复制"),
      h("button", { type: "button", className: "sc-btn sc-btn-primary sc-btn-lg", onClick: actions.retryCopy }, "重新复制")
    ) : h(
      "div",
      { className: "sc-row sc-row-between sc-draft-bar" },
      h("button", { type: "button", className: "sc-link sc-link-edge", disabled: !changed || busy, onClick: actions.restore }, "还原初稿"),
      h(
        "div",
        { className: "sc-row" },
        pending.length > 0 && h("button", { type: "button", className: "sc-btn sc-btn-lg", disabled: busy, onClick: actions.revise }, busy ? "正在修改…" : "按批注修改"),
        h("button", { type: "button", className: "sc-btn sc-btn-primary sc-btn-lg", disabled: busy, onClick: actions.commit }, "复制终稿 & 记住改法")
      )
    )
  );
}
function DraftResult({ result, cards, actions, onClose }) {
  const r = result;
  const listing = r?.status === "done" && r.candidates.length > 0;
  const title = r === null ? "已复制终稿" : r.status === "working" ? "已复制终稿，正在分析你的修改…" : r.status === "error" ? "已复制终稿" : learnedTitle(r, true);
  const note = r?.status === "done" ? learnedNote(r, cards) : null;
  return h(
    "div",
    { className: "sc-draft sc-draft-result", role: "status" },
    h("p", { className: "sc-result-title" }, title),
    r?.status === "error" && h("span", { className: "sc-error" }, `无法提炼这次的改法：${r.error}`),
    r?.status === "working" && r.sentences > 3 && h("span", { className: "sc-sub" }, `正在逐句对比 ${r.sentences} 句改动，大约半分钟`),
    note,
    listing ? h(Learned, { items: r.candidates, cardId: r.cardId, onDone: actions.resolved, barClass: "sc-row sc-row-end sc-draft-bar" }) : h(
      "div",
      { className: "sc-row sc-row-end sc-draft-bar" },
      r?.status === "error" && h("button", { type: "button", className: "sc-btn sc-btn-lg", onClick: actions.retryLearn }, "重试"),
      h("button", { type: "button", className: "sc-btn sc-btn-lg", onClick: onClose }, "关闭")
    )
  );
}
function DraftTab({ useTabInfo, useEditor, useCards, closeTab, dropTab, ...actions }) {
  const info = useTabInfo();
  const state = useEditor((s) => s);
  const cards = useCards((s) => s.cards);
  const address = info?.tab?.navigation?.address ?? "";
  let messageId = "";
  try {
    messageId = decodeURIComponent(address.split("/").pop() ?? "");
  } catch {
  }
  const editing = state.editing;
  const stale = !editing || editing.messageId !== messageId;
  (0, import_react.useEffect)(() => {
    if (stale && info?.tab?.id) dropTab(info.tab.id);
  }, [stale]);
  if (stale) return h("div", { className: "sc-pane sc-pane-empty" }, h("p", { className: "sc-sub" }, "这篇稿已经关闭"));
  return h(
    "div",
    { className: "sc-pane" },
    editing.done === true ? h(DraftResult, { result: state.result, cards, actions, onClose: () => closeTab(info.tab.id) }) : h(DraftEditor, { editing, actions })
  );
}
function Overlay({ useEditor, useCards, markSeen, close, dismissResult, ...actions }) {
  const state = useEditor((s) => s);
  const cards = useCards((s) => s.cards);
  const { Modal } = primitives();
  (0, import_react.useEffect)(() => {
    markSeen();
  }, []);
  const inModal = state.surface === "modal";
  const open = inModal && state.editing !== null && state.editing.done !== true;
  const body = open && h(DraftEditor, { editing: state.editing, actions });
  const editor = !inModal ? null : Modal ? h(Modal, { open, title: "改稿", closeLabel: "关闭", onClose: close, className: "sc-editor" }, body) : open && (0, import_react_dom.createPortal)(h(
    "div",
    { className: "sc-float", style: { bottom: "20%", width: "min(680px, calc(100vw - 40px))" } },
    h("div", { className: "sc-float-head" }, "改稿", h("button", { type: "button", className: "sc-x", "aria-label": "关闭", onClick: close }, "×")),
    body
  ), document.body);
  const r = inModal ? state.result : null;
  const idle = r !== null && r.status === "done" && r.candidates.length === 0;
  (0, import_react.useEffect)(() => {
    if (!idle) return void 0;
    const timer = setTimeout(dismissResult, 4e3);
    return () => clearTimeout(timer);
  }, [idle]);
  const title = r === null ? "" : r.status === "working" ? r.copied ? "已复制终稿，正在分析你的修改…" : "正在分析你的修改…" : r.status === "error" ? "无法提炼这次的改法" : learnedTitle(r, false);
  const float = r !== null && (0, import_react_dom.createPortal)(h(
    "div",
    { className: "sc-float", role: "status" },
    h(
      "div",
      { className: "sc-float-head" },
      h("span", null, title),
      h("button", { type: "button", className: "sc-x", "aria-label": "关闭", onClick: dismissResult }, "×")
    ),
    r.status === "error" && h("span", { className: "sc-error" }, r.error),
    r.status === "error" && h("div", { className: "sc-row sc-row-end" }, h("button", { type: "button", className: "sc-btn", onClick: actions.retryLearn }, "重试")),
    r.status === "done" && learnedNote(r, cards),
    r.status === "done" && r.candidates.length > 0 && h(Learned, { items: r.candidates, cardId: r.cardId, onDone: actions.resolved, barClass: "sc-row sc-row-end" })
  ), document.body);
  return h(import_react.default.Fragment, null, editor, float);
}
function CardChip({ sessionId, useCards, refresh }) {
  const cards = useCards((s) => s.cards);
  const [selected, setSelected] = (0, import_react.useState)(null);
  const [open, setOpen] = (0, import_react.useState)(false);
  const rootRef = (0, import_react.useRef)(null);
  (0, import_react.useEffect)(() => {
    refresh();
    api("selection", { sessionId }).then((d) => setSelected(d.cardId)).catch(() => {
    });
  }, [sessionId]);
  (0, import_react.useEffect)(() => {
    if (!open) return void 0;
    const onDown = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  if (cards.length < 2) return null;
  const current = cards.find((c) => c.id === selected) ?? null;
  const choose = (cardId) => {
    setOpen(false);
    setSelected(cardId);
    api("select", { sessionId, cardId }).catch(() => {
    });
  };
  const item = (id, name2, note) => h(
    "button",
    { key: id ?? "auto", type: "button", role: "menuitemradio", "aria-checked": id === (current?.id ?? null), className: `sc-menu-item${id === (current?.id ?? null) ? " sc-menu-on" : ""}`, onClick: () => choose(id) },
    h("span", null, name2),
    note && h("small", null, note)
  );
  return h(
    "div",
    { className: "sc-chip-wrap", ref: rootRef },
    h(
      "button",
      { type: "button", className: "sc-chip", "aria-haspopup": "menu", "aria-expanded": open, title: "选择本会话使用的风格卡", onClick: () => setOpen(!open) },
      h(CardIcon, { size: 14 }),
      current ? current.name : "风格卡：自动"
    ),
    open && h(
      "div",
      { className: "sc-menu", role: "menu" },
      h("div", { className: "sc-menu-title" }, "本会话使用的风格卡"),
      item(null, "自动", "按内容自动选择"),
      cards.map((c) => item(c.id, c.name, c.whenToUse))
    )
  );
}
function ImportBox({ cardId, onDone, hero = false, onCancel }) {
  const [raw, setRaw] = (0, import_react.useState)("");
  const [items, setItems] = (0, import_react.useState)(null);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const [over, setOver] = (0, import_react.useState)(false);
  const fileRef = (0, import_react.useRef)(null);
  const LABEL = { other: "疑似转发或引用", ai: "疑似 AI 生成" };
  const split = (text) => text.split(/\n\s*\n\s*\n+|\n\s*-{3,}\s*\n/).map((t) => t.trim()).filter((t) => t !== "");
  const save = async (texts) => {
    await api("import/commit", { cardId, texts, source: "paste" });
    setRaw("");
    setItems(null);
    onDone(texts.length);
  };
  const submit = async () => {
    const texts = split(raw);
    if (texts.length === 0) return;
    setBusy(true);
    setError(null);
    try {
      let labels;
      try {
        labels = (await api("import/analyze", { texts })).labels;
      } catch {
        labels = null;
      }
      if (labels !== null && labels.every((l) => l.label === "self")) await save(texts);
      else setItems(texts.map((text, i) => ({ text, label: labels?.[i].label ?? "self", why: labels?.[i].why ?? "", keep: (labels?.[i].label ?? "self") === "self" })));
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };
  const confirm = async () => {
    setBusy(true);
    setError(null);
    try {
      await save(items.filter((i) => i.keep).map((i) => i.text));
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };
  const readFiles = async (files) => {
    const texts = await Promise.all([...files].filter((f) => /\.(md|txt)$/i.test(f.name) || f.type.startsWith("text/")).map((f) => f.text()));
    setRaw((prev) => [prev, ...texts].filter((t) => t.trim() !== "").join("\n\n---\n\n"));
  };
  if (items !== null) {
    const kept = items.filter((i) => i.keep).length;
    const flagged = items.filter((i) => i.label !== "self").length;
    return h(
      "div",
      { className: "sc-import" },
      h("p", { className: "sc-sub" }, flagged > 0 ? `有 ${flagged} 段疑似不是你写的，默认不导入` : "无法自动检查，请手动勾选要导入的段落"),
      error && h("span", { className: "sc-error" }, error),
      h("div", { className: "sc-list" }, items.map((item, i) => h(
        "label",
        { key: i, className: "sc-check" },
        h("input", { type: "checkbox", checked: item.keep, onChange: (e) => setItems(items.map((x, j) => j === i ? { ...x, keep: e.target.checked } : x)) }),
        h(
          "span",
          { className: "sc-check-body" },
          h("span", { className: "sc-text sc-clamp" }, item.text),
          item.label !== "self" && h("span", { className: "sc-flag" }, LABEL[item.label])
        )
      ))),
      h(
        "div",
        { className: "sc-row" },
        h("button", { type: "button", className: "sc-btn sc-btn-primary", disabled: busy || kept === 0, onClick: confirm }, `导入 ${kept} 段`),
        h("button", { type: "button", className: "sc-btn", disabled: busy, onClick: () => setItems(null) }, "返回")
      )
    );
  }
  return h(
    "div",
    { className: "sc-import" },
    h("textarea", {
      className: `sc-textarea ${hero ? "sc-textarea-hero" : "sc-textarea-sm"}${over ? " sc-drop" : ""}`,
      "aria-label": "粘贴你写过的文字",
      autoFocus: hero,
      placeholder: "粘贴文字，或拖入 .md / .txt 文件\n多篇之间用单独一行 --- 分隔",
      value: raw,
      onChange: (e) => setRaw(e.target.value),
      onDragOver: (e) => {
        e.preventDefault();
        setOver(true);
      },
      onDragLeave: () => setOver(false),
      onDrop: (e) => {
        e.preventDefault();
        setOver(false);
        if (e.dataTransfer?.files?.length) void readFiles(e.dataTransfer.files);
      }
    }),
    error && h("span", { className: "sc-error" }, error),
    h(
      "div",
      { className: "sc-row" },
      h("button", { type: "button", className: `sc-btn sc-btn-primary${hero ? " sc-btn-lg" : ""}`, disabled: busy || raw.trim() === "", onClick: submit }, busy ? "正在导入…" : "导入"),
      h("button", { type: "button", className: `sc-btn${hero ? " sc-btn-lg" : ""}`, disabled: busy, onClick: () => fileRef.current?.click() }, "选择文件"),
      onCancel && h("button", { type: "button", className: `sc-btn${hero ? " sc-btn-lg" : ""}`, disabled: busy, onClick: onCancel }, "取消"),
      h("input", { ref: fileRef, type: "file", accept: ".md,.txt,text/plain,text/markdown", multiple: true, hidden: true, onChange: (e) => {
        void readFiles(e.target.files);
        e.target.value = "";
      } })
    )
  );
}
function usePeek() {
  const [peek, setPeek] = (0, import_react.useState)(null);
  const showTimer = (0, import_react.useRef)(null);
  const hideTimer = (0, import_react.useRef)(null);
  const seq = (0, import_react.useRef)(0);
  (0, import_react.useEffect)(() => () => {
    clearTimeout(showTimer.current);
    clearTimeout(hideTimer.current);
  }, []);
  const hide = () => {
    clearTimeout(showTimer.current);
    clearTimeout(hideTimer.current);
    setPeek(null);
  };
  const hideSoon = () => {
    clearTimeout(showTimer.current);
    clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setPeek(null), 200);
  };
  const show = (el, text, foot, load) => {
    clearTimeout(showTimer.current);
    clearTimeout(hideTimer.current);
    showTimer.current = setTimeout(() => {
      const r = el.getBoundingClientRect();
      const below = window.innerHeight - r.bottom;
      const style = { left: r.left + 28, width: r.width - 28 };
      const want = Math.max(320, Math.round(window.innerHeight * 0.5));
      if (below >= 220 || below >= r.top) Object.assign(style, { top: r.bottom - 4, maxHeight: Math.min(want, Math.max(120, below - 16)) });
      else Object.assign(style, { bottom: window.innerHeight - r.top - 4, maxHeight: Math.min(want, Math.max(120, r.top - 16)) });
      const key = ++seq.current;
      setPeek({ key, text, foot, style });
      if (load) load().then((full) => {
        if (typeof full === "string" && full !== "") setPeek((p) => p && p.key === key ? { ...p, text: full } : p);
      }).catch(() => {
      });
    }, 180);
  };
  const node = peek && (0, import_react_dom.createPortal)(h(
    "div",
    {
      className: "sc-peek",
      style: peek.style,
      role: "tooltip",
      onMouseEnter: () => clearTimeout(hideTimer.current),
      onMouseLeave: hide
    },
    h("div", { className: "sc-peek-text", tabIndex: 0 }, peek.text.replace(/\n\s*\n+/g, "\n")),
    peek.foot && h("div", { className: "sc-peek-foot" }, peek.foot)
  ), document.body);
  const on = (text, foot, load) => ({
    onMouseEnter: (e) => show(e.currentTarget, text, foot, load),
    onMouseLeave: hideSoon,
    onFocus: (e) => show(e.currentTarget, text, foot, load),
    onBlur: hideSoon
  });
  return { node, hide, on };
}
var SHORTLIST = 18;
function AutoFind({ cardId, onDone, onCancel, onManual }) {
  const [step, setStep] = (0, import_react.useState)("working");
  const [scan, setScan] = (0, import_react.useState)(null);
  const [progress, setProgress] = (0, import_react.useState)({ done: 0, total: 0 });
  const [round, setRound] = (0, import_react.useState)(0);
  const [showRest, setShowRest] = (0, import_react.useState)(false);
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const [reason, setReason] = (0, import_react.useState)("");
  const runId = (0, import_react.useRef)(0);
  const peek = usePeek();
  const BATCH = 15;
  (0, import_react.useEffect)(() => {
    const mine = ++runId.current;
    const alive = () => runId.current === mine;
    setStep("working");
    setError(null);
    setReason("");
    setShowRest(false);
    setProgress({ done: 0, total: 0 });
    (async () => {
      let data;
      try {
        data = await api("scan/start", { cardId, round });
      } catch (e) {
        if (alive()) {
          setError(e.message);
          setStep("failed");
        }
        return;
      }
      if (!alive()) return;
      if (data.candidates.length === 0) {
        setStep("empty");
        return;
      }
      const items = data.candidates.map((c) => ({ ...c, recommend: false, score: 0, why: "", short: false, keep: false }));
      setProgress({ done: 0, total: items.length });
      let failed = 0, done = 0;
      const batches = [];
      for (let i = 0; i < items.length; i += BATCH) batches.push(items.slice(i, i + BATCH).map((c) => c.id));
      let why = "";
      const judge = async (ids) => {
        try {
          const { results } = await api("scan/judge", { scanId: data.scanId, ids });
          for (const r of results) {
            const it = items.find((c) => c.id === r.id);
            if (it) Object.assign(it, { recommend: r.recommend, score: r.score ?? 3, why: r.why });
          }
        } catch (e) {
          failed += ids.length;
          why ||= String(e?.message ?? e);
        }
        done += ids.length;
        if (alive()) setProgress({ done, total: items.length });
      };
      const queue = [...batches];
      await Promise.all(Array.from({ length: 4 }, async () => {
        while (queue.length > 0) await judge(queue.shift());
      }));
      if (!alive()) return;
      if (failed === items.length) {
        setError("无法自动挑选，请手动勾选");
        setReason(why);
        items.slice(0, SHORTLIST).forEach((c) => {
          c.short = true;
        });
      } else {
        const picked = shortlist(items, SHORTLIST);
        for (const c of items) {
          c.short = picked.has(c.id);
          c.keep = c.short;
        }
      }
      setScan({ scanId: data.scanId, items, more: data.more === true });
      setStep("results");
    })();
    return () => {
      runId.current++;
    };
  }, [round]);
  const commit = async () => {
    setBusy(true);
    setError(null);
    try {
      const { added } = await api("scan/import", { scanId: scan.scanId, cardId, ids: scan.items.filter((c) => c.keep).map((c) => c.id) });
      onDone(added);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };
  const setKeep = (fn) => setScan({ ...scan, items: scan.items.map((c) => ({ ...c, keep: fn(c) })) });
  if (step === "working") {
    return h(
      "div",
      { className: "sc-import" },
      h("p", { className: "sc-progress" }, progress.total === 0 ? "正在查找…" : `正在挑选 ${progress.done} / ${progress.total}`),
      h("div", { className: "sc-bar" }, h("span", { style: { width: `${progress.total ? Math.round(progress.done / progress.total * 100) : 0}%` } })),
      h("div", { className: "sc-row" }, h("button", { type: "button", className: "sc-btn", onClick: onCancel }, "取消"))
    );
  }
  if (step === "failed" || step === "empty") {
    return h(
      "div",
      { className: "sc-import" },
      step === "failed" ? h("span", { className: "sc-error" }, error) : h("p", { className: "sc-sub" }, "没有找到你写过的文字"),
      h(
        "div",
        { className: "sc-row" },
        h("button", { type: "button", className: "sc-btn sc-btn-primary", onClick: onManual }, "手动导入"),
        h("button", { type: "button", className: "sc-btn", onClick: onCancel }, "返回")
      )
    );
  }
  const main = scan.items.filter((c) => c.short);
  const rest = scan.items.filter((c) => !c.short);
  const kept = scan.items.filter((c) => c.keep).length;
  const row = (item) => h(
    "label",
    {
      key: item.id,
      className: "sc-check",
      ...peek.on(
        item.preview ?? item.snippet,
        [
          `共 ${item.chars} 字`,
          h("span", { key: "p" }, item.path.split(/[\\/]/).slice(-2).join(" / "))
        ],
        item.chars > (item.preview ?? "").length ? () => api("scan/text", { scanId: scan.scanId, id: item.id }).then((d) => d.text) : void 0
      )
    },
    h("input", { type: "checkbox", checked: item.keep, onChange: (e) => setKeep((c) => c.id === item.id ? e.target.checked : c.keep) }),
    h(
      "span",
      { className: "sc-check-body" },
      h("span", { className: "sc-cand-title" }, h("span", { className: "sc-item-name" }, item.title), h("span", { className: "sc-tag" }, item.source), !item.recommend && item.why && h("span", { className: "sc-count" }, item.why)),
      h("span", { className: "sc-text sc-clamp sc-clamp-3" }, plain(item.snippet))
    )
  );
  return h(
    "div",
    { className: "sc-import" },
    h(
      "div",
      { className: "sc-row sc-row-between sc-toolbar" },
      h("p", { className: "sc-sub" }, error ? "" : main.length > 0 ? `看了 ${scan.items.length} 篇，挑出 ${main.length} 篇` : `看了 ${scan.items.length} 篇，没有找到像你写的`),
      h(
        "div",
        { className: "sc-row" },
        scan.more && h("button", { type: "button", className: "sc-link", disabled: busy, onClick: () => setRound(round + 1) }, "换一批"),
        h("button", { type: "button", className: "sc-link", onClick: () => setKeep((c) => c.short || showRest && !c.short) }, "全选"),
        h("button", { type: "button", className: "sc-link", onClick: () => setKeep(() => false) }, "取消全选")
      )
    ),
    error && h("span", { className: "sc-error" }, error),
    error && reason && h("span", { className: "sc-sub" }, reason),
    h(
      "div",
      { className: "sc-list sc-scroll", onScroll: peek.hide },
      main.map(row),
      rest.length > 0 && h("button", { type: "button", className: "sc-rest", "aria-expanded": showRest, onClick: () => setShowRest(!showRest) }, showRest ? "收起" : `展开其余 ${rest.length} 篇`),
      showRest && rest.map(row)
    ),
    peek.node,
    h(
      "div",
      { className: "sc-row" },
      h("button", { type: "button", className: "sc-btn sc-btn-primary", disabled: busy || kept === 0, onClick: commit }, `导入 ${kept} 篇`),
      h("button", { type: "button", className: "sc-btn", disabled: busy, onClick: onCancel }, "取消")
    )
  );
}
function CardDialog({ card, onClose, onSaved }) {
  const creating = card === null;
  const [name2, setName] = (0, import_react.useState)(card?.name ?? "");
  const [whenToUse, setWhen] = (0, import_react.useState)(card?.whenToUse ?? "");
  const [notFor, setNotFor] = (0, import_react.useState)(card?.notFor ?? "");
  const [busy, setBusy] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const submit = async () => {
    if (name2.trim() === "" || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (creating) {
        const { id } = await api("card/create", { name: name2, whenToUse, notFor });
        await onSaved(id);
      } else {
        await api("card/update", { cardId: card.id, name: name2, whenToUse, notFor });
        await onSaved(card.id);
      }
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };
  const field = (label, value, set, placeholder, first) => h(
    "label",
    { className: "sc-field" },
    h("span", null, label),
    h("input", { className: "sc-input", value, placeholder, maxLength: first ? 60 : 200, autoFocus: first, "data-modal-autofocus": first || void 0, onChange: (e) => set(e.target.value) })
  );
  return h(
    Dialog,
    {
      title: creating ? "新建风格卡" : "编辑风格卡",
      onClose,
      footer: h(
        "div",
        { className: "sc-dialog-actions" },
        h("button", { type: "button", className: "sc-btn", onClick: onClose }, "取消"),
        h("button", { type: "button", className: "sc-btn sc-btn-primary", disabled: busy || name2.trim() === "", onClick: submit }, creating ? "创建" : "保存")
      )
    },
    h(
      "form",
      { className: "sc-form", onSubmit: (e) => {
        e.preventDefault();
        void submit();
      } },
      field("名称", name2, setName, "例如：英文职场邮件", true),
      field("适用场景", whenToUse, setWhen, "例如：给同事和客户写英文邮件"),
      field("不适用场景", notFor, setNotFor, "例如：中文帖子、代码"),
      error && h("span", { className: "sc-error" }, error),
      h("button", { type: "submit", hidden: true })
    )
  );
}
function RuleRow({ rule, cardId, run }) {
  const [draft, setDraft] = (0, import_react.useState)(null);
  const save = run(async () => {
    await api("rule/update", { cardId, ruleId: rule.id, rule: draft });
    setDraft(null);
  });
  return h(
    "div",
    { className: "sc-rule" },
    draft === null ? h(
      "div",
      { className: "sc-rule-head" },
      h("div", { className: "sc-rule-title" }, rule.rule, rule.count > 1 && h("span", { className: "sc-times" }, `${rule.count} 处`)),
      h(
        "div",
        { className: "sc-row-tight sc-quiet" },
        h(IconBtn, { label: "编辑", onClick: () => setDraft(rule.rule) }, icon("IconEditOutlineRegular", PencilIcon)),
        h(IconBtn, { label: "删除", onClick: run(() => api("rule/status", { cardId, ruleId: rule.id, status: "deleted" })) }, icon("IconTrashOutlineRegular", TrashIcon))
      )
    ) : h(
      "form",
      { className: "sc-row", onSubmit: (e) => {
        e.preventDefault();
        if (draft.trim() !== "") void save();
      } },
      h("input", { className: "sc-input sc-grow", "aria-label": "写法", autoFocus: true, value: draft, onChange: (e) => setDraft(e.target.value), onKeyDown: (e) => {
        if (e.key === "Escape") setDraft(null);
      } }),
      h("button", { type: "submit", className: "sc-btn sc-btn-primary", disabled: draft.trim() === "" }, "保存"),
      h("button", { type: "button", className: "sc-btn", onClick: () => setDraft(null) }, "取消")
    ),
    (rule.before || rule.after) && h("p", { className: "sc-pair" }, h("s", null, rule.before), h("span", { "aria-hidden": true }, "→"), h("span", null, rule.after))
  );
}
var firstLine = (text) => plain(text.trim().split("\n")[0]);
var sampleTitle = (s) => (s.title || firstLine(s.text)).slice(0, 60);
var sampleWhere = (s) => {
  if (s.where) return s.where;
  if (s.source === "scan") return isChinese() ? "本机文件" : "Local file";
  return isChinese() ? "手动导入" : "Pasted";
};
var sampleSnippet = (s) => {
  const body = s.title ? s.text : s.text.trim().split("\n").slice(1).join(" ");
  return plain(body).slice(0, 400);
};
var SAMPLES_SHOWN = 5;
function CardsPage({ useCards, refresh }) {
  const state = useCards((s) => s);
  const [current, setCurrent] = (0, import_react.useState)(null);
  const [mode, setMode] = (0, import_react.useState)(null);
  const [showOff, setShowOff] = (0, import_react.useState)(false);
  const [showSamples, setShowSamples] = (0, import_react.useState)(false);
  const [error, setError] = (0, import_react.useState)(null);
  const [notice, setNotice] = (0, import_react.useState)(null);
  const peek = usePeek();
  (0, import_react.useEffect)(() => {
    refresh();
  }, []);
  (0, import_react.useEffect)(() => {
    if (notice === null) return void 0;
    const timer = setTimeout(() => setNotice(null), 2e3);
    return () => clearTimeout(timer);
  }, [notice]);
  const cards = state.cards;
  const card = cards.find((c) => c.id === current) ?? cards.find((c) => c.isDefault) ?? cards[0];
  const detail = card ? state.detail[card.id] : void 0;
  const run = (fn) => async () => {
    setError(null);
    try {
      await fn();
      await refresh();
    } catch (e) {
      setError(e.message);
    }
  };
  if (!card || !detail) return h("div", { className: "sc-page" }, h("div", { className: "sc-page-inner" }, state.error && h("div", { className: "sc-error" }, state.error)));
  const active = detail.rules.filter((r) => r.status === "active");
  const off = detail.rules.filter((r) => r.status !== "active");
  const multi = cards.length > 1;
  const blank = detail.rules.length === 0 && detail.samples.length === 0 && detail.pending.length === 0;
  const folder = state.root ? `${state.root}/cards/${card.id}` : "";
  const imported = async () => {
    setMode(null);
    await refresh();
  };
  if (state.loaded && VERSION !== "" && state.version !== VERSION) {
    return h("div", { className: "sc-page" }, h(
      "div",
      { className: "sc-page-inner" },
      h("header", { className: "sc-head" }, h("div", null, h("h1", null, "语言风格卡"))),
      h("div", { className: "sc-blank" }, h("p", { className: "sc-blank-title" }, "插件已更新，重启 DeepSeek Harness 后生效"))
    ));
  }
  const flowing = mode === "find" || mode === "import";
  const empty = blank && !multi;
  const more = [
    // 只有默认那一张、自己还没建过卡时，不出现「编辑」。
    multi && { id: "edit", label: "编辑", onSelect: () => setMode("edit") },
    !card.isDefault && { id: "default", label: "设为默认", onSelect: run(() => api("card/default", { cardId: card.id })) },
    folder && { id: "path", label: "复制数据路径", onSelect: async () => {
      const ok = await copyText(folder);
      setNotice({ text: ok ? "复制成功" : "无法复制", ok });
    } },
    multi && { id: "delete", label: "删除", danger: true, onSelect: () => setMode("delete") }
  ].filter(Boolean);
  const samples = showSamples ? detail.samples : detail.samples.slice(0, SAMPLES_SHOWN);
  const hidden = detail.samples.length - SAMPLES_SHOWN;
  return h("div", { className: "sc-page" }, h(
    "div",
    { className: `sc-page-inner${flowing ? " sc-fill" : ""}` },
    h(
      "header",
      { className: "sc-head" },
      h(
        "div",
        null,
        h("h1", null, "语言风格卡"),
        h("p", { className: "sc-sub" }, "从你写过的文字和每次改稿中学习你的写法")
      ),
      // 空卡时这两个按钮在页面中间，右上角不再重复。
      !flowing && !empty && h(
        "div",
        { className: "sc-row" },
        h("button", { type: "button", className: "sc-btn sc-btn-lg", onClick: () => setMode("import") }, "手动导入"),
        h("button", { type: "button", className: "sc-btn sc-btn-primary sc-btn-lg", onClick: () => setMode("find") }, "自动查找")
      )
    ),
    (state.error || error) && h("div", { className: "sc-error" }, state.error || error),
    flowing && h(
      "div",
      { className: "sc-flow" },
      h("h2", null, mode === "find" ? "自动查找" : "手动导入"),
      mode === "find" ? h(AutoFind, { key: card.id, cardId: card.id, onDone: imported, onCancel: () => setMode(null), onManual: () => setMode("import") }) : h(ImportBox, { key: card.id, cardId: card.id, onDone: imported, hero: empty, onCancel: () => setMode(null) })
    ),
    // 第一次打开：只有一句话和两个按钮。
    empty && mode === null && h(
      "div",
      { className: "sc-blank" },
      h("p", { className: "sc-blank-title" }, "还没有学到你的写法"),
      h(
        "div",
        { className: "sc-row" },
        h("button", { type: "button", className: "sc-btn sc-btn-primary sc-btn-lg", onClick: () => setMode("find") }, "自动查找"),
        h("button", { type: "button", className: "sc-btn sc-btn-lg", onClick: () => setMode("import") }, "手动导入")
      ),
      h("p", { className: "sc-sub" }, "也可以跳过，在会话里让它写一篇，直接改它的稿")
    ),
    !empty && !flowing && h(
      import_react.default.Fragment,
      null,
      // 风格卡一栏：每张卡一个标签，后面跟「新建」；这张卡的其他操作收在右边的「更多」里。
      h(
        "div",
        { className: "sc-cardbar" },
        h(
          "div",
          { className: "sc-tabs", role: "tablist", "aria-label": "风格卡" },
          cards.map((c) => h(
            "button",
            { key: c.id, type: "button", role: "tab", "aria-selected": c.id === card.id, className: `sc-tab${c.id === card.id ? " sc-tab-on" : ""}`, onClick: () => {
              setCurrent(c.id);
              setMode(null);
              setShowSamples(false);
              setShowOff(false);
            } },
            c.name,
            c.id !== card.id && c.pending > 0 && h("span", { className: "sc-badge" }, c.pending)
          )),
          h("button", { type: "button", className: "sc-btn sc-btn-new", "aria-label": "新建风格卡", onClick: () => setMode("create") }, icon("IconPlusOutlineRegular", PlusIcon), "新建")
        ),
        h(MoreMenu, { label: "更多", items: more })
      ),
      multi && card.whenToUse && h("p", { className: "sc-sub sc-scene" }, `适用场景：${card.whenToUse}`),
      detail.pending.length > 0 && h(
        "section",
        { className: "sc-section sc-section-hl" },
        h("h2", null, "待确认", h("span", { className: "sc-count" }, detail.pending.length)),
        h(Learned, { key: detail.pending.map((p) => p.id).join(), items: detail.pending, cardId: card.id, onDone: () => refresh(), barClass: "sc-row sc-row-lead" })
      ),
      h(
        "section",
        { className: "sc-section" },
        h("h2", null, "写法", active.length > 0 && h("span", { className: "sc-count" }, active.length)),
        active.length === 0 ? h("p", { className: "sc-empty" }, "还没有写法。在会话里改它写的稿，学到的写法会显示在这里") : h("div", { className: "sc-list" }, active.map((r) => h(RuleRow, { key: r.id, rule: r, cardId: card.id, run }))),
        off.length > 0 && h("button", { type: "button", className: "sc-rest", "aria-expanded": showOff, onClick: () => setShowOff(!showOff) }, showOff ? "收起" : `已停用 ${off.length} 条`),
        showOff && off.length > 0 && h("div", { className: "sc-list" }, off.map((r) => h(
          "div",
          { key: r.id, className: "sc-rule sc-rule-off" },
          h(
            "div",
            { className: "sc-rule-head" },
            h("div", { className: "sc-rule-title" }, r.rule),
            h("button", { type: "button", className: "sc-btn sc-btn-sm", onClick: run(() => api("rule/status", { cardId: card.id, ruleId: r.id, status: "active" })) }, "恢复")
          ),
          h("p", { className: "sc-source" }, r.status === "superseded" ? `已被替代：${detail.rules.find((x) => x.id === r.superseded_by)?.rule ?? r.superseded_by}` : "已删除")
        )))
      ),
      h(
        "section",
        { className: "sc-section" },
        h("h2", null, "范文", detail.samples.length > 0 && h("span", { className: "sc-count" }, detail.samples.length)),
        detail.samples.length === 0 ? h("p", { className: "sc-empty" }, "还没有范文。导入你写过的文字，会显示在这里") : h("div", { className: "sc-list" }, samples.map((s) => {
          const snippet = sampleSnippet(s);
          return h(
            "div",
            { key: s.id, className: "sc-item", ...peek.on(s.text, `共 ${s.text.length} 字`) },
            h(
              "div",
              { className: "sc-item-body" },
              h("div", { className: "sc-cand-title" }, h("span", { className: "sc-item-name" }, sampleTitle(s)), h("span", { className: "sc-tag" }, sampleWhere(s))),
              snippet !== "" && h("span", { className: "sc-text sc-clamp" }, snippet)
            ),
            h(
              "div",
              { className: "sc-quiet" },
              h(IconBtn, { label: "移除", onClick: run(() => api("sample/remove", { cardId: card.id, sampleId: s.id })) }, icon("IconTrashOutlineRegular", TrashIcon))
            )
          );
        })),
        hidden > 0 && h("button", { type: "button", className: "sc-rest", "aria-expanded": showSamples, onClick: () => setShowSamples(!showSamples) }, showSamples ? "收起" : `展开其余 ${hidden} 篇`)
      ),
      peek.node
    ),
    mode === "create" && h(CardDialog, { key: "create", card: null, onClose: () => setMode(null), onSaved: async (id) => {
      await refresh();
      setCurrent(id);
      setMode(null);
    } }),
    mode === "edit" && h(CardDialog, { key: `edit-${card.id}`, card, onClose: () => setMode(null), onSaved: async () => {
      await refresh();
      setMode(null);
    } }),
    mode === "delete" && h(Dialog, {
      title: `删除「${card.name}」？`,
      description: "删除后，其中的写法和范文将一并移除。",
      onClose: () => setMode(null),
      footer: h(
        "div",
        { className: "sc-dialog-actions" },
        h("button", { type: "button", className: "sc-btn", "data-modal-autofocus": true, onClick: () => setMode(null) }, "取消"),
        h("button", { type: "button", className: "sc-btn sc-btn-danger", onClick: run(async () => {
          await api("card/delete", { cardId: card.id });
          setMode(null);
          setCurrent(null);
        }) }, "确认删除")
      )
    }),
    notice !== null && h(Notice, { text: notice.text, ok: notice.ok, onDone: () => setNotice(null) })
  ));
}
function apply(ctx) {
  const safely = (label, fn) => {
    try {
      fn();
    } catch (error) {
      console.error(`[style-card] ${label} 注册失败`, error);
    }
  };
  safely("样式", () => ctx.effect(() => {
    const style = document.createElement("style");
    style.dataset.styleCard = "";
    style.textContent = style_default;
    document.head.appendChild(style);
    return () => style.remove();
  }));
  const cards = createStore({ cards: [], detail: {}, root: "", error: null, loaded: false, version: "" });
  const refresh = async () => {
    try {
      const data = await api("state");
      cards.set({ cards: data.cards, detail: data.detail, root: data.root ?? "", error: null, loaded: true, version: data.version ?? "" });
    } catch (e) {
      cards.set({ error: e.message });
    }
  };
  const editors = /* @__PURE__ */ new Map();
  const editorFor = (sessionId) => {
    let store = editors.get(sessionId);
    if (store === void 0) {
      store = createStore({ editing: null, result: null, surface: "modal", visible: false });
      editors.set(sessionId, store);
    }
    return store;
  };
  let panel = null;
  const sessionSeen = /* @__PURE__ */ new Map();
  const knownReplies = /* @__PURE__ */ new Set();
  let commentSeq = 0;
  const editorActions = (sessionId) => {
    const store = editorFor(sessionId);
    const edit = (patch) => store.set((s) => ({ editing: s.editing && { ...s.editing, ...typeof patch === "function" ? patch(s.editing) : patch } }));
    const learnFrom = async (payload, copied) => {
      const marked = markChanges(payload.draft, payload.final);
      store.set({ result: { status: "working", copied, candidates: [], sentences: marked.removed.length + marked.added.length } });
      try {
        const data = await api("learn", payload);
        const unchanged = payload.final.trim() === payload.draft.trim() && payload.comments.length === 0;
        store.set({ result: unchanged && !copied ? null : { status: "done", copied, cardId: data.cardId, candidates: data.candidates, summary: data.summary, unchanged } });
        void refresh();
      } catch (e) {
        store.set({ result: { status: "error", copied, error: e.message, candidates: [], payload } });
      }
    };
    return {
      setText: (text) => edit({ text, error: null }),
      pickDraft: (index) => edit((e) => ({ index, draft: e.drafts[index], text: e.drafts[index], comments: [], applied: [], undo: null, error: null })),
      addComment: (comment) => edit((e) => ({ comments: [...e.comments, { id: `c${++commentSeq}`, ...comment }], error: null })),
      removeComment: (id) => edit((e) => ({ comments: e.comments.filter((c) => c.id !== id) })),
      restore: () => edit((e) => ({ text: e.draft, comments: [], applied: [], undo: null, error: null })),
      // 按批注修改：把稿子和批注交给模型，在原地改。改完能撤销。
      revise: async () => {
        const before = store.getSnapshot().editing;
        if (!before || before.comments.length === 0 || before.revising) return;
        edit({ revising: true, error: null });
        try {
          const { text } = await api("revise", { sessionId, text: before.text, comments: before.comments });
          edit((cur) => cur.messageId !== before.messageId || cur.index !== before.index ? { revising: false } : { text, comments: [], applied: [...before.applied, ...before.comments], undo: { text: before.text, comments: before.comments, applied: before.applied }, revising: false });
        } catch (e) {
          edit({ revising: false, error: e.message });
        }
      },
      undoRevise: () => edit((e) => e.undo ? { text: e.undo.text, comments: e.undo.comments, applied: e.undo.applied, undo: null } : {}),
      // 这一批写法处理完了（加入了几条，其余忽略）。
      resolved: ({ accepted }) => {
        store.set((s) => s.result === null ? {} : { result: { ...s.result, candidates: [], added: accepted, unchanged: true } });
        void refresh();
      },
      retryLearn: () => {
        const last = store.getSnapshot().result;
        if (last?.payload) void learnFrom(last.payload, last.copied);
      },
      retryCopy: async () => {
        const s = store.getSnapshot();
        if (s.editing === null || !await copyText(s.editing.text)) return;
        store.set({ editing: s.surface === "panel" ? { ...s.editing, copyFailed: false, done: true } : null });
      },
      commit: async () => {
        const s = store.getSnapshot();
        const editing = s.editing;
        if (editing === null || editing.copyFailed || editing.revising) return;
        const copied = await copyText(editing.text);
        store.set({ editing: !copied ? { ...editing, copyFailed: true } : s.surface === "panel" ? { ...editing, done: true } : null, result: { status: "working", copied, candidates: [] } });
        const comments = [...editing.applied, ...editing.comments].map(({ quote, note }) => ({ quote, note }));
        await learnFrom({ sessionId, messageId: editing.messageId, draft: editing.draft, final: editing.text, comments }, copied);
      }
    };
  };
  const overlayInject = (sessionId) => {
    const store = editorFor(sessionId);
    return {
      hooks: { editor: store, cards },
      markSeen: () => {
        if (!sessionSeen.has(sessionId)) sessionSeen.set(sessionId, Date.now());
      },
      // 关掉弹窗不丢稿：再点同一条回复的「改稿」，接着改。
      close: () => store.set({ visible: false, surface: "closed" }),
      dismissResult: () => store.set({ result: null }),
      ...editorActions(sessionId)
    };
  };
  const entryInject = (sessionId) => ({
    /**
     * 是不是刚写完的回复。每条回复只问一次；翻出来的旧回复不算。
     * 优先看这一轮结束的时间；拿不到时间时，看它是不是在会话打开之后过了一阵才出现的。
     */
    isFresh: (messageId, endedAt) => {
      const key = `${sessionId}:${messageId}`;
      if (knownReplies.has(key)) return false;
      knownReplies.add(key);
      const ended = endedAt == null ? NaN : new Date(endedAt).getTime();
      if (Number.isFinite(ended)) return Date.now() - ended < 6e4;
      const seen = sessionSeen.get(sessionId);
      return seen !== void 0 && Date.now() - seen > 4e3;
    },
    /** 打开改稿。auto 是模型刚写完时自动打开：只开在右侧面板里，手上有没改完的稿就不打扰。 */
    openEditor: ({ messageId, reply, auto = false }) => {
      const store = editorFor(sessionId);
      const current = store.getSnapshot().editing;
      const dirty = current !== null && current.done !== true && (current.text !== current.draft || current.comments.length > 0 || current.applied.length > 0);
      if (auto && (panel === null || dirty)) return;
      if (current === null || current.messageId !== messageId || current.done === true) {
        const drafts = extractDrafts(reply);
        if (drafts.length === 0) return;
        const index = drafts.reduce((best, d, i) => d.length > drafts[best].length ? i : best, 0);
        store.set({
          editing: { messageId, drafts, index, draft: drafts[index], text: drafts[index], comments: [], applied: [], undo: null, revising: false, copyFailed: false, error: null, done: false },
          result: null
        });
        if (!auto) {
          api("edit/last", { sessionId, messageId }).then((last) => {
            if (typeof last?.final !== "string") return;
            store.set((s) => {
              const e = s.editing;
              if (e === null || e.messageId !== messageId || e.done === true || e.text !== e.draft) return {};
              const at = e.drafts.indexOf(last.draft);
              return at === -1 ? {} : { editing: { ...e, index: at, draft: e.drafts[at], text: last.final } };
            });
          }).catch(() => {
          });
        }
      }
      let surface = "modal";
      if (panel !== null) {
        try {
          panel.open(sessionId, messageId);
          surface = "panel";
        } catch (error) {
          console.error("[style-card] 右侧面板打不开，改用弹窗", error);
        }
      }
      store.set({ surface, visible: true });
      if (!auto) api("event", { type: "edit_open", sessionId }).catch(() => {
      });
    }
  });
  safely("改稿图标按钮", () => ctx.slots.inject("conversation.chat.assistant-actions", () => ctx.slots.register({
    name: "conversation.chat.assistant-actions",
    id: "style-card-edit",
    order: 20,
    inject: entryInject
  }, EditAction)));
  safely("改稿文字按钮", () => ctx.slots.inject("conversation.chat.turnTail", () => ctx.slots.register({
    name: "conversation.chat.turnTail",
    id: "style-card-edit",
    order: 20,
    inject: entryInject
  }, TailEdit)));
  safely("编辑框", () => ctx.slots.inject("conversation.input.overlay", () => ctx.slots.register({
    name: "conversation.input.overlay",
    id: "style-card-editor",
    order: 30,
    inject: overlayInject
  }, Overlay)));
  safely("右侧改稿面板", () => {
    if (typeof ctx.inject !== "function") return;
    ctx.inject(["sidebarRight", "sidebarRightTabs"], (host) => {
      const address = (sessionId, messageId) => `dsh-resource://${TAB_KIND}/${encodeURIComponent(sessionId)}/${encodeURIComponent(messageId)}`;
      safely("右侧改稿面板类型", () => host.effect(() => host.sidebarRightTabs.register({
        id: TAB_ID,
        kind: TAB_KIND,
        patterns: [`dsh-resource://${TAB_KIND}/**`],
        title: () => tr("改稿")
      })));
      safely("右侧改稿面板正文", () => host.slots.inject("sidebar.right.pane.tab", () => host.slots.register({
        name: "sidebar.right.pane.tab",
        key: TAB_ID,
        inject: (sessionId) => {
          const store = editorFor(sessionId);
          return {
            hooks: { editor: store, cards },
            ...editorActions(sessionId),
            // 关掉这一页。稿已经复制完的，连同结果一起收掉；没改完的留着，再点「改稿」接着改。
            dropTab: (tabId) => {
              try {
                host.sidebarRight.close(tabId);
              } catch {
              }
            },
            closeTab: (tabId) => {
              const editing = store.getSnapshot().editing;
              if (editing === null || editing.done === true) store.set({ editing: null, result: null });
              try {
                host.sidebarRight.close(tabId);
              } catch {
              }
            }
          };
        }
      }, DraftTab)));
      panel = {
        open: (sessionId, messageId) => host.sidebarRight.openResource(address(sessionId, messageId))
      };
      host.effect(() => () => {
        panel = null;
      });
    });
  });
  safely("切卡入口", () => ctx.slots.inject("conversation.input.left", () => ctx.slots.register({
    name: "conversation.input.left",
    id: "style-card-chip",
    order: 60,
    inject: () => ({ hooks: { cards }, refresh })
  }, CardChip)));
  safely("风格卡页面", () => ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: PAGE_ID,
    inject: () => ({ hooks: { cards }, refresh })
  }, CardsPage)));
  safely("侧栏入口", () => ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
    name: "sidebar.panellist",
    id: PAGE_ID,
    order: 55,
    label: tr("语言风格卡")
  }, CardIcon)));
}

    return module.exports;
  },
});
