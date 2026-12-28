// Minimal zero-dependency YAML subset parser for Bstack config and frontmatter.
//
// Supported:
// - Top-level and nested key: value mappings (space indentation; tabs rejected)
// - Lists of scalars or mappings (`- item`, `- key: value`, bare `-` with nested block)
// - Quoted strings ("..." with \" \\ \n escapes, and '...' with '' escape)
// - Multiline block scalars: literal (`|`, `|-`) and folded (`>`, `>-`) preserving # and blank lines
// - Booleans, integers/floats, null/~, empty [] and {}
// - Full-line and inline comments (# ...) outside quotes
// - Explicit errors on duplicate keys, prototype keys (__proto__/constructor/prototype), tab indentation, or malformed lines
//
// Unsupported (by design — keep config and frontmatter simple):
// - YAML anchors/aliases (&, *), tags (!!), multi-document streams (---), flow collections with items ([a, b], {a: 1})

const FORBIDDEN_KEYS = new Set(["__proto__", "constructor", "prototype"]);

function stripInlineComment(raw) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "\\" && inDouble) {
      i++;
      continue;
    }
    if (ch === "'" && !inDouble) {
      if (inSingle && raw[i + 1] === "'") {
        i++;
        continue;
      }
      inSingle = !inSingle;
    } else if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
    } else if (ch === "#" && !inSingle && !inDouble && (i === 0 || /\s/.test(raw[i - 1]))) {
      return raw.slice(0, i).trimEnd();
    }
  }
  return raw;
}

function parseDoubleQuoted(val) {
  let out = "";
  let closedAt = -1;
  for (let i = 1; i < val.length; i++) {
    const ch = val[i];
    if (ch === "\\") {
      if (i + 1 >= val.length) {
        throw new Error(`Unterminated quoted string: ${val}`);
      }
      const next = val[++i];
      if (next === '"') out += '"';
      else if (next === "\\") out += "\\";
      else if (next === "n") out += "\n";
      else if (next === "t") out += "\t";
      else if (next === "r") out += "\r";
      else out += next;
    } else if (ch === '"') {
      closedAt = i;
      break;
    } else {
      out += ch;
    }
  }
  if (closedAt === -1) {
    throw new Error(`Unterminated quoted string: ${val}`);
  }
  if (closedAt !== val.length - 1) {
    throw new Error(`Unexpected trailing characters after quoted string: ${val}`);
  }
  return out;
}

function parseSingleQuoted(val) {
  let out = "";
  let closedAt = -1;
  for (let i = 1; i < val.length; i++) {
    if (val[i] === "'") {
      if (val[i + 1] === "'") {
        out += "'";
        i++;
      } else {
        closedAt = i;
        break;
      }
    } else {
      out += val[i];
    }
  }
  if (closedAt === -1) {
    throw new Error(`Unterminated quoted string: ${val}`);
  }
  if (closedAt !== val.length - 1) {
    throw new Error(`Unexpected trailing characters after quoted string: ${val}`);
  }
  return out;
}

