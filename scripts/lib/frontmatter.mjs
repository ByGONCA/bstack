import { parseYaml } from "./yaml-lite.mjs";

export const STANDARD_FRONTMATTER_FIELDS = new Set([
  "name",
  "description",
  "license",
  "compatibility",
  "metadata",
  "allowed-tools",
]);

export function parseFrontmatter(markdown) {
  const normalized = markdown.replace(/^\uFEFF/, "");
  const match = normalized.match(/^---\r?\n(?:([\s\S]*?)\r?\n)?---(?:\r?\n|$)([\s\S]*)$/);
  if (!match) {
    return { hasFrontmatter: false, data: null, body: normalized, error: "Missing or unclosed YAML frontmatter delimiters (---)." };
  }
  try {
    const data = match[1] ? parseYaml(match[1]) : {};
    return { hasFrontmatter: true, data, body: match[2], error: null };
  } catch (err) {
    return { hasFrontmatter: true, data: null, body: match[2], error: `Invalid YAML frontmatter: ${err.message}` };
  }
}

export function validateSkillFrontmatter(data, expectedDirName, { allowPlaceholder = false } = {}) {
  const errors = [];
  const warnings = [];

  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return { errors: ["Frontmatter must be a YAML mapping."], warnings };
  }

  // Required: name
  if (typeof data.name !== "string" || data.name.trim() === "") {
    errors.push("Missing required frontmatter field: name.");
  } else {
    const name = data.name;
    if (name.length > 64) {
      errors.push(`Skill name exceeds 64 characters: "${name}".`);
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name)) {
      errors.push(`Skill name must use lowercase letters, digits, and single hyphens without leading/trailing hyphens: "${name}".`);
    }
    if (!allowPlaceholder && expectedDirName && name !== expectedDirName) {
      errors.push(`Frontmatter name "${name}" does not match folder name "${expectedDirName}".`);
    }
  }

  // Required: description
  if (typeof data.description !== "string" || data.description.trim() === "") {
    errors.push("Missing required frontmatter field: description.");
  } else if (data.description.length > 1024) {
    errors.push(`Skill description exceeds 1024 characters (${data.description.length}).`);
  }

  // Optional: compatibility
  if (data.compatibility !== undefined) {
    if (typeof data.compatibility !== "string" || data.compatibility.length > 500) {
      errors.push("Field 'compatibility' must be a string of at most 500 characters.");
    }
  }

  // Optional: license
  if (data.license !== undefined && typeof data.license !== "string") {
    errors.push("Field 'license' must be a string.");
  }

  // Optional: metadata (string-to-string map per Agent Skills spec)
  if (data.metadata !== undefined) {
    if (typeof data.metadata !== "object" || data.metadata === null || Array.isArray(data.metadata)) {
      errors.push("Field 'metadata' must be a string-to-string key-value mapping.");
    } else {
      for (const [k, v] of Object.entries(data.metadata)) {
        if (typeof v !== "string") {
          errors.push(`Field 'metadata.${k}' must be a string value (quote numbers/booleans).`);
        }
      }
    }
  }

  // Optional experimental: allowed-tools
  if (data["allowed-tools"] !== undefined) {
    if (typeof data["allowed-tools"] !== "string") {
      errors.push("Field 'allowed-tools' must be a space-separated string.");
    } else {
      warnings.push("Uses experimental field 'allowed-tools'; verify target platform support.");
    }
  }

  // Non-standard keys
  for (const key of Object.keys(data)) {
    if (!STANDARD_FRONTMATTER_FIELDS.has(key)) {
      warnings.push(`Non-standard frontmatter field '${key}'; canonical skills should avoid proprietary fields.`);
    }
  }

  return { errors, warnings };
}
