const form = document.getElementById("formulaire-demande");
const success = document.getElementById("message-succes");
const sendError = document.getElementById("message-envoi");

function setError(id, message) {
  const node = document.getElementById(id);
  if (!node) return;
  node.hidden = !message;
  node.textContent = message;
}

function required(value, label) {
  return value.trim() ? "" : `${label} est obligatoire.`;
}

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    success.hidden = true;
    sendError.hidden = true;

    const data = new FormData(form);
    const nom = String(data.get("nom") || "");
    const telephone = String(data.get("telephone") || "");
    const email = String(data.get("email") || "");
    const message = String(data.get("message") || "");

    const errors = {
      nom: required(nom, "Le nom"),
      telephone: required(telephone, "Le téléphone"),
      email: required(email, "L’e-mail"),
      message: required(message, "La demande"),
    };

    if (!errors.email && !email.includes("@")) {
      errors.email = "Indiquez une adresse e-mail valide.";
    }

    setError("erreur-nom", errors.nom);
    setError("erreur-telephone", errors.telephone);
    setError("erreur-email", errors.email);
    setError("erreur-message", errors.message);

    if (Object.values(errors).some(Boolean)) return;

    try {
      const response = await fetch("https://formsubmit.co/ajax/williams@evle-dev.fr", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          _subject: "EVLE-Création — Démo reprise — Demande",
          _template: "table",
          _captcha: "false",
          Demo: "Services Loire Nevers reprise",
          Nom: nom,
          Telephone: telephone,
          Email: email,
          Demande: message,
          _replyto: email,
        }),
      });
      const result = await response.json();
      const ok = result.success === true || result.success === "true";
      if (!response.ok || !ok) {
        throw new Error(result.message || "Le message n’a pas pu partir.");
      }
      form.reset();
      success.hidden = false;
    } catch (error) {
      sendError.hidden = false;
      sendError.textContent =
        error instanceof Error
          ? `${error.message} Vous pouvez aussi appeler le 07 46 19 64 09.`
          : "Le message n’a pas pu partir. Appelez le 07 46 19 64 09.";
    }
  });
}
