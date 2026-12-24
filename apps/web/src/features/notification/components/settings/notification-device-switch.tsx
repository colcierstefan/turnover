"use client";

import { useEffect, useState, useTransition } from "react";

import type { UserLanguage } from "@turnover/core/user/constants/user.constants";

import {
  deletePushSubscription,
  savePushSubscription,
} from "@/features/notification/actions/notification.actions";
import { MANAGER_TEXT } from "@/features/user/constants/manager-text.constants";

type DeviceState =
  | "CHECKING"
  | "INSTALL_HINT"
  | "UNSUPPORTED"
  | "BLOCKED"
  | "FAILED"
  | "ON"
  | "OFF";

export default function NotificationDeviceSwitch({
  language,
  vapidPublicKey,
}: Readonly<{ language: UserLanguage; vapidPublicKey: string }>) {
  const text = MANAGER_TEXT[language].settings;
  const [state, setState] = useState<DeviceState>("CHECKING");
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    getDeviceState().then(setState, () => setState("FAILED"));
  }, []);

  if (state === "CHECKING") return null;

  if (state === "INSTALL_HINT") {
    return (
      <div className="flex flex-col gap-2 rounded-2xl border border-accent-line bg-accent-tint p-4 text-sm text-foreground-soft">
        <p className="font-semibold text-accent-strong">
          {text.installHintTitle}
        </p>
        <ol className="list-decimal pl-5">
          {text.installHintSteps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    );
  }

  if (state === "UNSUPPORTED") {
    return (
      <p className="text-sm text-muted">{text.notificationsUnsupported}</p>
    );
  }

  const isOn = state === "ON";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
        <span className="flex flex-1 flex-col">
          <span id="notification-device-label" className="font-semibold">
            {text.notificationsLabel}
          </span>
          <span className="text-[13px] leading-[18px] text-muted">
            {text.notificationsDescription}
          </span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-labelledby="notification-device-label"
          disabled={isPending || state === "BLOCKED"}
          className="-my-2 flex h-11 w-14 shrink-0 items-center justify-center disabled:opacity-50"
          onClick={() =>
            startTransition(async () => {
              try {
                setState(isOn ? await turnOff() : await turnOn(vapidPublicKey));
              } catch {
                setState("FAILED");
              }
            })
          }
        >
          <span
            className={`relative h-7 w-12 rounded-full transition-colors ${isOn ? "bg-accent" : "bg-line-strong"}`}
          >
            <span
              className={`absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow transition-transform ${isOn ? "translate-x-5" : ""}`}
            />
          </span>
        </button>
      </div>
      {state === "BLOCKED" && (
        <p className="text-sm text-attention-text">
          {text.notificationsBlocked}
        </p>
      )}
      {state === "FAILED" && (
        <p className="text-sm text-emergency-text">
          {text.notificationsFailed}
        </p>
      )}
    </div>
  );
}

const getDeviceState = async (): Promise<DeviceState> => {
  if (isIos() && !isInstalled()) return "INSTALL_HINT";
  if (
    !("serviceWorker" in navigator) ||
    !("PushManager" in window) ||
    !("Notification" in window)
  ) {
    return "UNSUPPORTED";
  }
  if (Notification.permission === "denied") return "BLOCKED";
  const registration = await navigator.serviceWorker.register("/sw.js", {
    updateViaCache: "none",
  });
  return (await registration.pushManager.getSubscription()) ? "ON" : "OFF";
};

const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent);

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches;

const turnOn = async (vapidPublicKey: string): Promise<DeviceState> => {
  const permission = await Notification.requestPermission();
  if (permission === "denied") return "BLOCKED";
  if (permission !== "granted") return "OFF";
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: vapidPublicKey,
  });
  await savePushSubscription(subscription.toJSON());
  return "ON";
};

const turnOff = async (): Promise<DeviceState> => {
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.getSubscription();
  if (subscription) {
    await deletePushSubscription({ endpoint: subscription.endpoint });
    await subscription.unsubscribe();
  }
  return "OFF";
};
