(function () {
  "use strict";

  var ISSUE_BASE = "https://github.com/hwaterboys/mj-workspace/issues/new";
  var ISSUE_LABEL = "between-the-lies-challenge";
  var MAX_URL_LENGTH = 2000;

  var form = document.getElementById("challenge-form");
  var errorsBox = document.getElementById("form-errors");
  var preview = document.getElementById("preview");
  var previewText = document.getElementById("preview-text");
  var githubSubmit = document.getElementById("github-submit");
  var copyButton = document.getElementById("copy-challenge");
  var copyStatus = document.getElementById("copy-status");
  var urlNote = document.getElementById("url-note");

  var latestChallenge = "";

  function trim(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
  }

  function trimBlock(value) {
    return String(value || "").replace(/\r\n/g, "\n").trim();
  }

  function fieldValue(id) {
    var el = document.getElementById(id);
    return el ? el.value : "";
  }

  function collect() {
    return {
      story: trim(fieldValue("story")),
      challengeType: trim(fieldValue("challenge-type")),
      claim: trimBlock(fieldValue("claim")),
      sources: trimBlock(fieldValue("sources")),
      explanation: trimBlock(fieldValue("explanation"))
    };
  }

  function validate(data) {
    var errors = [];
    if (!data.story) errors.push("Enter the story title or URL.");
    if (!data.challengeType) errors.push("Select a challenge type.");
    if (!data.claim) errors.push("Enter the specific claim or section being challenged.");
    if (!data.explanation) errors.push("Enter an explanation or suggested correction.");
    return errors;
  }

  function showErrors(errors) {
    errorsBox.replaceChildren();
    if (!errors.length) {
      errorsBox.hidden = true;
      return;
    }
    var list = document.createElement("ul");
    errors.forEach(function (message) {
      var item = document.createElement("li");
      item.textContent = message;
      list.appendChild(item);
    });
    errorsBox.appendChild(list);
    errorsBox.hidden = false;
    errorsBox.focus({ preventScroll: true });
    errorsBox.scrollIntoView({ block: "start", behavior: "instant" });
  }

  function formatChallenge(data) {
    var sources = data.sources || "(none provided)";
    return [
      "Between the Lies reader challenge",
      "",
      "Story title or URL: " + data.story,
      "Challenge type: " + data.challengeType,
      "Specific claim or section: " + data.claim,
      "Primary source URL(s):",
      sources,
      "Explanation / suggested correction:",
      data.explanation,
      "",
      "Submitted from https://mjworkspace.com/betweenthelies/challenge/"
    ].join("\n");
  }

  function issueTitle(data) {
    var title = "Between the Lies challenge: " + data.challengeType + " — " + data.story;
    if (title.length > 120) title = title.slice(0, 117) + "...";
    return title;
  }

  function buildIssueUrl(title, body) {
    function compose(issueBody) {
      return (
        ISSUE_BASE +
        "?title=" + encodeURIComponent(title) +
        "&body=" + encodeURIComponent(issueBody) +
        "&labels=" + encodeURIComponent(ISSUE_LABEL)
      );
    }

    var url = compose(body);
    if (url.length <= MAX_URL_LENGTH) {
      return { url: url, truncated: false };
    }

    var suffix = "\n\n[Truncated for URL length. Paste the full challenge from Copy formatted challenge.]";
    var low = 0;
    var high = body.length;
    var best = suffix;

    while (low <= high) {
      var mid = Math.floor((low + high) / 2);
      var candidate = body.slice(0, mid) + suffix;
      if (compose(candidate).length <= MAX_URL_LENGTH) {
        best = candidate;
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    return { url: compose(best), truncated: true };
  }

  function setCopyStatus(message, isError) {
    copyStatus.hidden = !message;
    copyStatus.textContent = message || "";
    copyStatus.classList.toggle("is-error", Boolean(isError));
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (error) {
      ok = false;
    }
    document.body.removeChild(area);
    return ok;
  }

  function copyChallenge() {
    if (!latestChallenge) return;
    setCopyStatus("", false);

    function succeed() {
      setCopyStatus("Copied. The formatted challenge is on the clipboard.", false);
    }

    function fail() {
      setCopyStatus("Copy failed. Select the preview text and copy it manually.", true);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(latestChallenge).then(succeed).catch(function () {
        if (fallbackCopy(latestChallenge)) succeed();
        else fail();
      });
      return;
    }

    if (fallbackCopy(latestChallenge)) succeed();
    else fail();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var data = collect();
    var errors = validate(data);
    showErrors(errors);
    if (errors.length) {
      preview.hidden = true;
      latestChallenge = "";
      return;
    }

    latestChallenge = formatChallenge(data);
    previewText.textContent = latestChallenge;

    var issue = buildIssueUrl(issueTitle(data), latestChallenge);
    githubSubmit.href = issue.url;
    urlNote.hidden = !issue.truncated;
    setCopyStatus("", false);

    preview.hidden = false;
    preview.focus({ preventScroll: true });
    preview.scrollIntoView({ block: "start", behavior: "instant" });
  });

  copyButton.addEventListener("click", copyChallenge);
})();
