// Copyright (C) 2026 Tatsukini
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Tatsukini_N//S_Addon_Manager — NEON//SCOPE 的插件管理器本体。
// 用 context.addons 管理已安装插件，用 registerSettingsPanel 把界面挂进设置页。

const STYLE = `
.am-head { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.am-head span { flex: 1 1 auto; font: 8px var(--mono, monospace); letter-spacing: .1em; color: #7e6a77; }
.am-row { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 5px;
  background: rgba(255,255,255,.025); font-size: 10px; color: #cbb9c4; margin-bottom: 4px; }
.am-row-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.am-row-api { opacity: .55; margin-left: 6px; }
.am-row-name em { font-style: normal; font: 8px var(--mono, monospace); color: #7e6a77; margin-left: 6px; }
.am-row-meta { flex: 0 0 auto; font: 8px var(--mono, monospace); color: #6f5b68; max-width: 180px;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.am-row.disabled .am-row-name { opacity: .5; }
.am-install { display: flex; gap: 6px; margin-top: 10px; flex-wrap: wrap; }
.am-input { flex: 1 1 180px; min-width: 120px; height: 26px; padding: 0 8px; font-size: 10px;
  background: rgba(255,255,255,.04); color: #e9dbe4; border: 1px solid rgba(255,255,255,.12); border-radius: 4px; }
.am-hint { margin: 8px 0 0; font-size: 9px; line-height: 1.6; color: #6f5b68; }
`;

let api = null;

function el(tag, attrs = {}, text = '') {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (key === 'class') node.className = value;
    else node.setAttribute(key, value);
  }
  if (text) node.textContent = text;
  return node;
}

function render(env) {
  const container = env.container;
  container.innerHTML = '';
  const style = document.createElement('style');
  style.textContent = STYLE;
  container.appendChild(style);

  const addons = env.addons || api;
  if (!addons || typeof addons.list !== 'function') {
    container.appendChild(el('p', { class: 'am-hint' }, '这个 NEON//SCOPE 版本没有提供 addons 接口，管理器无法工作。'));
    return;
  }

  let plugins = [];
  try {
    plugins = addons.list() || [];
  } catch (err) {
    container.appendChild(el('p', { class: 'am-hint' }, `读取插件列表失败：${err.message}`));
    return;
  }

  const head = el('div', { class: 'am-head' });
  head.appendChild(el('span', {}, `已安装 ${plugins.length} 个插件`));
  const refresh = el('button', { type: 'button', class: 'mini-action' }, '刷新');
  refresh.addEventListener('click', () => env.refresh());
  head.appendChild(refresh);
  container.appendChild(head);

  if (!plugins.length) {
    container.appendChild(el('p', { class: 'am-hint' }, '还没有安装任何插件。在下面填仓库名或包名就能装。'));
  }

  for (const plugin of plugins) {
    const row = el('div', { class: `am-row${plugin.enabled ? '' : ' disabled'}` });
    const name = el('span', { class: 'am-row-name' }, plugin.name || plugin.id);
    name.appendChild(el('em', {}, `v${plugin.version || '0.0.0'}${plugin.enabled ? '' : ' · 已停用'}`));
    // 显示插件声明的 API 版本：宿主 API 升级后，低版本插件可能需要更新
    if (plugin.apiVersion) name.appendChild(el('em', { class: 'am-row-api' }, `API v${plugin.apiVersion}`));
    row.appendChild(name);
    row.appendChild(el('span', { class: 'am-row-meta' }, String(plugin.source || '').replace(/^https?:\/\/(www\.)?github\.com\//, '')));

    if (plugin.id === env.pluginId) {
      container.appendChild(row);
      continue;
    }
    const toggle = el('button', { type: 'button', class: 'mini-action' }, plugin.enabled ? '停用' : '启用');
    toggle.addEventListener('click', async () => {
      toggle.setAttribute('disabled', 'disabled');
      try {
        const ok = plugin.enabled ? await addons.disable(plugin.id) : await addons.enable(plugin.id);
        env.toast(ok ? `已${plugin.enabled ? '停用' : '启用'} ${plugin.name || plugin.id}` : '操作没有生效', ok ? 'success' : 'error');
      } catch (err) {
        env.toast(`操作失败：${err.message}`, 'error');
      }
      env.refresh();
    });
    row.appendChild(toggle);

    const remove = el('button', { type: 'button', class: 'mini-action' }, '卸载');
    remove.addEventListener('click', async () => {
      const ok = await (env.confirm
        ? env.confirm(`卸载插件「${plugin.name || plugin.id}」？它的模块与本机设置会一并清除。`, { confirmText: '卸载' })
        : Promise.resolve(window.confirm(`卸载「${plugin.name || plugin.id}」？`)));
      if (!ok) return;
      remove.setAttribute('disabled', 'disabled');
      try {
        const done = await addons.remove(plugin.id);
        env.toast(done ? `已卸载 ${plugin.name || plugin.id}` : '卸载失败', done ? 'success' : 'error');
      } catch (err) {
        env.toast(`卸载失败：${err.message}`, 'error');
      }
      env.refresh();
    });
    row.appendChild(remove);
    container.appendChild(row);
  }

  const installRow = el('div', { class: 'am-install' });
  const input = el('input', { class: 'am-input', type: 'text', placeholder: 'Tatsukini/Tatsukini-Neon-Text-Spectrum 或 npm 包名', spellcheck: 'false' });
  installRow.appendChild(input);
  const installBtn = el('button', { type: 'button', class: 'mini-action' }, '安装');
  installBtn.addEventListener('click', async () => {
    const raw = input.value.trim();
    if (!raw) {
      env.toast('先填仓库名或包名', 'error');
      return;
    }
    installBtn.setAttribute('disabled', 'disabled');
    const kind = raw.includes('/') && !raw.startsWith('@') ? 'github' : 'pnpm';
    try {
      const record = await addons.install(raw, kind);
      if (record?.lastError) throw Error(record.lastError);
      env.toast(record ? `已安装 ${record.name} v${record.version}` : '安装已取消', record ? 'success' : 'info');
      if (record) input.value = '';
    } catch (err) {
      env.toast(`安装失败：${err.message}`, 'error');
    }
    env.refresh();
  });
  installRow.appendChild(installBtn);
  container.appendChild(installRow);
  container.appendChild(el('p', { class: 'am-hint' },
    'GitHub 填 owner/repo（例如 Tatsukini/Tatsukini-Neon-Module-Groups）；PNPM 填包名。安装前会弹出权限确认。'));
}

export async function activate(context) {
  if (context.version?.channel !== 'canary' || context.apiVersion < 3 || !context.addons?.list)
    throw Error('需要 canary 频道的宿主 API 3 和管理器接口');
  api = context.addons;
  context.registerSettingsPanel({
    id: 'addon-manager',
    label: '插件管理器',
    mount(env) {
      render({ ...env, confirm: env.confirm });
    },
  });
}

export async function deactivate() {
  api = null;
}
