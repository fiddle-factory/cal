import * as React from "react";
import { useEffect, useState } from "react";

import { Shader } from "@calcom/ui/components/shader";

/**
 * Story-only styling layer for the Booking Confirmation page.
 * Each tunable value is held in state and only emitted as a CSS override once
 * it differs from the page's current look, so the defaults render unchanged.
 * The app source is not touched.
 */

const SCOPE = "[data-bc-style-scope]";
const CARD = `${SCOPE} [role="dialog"][aria-labelledby="modal-headline"]`;
const BADGE = `${CARD} div.rounded-full.h-12`;
const HEADING = `${SCOPE} #modal-headline`;
const DETAILS = `${CARD} div.grid.grid-cols-3`;
const LINKS_ROW = `${CARD} div.text-center:has([data-testid="reschedule-link"], [data-testid="cancel"])`;
const LINKS = `${LINKS_ROW} [data-testid="reschedule-link"], ${LINKS_ROW} [data-testid="cancel"]`;
const CAL_ROW = `${CARD} div.flex-row.justify-center:has(a.h-10.w-10)`;
const CAL_BUTTONS = `${CAL_ROW} a.h-10.w-10`;

type Decl = [property: string, value: string, changed: boolean];

function rule(selector: string, decls: Decl[]) {
  const body = decls
    .filter(([, , changed]) => changed)
    .map(([property, value]) => `${property}: ${value};`)
    .join(" ");
  return body ? `${selector} { ${body} }` : "";
}

