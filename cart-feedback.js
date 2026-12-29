(() => {
  'use strict';
  let dismissTimer, hideTimer;
  window.HemKartFeedback = {
    show(message, { success = false } = {}) {
      const toast = document.getElementById('toast');
      if (!toast) return;
      clearTimeout(dismissTimer);
      clearTimeout(hideTimer);
      const popoverSupported = typeof toast.showPopover === 'function';
      const dialogs = document.querySelectorAll('dialog[open]');
      const container = dialogs[dialogs.length - 1] || document.body;
      if (toast.parentElement !== container) {
        if (popoverSupported && toast.matches(':popover-open')) toast.hidePopover();
        container.append(toast);
      }
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.setAttribute('aria-atomic', 'true');
      toast.classList.toggle('toast-success', success);
      const icon = document.createElement('span');
      icon.className = 'toast-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = success ? '✓' : '•';
      const text = document.createElement('span');
      text.className = 'toast-message';
      text.textContent = message;
      toast.replaceChildren(icon, text);
      if (popoverSupported) {
        toast.setAttribute('popover', 'manual');
        if (!toast.matches(':popover-open')) toast.showPopover();
      }
      // Apply the off-screen position before sliding into view.
      void toast.offsetWidth;
      toast.classList.add('visible');
      dismissTimer = setTimeout(() => {
        toast.classList.remove('visible');
        hideTimer = setTimeout(() => {
          if (popoverSupported && toast.matches(':popover-open')) toast.hidePopover();
        }, 240);
      }, 2800);
    }
  };
})();
