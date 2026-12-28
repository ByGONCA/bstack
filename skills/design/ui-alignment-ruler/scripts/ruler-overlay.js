/**
 * ui-alignment-ruler — Zero-dependency DOM geometry audit & optional X-Ray overlay.
 *
 * Inject from this skill's directory via Playwright / Chrome DevTools evaluate_script
 * (do NOT commit this file into target app repos).
 *
 * Usage:
 *   const report = window.__bstackRulerAudit({
 *     tolerancePx: 1,
 *     showOverlay: false, // true draws temporary Figma-style guides
 *     centerSelectors: ['[data-ruler-center]', '.modal'],
 *     seamSelectors: ['body > header', 'aside > header', '[data-ruler-seam]'],
 *     edgeGroupSelectors: ['[data-ruler-row]'],
 *     gapGroupSelectors: ['[data-ruler-gaps]'],
 *     iconTextSelectors: ['nav a', 'header button', '[data-ruler-icon-text]']
 *   });
 *   window.__bstackRulerClear();
 */
(function () {
  const OVERLAY_ID = '__bstack_ruler_overlay__';

  function round(n) {
    return Math.round(n * 100) / 100;
  }

  function isVisible(el) {
    if (!el || !(el instanceof Element)) return false;
    let cur = el;
    while (cur && cur instanceof Element) {
      const style = window.getComputedStyle(cur);
      if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) {
        return false;
      }
      cur = cur.parentElement;
    }
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function measuringParent(el) {
    let p = el.parentElement;
    while (p && p instanceof Element && window.getComputedStyle(p).display === 'contents') {
      p = p.parentElement;
    }
    return p && isVisible(p) ? p : null;
  }

  function describe(el) {
    const tag = el.tagName.toLowerCase();
    const id = el.id ? `#${el.id}` : '';
    const rawClass = (el.getAttribute && el.getAttribute('class')) || '';
    const cls = rawClass.trim()
      ? '.' + rawClass.trim().split(/\s+/).slice(0, 2).join('.')
      : '';
    return `${tag}${id}${cls}`;
  }

  function ensureOverlay() {
    let root = document.getElementById(OVERLAY_ID);
    if (root) root.remove();
    root = document.createElement('div');
    root.id = OVERLAY_ID;
    root.setAttribute('aria-hidden', 'true');
    Object.assign(root.style, {
      position: 'fixed',
      inset: '0',
      pointerEvents: 'none',
      zIndex: '2147483647',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      fontSize: '10px'
    });
    document.body.appendChild(root);
    return root;
  }

  function createDrawer(overlay) {
    const usedH = [];
    const usedV = [];
    function nextOffset(list, pos) {
      let count = 0;
      for (const p of list) {
        if (Math.abs(p - pos) < 16) count++;
      }
      list.push(pos);
      return count;
    }
    return function drawLine(orientation, pos, color, label) {
      const line = document.createElement('div');
      Object.assign(line.style, { position: 'fixed', background: color, opacity: '0.85' });
      if (orientation === 'h') {
        Object.assign(line.style, { left: '0', right: '0', top: `${pos}px`, height: '1px' });
      } else {
        Object.assign(line.style, { top: '0', bottom: '0', left: `${pos}px`, width: '1px' });
      }
      overlay.appendChild(line);

      if (label) {
        const stack = orientation === 'h' ? nextOffset(usedH, pos) : nextOffset(usedV, pos);
        const tag = document.createElement('span');
        tag.textContent = label;
        Object.assign(tag.style, {
          position: 'fixed',
          background: color,
          color: '#fff',
          padding: '1px 4px',
          borderRadius: '2px',
          top: orientation === 'h' ? `${Math.max(0, pos - 14)}px` : `${4 + stack * 16}px`,
          left: orientation === 'h' ? `${4 + stack * 120}px` : `${Math.max(0, pos + 4)}px`
        });
        overlay.appendChild(tag);
      }
    };
  }

  function clearOverlay() {
    const root = document.getElementById(OVERLAY_ID);
    if (root) root.remove();
  }

  function audit(options = {}) {
    const tolerance = typeof options.tolerancePx === 'number' ? options.tolerancePx : 1;
    const showOverlay = Boolean(options.showOverlay);
    const centerSelectors = options.centerSelectors || ['[data-ruler-center]', '.modal'];
    const seamSelectors = options.seamSelectors || ['body > header', 'aside > header', 'main > header', '[data-ruler-seam]'];
    const edgeGroupSelectors = options.edgeGroupSelectors || ['[data-ruler-row]'];
    const gapGroupSelectors = options.gapGroupSelectors || ['[data-ruler-gaps]'];
    const iconTextSelectors = options.iconTextSelectors || ['nav a', 'header button', '[data-ruler-icon-text]'];

    const fontsLoaded = !(document.fonts && document.fonts.status !== 'loaded');
    const warnings = [];
    if (!fontsLoaded) {
      warnings.push('document.fonts.status is not "loaded"; wait for document.fonts.ready before trusting baselines.');
    }

    const deviations = [];
    const overlay = showOverlay ? ensureOverlay() : null;
    const drawLine = overlay ? createDrawer(overlay) : null;
    if (!showOverlay) clearOverlay();

    const safeQueryAll = (selector) => {
      try {
        return Array.from(document.querySelectorAll(selector));
      } catch (err) {
        warnings.push(`Invalid CSS selector ignored (${selector}): ${err.message}`);
        return [];
      }
    };

    // 1. Centering check (element vs measuring parent; both X and Y by default)
    // Use data-ruler-center="y" or "x" to restrict to a single axis.
    const seen = new Set();
    for (const selector of centerSelectors) {
      safeQueryAll(selector).forEach((el) => {
        if (seen.has(el) || !isVisible(el)) return;
        const parent = measuringParent(el);
        if (!parent) return;
        seen.add(el);

        const mode = (el.getAttribute('data-ruler-center') || 'both').toLowerCase();
        const checkX = mode !== 'y';
        const checkY = mode !== 'x';
        const r = el.getBoundingClientRect();
        const pr = parent.getBoundingClientRect();
        const dx = round((r.left + r.width / 2) - (pr.left + pr.width / 2));
        const dy = round((r.top + r.height / 2) - (pr.top + pr.height / 2));

        if (checkY && Math.abs(dy) > tolerance) {
          deviations.push({ element: describe(el), check: 'center-vs-parent', axis: 'Y', deltaPx: dy, parent: describe(parent) });
          if (drawLine) {
            drawLine('h', pr.top + pr.height / 2, '#0ea5e9', `parent Y ${round(pr.top + pr.height / 2)}px`);
            drawLine('h', r.top + r.height / 2, '#ef4444', `${describe(el)} ${dy > 0 ? '+' : ''}${dy}px`);
          }
        }
        if (checkX && Math.abs(dx) > tolerance) {
          deviations.push({ element: describe(el), check: 'center-vs-parent', axis: 'X', deltaPx: dx, parent: describe(parent) });
          if (drawLine) {
            drawLine('v', pr.left + pr.width / 2, '#0ea5e9', 'parent X');
            drawLine('v', r.left + r.width / 2, '#ef4444', `${describe(el)} ${dx > 0 ? '+' : ''}${dx}px`);
          }
        }
      });
    }

    // 2. Seam check (matching bottom edges across top-level shell bands)
    const seamNodes = [];
    for (const selector of seamSelectors) {
      safeQueryAll(selector).forEach((el) => {
        if (isVisible(el) && !seamNodes.includes(el)) seamNodes.push(el);
      });
    }
    if (seamNodes.length >= 2) {
      const ref = seamNodes[0];
      const refBottom = ref.getBoundingClientRect().bottom;
      if (drawLine) drawLine('h', refBottom, '#22c55e', `seam ${round(refBottom)}px`);
      for (let i = 1; i < seamNodes.length; i++) {
        const node = seamNodes[i];
        const delta = round(node.getBoundingClientRect().bottom - refBottom);
        if (Math.abs(delta) > tolerance) {
          deviations.push({ element: describe(node), check: 'seam-bottom-match', axis: 'Y', deltaPx: delta, parent: describe(ref) });
          if (drawLine) drawLine('h', node.getBoundingClientRect().bottom, '#f97316', `${describe(node)} seam ${delta > 0 ? '+' : ''}${delta}px`);
        }
      }
    }

    // 3. Shared top-edge alignment across sibling items in a row
    for (const selector of edgeGroupSelectors) {
      safeQueryAll(selector).forEach((group) => {
        const kids = Array.from(group.children).filter(isVisible);
        if (kids.length < 2) return;
        const refTop = kids[0].getBoundingClientRect().top;
        for (let i = 1; i < kids.length; i++) {
          const delta = round(kids[i].getBoundingClientRect().top - refTop);
          if (Math.abs(delta) > tolerance) {
            deviations.push({ element: describe(kids[i]), check: 'shared-top-edge', axis: 'Y', deltaPx: delta, parent: describe(group) });
          }
        }
      });
    }

    // 4. Equal horizontal/vertical spacing rhythm between consecutive siblings
    for (const selector of gapGroupSelectors) {
      safeQueryAll(selector).forEach((group) => {
        const kids = Array.from(group.children).filter(isVisible);
        if (kids.length < 3) return;
        const horizontal = kids[1].getBoundingClientRect().left >= kids[0].getBoundingClientRect().right - 1;
        // Skip wrapped multi-row/multi-column containers to avoid false-positive rhythm deviations
        let wrapped = false;
        for (let i = 1; i < kids.length; i++) {
          const prev = kids[i - 1].getBoundingClientRect();
          const cur = kids[i].getBoundingClientRect();
          if (horizontal && cur.left < prev.right - 1) { wrapped = true; break; }
          if (!horizontal && cur.top < prev.bottom - 1) { wrapped = true; break; }
        }
        if (wrapped) return;
        const gaps = [];
        for (let i = 1; i < kids.length; i++) {
          const prev = kids[i - 1].getBoundingClientRect();
          const cur = kids[i].getBoundingClientRect();
          gaps.push(round(horizontal ? cur.left - prev.right : cur.top - prev.bottom));
        }
        const refGap = gaps[0];
        for (let i = 1; i < gaps.length; i++) {
          const delta = round(gaps[i] - refGap);
          if (Math.abs(delta) > tolerance) {
            deviations.push({
              element: `${describe(kids[i])}..${describe(kids[i + 1])}`,
              check: 'spacing-rhythm',
              axis: horizontal ? 'X' : 'Y',
              deltaPx: delta,
              parent: describe(group)
            });
          }
        }
      });
    }

    // 5. Icon + text vertical center alignment (supports both wrapped labels and direct text nodes)
    for (const selector of iconTextSelectors) {
      safeQueryAll(selector).forEach((el) => {
        if (!isVisible(el)) return;
        const icon = el.querySelector('svg, img');
        if (!icon || !isVisible(icon)) return;
        let labelRect = null;
        let labelDesc = null;
        const label = el.querySelector('span, p, label');
        if (label && isVisible(label)) {
          labelRect = label.getBoundingClientRect();
          labelDesc = describe(label);
        } else {
          const textNode = Array.from(el.childNodes).find(
            (n) => n.nodeType === Node.TEXT_NODE && n.textContent && n.textContent.trim().length > 0
          );
          if (textNode && typeof document.createRange === 'function') {
            const range = document.createRange();
            range.selectNodeContents(textNode);
            const r = range.getBoundingClientRect();
            if (r.width > 0 && r.height > 0) {
              labelRect = r;
              labelDesc = `#text("${textNode.textContent.trim().slice(0, 20)}")`;
            }
          }
        }
        if (!labelRect) return;
        const ir = icon.getBoundingClientRect();
        const delta = round((ir.top + ir.height / 2) - (labelRect.top + labelRect.height / 2));
        if (Math.abs(delta) > tolerance) {
          deviations.push({ element: `${describe(icon)} vs ${labelDesc}`, check: 'icon-text-center', axis: 'Y', deltaPx: delta, parent: describe(el) });
        }
      });
    }

    return {
      tolerancePx: tolerance,
      fontsLoaded,
      overlayActive: showOverlay,
      motionGate: deviations.length === 0 ? 'PASS' : 'BLOCKED',
      deviationCount: deviations.length,
      warnings,
      deviations
    };
  }

  window.__bstackRulerAudit = audit;
  window.__bstackRulerClear = clearOverlay;
})();
