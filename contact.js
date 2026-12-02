/* ==========================================================================
   Contact Page Form Validation & Feedback
   ========================================================================== */

(function () {
  document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("contactForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      form.classList.add("was-validated");

      if (!form.checkValidity()) {
        window.BlogApp.showToast("Please complete all required fields.", "warning");
        return;
      }

      const name = document.getElementById("contactName").value.trim();
      const alertEl = document.getElementById("contactSuccessAlert");
      if (alertEl) {
        alertEl.classList.remove("d-none");
        alertEl.querySelector("span").textContent = `Thanks, ${name}! Your message has been received by our editorial team.`;
      }

      form.reset();
      form.classList.remove("was-validated");
      window.BlogApp.showToast("Message sent successfully!", "success");
    });
  });
})();
