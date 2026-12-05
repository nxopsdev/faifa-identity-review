(function () {
  "use strict";

  const stage = document.querySelector(".stage");
  const status = document.querySelector("#print-status");
  const fields = [...document.querySelectorAll("[data-field]")];
  const original = fields.map(field => field.textContent);
  const invalid = new Set();

  function readField(field) {
    return field.hasAttribute("data-multiline") ? field.innerText : field.textContent;
  }

  function checkField(field) {
    const text = readField(field);
    const max = Number(field.dataset.max);
    const lines = Number(field.dataset.lines || 1);
    const tooLong = text.length > max || text.split("\n").length > lines;
    field.classList.toggle("over-limit", tooLong);
    if (tooLong) {
      invalid.add(field);
    } else {
      invalid.delete(field);
    }
    status.textContent = invalid.size
      ? "اختصر النص في الحقل المحدد حتى يبقى ضمن مساحة الطباعة."
      : "يمكن مراجعة معاينة الطباعة بعد اكتمال البيانات.";
  }

  function layoutFits() {
    const letter = stage.querySelector(".letter-content");
    if (letter) {
      return letter.offsetTop + letter.scrollHeight + 12 <= stage.querySelector(".letter-footer").offsetTop;
    }

    const cover = stage.querySelector(".partner-cover");
    if (cover) {
      const description = cover.querySelector(".partner-description");
      const content = stage.querySelector(".partner-content");
      return description.offsetTop + description.offsetHeight + 12 <= cover.clientHeight &&
        content.offsetTop + content.offsetHeight + 8 <= stage.querySelector(".partner-footer").offsetTop;
    }

    const back = stage.querySelector(".business-back");
    const last = back.querySelector(".contact:last-child");
    return last.offsetTop + last.offsetHeight + 22 <= back.clientHeight;
  }

  function fitPreview() {
    const sheet = stage.querySelector(".sheet");
    const width = sheet.offsetWidth;
    const available = stage.clientWidth - 36;
    stage.style.setProperty("--preview-scale", String(Math.min(1, available / width)));
  }

  fields.forEach(field => {
    field.addEventListener("input", () => checkField(field));
    if (!field.hasAttribute("data-multiline")) {
      field.addEventListener("keydown", event => {
        if (event.key === "Enter") {
          event.preventDefault();
        }
      });
      field.addEventListener("paste", event => {
        const text = event.clipboardData?.getData("text/plain");
        if (!text || !text.includes("\n")) {
          return;
        }
        event.preventDefault();
        document.execCommand("insertText", false, text.replace(/\s+/g, " "));
      });
    }
  });

  document.getElementById("print-proof").addEventListener("click", () => {
    fields.forEach(checkField);
    if (invalid.size) {
      invalid.values().next().value.focus();
      return;
    }
    if (!layoutFits()) {
      status.textContent = "اختصر النص حتى يبقى داخل مساحة التصميم وقبل التذييل.";
      return;
    }
    window.print();
  });
  document.getElementById("reset-example").addEventListener("click", () => {
    fields.forEach((field, index) => {
      field.textContent = original[index];
      checkField(field);
    });
    status.textContent = "تمت استعادة نص المثال.";
  });
  document.getElementById("guides").addEventListener("change", event => {
    stage.classList.toggle("show-guides", event.target.checked);
  });

  fitPreview();
  new ResizeObserver(fitPreview).observe(stage);
}());
