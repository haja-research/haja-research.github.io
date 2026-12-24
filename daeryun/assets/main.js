/* ==========================================================================
   대륜건축 — 공식 홈페이지 스크립트 (외부 라이브러리 0 · 순수 JS)
   1) 모바일 메뉴 토글
   2) 프로젝트 문의 초안 복사 + mailto 링크 자동 갱신 (유료 폼 서버 없이 0원 동작)
   ========================================================================== */
(function () {
  "use strict";

  var EMAIL = "gna_leejk@naver.com";
  var SITE_URL = "https://haja-research.github.io/daeryun/";

  /* --------------------------------------------------- 1) 모바일 메뉴 토글 */
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("primary-nav");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "메뉴 열기");
  }

  if (nav && navToggle) {
    navToggle.addEventListener("click", function () {
      var isOpen = nav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      navToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
    });

    nav.addEventListener("click", function (e) {
      if (e.target && e.target.tagName === "A") closeNav();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ---------------------------------------------- 2) 문의 양식 → 초안 복사 */
  var form = document.getElementById("contactForm");
  if (!form) return;

  var nameEl = document.getElementById("cf-name");
  var contactEl = document.getElementById("cf-contact");
  var typeEl = document.getElementById("cf-type");
  var msgEl = document.getElementById("cf-msg");
  var statusEl = document.getElementById("formStatus");
  var copyBtn = document.getElementById("copyDraft");
  var mailtoLink = document.getElementById("mailtoLink");

  function val(el, fallback) {
    var v = (el && el.value ? el.value : "").replace(/\r/g, "").trim();
    return v || fallback;
  }

  function subjectText() {
    var type = val(typeEl, "프로젝트 문의");
    return "[대륜건축] 프로젝트 문의 — " + type;
  }

  function draftText() {
    var lines = [
      "[대륜건축 프로젝트 문의]",
      "",
      "· 성함/소속: " + val(nameEl, "(미입력)"),
      "· 연락처: " + val(contactEl, "(미입력)"),
      "· 문의 유형: " + val(typeEl, "협업 · 기타 문의"),
      "",
      "· 프로젝트 개요:",
      val(msgEl, "(내용을 입력해 주세요)"),
      "",
      "—",
      "대륜건축 | 건축사 · 법원감정인 | 건축·개발 실무 13년",
      "전자책 브랜드 ‘하자기준연구소’ 운영 — " + SITE_URL
    ];
    return lines.join("\n");
  }

  function updateMailto() {
    if (!mailtoLink) return;
    var href = "mailto:" + EMAIL +
      "?subject=" + encodeURIComponent(subjectText()) +
      "&body=" + encodeURIComponent(draftText());
    mailtoLink.setAttribute("href", href);
  }

  function setStatus(text, isError) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.classList.toggle("is-error", !!isError);
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-1000px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyDraft() {
    var text = draftText();

    function done(ok) {
      if (ok) {
        setStatus("문의 초안이 복사되었습니다. 메일(" + EMAIL + ")에 붙여넣어 보내 주세요.", false);
      } else {
        setStatus("복사가 자동으로 되지 않았습니다. ‘메일로 보내기’를 눌러 메일 앱에서 보내 주세요.", true);
      }
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { done(true); },
        function () { done(fallbackCopy(text)); }
      );
    } else {
      done(fallbackCopy(text));
    }
  }

  if (copyBtn) copyBtn.addEventListener("click", copyDraft);

  [nameEl, contactEl, typeEl, msgEl].forEach(function (el) {
    if (!el) return;
    el.addEventListener("input", function () {
      updateMailto();
      setStatus("", false);
    });
    el.addEventListener("change", updateMailto);
  });

  updateMailto();
})();
