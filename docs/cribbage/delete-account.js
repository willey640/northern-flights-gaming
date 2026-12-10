"use strict";

const form = document.querySelector("#delete-account");
const result = document.querySelector("#result");
const submit = form.querySelector("button");
const email = document.querySelector("#email");
const password = document.querySelector("#password");
const confirmation = document.querySelector("#confirmation");
const endpoint = "https://wzwuhjpzexognkimwpzw.supabase.co/functions/v1/delete-cribbage-account";
// Public project key. The server authenticates the password independently.
const publicKey = "sb_publishable_qA_Bfr9ukCJY_dqLA9SAhg_UvRnApqN";

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  result.textContent = "Verifying your account…";
  const body = JSON.stringify({ email: email.value.trim(), password: password.value, confirmation: confirmation.value });
  password.value = "";
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { apikey: publicKey, "Content-Type": "application/json" },
      cache: "no-store",
      body,
    });
    const data = await response.json();
    if (response.ok && data.deleted === true) {
      email.value = "";
      confirmation.value = "";
      result.textContent = "Your online account was deleted.";
      for (const element of form.elements) element.disabled = true;
      return;
    }
    result.textContent = typeof data.error === "string" ? data.error : "Deletion could not be confirmed. Please try again.";
  } catch {
    result.textContent = "Deletion could not be confirmed. Please try again or contact Support.";
  }
  submit.disabled = false;
});
