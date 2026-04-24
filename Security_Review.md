# Security & Code Architecture Review: Munshin Extension

**Date:** April 2026
**Reviewers:** Expert Code Reviewer, Security Auditor, Vibe Auditor

---

## Executive Summary

The Munshin Chrome Extension is built on a modern, robust stack (Next.js 15, React 19, Manifest V3). The architecture uses a clear separation of concerns, isolating Chrome APIs behind a mockable wrapper (`lib/chrome.ts`) which enables excellent local developer experience. 

Overall, the codebase is clean, well-architected, and safe for production use. However, there are a few edge cases related to **Browser Resource Exhaustion** and **Silent Failures** that should be addressed before a wide public release.

**Production Readiness Score:** `82/100` (Production-viable with targeted fixes. Known risks are bounded.)

---

## 🛡️ Security Audit Findings

### 1. [MEDIUM] Unvalidated Redirect in Interceptor
**Location:** `app/interceptor/page.tsx` (Lines ~66-73)
**Problem:** The interceptor page reads the `blocked` query parameter from the URL and, when the session ends, redirects the user directly to that URL using `window.location.replace()`. While XSS is mitigated because the code forces `https://` if `http` is absent, an attacker with access to the extension context could craft a URL that redirects the user to an arbitrary malicious domain (Open Redirect).
**Fix:** Validate the `blockedDomain` against the known list of blocked sites before redirecting, or pass an internal ID rather than the raw URL.

### 2. [LOW] Unauthenticated Internal Messaging
**Location:** `public/background.js` (Lines ~96-129)
**Problem:** `chrome.runtime.onMessage.addListener` processes incoming messages like `startSession` and `endSessionEarly` without verifying the `sender`. While `manifest.json` does not expose `externally_connectable` (meaning standard web pages cannot send messages to this background script), any compromised content script or other extension pages could maliciously trigger session state changes.
**Fix:** Add a check for `sender.id === chrome.runtime.id` to ensure messages are strictly internal.

### 3. [LOW] Plaintext Storage of Browsing History
**Location:** `public/background.js` (Lines ~136-143)
**Problem:** When a session starts, `tabsToSave` (including URLs and page titles) are stored in `chrome.storage.local`. While Chrome's local storage is sandboxed, if a user's machine is compromised or if another extension gains storage read access, this reveals browsing history.
**Fix:** This is generally accepted risk for tab managers, but documenting this in the privacy policy is highly recommended.

---

## 🏗️ Code Quality & Robustness (Vibe Audit)

### 1. [HIGH] Browser Resource Exhaustion on Tab Restore
**Location:** `public/background.js` (Lines ~55-59 & ~118-123)
**Problem:** When a session ends or is aborted, the extension loops through `savedTabs` and calls `chrome.tabs.create()` for every single tab simultaneously. If a user had 100+ tabs open, this will "tab bomb" the browser, causing massive memory spikes, CPU thrashing, and potentially crashing Chrome.
**Fix:** Implement chunking or use Chrome's tab discarding API. Create tabs in a `discarded: true` state (suspended) so they don't consume memory until the user clicks on them.
```javascript
// Recommended Fix:
for (const tab of savedTabs) {
  if (tab.url) {
    chrome.tabs.create({ url: tab.url, active: false }, (newTab) => {
      chrome.tabs.discard(newTab.id); // Suspend immediately
    });
  }
}
```

### 2. [MEDIUM] Silent Failure on Tab Removal
**Location:** `public/background.js` (Lines ~151-154)
**Problem:** `chrome.tabs.remove(tabIdsToClose)` is called without a `try/catch` block. If a tab was closed manually by the user in the split second before this runs, or if a tab is unclosable, the API will throw an error. This unhandled promise rejection could halt the execution of `startSession()`.
**Fix:** Wrap the removal in a try/catch block.

### 3. [MEDIUM] Hardcoded Blocking Rules
**Location:** `public/background.js` (Lines ~157-167)
**Problem:** The extension hardcodes exactly 9 distracting sites. This limits the scalability and usefulness of the application for users with different distraction profiles.
**Fix:** Move the blocklist to `chrome.storage.local` and allow users to manage their own distracting sites via the Settings menu.

### 4. [LOW] Active Tab Toast Edge Cases
**Location:** `public/background.js` (Lines ~66-82)
**Problem:** The `completeSession` logic queries all active tabs to send the `showCompletionToast` message. However, Chrome prevents content scripts from running on `chrome://` URLs, Chrome Web Store pages, and internal settings. If the user's active tab is one of these, the promise will reject. You are already catching the error globally, but individual messages might fail silently.
**Fix:** The current `catch` block on `chrome.tabs.sendMessage` is actually an excellent mitigation. The implementation here is solid, just ensure `tab.url` validation remains strict.

---

## 📈 Refactoring Priorities (Action Plan)

1. **[P1 - Blocker] Safe Tab Restoration:** Modify `restoreTabs` and `completeSession` to create tabs in a discarded state to prevent browser crashes for power users. *(Effort: Small)*
2. **[P2 - High] Add Try/Catch to Tab Removal:** Prevent race conditions from breaking the `startSession` flow. *(Effort: Small)*
3. **[P3 - Medium] Strict Message Sender Verification:** Ensure `sender.id === chrome.runtime.id` in `background.js` message listeners to prevent local spoofing. *(Effort: Small)*
4. **[P4 - Medium] Validate Interceptor Redirects:** Prevent Open Redirects by checking the target against known blocked domains before firing `window.location.replace()`. *(Effort: Small)*
5. **[P5 - Feature] Dynamic Blocklists:** Refactor the DeclarativeNetRequest logic to pull from user settings rather than the hardcoded array. *(Effort: Medium)*

---
**Review Summary:**
The codebase exhibits a very high standard of modern React/Next.js development applied to Chrome Extensions. The use of shadow DOM in the content script to isolate CSS, combined with the abstract `chromeApi` wrapper for local development, are excellent architectural choices. Addressing the tab restoration resource drain will make this extension production-ready.
