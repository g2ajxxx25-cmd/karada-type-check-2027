"use strict";
// UTAGE担当者が発行した実URLだけを設定。空欄のまま公開しないでください。
window.UTAGE_FLOW = Object.freeze({
  nutrition: "https://self.lilypresents.com/line/open/Uk0VnS6Zib3S",
  posture: "https://self.lilypresents.com/line/open/vy5FY9uZG3Hv",
  perfectionist: "https://self.lilypresents.com/line/open/nM0Dxbk69rif",
  emotions: "https://self.lilypresents.com/line/open/no2wchLoy1g5"
});
window.getUtageResultUrl = (typeId) => {
  const value = window.UTAGE_FLOW[typeId];
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.href : null;
  } catch { return null; }
};
