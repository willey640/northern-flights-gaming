"use strict";

const recoveryParams = new URLSearchParams(location.hash.slice(1));
if (location.hash || location.search) history.replaceState(null, "", location.pathname);

const recoveryForm = document.querySelector("#recovery-form");
if (recoveryForm) {
  startStagingRecovery(recoveryForm, recoveryParams);
  recoveryParams.delete("token_hash");
}

function startStagingRecovery(form, params) {
  const authUrl = "https://phaclmabwukliebayjzo.supabase.co/auth/v1";
  const publishableKey = "sb_publishable_dmOIAxrnd1xTt3au-hNZRg_z75tEWrP";
  const result = document.querySelector("#result");
  const password = form.querySelector("#new-password");
  const confirmation = form.querySelector("#confirm-password");
  const submit = form.querySelector("button");
  const requestNewLink = "This link is invalid, expired, or already used. Choose Forgot Password in the staging build for a new link.";

  let token = params.get("token_hash");
  if (params.getAll("token_hash").length !== 1 || params.getAll("type").length !== 1 ||
      params.get("type") !== "recovery" || !/^[a-zA-Z0-9_-]{20,128}$/.test(token ?? "")) {
    if (params.size) result.textContent = requestNewLink;
    return;
  }

  let accessToken = "";
  form.hidden = false;
  result.textContent = "Choose a new password for your staging account.";

  function discardRecovery() {
    token = "";
    accessToken = "";
    form.reset();
    form.hidden = true;
  }

  function authRequest(path, method, body) {
    return fetch(authUrl + path, {
      method,
      headers: {
        apikey: publishableKey,
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: "Bearer " + accessToken } : {}),
      },
      body: JSON.stringify(body),
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
    });
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    const nextPassword = password.value;
    if (nextPassword !== confirmation.value) {
      result.textContent = "The passwords do not match.";
      confirmation.focus();
      return;
    }
    if (nextPassword.length < 8 || new TextEncoder().encode(nextPassword).length > 72) {
      result.textContent = "Use at least 8 characters and no more than 72 bytes.";
      password.focus();
      return;
    }
    submit.disabled = true;
    result.textContent = "Updating your staging password…";
    try {
      if (!accessToken) {
        const verified = await authRequest("/verify", "POST", { token_hash: token, type: "recovery" });
        if (verified.status === 429) {
          result.textContent = "Too many attempts. Wait a moment and try again.";
          return;
        }
        if (verified.status >= 500) throw new Error("Auth unavailable");
        if (!verified.ok) {
          discardRecovery();
          result.textContent = requestNewLink;
          return;
        }
        const session = await verified.json();
        accessToken = typeof session.access_token === "string" ? session.access_token : "";
        token = "";
        if (!accessToken) {
          discardRecovery();
          result.textContent = requestNewLink;
          return;
        }
      }
      const updated = await authRequest("/user", "PUT", { password: nextPassword });
      if (updated.ok) {
        discardRecovery();
        result.textContent = "Password updated. Return to the staging build and sign in with your new password.";
      } else if (updated.status === 401 || updated.status === 403) {
        discardRecovery();
        result.textContent = requestNewLink;
      } else if (updated.status === 429) {
        result.textContent = "Too many attempts. Wait a moment and try again.";
      } else if (updated.status >= 500) {
        throw new Error("Auth unavailable");
      } else {
        password.value = "";
        confirmation.value = "";
        result.textContent = "Choose a different, stronger password and try again.";
      }
    } catch {
      result.textContent = "The password update could not be confirmed. Check your connection and try again.";
    } finally {
      submit.disabled = false;
    }
  });
}
