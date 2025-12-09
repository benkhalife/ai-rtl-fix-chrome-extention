// --- Edit Your Rules Here ---
// This list defines which elements get which text direction.
// Each rule is an object with two properties:
//  - 'selector': A CSS selector (e.g., 'p', '.my-class', '#main-content').
//  - 'direction': The direction to apply ('rtl', 'ltr', or 'auto').

const directionRules = [
  // Example: Make all paragraph elements Right-to-Left.
  { "selector": "p", "direction": "rtl" },
  { "selector": "ol", "direction": "rtl" },
  { "selector": "h1", "direction": "auto" },
  { "selector": "h2", "direction": "auto" },
  { "selector": "h3", "direction": "auto" },

  // Example: Make all code blocks and preformatted text Left-to-Right.
  { "selector": "code, pre", "direction": "ltr" }
  
  // Add more rules below:
  // { "selector": ".article-body", "direction": "rtl" },
];
