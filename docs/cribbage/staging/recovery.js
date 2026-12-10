"use strict";

const recoveryParams = new URLSearchParams(location.hash.slice(1));
if (location.hash || location.search) history.replaceState(null, "", location.pathname);
window.addEventListener("hashchange", () => {
  if (location.hash) location.reload();
});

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
    if (params.toString()) result.textContent = requestNewLink;
    return;
  }

  let accessToken = "";
  let pageClosed = false;
  form.hidden = false;
  result.textContent = "Choose a new password for your staging account.";

  function discardRecovery() {
    token = "";
    accessToken = "";
    form.reset();
    form.hidden = true;
  }
  window.addEventListener("pagehide", () => {
    pageClosed = true;
    discardRecovery();
  });

  async function authRequest(path, method, body) {
    const controller = new AbortController();
    const deadline = setTimeout(() => controller.abort(), 15000);
    try {
      const response = await fetch(authUrl + path, {
        method,
        headers: {
          apikey: publishableKey,
          "Content-Type": "application/json",
          ...(accessToken ? { Authorization: "Bearer " + accessToken } : {}),
        },
        body: JSON.stringify(body),
        signal: controller.signal,
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        redirect: "error",
      });
      return { status: response.status, ok: response.ok, data: await response.json().catch(() => null) };
    } finally {
      clearTimeout(deadline);
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled || pageClosed) return;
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
        if (pageClosed) return;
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
        accessToken = typeof verified.data?.access_token === "string" ? verified.data.access_token : "";
        token = "";
        if (!accessToken) {
          discardRecovery();
          result.textContent = requestNewLink;
          return;
        }
      }
      const updated = await authRequest("/user", "PUT", { password: nextPassword });
      if (pageClosed) return;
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
