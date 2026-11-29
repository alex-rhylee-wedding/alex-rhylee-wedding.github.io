// =========================================================
// RSVP form
//
// Paste a Google Apps Script Web App URL here to receive RSVPs
// in a Google Sheet (see README → "Connect the RSVP form").
// While this is blank, the form will NOT accept RSVPs: guests see a
// "not open yet" note instead of a false confirmation.
// =========================================================
const RSVP_ENDPOINT = "";

const rsvpForm = document.getElementById("rsvp-form");
const rsvpStatus = document.getElementById("rsvp-status");
const rsvpThanks = document.getElementById("rsvp-thanks");
const rsvpThanksMsg = document.getElementById("rsvp-thanks-msg");
const attendingSelect = rsvpForm.elements.attending;
const ifAttending = document.getElementById("rsvp-if-attending");

// Drink + dietary questions only matter for guests who are coming.
function syncAttending() {
  ifAttending.hidden = attendingSelect.value === "No";
}
attendingSelect.addEventListener("change", syncAttending);
syncAttending();

// "Other" drink: show a text box and require it while it's showing.
const drinkSelect = rsvpForm.elements.drink;
const drinkOther = document.getElementById("rsvp-drink-other");
const drinkOtherInput = rsvpForm.elements.drink_other;
function syncDrinkOther() {
  const show = drinkSelect.value === "Other" && attendingSelect.value !== "No";
  drinkOther.hidden = !show;
  drinkOtherInput.required = show;
}
drinkSelect.addEventListener("change", syncDrinkOther);
attendingSelect.addEventListener("change", syncDrinkOther);
syncDrinkOther();

function showStatus(text) {
  rsvpStatus.textContent = text;
  rsvpStatus.hidden = !text;
}

rsvpForm.addEventListener("submit", (e) => {
  e.preventDefault();
  // Use the browser's own messages for the required fields
  // (name, attending, and the dress-code checkbox).
  if (!rsvpForm.checkValidity()) {
    rsvpForm.reportValidity();
    return;
  }
  if (!RSVP_ENDPOINT) {
    console.warn("RSVP_ENDPOINT is not set — this RSVP was not saved.");
    showStatus("Online RSVPs aren't open just yet. Please check back soon!");
    return;
  }

  const data = new FormData(rsvpForm);
  if (data.get("attending") === "No") {
    data.delete("drink"); data.delete("dietary");
  } else if (data.get("drink") === "Other") {
    data.set("drink", "Other: " + String(data.get("drink_other")).trim());
  }
  data.delete("drink_other");
  const btn = rsvpForm.querySelector('button[type="submit"]');
  btn.disabled = true;
  btn.textContent = "Sending…";

  // Apps Script doesn't send CORS headers, so the browser can't read the
  // response — the row is still written. "no-cors" keeps the console quiet.
  fetch(RSVP_ENDPOINT, { method: "POST", body: data, mode: "no-cors" })
    .then(() => {
      const first = String(data.get("name")).trim().split(/\s+/)[0];
      rsvpThanksMsg.textContent = data.get("attending") === "Yes"
        ? `We can't wait to celebrate with you, ${first}.`
        : `We'll miss you, ${first} — thank you for letting us know.`;
      rsvpForm.hidden = true;
      rsvpThanks.hidden = false;
    })
    .catch(() => {
      btn.disabled = false;
      btn.textContent = "Send RSVP";
      showStatus("Something went wrong sending your RSVP. Please try again.");
    });
});
