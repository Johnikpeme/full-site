/* Dash Studios Interactive — delivers the site's pop-up forms (Get in touch,
   Join us, Become a partner, …) to the studio inbox by email.
   The forms were built for Webflow's hosted form handler, which this static
   site doesn't have, so submissions are intercepted here and sent through
   FormSubmit instead. The careers application form posts on its own (it
   carries file attachments) and is not handled by this script. */
(function () {
  var INBOX = "dashgamingstudios@gmail.com";
  var ENDPOINT = "https://formsubmit.co/ajax/" + INBOX;

  function show(el, on) { if (el) el.style.display = on ? "block" : "none"; }

  function handle(form, event) {
    event.preventDefault();
    event.stopImmediatePropagation(); // keep Webflow's own handler out of it

    var wrap = form.closest(".w-form");
    var done = wrap && wrap.querySelector(".w-form-done");
    var fail = wrap && wrap.querySelector(".w-form-fail");
    if (form.dataset.sending === "true") return;
    if (!form.checkValidity()) { form.reportValidity(); return; }

    var payload = {};
    new FormData(form).forEach(function (value, key) {
      if (typeof value === "string" && value.trim() !== "") payload[key] = value.trim();
    });
    if (payload["Email Address"] && !payload.email) payload.email = payload["Email Address"]; // reply-to
    var formName = form.getAttribute("name") || form.getAttribute("aria-label") || "Website form";
    payload._subject = "Website: " + formName + " — " + (payload["Full Name"] || "new message");
    payload._template = "table";
    payload._captcha = "false";
    payload.Page = document.title;

    form.dataset.sending = "true";
    form.style.opacity = "0.6";
    show(fail, false);

    fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) { return res.json().then(function (data) { return { ok: res.ok, data: data }; }); })
      .then(function (r) {
        var success = r.ok && String(r.data && r.data.success) === "true";
        if (!success) throw new Error((r.data && r.data.message) || "Send failed");
        form.reset();
        show(form, false);
        show(done, true);
        if (done) done.focus();
      })
      .catch(function (err) {
        console.warn("Form delivery failed:", err && err.message);
        show(fail, true);
      })
      .then(function () {
        form.dataset.sending = "false";
        form.style.opacity = "";
      });
  }

  // Capture phase on the document, so this runs before Webflow's delegated listener
  document.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || form.tagName !== "FORM") return;
    if (form.hasAttribute("data-apply-form")) return;          // careers application posts natively
    if (!form.closest(".w-form")) return;
    if (!form.querySelector("input:not([type=hidden]), textarea")) return; // Webflow's empty helper form
    handle(form, event);
  }, true);
})();