function parseScalar(raw) {
  const val = raw.trim();
  if (val === "" || val === "null" || val === "~") return null;
  if (val === "true") return true;
  if (val === "false") return false;
  if (val === "[]") return [];
  if (val === "{}") return {};
  if (val.startsWith('"')) {
    return parseDoubleQuoted(val);
  }
  if (val.startsWith("'")) {
    return parseSingleQuoted(val);
  }
  if (/^-?\d+$/.test(val)) return Number.parseInt(val, 10);
  if (/^-?\d+\.\d+$/.test(val)) return Number.parseFloat(val);
  if (/^[\[{&*!]/.test(val)) {
    throw new Error(`Unsupported YAML syntax in scalar value: ${val}`);
  }
  if (/^[|>][+\-0-9]*$/.test(val)) {
    throw new Error(`Unsupported YAML block scalar indicator: ${val}`);
  }
  return val;
}

function parseKeyValue(content) {
  if (content.startsWith('"') || content.startsWith("'")) return null;
  const idx = content.indexOf(":");
  if (idx === -1) return null;
  const key = content.slice(0, idx).trim();
  if (!key || /\s/.test(key)) return null;
  if (FORBIDDEN_KEYS.has(key)) {
    throw new Error(`Forbidden YAML key "${key}".`);
  }
  const afterColon = content.slice(idx + 1);
  if (afterColon.length > 0 && !/^\s/.test(afterColon)) {
    return null;
  }
  return { key, rest: afterColon.trim() };
}

function isBlockIndicator(rest) {
  return rest === "|" || rest === "|-" || rest === ">" || rest === ">-";
}

function isListLine(trimmed) {
  return trimmed === "-" || trimmed.startsWith("- ");
}

export function parseYaml(text) {
  const rawLines = text.replace(/^\uFEFF/, "").split(/\r?\n/);
  const lines = rawLines.map((raw, i) => {
    const leading = raw.match(/^[ \t]*/)[0];
    return { lineNo: i + 1, raw, leading, indent: leading.length };
  });

  let pos = 0;

  function skipIgnored() {
    while (pos < lines.length) {
      const l = lines[pos];
      if (l.leading.includes("\t")) {
        throw new Error(`Tabs are not allowed for YAML indentation (line ${l.lineNo}).`);
      }
      const stripped = stripInlineComment(l.raw).trim();
      if (stripped.length === 0 || stripped.startsWith("#")) {
        pos++;
        continue;
      }
      break;
    }
  }

  function peek() {
    skipIgnored();
    if (pos >= lines.length) return null;
    const l = lines[pos];
    const stripped = stripInlineComment(l.raw).trim();
    return { lineNo: l.lineNo, indent: l.indent, raw: l.raw, trimmed: stripped };
  }

  function parseBlockScalar(parentIndent, indicator) {
    const folded = indicator.startsWith(">");
    const stripTrailing = indicator.endsWith("-");
    const contentLines = [];
    let baseIndent = null;

    while (pos < lines.length) {
      const next = lines[pos];
      if (next.raw.trim() === "") {
        contentLines.push("");
        pos++;
        continue;
      }
      if (next.leading.includes("\t")) {
        throw new Error(`Tabs are not allowed for YAML indentation (line ${next.lineNo}).`);
      }
      if (next.indent <= parentIndent) break;
      if (baseIndent === null) baseIndent = next.indent;
      const sliceAt = Math.min(baseIndent, next.raw.length);
      contentLines.push(next.raw.slice(sliceAt).trimEnd());
      pos++;
    }

    // Drop trailing blank lines before joining
    while (contentLines.length > 0 && contentLines[contentLines.length - 1] === "") {
      contentLines.pop();
    }
    if (contentLines.length === 0) return "";
    let joined;
    if (folded) {
      const parts = [];
      let pendingNewlines = 0;
      for (const line of contentLines) {
        if (line === "") {
          pendingNewlines++;
        } else {
          if (parts.length > 0) {
            parts.push(pendingNewlines > 0 ? "\n".repeat(pendingNewlines + 1) : " ");
          }
          parts.push(line.trim());
          pendingNewlines = 0;
        }
      }
      joined = parts.join("");
    } else {
      joined = contentLines.join("\n");
    }
    return stripTrailing ? joined : `${joined}\n`;
  }

  function parseBlock(minIndent) {
    const next = peek();
    if (!next) return {};
    if (isListLine(next.trimmed)) return parseList(minIndent);
    return parseMap(minIndent);
  }

  function parseList(expectedIndent) {
    const arr = [];
    while (true) {
      const line = peek();
      if (!line || line.indent < expectedIndent) break;
      if (line.indent > expectedIndent) {
        throw new Error(`Unexpected indentation at line ${line.lineNo}: ${line.trimmed}`);
      }
      if (!isListLine(line.trimmed)) break;

      const afterDash = line.trimmed === "-" ? "" : line.trimmed.slice(2).trim();
      const valueIndent = expectedIndent + 2;
      pos++;

      if (afterDash === "") {
        const next = peek();
        if (next && next.indent > expectedIndent) arr.push(parseBlock(next.indent));
        else arr.push(null);
        continue;
      }

      const kv = parseKeyValue(afterDash);
      if (kv) {
        const obj = {};
        if (isBlockIndicator(kv.rest)) {
          obj[kv.key] = parseBlockScalar(valueIndent, kv.rest);
        } else if (kv.rest === "") {
          const next = peek();
          if (next && next.indent > expectedIndent) obj[kv.key] = parseBlock(next.indent);
          else obj[kv.key] = null;
        } else {
          obj[kv.key] = parseScalar(kv.rest);
        }
        const next = peek();
        if (next && next.indent > expectedIndent && !isListLine(next.trimmed)) {
          const nested = parseMap(next.indent);
          for (const [k, v] of Object.entries(nested)) {
            if (Object.prototype.hasOwnProperty.call(obj, k)) {
              throw new Error(`Duplicate YAML key "${k}" near line ${line.lineNo}.`);
            }
            obj[k] = v;
          }
        }
        arr.push(obj);
      } else {
        arr.push(parseScalar(afterDash));
      }
    }
    return arr;
  }

  function parseMap(expectedIndent) {
    const obj = {};
    while (true) {
      const line = peek();
      if (!line || line.indent < expectedIndent) break;
      if (line.indent > expectedIndent) {
        throw new Error(`Unexpected indentation at line ${line.lineNo}: ${line.trimmed}`);
      }
      if (isListLine(line.trimmed)) break;

      const kv = parseKeyValue(line.trimmed);
      if (!kv) {
        throw new Error(`Invalid YAML mapping at line ${line.lineNo}: ${line.trimmed}`);
      }
      if (Object.prototype.hasOwnProperty.call(obj, kv.key)) {
        throw new Error(`Duplicate YAML key "${kv.key}" at line ${line.lineNo}.`);
      }
      pos++;

      if (isBlockIndicator(kv.rest)) {
        obj[kv.key] = parseBlockScalar(expectedIndent, kv.rest);
      } else if (kv.rest === "") {
        const next = peek();
        if (next && next.indent > expectedIndent) obj[kv.key] = parseBlock(next.indent);
        else obj[kv.key] = null;
      } else {
        obj[kv.key] = parseScalar(kv.rest);
      }
    }
    return obj;
  }

  const first = peek();
  if (!first) return {};
  const result = parseBlock(first.indent);
  const trailing = peek();
  if (trailing) {
    throw new Error(`Unexpected trailing YAML content at line ${trailing.lineNo}: ${trailing.trimmed}`);
  }
  return result;
}