export function BookingConfirmationStyleControls({ children }: { children: React.ReactNode }) {
  // Page background
  const [pageBgColor, setPageBgColor] = useState("#ffffff");
  const [pageTopSpacing, setPageTopSpacing] = useState(0);

  // Background shader: motion & texture
  const [shaderSpeed, setShaderSpeed] = useState(1);
  const [shaderNoiseScale, setShaderNoiseScale] = useState(1.6);
  const [shaderDistortion, setShaderDistortion] = useState(2);
  const [shaderGrain, setShaderGrain] = useState(0.06);
  const [shaderPaused, setShaderPaused] = useState(false);

  // Background shader: colour & tone
  const [shaderColor1, setShaderColor1] = useState("#0b1033");
  const [shaderColor2, setShaderColor2] = useState("#4f46e5");
  const [shaderColor3, setShaderColor3] = useState("#f9a8d4");
  const [shaderBrightness, setShaderBrightness] = useState(1);
  const [shaderContrast, setShaderContrast] = useState(1);

  // Card container
  const [cardBgColor, setCardBgColor] = useState("#ffffff");
  const [cardBorderColor, setCardBorderColor] = useState("#e5e7eb");
  const [cardBorderWidth, setCardBorderWidth] = useState(1);
  const [cardRadius, setCardRadius] = useState(8);
  const [cardPaddingX, setCardPaddingX] = useState(32);
  const [cardPaddingY, setCardPaddingY] = useState(32);

  // Checkmark badge
  const [badgeBgColor, setBadgeBgColor] = useState("#e4fbed");
  const [badgeIconColor, setBadgeIconColor] = useState("#00a63e");
  const [badgeSize, setBadgeSize] = useState(48);
  const [badgeIconSize, setBadgeIconSize] = useState(20);
  const [badgeRadius, setBadgeRadius] = useState(24);
  const [badgeBorderWidth, setBadgeBorderWidth] = useState(0);
  const [badgeBorderColor, setBadgeBorderColor] = useState("#e5e7eb");

  // Heading
  const [headingFontSize, setHeadingFontSize] = useState(24);
  const [headingFontWeight, setHeadingFontWeight] = useState(600);
  const [headingColor, setHeadingColor] = useState("#070a0d");
  const [headingLineHeight, setHeadingLineHeight] = useState(24);
  const [headingSpacing, setHeadingSpacing] = useState(24);

  // Meeting details list
  const [labelFontSize, setLabelFontSize] = useState(16);
  const [labelFontWeight, setLabelFontWeight] = useState(500);
  const [labelColor, setLabelColor] = useState("#3c3e44");
  const [valueFontSize, setValueFontSize] = useState(16);
  const [valueFontWeight, setValueFontWeight] = useState(400);
  const [valueColor, setValueColor] = useState("#3c3e44");
  const [detailsDividerColor, setDetailsDividerColor] = useState("#e5e7eb");

  // Reschedule / cancel links
  const [linkFontSize, setLinkFontSize] = useState(16);
  const [linkFontWeight, setLinkFontWeight] = useState(400);
  const [linkColor, setLinkColor] = useState("#3c3e44");
  const [linkUnderline, setLinkUnderline] = useState(true);
  const [promptColor, setPromptColor] = useState("#070a0d");
  const [promptFontWeight, setPromptFontWeight] = useState(400);

  // Add-to-calendar icon buttons
  const [calButtonSize, setCalButtonSize] = useState(40);
  const [calButtonRadius, setCalButtonRadius] = useState(2);
  const [calButtonBorderWidth, setCalButtonBorderWidth] = useState(1);
  const [calButtonBorderColor, setCalButtonBorderColor] = useState("#e5e7eb");
  const [calButtonBgColor, setCalButtonBgColor] = useState("#ffffff");
  const [calIconColor, setCalIconColor] = useState("#3c3e44");
  const [calLabelColor, setCalLabelColor] = useState("#3c3e44");

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="BookingConfirmation-page"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.pageBgColor === "string") setPageBgColor(p.pageBgColor);
      if (typeof p.pageTopSpacing === "number") setPageTopSpacing(p.pageTopSpacing);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="BookingConfirmation-shader-motion"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.shaderSpeed === "number") setShaderSpeed(p.shaderSpeed);
      if (typeof p.shaderNoiseScale === "number") setShaderNoiseScale(p.shaderNoiseScale);
      if (typeof p.shaderDistortion === "number") setShaderDistortion(p.shaderDistortion);
      if (typeof p.shaderGrain === "number") setShaderGrain(p.shaderGrain);
      if (typeof p.shaderPaused === "boolean") setShaderPaused(p.shaderPaused);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="BookingConfirmation-shader-look"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.shaderColor1 === "string") setShaderColor1(p.shaderColor1);
      if (typeof p.shaderColor2 === "string") setShaderColor2(p.shaderColor2);
      if (typeof p.shaderColor3 === "string") setShaderColor3(p.shaderColor3);
      if (typeof p.shaderBrightness === "number") setShaderBrightness(p.shaderBrightness);
      if (typeof p.shaderContrast === "number") setShaderContrast(p.shaderContrast);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="BookingConfirmation-card"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.cardBgColor === "string") setCardBgColor(p.cardBgColor);
      if (typeof p.cardBorderColor === "string") setCardBorderColor(p.cardBorderColor);
      if (typeof p.cardBorderWidth === "number") setCardBorderWidth(p.cardBorderWidth);
      if (typeof p.cardRadius === "number") setCardRadius(p.cardRadius);
      if (typeof p.cardPaddingX === "number") setCardPaddingX(p.cardPaddingX);
      if (typeof p.cardPaddingY === "number") setCardPaddingY(p.cardPaddingY);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="BookingConfirmation-badge"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.badgeBgColor === "string") setBadgeBgColor(p.badgeBgColor);
      if (typeof p.badgeIconColor === "string") setBadgeIconColor(p.badgeIconColor);
      if (typeof p.badgeSize === "number") setBadgeSize(p.badgeSize);
      if (typeof p.badgeIconSize === "number") setBadgeIconSize(p.badgeIconSize);
      if (typeof p.badgeRadius === "number") setBadgeRadius(p.badgeRadius);
      if (typeof p.badgeBorderWidth === "number") setBadgeBorderWidth(p.badgeBorderWidth);
      if (typeof p.badgeBorderColor === "string") setBadgeBorderColor(p.badgeBorderColor);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="BookingConfirmation-heading"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.headingFontSize === "number") setHeadingFontSize(p.headingFontSize);
      if (typeof p.headingFontWeight === "number") setHeadingFontWeight(p.headingFontWeight);
      if (typeof p.headingFontWeight === "string") setHeadingFontWeight(Number(p.headingFontWeight));
      if (typeof p.headingColor === "string") setHeadingColor(p.headingColor);
      if (typeof p.headingLineHeight === "number") setHeadingLineHeight(p.headingLineHeight);
      if (typeof p.headingSpacing === "number") setHeadingSpacing(p.headingSpacing);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="BookingConfirmation-details"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.labelFontSize === "number") setLabelFontSize(p.labelFontSize);
      if (typeof p.labelFontWeight === "number") setLabelFontWeight(p.labelFontWeight);
      if (typeof p.labelFontWeight === "string") setLabelFontWeight(Number(p.labelFontWeight));
      if (typeof p.labelColor === "string") setLabelColor(p.labelColor);
      if (typeof p.valueFontSize === "number") setValueFontSize(p.valueFontSize);
      if (typeof p.valueFontWeight === "number") setValueFontWeight(p.valueFontWeight);
      if (typeof p.valueFontWeight === "string") setValueFontWeight(Number(p.valueFontWeight));
      if (typeof p.valueColor === "string") setValueColor(p.valueColor);
      if (typeof p.detailsDividerColor === "string") setDetailsDividerColor(p.detailsDividerColor);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="BookingConfirmation-links"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.linkFontSize === "number") setLinkFontSize(p.linkFontSize);
      if (typeof p.linkFontWeight === "number") setLinkFontWeight(p.linkFontWeight);
      if (typeof p.linkFontWeight === "string") setLinkFontWeight(Number(p.linkFontWeight));
      if (typeof p.linkColor === "string") setLinkColor(p.linkColor);
      if (typeof p.linkUnderline === "boolean") setLinkUnderline(p.linkUnderline);
      if (typeof p.promptColor === "string") setPromptColor(p.promptColor);
      if (typeof p.promptFontWeight === "number") setPromptFontWeight(p.promptFontWeight);
      if (typeof p.promptFontWeight === "string") setPromptFontWeight(Number(p.promptFontWeight));
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  // geneditor-listener-start
  useEffect(() => {
    const el = document.querySelector('[data-config-id="BookingConfirmation-calendar"]');
    if (!el) return;
    const handler = (e: Event) => {
      const p = (e as CustomEvent).detail as Record<string, unknown>;
      if (typeof p.calButtonSize === "number") setCalButtonSize(p.calButtonSize);
      if (typeof p.calButtonRadius === "number") setCalButtonRadius(p.calButtonRadius);
      if (typeof p.calButtonBorderWidth === "number") setCalButtonBorderWidth(p.calButtonBorderWidth);
      if (typeof p.calButtonBorderColor === "string") setCalButtonBorderColor(p.calButtonBorderColor);
      if (typeof p.calButtonBgColor === "string") setCalButtonBgColor(p.calButtonBgColor);
      if (typeof p.calIconColor === "string") setCalIconColor(p.calIconColor);
      if (typeof p.calLabelColor === "string") setCalLabelColor(p.calLabelColor);
    };
    el.addEventListener("animation:update", handler);
    return () => el.removeEventListener("animation:update", handler);
  }, []);
  // geneditor-listener-end

  const css = [
    rule(`${SCOPE} main[data-cal-source-route]`, [
      ["background-color", pageBgColor, pageBgColor !== "#ffffff"],
    ]),
    rule(`${SCOPE} [data-testid="success-page"]`, [
      ["padding-top", `${pageTopSpacing}px`, pageTopSpacing !== 0],
    ]),
    rule(CARD, [
      ["background-color", cardBgColor, cardBgColor !== "#ffffff"],
      ["border-color", cardBorderColor, cardBorderColor !== "#e5e7eb"],
      ["border-width", `${cardBorderWidth}px`, cardBorderWidth !== 1],
      ["border-style", "solid", cardBorderWidth !== 1],
      ["border-radius", `${cardRadius}px`, cardRadius !== 8],
      ["padding-left", `${cardPaddingX}px`, cardPaddingX !== 32],
      ["padding-right", `${cardPaddingX}px`, cardPaddingX !== 32],
      ["padding-top", `${cardPaddingY}px`, cardPaddingY !== 32],
      ["padding-bottom", `${cardPaddingY}px`, cardPaddingY !== 32],
    ]),
    rule(BADGE, [
      ["background-color", badgeBgColor, badgeBgColor !== "#e4fbed"],
      ["color", badgeIconColor, badgeIconColor !== "#00a63e"],
      ["width", `${badgeSize}px`, badgeSize !== 48],
      ["height", `${badgeSize}px`, badgeSize !== 48],
      ["border-radius", `${badgeRadius}px`, badgeRadius !== 24],
      ["border-width", `${badgeBorderWidth}px`, badgeBorderWidth !== 0],
      ["border-style", "solid", badgeBorderWidth !== 0],
      ["border-color", badgeBorderColor, badgeBorderWidth !== 0 || badgeBorderColor !== "#e5e7eb"],
    ]),
    rule(`${BADGE} svg`, [
      ["color", badgeIconColor, badgeIconColor !== "#00a63e"],
      ["width", `${badgeIconSize}px`, badgeIconSize !== 20],
      ["height", `${badgeIconSize}px`, badgeIconSize !== 20],
    ]),
    rule(HEADING, [
      ["font-size", `${headingFontSize}px`, headingFontSize !== 24],
      ["font-weight", String(headingFontWeight), headingFontWeight !== 600],
      ["color", headingColor, headingColor !== "#070a0d"],
      ["line-height", `${headingLineHeight}px`, headingLineHeight !== 24],
    ]),
    rule(`${CARD} div:has(> #modal-headline)`, [
      ["margin-top", `${headingSpacing}px`, headingSpacing !== 24],
    ]),
    rule(DETAILS, [["border-top-color", detailsDividerColor, detailsDividerColor !== "#e5e7eb"]]),
    rule(`${DETAILS} > div:not(.col-span-2)`, [
      ["font-size", `${labelFontSize}px`, labelFontSize !== 16],
      ["font-weight", String(labelFontWeight), labelFontWeight !== 500],
      ["color", labelColor, labelColor !== "#3c3e44"],
    ]),
    rule(`${DETAILS} > div.col-span-2, ${DETAILS} > div.col-span-2 *`, [
      ["font-size", `${valueFontSize}px`, valueFontSize !== 16],
      ["font-weight", String(valueFontWeight), valueFontWeight !== 400],
      ["color", valueColor, valueColor !== "#3c3e44"],
    ]),
    rule(LINKS_ROW, [["font-size", `${linkFontSize}px`, linkFontSize !== 16]]),
    rule(LINKS, [
      ["font-weight", String(linkFontWeight), linkFontWeight !== 400],
      ["color", linkColor, linkColor !== "#3c3e44"],
      ["text-decoration-line", linkUnderline ? "underline" : "none", !linkUnderline],
    ]),
    rule(`${LINKS_ROW} > span.text-emphasis`, [
      ["color", promptColor, promptColor !== "#070a0d"],
      ["font-weight", String(promptFontWeight), promptFontWeight !== 400],
    ]),
    rule(CAL_BUTTONS, [
      ["width", `${calButtonSize}px`, calButtonSize !== 40],
      ["height", `${calButtonSize}px`, calButtonSize !== 40],
      ["border-radius", `${calButtonRadius}px`, calButtonRadius !== 2],
      ["border-width", `${calButtonBorderWidth}px`, calButtonBorderWidth !== 1],
      ["border-style", "solid", calButtonBorderWidth !== 1],
      ["border-color", calButtonBorderColor, calButtonBorderColor !== "#e5e7eb"],
      ["background-color", calButtonBgColor, calButtonBgColor !== "#ffffff"],
      ["color", calIconColor, calIconColor !== "#3c3e44"],
    ]),
    rule(`${CAL_ROW} > span.font-medium`, [["color", calLabelColor, calLabelColor !== "#3c3e44"]]),
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div data-bc-style-scope="" style={{ position: "relative", isolation: "isolate", minHeight: "100vh" }}>
      {css ? <style>{css}</style> : null}
      <div
        data-config-id="BookingConfirmation-shader-motion"
        style={{ position: "absolute", inset: 0, zIndex: 0, pointerEvents: "none" }}>
        <div data-config-id="BookingConfirmation-shader-look" style={{ position: "absolute", inset: 0 }}>
          <Shader
            speed={shaderSpeed}
            noiseScale={shaderNoiseScale}
            distortion={shaderDistortion}
            grain={shaderGrain}
            paused={shaderPaused}
            color1={shaderColor1}
            color2={shaderColor2}
            color3={shaderColor3}
            brightness={shaderBrightness}
            contrast={shaderContrast}
          />
        </div>
      </div>
      <div data-config-id="BookingConfirmation-page" style={{ position: "relative", zIndex: 1 }}>
        <div data-config-id="BookingConfirmation-card" style={{ display: "contents" }}>
          <div data-config-id="BookingConfirmation-badge" style={{ display: "contents" }}>
            <div data-config-id="BookingConfirmation-heading" style={{ display: "contents" }}>
              <div data-config-id="BookingConfirmation-details" style={{ display: "contents" }}>
                <div data-config-id="BookingConfirmation-links" style={{ display: "contents" }}>
                  <div data-config-id="BookingConfirmation-calendar" style={{ display: "contents" }}>
                    {children}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
