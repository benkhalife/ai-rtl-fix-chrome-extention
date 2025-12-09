let isEnabled = false;
const ORIGINAL_DIR_ATTR = 'data-original-direction';

/**
 * Applies a specific direction rule to a single HTML element.
 * It saves the element's original 'dir' attribute before changing it.
 * @param {Element} element The HTML element to modify.
 * @param {string} direction The direction to set ('rtl', 'ltr', 'auto').
 */
function applyDirection(element, direction) {
  if (!element.hasAttribute(ORIGINAL_DIR_ATTR)) {
    const originalDir = element.getAttribute('dir') || 'none';
    element.setAttribute(ORIGINAL_DIR_ATTR, originalDir);
  }
  element.setAttribute('dir', direction);
}

/**
 * Resets the direction for a single element by restoring its original state.
 * @param {Element} element The element to reset.
 */
function resetDirection(element) {
  if (!element.hasAttribute(ORIGINAL_DIR_ATTR)) return;

  const originalDir = element.getAttribute(ORIGINAL_DIR_ATTR);
  if (originalDir === 'none') {
    element.removeAttribute('dir');
  } else {
    element.setAttribute('dir', originalDir);
  }
  element.removeAttribute(ORIGINAL_DIR_ATTR);
}

/**
 * Applies all defined rules within a given node (document or a shadow root).
 * @param {Node} rootNode The node to search within.
 */
function applyRulesInNode(rootNode) {
  directionRules.forEach(rule => {
    rootNode.querySelectorAll(rule.selector).forEach(element => {
      applyDirection(element, rule.direction);
    });
  });
}

/**
 * Resets all rules within a given node (document or a shadow root).
 * @param {Node} rootNode The node to search within.
 */
function resetRulesInNode(rootNode) {
    // We can find all modified elements regardless of the rule
    rootNode.querySelectorAll(`[${ORIGINAL_DIR_ATTR}]`).forEach(resetDirection);
}

/**
 * Recursively traverses the DOM and all open shadow roots to apply or reset rules.
 * @param {Node} rootNode The starting node.
 * @param {Function} action The function to execute (either applyRulesInNode or resetRulesInNode).
 */
function traverseShadows(rootNode, action) {
  if (!rootNode) return;

  // 1. Perform action on the current root node
  action(rootNode);

  // 2. Find all elements in the current node and check for shadow roots
  const elements = rootNode.querySelectorAll('*');
  elements.forEach(element => {
    if (element.shadowRoot) {
      // 3. If a shadow root exists, recurse into it
      traverseShadows(element.shadowRoot, action);
    }
  });
}

/**
 * Applies all rules across the entire document, including shadow DOMs.
 */
function applyAllRules() {
  if (!isEnabled) return;
  traverseShadows(document.documentElement, applyRulesInNode);
}

/**
 * Resets all changes made by this script across the entire document.
 */
function resetAllRules() {
  traverseShadows(document.documentElement, resetRulesInNode);
}

/**
 * Sets up a MutationObserver to watch for new elements and new shadow roots.
 */
function observeDOMChanges() {
  const observer = new MutationObserver(mutations => {
    if (!isEnabled) return;
    
    for (const mutation of mutations) {
      if (mutation.type === 'childList') {
        for (const addedNode of mutation.addedNodes) {
          if (addedNode.nodeType === Node.ELEMENT_NODE) {
            // Apply rules to the new node and any shadow roots within it
            traverseShadows(addedNode, applyRulesInNode);
          }
        }
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
}

// --- Main Execution ---

// 1. Listen for messages from the popup.
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'toggleState') {
    const wasEnabled = isEnabled;
    isEnabled = message.isEnabled;

    if (isEnabled && !wasEnabled) {
      applyAllRules();
    } else if (!isEnabled && wasEnabled) {
      resetAllRules();
    }
    // Acknowledge the message was received.
    sendResponse({ status: "done" }); 
  }
  return true; // Indicates an asynchronous response.
});

// 2. Load the initial state from storage.
chrome.storage.sync.get(['isEnabled'], (data) => {
  isEnabled = data.isEnabled || false;
  
  // Wait for the document to be fully loaded before applying rules
  if (document.readyState === 'complete') {
    if (isEnabled) {
      applyAllRules();
    }
    observeDOMChanges();
  } else {
    window.addEventListener('load', () => {
      if (isEnabled) {
        applyAllRules();
      }
      observeDOMChanges();
    });
  }
});
