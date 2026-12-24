// Enquiry form and privacy dialog. Logic taken from the live gridec.am site without changes to the
// checks or to the sending: the message goes to a form delivery service (Web3Forms when a key is set, else FormSubmit), which mails it to GRIDEC.
(function () {
  var PT = window.PT, fovl = document.getElementById('fovl'), povl = document.getElementById('povl');
  if (!PT || !fovl || !povl) return;
  var $ = function (id) { return document.getElementById(id); };
  var files = [], picked = -1, sending = false;

  // Sector buttons.
  var tps = $('ptfTypes');
  PT.appTypes.forEach(function (t, i) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      picked = i;
      [].forEach.call(tps.children, function (x, j) { x.classList.toggle('on', j === i); x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    });
    tps.appendChild(b);
  });

  // Attachments.
  function fmtSize(b) { return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + ' KB' : (b / 1048576).toFixed(1) + ' MB'; }
  function renderFiles() {
    var list = $('ptfList'); list.innerHTML = '';
    files.forEach(function (f, i) {
      var d = document.createElement('div'); d.className = 'att';
      d.innerHTML = '<b></b><span class="sz">' + fmtSize(f.size) + '</span>';
      var nb = d.querySelector('b'), nm = f.name, cut = nm.length > 16 ? nm.length - 10 : nm.length;
      nb.title = nm; nb.setAttribute('aria-label', nm);
      var fh = document.createElement('span'); fh.className = 'fh'; fh.textContent = nm.slice(0, cut); nb.appendChild(fh);
      if (cut < nm.length) { var ft = document.createElement('span'); ft.className = 'ft'; ft.textContent = nm.slice(cut); nb.appendChild(ft); }
      var x = document.createElement('button'); x.type = 'button'; x.textContent = '×'; x.setAttribute('aria-label', (PT.rm || '×') + ' ' + nm);
      x.addEventListener('click', function () { files.splice(i, 1); renderFiles(); });
      d.appendChild(x); list.appendChild(d);
    });
    var t = files.reduce(function (s, f) { return s + f.size; }, 0);
    var hint = $('ptfHint');
    hint.textContent = files.length ? (files.length + (files.length === 1 ? PT.hint1 : PT.hintN) + fmtSize(t) + PT.hintSuf) : PT.hint0;
    hint.style.color = t > 10485760 ? '#A32C26' : '';
    $('ptfSizeErr').style.display = t > 10485760 ? 'block' : 'none';
  }
  var drop = $('ptfDrop'), finput = $('ptfInput');
// 2.4.2: the form has no attachment field (the delivery service does not carry files). The code below runs only if a field exists.
  if (drop && finput) {
    drop.addEventListener('click', function () { finput.click(); });
  finput.addEventListener('change', function () { files = files.concat([].slice.call(finput.files)); finput.value = ''; renderFiles(); });
  ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('on'); }); });
  drop.addEventListener('dragleave', function () { drop.classList.remove('on'); });
  drop.addEventListener('drop', function (e) { e.preventDefault(); drop.classList.remove('on'); if (e.dataTransfer && e.dataTransfer.files) files = files.concat([].slice.call(e.dataTransfer.files)); renderFiles(); });
  }

  function busy(on) {
    var sb = $('ptfSubmit'); if (!sb) return;
    if (on) { sb.setAttribute('aria-busy', 'true'); sb.setAttribute('aria-disabled', 'true'); }
    else { sb.removeAttribute('aria-busy'); sb.removeAttribute('aria-disabled'); }
  }
  function gv(id) { var el = $(id); return el ? el.value : ''; }

  // Phone keyboard: keep the dialog inside the visible area.
  (function () {
    var vv = window.visualViewport, md = $('fmd');
    if (!vv || !md) return; var on = false;
    function upd() {
      var a = document.activeElement, inF = a && md.contains(a) && /^(INPUT|TEXTAREA)$/.test(a.tagName);
      var kb = inF && vv.scale < 1.01 && (window.innerHeight - vv.height) > 80 && fovl.classList.contains('open');
      if (kb) { fovl.style.top = Math.round(vv.offsetTop) + 'px'; fovl.style.bottom = 'auto'; fovl.style.height = Math.round(vv.height) + 'px'; if (!on) { on = true; fovl.classList.add('kb'); } }
      else if (on) { on = false; fovl.style.top = fovl.style.bottom = fovl.style.height = ''; fovl.classList.remove('kb'); }
    }
    vv.addEventListener('resize', upd); vv.addEventListener('scroll', upd);
    md.addEventListener('focusin', upd); md.addEventListener('focusout', function () { setTimeout(upd, 80); });
  })();

  // Enter moves to the next field.
  var ord = ['ptfName', 'ptfCompany', 'ptfEmail', 'ptfPhone', 'ptfMsg'];
  ord.slice(0, 4).forEach(function (id, i) {
    var el = $(id); if (!el) return;
    el.addEventListener('keydown', function (e) { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); var nx = $(ord[i + 1]); if (nx) nx.focus(); });
  });

  // Check and send.
  $('ptfForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    $('ptfSendErr').style.display = 'none';
    var nm = gv('ptfName').trim(), co = gv('ptfCompany').trim(), em = gv('ptfEmail').trim(), ph = gv('ptfPhone').trim(), ms = gv('ptfMsg').trim();
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em);
    var phoneOk = ph.replace(/\D/g, '').length >= 6;
    var errs = {
      ptfName: nm ? '' : PT.errName, ptfMsg: ms ? '' : PT.errMsg,
      ptfEmail: !em ? PT.errEmailReq : (emailOk ? '' : PT.errEmail),
      ptfPhone: !ph ? PT.errPhoneReq : (phoneOk ? '' : PT.errPhone)
    };
    var isBad = function (k) { return !!errs[k]; };
    var any = false;
    Object.keys(errs).forEach(function (k) {
      var el = $(k), fe = $(k + 'Err'), bad = isBad(k);
      el.classList.toggle('err', bad);
      el.classList.remove('shk'); if (bad) { void el.offsetWidth; el.classList.add('shk'); }
      if (fe) { fe.textContent = errs[k] || ''; fe.classList.toggle('on', bad); }
      if (bad) { el.setAttribute('aria-invalid', 'true'); any = true; } else { el.setAttribute('aria-invalid', 'false'); }
    });
    $('ptfFormErr').style.display = any ? 'block' : 'none';
    if (any) { var firstBad = ['ptfName', 'ptfEmail', 'ptfPhone', 'ptfMsg'].filter(isBad)[0]; if (firstBad) $(firstBad).focus(); return; }
    var total = files.reduce(function (s, f) { return s + f.size; }, 0);
    if (total > 10485760) { $('ptfSizeErr').style.display = 'block'; return; }
    var app = picked >= 0 ? PT.appTypes[picked] : '';
    var fields = { name: nm, company: co, email: em, phone: ph, application: app, message: ms };
    // The page the visitor wrote from. The live form has this optional field too.
    fields.page = location.pathname;
    sending = true; busy(true);
    function done(filesFailed) {
      var md = $('fmd'), h0 = md.offsetHeight;
      $('f_main').style.display = 'none';
      var fe = $('f_files_err'); if (fe) fe.style.display = filesFailed === true ? 'block' : 'none';
      var dn = $('f_done'); dn.style.display = 'block'; dn.focus(); sending = false; busy(false);
      // I.111: the window changes its height softly when the thank-you text replaces the form.
      if (md.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) md.animate([{ height: h0 + 'px' }, { height: md.offsetHeight + 'px' }], { duration: 520, easing: 'cubic-bezier(.33,0,.15,1)' });
    }
    function sendFail() {
      sending = false; busy(false);
      var se = $('ptfSendErr'), st = se.getAttribute('data-t') || se.textContent;
      se.setAttribute('data-t', st); se.textContent = ''; se.style.display = 'block'; setTimeout(function () { se.textContent = st; }, 60);
    }
    var SUBJ = 'Gridec website request';
    var payload = Object.assign({}, fields, { _subject: SUBJ });
    if (files.length) payload.attachments = files.map(function (f) { return f.name + ' (' + fmtSize(f.size) + ')'; }).join(', ') + ' - sent in a separate message';
    function sendFiles() {
      var fd = new FormData();
      Object.keys(fields).forEach(function (k) { fd.append(k, fields[k]); });
      fd.append('_subject', SUBJ + ' - attachments (' + nm + ')'); fd.append('_captcha', 'false'); fd.append('_template', 'table');
      files.forEach(function (f) { fd.append('attachment', f, f.name); });
      return fetch('https://formsubmit.co/sales@gridec.am', { method: 'POST', body: fd, mode: 'no-cors' });
    }
    // Test build (2.4.8): nothing is sent. The visitor sees the normal confirmation. Set only by "node src/build.mjs --test".
    if (PT.noSend) { setTimeout(function () { done(); }, 300); return; }
    // Second delivery service. It is used only when a key is set in content/site.json (form.web3formsKey).
    // Its free plan does not carry files: the visitor then sees the existing message "send the files by e-mail".
    if (PT.w3f) {
      var w3 = Object.assign({ access_key: PT.w3f, subject: SUBJ, from_name: 'GRIDEC website', botcheck: '' }, fields);
      if (files.length) w3.attachments = files.map(function (f) { return f.name + ' (' + fmtSize(f.size) + ')'; }).join(', ') + ' - not attached, ask the sender';
      fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(w3) })
        .then(function (r) { if (!r.ok) throw new Error('send failed'); return r.json(); })
        .then(function (j) { if (!j || j.success !== true) throw new Error('send rejected'); done(files.length > 0); })
        .catch(function () { sendFail(); });
      return;
    }
    fetch('https://formsubmit.co/ajax/sales@gridec.am', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw new Error('send failed'); return r.json().catch(function () { return {}; }); })
      .then(function (j) {
        if (j && String(j.success) === 'false') throw new Error('send rejected');
        if (files.length) return sendFiles().then(function () { done(); }, function () { done(true); });
        done();
      })
      .catch(function () { sendFail(); });
  });
  ord.forEach(function (id) {
    $(id).addEventListener('input', function () {
      this.classList.remove('err'); this.setAttribute('aria-invalid', 'false');
      var fe = $(id + 'Err'); if (fe) { fe.textContent = ''; fe.classList.remove('on'); }
      $('ptfFormErr').style.display = 'none';
    });
  });

  // Dialogs.
  function focusables(root) {
    return [].slice.call(root.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])'))
      .filter(function (el) { return el.offsetWidth || el.offsetHeight || el.getClientRects().length; });
  }
  var lastFocus = null, ppFocus = null;
  function show(ovl, dlg) {
    ovl.classList.add('open'); document.body.style.overflow = 'hidden';
    try { dlg.focus({ preventScroll: true }); } catch (e) { dlg.focus(); }
    ovl.scrollTop = 0;
  }
  function openPrivacy(trigger) { ppFocus = trigger || document.activeElement; show(povl, $('pmd')); }
  function closePrivacy() {
    povl.classList.remove('open');
    if (!fovl.classList.contains('open')) document.body.style.overflow = '';
    if (ppFocus && document.contains(ppFocus)) ppFocus.focus({ preventScroll: true });
    ppFocus = null;
  }
  function closeAll() {
    if (povl.classList.contains('open')) { closePrivacy(); return; }
    var was = fovl.classList.contains('open');
    fovl.classList.remove('open'); document.body.style.overflow = '';
    if (was && lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true }); // I.112: the page must not move when the window closes
    lastFocus = null;
  }
  function openForm(trigger) {
    $('f_main').style.display = ''; $('f_done').style.display = 'none';
    lastFocus = trigger || document.activeElement;
    show(fovl, $('fmd'));
  }
  document.querySelectorAll('[data-close]').forEach(function (b) { b.addEventListener('click', closeAll); });
  document.querySelectorAll('[data-open-privacy]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); openPrivacy(b); }); });
  document.querySelectorAll('[data-open-form]').forEach(function (b) { b.addEventListener('click', function (e) { if (b.tagName === 'A') e.preventDefault(); var d = b.closest('details[open]'); if (d) d.open = false; openForm(b); }); });
  fovl.addEventListener('click', function (e) { if (e.target === fovl) closeAll(); });
  povl.addEventListener('click', function (e) { if (e.target === povl) closeAll(); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAll(); return; }
    if (e.key !== 'Tab') return;
    var ovl = povl.classList.contains('open') ? povl : (fovl.classList.contains('open') ? fovl : null);
    if (!ovl) return;
    var f = focusables(ovl);
    if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1], cur = document.activeElement, inside = ovl.contains(cur);
    if (e.shiftKey && (cur === first || !inside)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (cur === last || !inside)) { e.preventDefault(); first.focus(); }
  });
})();
