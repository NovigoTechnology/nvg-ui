/**
 * Whether the desk's icon sprite defines `icon-{name}`. A `<use>` pointing at a missing symbol
 * renders nothing and raises no error, so callers check first and fall back to the initials.
 * @param {string} [name] - Icon name without the `icon-` prefix.
 * @returns {boolean}
 */
export const hasSpriteIcon = name =>
  Boolean(name) && Boolean(document.getElementById(`icon-${name}`));

/**
 * Uppercase initials of the first two words of a label.
 * @param {string} [label]
 * @returns {string}
 */
export const initialsOf = label =>
  (label || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word.charAt(0).toUpperCase())
    .join('') || '?';
