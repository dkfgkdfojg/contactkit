export const PAGE_SCRIPT = `(function () {
  "use strict";
  var status = document.getElementById("copy-status");
  var timer = 0;
  var active = null;
  function announce(message) {
    if (status) status.textContent = message;
  }
  function reset(button) {
    if (!button) return;
    button.removeAttribute("data-copied");
    var label = button.getAttribute("data-label");
    if (label) button.setAttribute("aria-label", label);
  }
  function fallbackCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.className = "copy-trap";
    field.setAttribute("readonly", "");
    field.setAttribute("aria-hidden", "true");
    document.body.appendChild(field);
    field.select();
    var copied = false;
    try { copied = document.execCommand("copy"); } catch (error) { copied = false; }
    document.body.removeChild(field);
    return copied;
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function markCopied(button, value) {
    if (active && active !== button) reset(active);
    if (timer) window.clearTimeout(timer);
    active = button;
    button.setAttribute("data-copied", "true");
    button.setAttribute("aria-label", "Скопировано");
    announce("Скопировано: " + value);
    timer = window.setTimeout(function () {
      reset(button);
      active = null;
      announce("Готово");
    }, 1600);
  }
  document.addEventListener("click", function (event) {
    var target = event.target;
    var button = target && target.closest ? target.closest("[data-copy]") : null;
    if (!button) return;
    var value = button.getAttribute("data-copy") || "";
    if (!value) return;
    event.preventDefault();
    copyText(value).then(function (copied) {
      if (copied) markCopied(button, value);
      else announce("Не удалось скопировать");
    });
  });
})();`;
