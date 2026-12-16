                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    (function () {
  'use strict'

  const STORAGE = window.AccessibilityStorage
  const CHECKLIST = window.AccessibilityChecklist
  const HANDOVER = window.AccessibilityHandover

  function escapeHtml(value) {
    const element = document.createElement('div')
    element.textContent = value == null ? '' : String(value)
    return element.innerHTML
  }

  function pageName() {
    const heading = document.querySelector('main h1')
    return heading ? heading.textContent.trim() : (document.title || location.pathname)
  }

  function guidanceMarkup(item) {
    const steps = Array.isArray(item.steps) && item.steps.length
      ? `<ol class="govuk-list govuk-list--numbered a11y-guidance-steps">${item.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol>`
      : ''
    return `<p class="govuk-body"><strong>How to check:</strong> ${escapeHtml(item.guidance)}</p>${steps}`
  }

  function downloadMarkdown(markdown, filename) {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  function copyText(text, button) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => {
        if (button) button.textContent = 'Copied'
      }).catch(() => fallbackCopy(text, button))
    } else {
      fallbackCopy(text, button)
    }
  }

  function fallbackCopy(text, button) {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    document.execCommand('copy')
    textarea.remove()
    if (button) button.textContent = 'Copied'
  }

  function createInterface() {
    const trigger = document.createElement('button')
    trigger.type = 'button'
    trigger.className = 'a11y-checker-trigger'
    trigger.textContent = 'Accessibility checker'
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.setAttribute('aria-controls', 'a11y-checker-dialog')

    const dialog = document.createElement('dialog')
    dialog.id = 'a11y-checker-dialog'
    dialog.className = 'a11y-checker-dialog'
    dialog.setAttribute('aria-labelledby', 'a11y-checker-title')
    dialog.setAttribute('data-accessibility-tool', '')

    dialog.innerHTML = `
      <div class="a11y-checker-shell">
        <div class="a11y-checker-header">
          <h2 id="a11y-checker-title" class="govuk-heading-m">Accessibility checker</h2>
          <button type="button" class="govuk-button govuk-button--secondary a11y-close" aria-label="Close accessibility checker">Close</button>
        </div>
        <div class="a11y-checker-layout">
          <nav class="a11y-checker-nav" aria-label="Accessibility checker sections">
            <button type="button" class="a11y-nav-button" data-section="check">Check page</button>
            <button type="button" class="a11y-nav-button" data-section="considerations">Accessibility considerations</button>
            <button type="button" class="a11y-nav-button" data-section="handover">Page handover</button>
            <button type="button" class="a11y-nav-button" data-section="fixes">Fixes report</button>
            <button type="button" class="a11y-nav-button" data-section="overview">Service overview</button>
          </nav>
          <div class="a11y-checker-content">
            <section class="a11y-section" data-section-panel="check" aria-labelledby="a11y-check-heading">
              <h3 id="a11y-check-heading" class="govuk-heading-m">Check page</h3>
              <p class="govuk-body">Run a quick computer check for some common accessibility issues. It cannot find every problem. You still need to review the results and test the page yourself.</p>
              <button type="button" class="govuk-button a11y-run-check">Run check</button>
              <div class="a11y-status govuk-body" role="status" aria-live="polite"></div>
              <p class="a11y-findings-progress govuk-body" role="status" aria-live="polite" hidden></p>
              <div class="a11y-check-results"></div>
              <div class="a11y-context-section" hidden>
                <h4 class="govuk-heading-s">Things to check yourself</h4>
                <p class="govuk-body">These suggestions are based on features we spotted. Finding a feature does not mean it has a problem.</p>
                <div class="a11y-context"></div>
              </div>
            </section>
            <section class="a11y-section" data-section-panel="considerations" aria-labelledby="a11y-considerations-heading" hidden>
              <h3 id="a11y-considerations-heading" class="govuk-heading-m">Accessibility considerations</h3>
              <p class="a11y-save-status" role="status" aria-live="polite" hidden></p>
              <div class="a11y-checklist"></div>
              <h4 class="govuk-heading-s">Custom considerations</h4>
              <div class="a11y-custom-list"></div>
              <button type="button" class="govuk-button govuk-button--secondary a11y-add-custom">Add custom consideration</button>
            </section>
            <section class="a11y-section" data-section-panel="handover" aria-labelledby="a11y-handover-heading" hidden>
              <h3 id="a11y-handover-heading" class="govuk-heading-m">Page handover</h3>
              <div class="a11y-readiness"></div>
              <div class="a11y-page-fields"></div>
              <h4 class="govuk-heading-s">Generated handover preview</h4>
              <textarea class="govuk-textarea a11y-handover-preview" rows="16" aria-label="Editable generated page handover"></textarea>
              <div class="a11y-action-row">
                <button type="button" class="govuk-button a11y-copy-page">Copy handover notes</button>
                <button type="button" class="govuk-button govuk-button--secondary a11y-download-page">Download page handover</button>
                <button type="button" class="govuk-button govuk-button--secondary a11y-edit-page">Save edited notes</button>
              </div>
            </section>
            <section class="a11y-section" data-section-panel="fixes" aria-labelledby="a11y-fixes-heading" hidden>
              <h3 id="a11y-fixes-heading" class="govuk-heading-m">Fixes report</h3>
              <p class="govuk-body">This report lists the actions recorded for findings on this page. It is saved in this browser and can be copied or downloaded to share.</p>
              <p class="govuk-body">A status of “Fixed” is what you recorded; it does not confirm that someone has independently tested the change.</p>
              <textarea class="govuk-textarea a11y-fixes-preview" rows="16" aria-label="Accessibility fixes report"></textarea>
              <div class="a11y-action-row">
                <button type="button" class="govuk-button a11y-copy-fixes">Copy fixes report</button>
                <button type="button" class="govuk-button govuk-button--secondary a11y-download-fixes">Download fixes report</button>
              </div>
            </section>
            <section class="a11y-section" data-section-panel="overview" aria-labelledby="a11y-overview-heading" hidden>
              <h3 id="a11y-overview-heading" class="govuk-heading-m">Service overview</h3>
              <p class="govuk-body">This dashboard lists pages registered in this browser only. It does not list every possible prototype page.</p>
              <div class="a11y-overview-summary"></div>
              <div class="a11y-overview-list"></div>
              <div class="a11y-action-row">
                <button type="button" class="govuk-button a11y-combined-copy">Copy combined handover</button>
                <button type="button" class="govuk-button govuk-button--secondary a11y-combined-download">Download combined handover</button>
                <button type="button" class="govuk-button govuk-button--secondary a11y-combined-fixes-download">Download combined fixes report</button>
                <button type="button" class="govuk-button govuk-button--secondary a11y-export-json">Export review data</button>
              </div>
              <h4 class="govuk-heading-s">Import review data</h4>
              <p class="govuk-body">LocalStorage is specific to this browser and device. Do not store personal or sensitive information. Importing may replace existing records only after confirmation.</p>
              <input type="file" class="govuk-file-upload" accept="application/json,.json" aria-label="Choose accessibility review JSON file">
            </section>
          </div>
        </div>
      </div>
    `

    trigger.dataset.accessibilityTool = ''
    document.body.appendChild(trigger)
    document.body.appendChild(dialog)
    return { trigger, dialog }
  }

  const identifier = STORAGE.getPageIdentifier()
  const name = pageName()
  let state = STORAGE.loadPage(identifier, name)
  let record = state.record
  let checkingChecklistItem = null
  let checklistSaveTimer = null

  function markInProgress() {
    if (record.status === 'Not started') {
      record.status = 'In progress'
      record.lastReviewedDate = new Date().toISOString()
      save()
    }
  }

  function save() {
    record.url = location.href
    record.name = pageName()
    record.lastReviewedDate = record.lastReviewedDate || new Date().toISOString()
    const currentFingerprint = STORAGE.fingerprint()
    if (record.status === 'Ready for development' && record.fingerprint && record.fingerprint !== currentFingerprint) {
      record.status = 'Needs re-review'
      record.needsReReview = true
    }
    const saved = STORAGE.savePage(identifier, record)
    const saveStatus = dialog.querySelector('.a11y-save-status')
    if (saveStatus) {
      saveStatus.textContent = saved ? 'Saved' : 'Could not save changes. Browser storage may be unavailable.'
      saveStatus.hidden = false
    }
    return saved
  }

  const ui = createInterface()
  const dialog = ui.dialog
  const trigger = ui.trigger

  const checkGuide = document.createElement('aside')
  checkGuide.className = 'a11y-check-guide'
  checkGuide.setAttribute('aria-labelledby', 'a11y-check-guide-title')
  checkGuide.setAttribute('data-accessibility-tool', '')
  checkGuide.hidden = true
  document.body.appendChild(checkGuide)

  function makeGuideDraggable() {
    const handle = checkGuide.querySelector('.a11y-check-guide-header')
    if (!handle) return
    let dragState = null
    handle.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return
      dragState = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        left: checkGuide.offsetLeft,
        top: checkGuide.offsetTop
      }
      handle.setPointerCapture(event.pointerId)
    })
    handle.addEventListener('pointermove', (event) => {
      if (!dragState || dragState.pointerId !== event.pointerId) return
      const left = Math.max(8, Math.min(window.innerWidth - checkGuide.offsetWidth - 8, dragState.left + event.clientX - dragState.startX))
      const top = Math.max(8, Math.min(window.innerHeight - checkGuide.offsetHeight - 8, dragState.top + event.clientY - dragState.startY))
      checkGuide.style.left = left + 'px'
      checkGuide.style.top = top + 'px'
      checkGuide.style.right = 'auto'
    })
    handle.addEventListener('pointerup', (event) => {
      if (dragState && dragState.pointerId === event.pointerId) dragState = null
    })
  }

  function showCheckGuide(itemId) {
    const item = CHECKLIST.find((entry) => entry.id === itemId)
    if (!item) return
    const result = record.checklist[item.id] || { status: 'Not checked', notes: '' }
    checkGuide.innerHTML = `
      <div class="a11y-check-guide-header">
        <div>
          <span class="a11y-status-badge a11y-status-badge--checking">Checking now</span>
          <h3 id="a11y-check-guide-title" class="govuk-heading-s">${escapeHtml(item.question)}</h3>
        </div>
      </div>
      <div class="a11y-check-guide-body">
        <p class="govuk-body"><strong>Why it matters:</strong> ${escapeHtml(item.why)}</p>
        ${guidanceMarkup(item)}
        <label class="govuk-label" for="guide-status-${item.id}">Status</label>
        <select class="govuk-select" id="guide-status-${item.id}">
          ${['Not checked', 'Checked', 'Needs attention', 'Not applicable'].map((status) =>
            `<option${result.status === status ? ' selected' : ''}>${status}</option>`
          ).join('')}
        </select>
        <label class="govuk-label" for="guide-notes-${item.id}">Evidence or notes</label>
        <textarea class="govuk-textarea" id="guide-notes-${item.id}" rows="4">${escapeHtml(result.notes)}</textarea>
        <div class="a11y-action-row">
          <button type="button" class="govuk-button a11y-guide-done">Done — return to task list</button>
        </div>
      </div>
    `
    checkGuide.hidden = false
    checkGuide.style.left = 'auto'
    checkGuide.style.top = '16px'
    checkGuide.style.right = '16px'
    closeDialog()
    checkingChecklistItem = itemId
    markInProgress()

    const status = checkGuide.querySelector('select')
    status.addEventListener('change', () => {
      record.checklist[item.id] = record.checklist[item.id] || { status: 'Not checked', notes: '' }
      record.checklist[item.id].status = status.value
      save()
      renderHandover()
    })
    const notes = checkGuide.querySelector('textarea')
    notes.addEventListener('input', () => {
      record.checklist[item.id] = record.checklist[item.id] || { status: 'Not checked', notes: '' }
      record.checklist[item.id].notes = notes.value
      clearTimeout(checklistSaveTimer)
      checklistSaveTimer = setTimeout(save, 500)
    })
    checkGuide.querySelector('.a11y-guide-done').addEventListener('click', () => {
      if (status.value === 'Checked') {
        record.checklist[item.id].status = 'Checked'
      }
      save()
      hideCheckGuide()
      openDialog('considerations')
      setTimeout(() => {
        const details = dialog.querySelector(`[data-checklist-details="${item.id}"]`)
        if (details) {
          details.open = true
          details.querySelector('summary').focus()
        }
      }, 0)
    })
    makeGuideDraggable()
    setTimeout(() => checkGuide.querySelector('.a11y-guide-done').focus(), 0)
  }

  function hideCheckGuide() {
    checkGuide.hidden = true
    checkingChecklistItem = null
  }

  function openDialog(section) {
    dialog.setAttribute('open', '')
    dialog.removeAttribute('aria-modal')
    showSection(section || 'check')
    setTimeout(() => dialog.querySelector('.a11y-nav-button:not([hidden])').focus(), 0)
  }

  function closeDialog() {
    dialog.removeAttribute('open')
    trigger.focus()
  }

  trigger.addEventListener('click', () => openDialog('check'))
  dialog.querySelector('.a11y-close').addEventListener('click', closeDialog)
  dialog.addEventListener('cancel', (event) => {
    event.preventDefault()
    closeDialog()
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !checkGuide.hidden) {
      event.preventDefault()
      hideCheckGuide()
      openDialog('considerations')
      return
    }
    markInProgress()
    if (event.key === 'Escape' && dialog.hasAttribute('open')) {
      event.preventDefault()
      closeDialog()
    }
  })

  function showSection(sectionName) {
    dialog.querySelectorAll('[data-section]').forEach((button) => {
      const selected = button.dataset.section === sectionName
      button.classList.toggle('a11y-nav-button--selected', selected)
      button.setAttribute('aria-current', selected ? 'page' : 'false')
    })
    dialog.querySelectorAll('[data-section-panel]').forEach((panel) => {
      panel.hidden = panel.dataset.sectionPanel !== sectionName
    })
    if (sectionName === 'check') renderCheck()
    if (sectionName === 'considerations') renderChecklist()
    if (sectionName === 'handover') renderHandover()
    if (sectionName === 'fixes') renderFixesReport()
    if (sectionName === 'overview') renderOverview()
  }

  dialog.querySelectorAll('[data-section]').forEach((button) => {
    button.addEventListener('click', () => showSection(button.dataset.section))
  })

  function renderContext() {
    const container = dialog.querySelector('.a11y-context')
    const checks = window.AccessibilityContextChecks()
    container.closest('.a11y-context-section').hidden = checks.length === 0
    container.innerHTML = checks.length
      ? `<ul class="govuk-list govuk-list--bullet a11y-context-list">${checks.map((check) =>
        `<li><strong>${escapeHtml(check.title)}:</strong> ${escapeHtml(check.text)}</li>`
      ).join('')}</ul>`
      : ''
  }

  function findingPriority(finding) {
    if (finding.category === 'Needs human judgement') return 'Needs a person to check'
    const labels = {
      critical: 'Highest priority',
      serious: 'High priority',
      moderate: 'Medium priority',
      minor: 'Lower priority'
    }
    return labels[finding.impact] || 'Priority not set'
  }

  function findingTitle(finding) {
    if (finding.id === 'region' && /\.govuk-back-link|\.govuk-phase-banner/.test(finding.target || '')) {
      return 'Check the Back link and Beta banner'
    }

    const titles = {
      'button-name': 'Buttons need a clear name',
      'color-contrast': 'Check text contrast',
      'document-title': 'The page needs a useful title',
      'form-field-multiple-labels': 'Check field labels',
      'html-has-lang': 'The page language needs to be set',
      'image-alt': 'Images need text alternatives',
      'label': 'Form fields need labels',
      'landmark-one-main': 'The page needs one main content area',
      'landmark-unique': 'Check for repeated page landmarks',
      'landmark-no-duplicate-banner': 'Check for more than one page banner',
      'link-name': 'Links need a clear name',
      'region': 'Put page content in a named area'
    }
    return titles[finding.id] || 'Possible accessibility issue'
  }

  function findingExplanation(finding) {
    if (finding.id === 'region' && /\.govuk-back-link|\.govuk-phase-banner/.test(finding.target || '')) {
      return 'The automated check found that the Back link and Beta banner sit outside the main content area. GOV.UK pages often do this. Check that people using a screen reader can still find and use them.'
    }

    const explanations = {
      'button-name': 'People need to know what each button does, including when using a screen reader.',
      'color-contrast': 'Text that blends into its background can be hard to read, especially for people with low vision.',
      'document-title': 'A useful page title helps people identify the right page in browser tabs and screen reader announcements.',
      'form-field-multiple-labels': 'Conflicting field labels can make it unclear what information to enter.',
      'html-has-lang': 'Screen readers use the page language to pronounce words correctly.',
      'image-alt': 'People who cannot see an image need a text alternative when the image conveys information.',
      'label': 'People need to know what information to enter in each form field.',
      'landmark-one-main': 'A single main content area helps people using assistive technology find the page content.',
      'landmark-unique': 'Screen reader users use page landmarks to move around. Repeated banner areas can make navigation unclear.',
      'landmark-no-duplicate-banner': 'A page should usually have one main site banner. More than one can make it harder for screen reader users to move around.',
      'link-name': 'People need to understand where each link goes, including when hearing links out of context.',
      'region': 'Screen reader users use named areas to move around the page. Content outside these areas can be harder to find.'
    }
    return explanations[finding.id] || 'This may make part of the page harder to use. Check the highlighted element and decide whether it needs a change.'
  }

  function findingSolution(finding) {
    if (finding.id === 'region' && /\.govuk-back-link|\.govuk-phase-banner/.test(finding.target || '')) {
      return 'These elements are usually in the right place for a GOV.UK page. Do not move them just to clear the warning. Change the layout only if testing shows that people using a screen reader cannot find or use them.'
    }

    const solutions = {
      'button-name': 'Give the button a short, clear label that says what it does. For example, use “Save changes” instead of “Submit”.',
      'color-contrast': 'Change the text or background colour so the text is easier to read. Check the colours with a contrast checker.',
      'document-title': 'Give the page a short, specific title that describes its content and service.',
      'form-field-multiple-labels': 'Keep one clear label for the field. Move extra instructions into hint text and connect any error message to the field.',
      'html-has-lang': 'Set the page language to English in the HTML, for example `<html lang="en">`.',
      'image-alt': 'Add a short text alternative that explains the image’s purpose. Use empty alternative text (`alt=""`) if the image is only decorative.',
      'label': 'Add a visible label that tells people what to enter. Connect the label to the form field.',
      'landmark-one-main': 'Put the main service content inside one `<main>` element. Do not add a second main area.',
      'landmark-unique': 'Give each page area a clear purpose. Use one main area, and label any additional navigation or content areas that need a name.',
      'landmark-no-duplicate-banner': 'Use one page-wide header for the service banner. Change extra banner-like areas to ordinary sections or give them a more suitable role.',
      'link-name': 'Change the link text so it explains where the link goes, even when read on its own.',
      'region': 'Put the main service content inside the page’s `<main>` area. Use `<nav>` for navigation links. Only create a separately named area when it helps people move around; do not add landmarks just to silence the check.'
    }
    return solutions[finding.id] || 'Use “Show where it is on the page” to find the element. Check its purpose, then put it in the right page area or give it a clear name. See “More detail” for the checker’s technical information.'
  }

  function findingFixRequest(finding) {
    return [
      'Please review this possible accessibility issue and suggest a code fix.',
      'Issue: ' + findingTitle(finding),
      'Why it may matter: ' + findingExplanation(finding),
      'Suggested fix: ' + findingSolution(finding),
      finding.target ? 'Affected element: ' + finding.target : '',
      'Keep the existing service journey and behaviour unchanged. Explain the proposed change before applying it.'
    ].filter(Boolean).join('\n')
  }

  function updateFindingsProgress() {
    const progress = dialog.querySelector('.a11y-findings-progress')
    if (!progress) return
    const findings = record.findings || []
    if (!findings.length) {
      progress.textContent = ''
      progress.hidden = true
      return
    }
    const issueCount = findings.filter((finding) => finding.category !== 'Needs human judgement').length
    const manualCount = findings.length - issueCount
    const actionCount = findings.filter((finding) => Boolean(finding.actionStatus)).length
    const parts = []
    if (issueCount) parts.push(`${issueCount} possible issue${issueCount === 1 ? '' : 's'} found`)
    if (manualCount) parts.push(`${manualCount} check${manualCount === 1 ? '' : 's'} need${manualCount === 1 ? 's' : ''} manual review`)
    if (!actionCount) parts.push('No action recorded yet')
    else if (actionCount === findings.length) parts.push('An action has been recorded for every item')
    else parts.push(`Action recorded for ${actionCount} of ${findings.length} items`)
    progress.textContent = parts.join('. ') + '.'
    progress.hidden = false
  }

  function renderFindings() {
    const container = dialog.querySelector('.a11y-check-results')
    const findings = record.findings || []
    updateFindingsProgress()
    if (!findings.length) {
      container.innerHTML = ''
      return
    }
    container.innerHTML = findings.map((finding, index) => {
      const hasAction = Boolean(finding.actionStatus)
      const title = escapeHtml(findingTitle(finding))
      const actionMarkup = `
        <div class="a11y-action-form" data-action-form="${index}" ${hasAction ? 'hidden' : ''}>
          <label class="govuk-label" for="a11y-action-${index}">What have you done?</label>
          <select class="govuk-select a11y-finding-action" id="a11y-action-${index}" aria-describedby="a11y-action-error-${index}" data-finding-index="${index}">
            <option value="">Choose an action</option>
            ${['Fixed', 'Code-fix instructions shared', 'Waiting for review', 'Needs more work'].map((action) => `<option value="${action}"${finding.actionStatus === action ? ' selected' : ''}>${action}</option>`).join('')}
          </select>
          <label class="govuk-label" for="a11y-action-notes-${index}">Notes (optional)</label>
          <textarea class="govuk-textarea a11y-finding-action-notes" id="a11y-action-notes-${index}" rows="2" data-finding-index="${index}">${escapeHtml(finding.actionNotes || '')}</textarea>
          <p class="govuk-error-message" id="a11y-action-error-${index}" role="alert" data-action-error="${index}" hidden></p>
          <button type="button" class="govuk-button govuk-button--secondary a11y-record-action" data-finding-index="${index}">${hasAction ? 'Save changes' : 'Record action'}</button>
        </div>
        <div class="a11y-action-recorded" data-action-recorded="${index}" ${hasAction ? '' : 'hidden'}>
          <p class="govuk-body">Recorded action: <strong>${escapeHtml(finding.actionStatus || '')}</strong></p>
          ${finding.actionDate ? `<p class="govuk-body">Recorded on ${escapeHtml(formatActionDate(finding.actionDate))}.</p>` : ''}
          ${finding.actionNotes ? `<p class="govuk-body"><strong>Notes:</strong> ${escapeHtml(finding.actionNotes)}</p>` : ''}
          <button type="button" class="govuk-button govuk-button--secondary a11y-edit-action" data-finding-index="${index}">Edit action</button>
        </div>
      `
      const start = hasAction
        ? `<details class="govuk-details a11y-finding a11y-finding--recorded"><summary class="govuk-details__summary a11y-finding-summary" data-finding-summary="${index}"><span class="govuk-details__summary-text">${title}</span><strong class="govuk-tag govuk-tag--green">Checked</strong></summary><div class="govuk-details__text">`
        : '<article class="a11y-finding">'
      const end = hasAction ? '</div></details>' : '</article>'
      const heading = hasAction
        ? `<div class="a11y-finding-heading"><span class="a11y-status-badge">${escapeHtml(findingPriority(finding))}</span></div>`
        : `<div class="a11y-finding-heading"><h4 class="govuk-heading-s">${title}</h4><span class="a11y-status-badge">${escapeHtml(findingPriority(finding))}</span></div>`
      return `${start}
        ${heading}
        <p class="govuk-body">${escapeHtml(findingExplanation(finding))}</p>
        <p class="govuk-body"><strong>Practical fix:</strong> ${escapeHtml(findingSolution(finding))}</p>
        ${finding.nodesTargets && finding.nodesTargets.length ? `<button type="button" class="govuk-button govuk-button--secondary a11y-highlight" data-finding-index="${index}">Show where it is on the page</button>` : ''}
        <details class="a11y-finding-details a11y-code-help">
          <summary>Would you like help with a code fix?</summary>
          <p class="govuk-body">This checker cannot change the code. Copy this request to a developer or coding assistant. If you are using VS Code with Copilot, you can paste it into Copilot Chat.</p>
          <button type="button" class="govuk-button govuk-button--secondary a11y-copy-fix" data-finding-index="${index}">Copy code-fix request</button>
        </details>
        <details class="a11y-finding-details">
          <summary>More detail</summary>
          ${finding.description ? `<p class="govuk-body"><strong>What this check looks for:</strong> ${escapeHtml(finding.description)}</p>` : ''}
          ${finding.failureSummary ? `<p class="govuk-body"><strong>What the check reported:</strong> ${escapeHtml(finding.failureSummary)}</p>` : ''}
          <p class="govuk-body"><strong>Check name:</strong> ${escapeHtml(finding.help || finding.id)}</p>
          ${finding.target ? `<p class="govuk-body"><strong>Element to look at:</strong> <code>${escapeHtml(finding.target)}</code></p>` : ''}
          ${finding.wcag ? `<p class="govuk-body"><strong>WCAG reference:</strong> ${escapeHtml(finding.wcag.join(', '))}</p>` : ''}
        </details>
        ${actionMarkup}
      ${end}`
    }).join('')

    container.querySelectorAll('.a11y-highlight').forEach((button) => {
      button.addEventListener('click', () => {
        const finding = findings[Number(button.dataset.findingIndex)]
        document.querySelectorAll('.a11y-highlighted').forEach((element) => element.classList.remove('a11y-highlighted'))
        finding.nodesTargets.forEach((target) => {
          try {
            const element = document.querySelector(target)
            if (element) {
              element.classList.add('a11y-highlighted')
              element.scrollIntoView({ block: 'center' })
            }
          } catch (error) {}
        })
      })
      container.querySelectorAll('.a11y-copy-fix').forEach((button) => {
        button.addEventListener('click', () => {
          copyText(findingFixRequest(findings[Number(button.dataset.findingIndex)]), button)
        })
      })
    })
    container.querySelectorAll('.a11y-record-action').forEach((button) => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.findingIndex)
        const finding = findings[index]
        const action = container.querySelector(`.a11y-finding-action[data-finding-index="${index}"]`).value
        const notes = container.querySelector(`.a11y-finding-action-notes[data-finding-index="${index}"]`).value.trim()
        const error = container.querySelector(`[data-action-error="${index}"]`)
        if (!action) {
          error.textContent = 'Choose an action before recording it.'
          error.hidden = false
          return
        }
        error.hidden = true
        const date = new Date().toISOString()
        const previousStatus = finding.actionStatus
        const previousNotes = finding.actionNotes
        const previousDate = finding.actionDate
        const previousAutomatedReviewed = record.automatedReviewed
        const actionEntry = {
          findingId: finding.id,
          title: findingTitle(finding),
          target: finding.target || '',
          status: action,
          notes,
          date
        }
        record.fixes.push(actionEntry)
        finding.actionStatus = action
        finding.actionNotes = notes
        finding.actionDate = date
        record.automatedReviewed = findings.every((item) => Boolean(item.actionStatus))
        const saved = save()
        if (!saved) {
          record.fixes.pop()
          finding.actionStatus = previousStatus
          finding.actionNotes = previousNotes
          finding.actionDate = previousDate
          record.automatedReviewed = previousAutomatedReviewed
          error.textContent = 'Could not save this action. Browser storage may be unavailable. Your action has not been recorded.'
          error.hidden = false
          return
        }
        updateFindingsProgress()
        renderFindings()
        renderHandover()
        renderFixesReport()
        const summary = container.querySelector(`[data-finding-summary="${index}"]`)
        if (summary) summary.focus()
      })
    })
    container.querySelectorAll('.a11y-edit-action').forEach((button) => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.findingIndex)
        const card = button.closest('.a11y-finding')
        card.open = true
        container.querySelector(`[data-action-form="${index}"]`).hidden = false
        container.querySelector(`[data-action-recorded="${index}"]`).hidden = true
        const action = container.querySelector(`.a11y-finding-action[data-finding-index="${index}"]`)
        action.focus()
      })
    })
  }

  function renderCheck() {
    renderContext()
    renderFindings()
  }

  dialog.querySelector('.a11y-run-check').addEventListener('click', () => {
    const status = dialog.querySelector('.a11y-status')
    status.textContent = 'Running automated checks…'
    if (!window.axe) {
      status.textContent = 'axe-core could not be loaded.'
      return
    }
    markInProgress()
    window.axe.run(
      { exclude: [['[data-accessibility-tool]']] },
      { resultTypes: ['violations', 'incomplete'] }
    ).then((results) => {
      const mapped = []
      results.violations.forEach((finding) => mapped.push(mapFinding(finding, 'Error')))
      results.incomplete.forEach((finding) => mapped.push(mapFinding(finding, 'Needs human judgement')))
      record.findings = mapped
      record.automatedRunDate = new Date().toISOString()
      record.automatedReviewed = mapped.every((finding) => Boolean(finding.actionStatus))
      save()
      status.textContent = mapped.length
        ? 'Check complete. Review the results below; an automated warning may not mean something needs to change.'
        : 'Check complete. No issues were flagged.'
      renderFindings()
      renderHandover()
    }).catch(() => {
      status.textContent = 'The automated check could not complete. Try again and review the page manually.'
    })
  })

  function mapFinding(finding, category) {
    const firstNode = finding.nodes && finding.nodes[0]
    const nodesTargets = finding.nodes ? finding.nodes.map((node) => node.target && node.target.join(' ')).filter(Boolean) : []
    const tags = finding.tags || []
    const target = nodesTargets.join(', ')
    const previousAction = latestFixFor(finding.id, target)
    return {
      id: finding.id,
      impact: category === 'Needs human judgement' ? 'Needs human judgement' : (finding.impact || 'Unknown impact'),
      category,
      description: finding.description || finding.help,
      help: finding.help,
      failureSummary: firstNode ? firstNode.failureSummary : '',
      html: firstNode ? firstNode.html : '',
      target,
      nodesTargets,
      wcag: tags.filter((tag) => /^wcag/.test(tag)),
      actionStatus: previousAction ? previousAction.status : '',
      actionNotes: previousAction ? previousAction.notes : '',
      actionDate: previousAction ? previousAction.date : ''
    }
  }

  function latestFixFor(findingId, target) {
    const fixes = record.fixes || []
    for (let index = fixes.length - 1; index >= 0; index -= 1) {
      if (fixes[index].findingId === findingId && fixes[index].target === target) return fixes[index]
    }
    return null
  }

  function formatActionDate(value) {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString('en-GB')
  }

  function updateChecklistStatusBadge(item, status) {
    const badge = dialog.querySelector(`[data-status-badge="${item}"]`)
    if (!badge) return
    badge.textContent = status
    badge.className = 'govuk-tag ' + checklistTagClass(status)
    const select = dialog.querySelector(`[data-checklist-id="${item}"]`)
    if (select) select.value = status
    updateChecklistProgress()
  }

  function checklistTagClass(status) {
    if (status === 'Checked') return 'govuk-tag--green'
    if (status === 'Needs attention') return 'govuk-tag--yellow'
    if (status === 'Not applicable') return 'govuk-tag--blue'
    return 'govuk-tag--grey'
  }

  function updateChecklistProgress() {
    const progress = dialog.querySelector('.a11y-checklist-progress')
    if (!progress) return
    const checked = CHECKLIST.filter((item) => record.checklist[item.id] && record.checklist[item.id].status === 'Checked').length
    const attention = CHECKLIST.filter((item) => record.checklist[item.id] && record.checklist[item.id].status === 'Needs attention').length
    const notApplicable = CHECKLIST.filter((item) => record.checklist[item.id] && record.checklist[item.id].status === 'Not applicable').length
    progress.textContent = `${checked} of 16 checked · ${attention} need attention · ${notApplicable} not applicable`
  }

  function renderChecklist() {
    const container = dialog.querySelector('.a11y-checklist')
    const groups = {}
    CHECKLIST.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = []
      groups[item.category].push(item)
    })
    const checked = CHECKLIST.filter((item) => record.checklist[item.id] && record.checklist[item.id].status === 'Checked').length
    const attention = CHECKLIST.filter((item) => record.checklist[item.id] && record.checklist[item.id].status === 'Needs attention').length
    const notApplicable = CHECKLIST.filter((item) => record.checklist[item.id] && record.checklist[item.id].status === 'Not applicable').length
    let html = `<p class="govuk-body a11y-checklist-progress"><strong>${checked} of 16 checked</strong> · ${attention} need attention · ${notApplicable} not applicable</p>`
    Object.keys(groups).forEach((category) => {
      html += `<h4 class="govuk-heading-s">${escapeHtml(category)}</h4>`
      html += '<ul class="govuk-task-list a11y-task-list">'
      groups[category].forEach((item) => {
        const result = record.checklist[item.id] || { status: 'Not checked', notes: '' }
        const isOpen = checkingChecklistItem === item.id || result.status === 'Needs attention'
        html += `
          <li class="govuk-task-list__item">
            <div class="govuk-task-list__name-and-hint">
              <details class="a11y-task-details" data-checklist-details="${item.id}"${isOpen ? ' open' : ''}>
                <summary class="a11y-task-summary" aria-describedby="checklist-status-${item.id}">${escapeHtml(item.question)}</summary>
                <div class="a11y-task-guidance">
              <p class="govuk-body"><strong>Why it matters:</strong> ${escapeHtml(item.why)}</p>
              ${guidanceMarkup(item)}
              <div class="a11y-action-row">
                <button type="button" class="govuk-button govuk-button--secondary a11y-check-now" data-check-now="${item.id}">${checkingChecklistItem === item.id ? 'Checking now — test in the page' : 'Check now'}</button>
                <button type="button" class="govuk-button a11y-mark-checked" data-mark-checked="${item.id}">Mark checked</button>
              </div>
              <label class="govuk-label" for="status-${item.id}">Status</label>
              <select class="govuk-select a11y-status-select" id="status-${item.id}" data-checklist-id="${item.id}">
                ${['Not checked', 'Checked', 'Needs attention', 'Not applicable'].map((status) =>
                  `<option${result.status === status ? ' selected' : ''}>${status}</option>`
                ).join('')}
              </select>
              <label class="govuk-label" for="notes-${item.id}">Evidence or notes</label>
              <textarea class="govuk-textarea" id="notes-${item.id}" rows="3" data-checklist-notes="${item.id}">${escapeHtml(result.notes)}</textarea>
                </div>
              </details>
            </div>
            <div class="govuk-task-list__status" id="checklist-status-${item.id}">
              <strong class="govuk-tag ${checklistTagClass(result.status)}" data-status-badge="${item.id}">${escapeHtml(result.status)}</strong>
            </div>
          </li>
        `
      })
      html += '</ul>'
    })
    container.innerHTML = html
    container.querySelectorAll('[data-checklist-id]').forEach((select) => {
      select.addEventListener('change', () => {
        markInProgress()
        const item = select.dataset.checklistId
        record.checklist[item] = record.checklist[item] || { status: 'Not checked', notes: '' }
        record.checklist[item].status = select.value
        save()
        updateChecklistStatusBadge(item, select.value)
        renderHandover()
      })
    })
    container.querySelectorAll('[data-checklist-notes]').forEach((textarea) => {
      textarea.addEventListener('change', () => {
        markInProgress()
        const item = textarea.dataset.checklistNotes
        record.checklist[item] = record.checklist[item] || { status: 'Not checked', notes: '' }
        record.checklist[item].notes = textarea.value
        save()
        renderHandover()
      })
      textarea.addEventListener('input', () => {
        const item = textarea.dataset.checklistNotes
        record.checklist[item] = record.checklist[item] || { status: 'Not checked', notes: '' }
        record.checklist[item].notes = textarea.value
        markInProgress()
        clearTimeout(checklistSaveTimer)
        const saveStatus = dialog.querySelector('.a11y-save-status')
        if (saveStatus) saveStatus.textContent = 'Saving…'
        checklistSaveTimer = setTimeout(() => {
          save()
          renderHandover()
        }, 500)
      })
    })
    container.querySelectorAll('[data-mark-checked]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = button.dataset.markChecked
        record.checklist[item] = record.checklist[item] || { status: 'Not checked', notes: '' }
        record.checklist[item].status = 'Checked'
        if (checkingChecklistItem === item) checkingChecklistItem = null
        markInProgress()
        save()
        updateChecklistStatusBadge(item, 'Checked')
        button.textContent = 'Checked'
        renderHandover()
      })
    })
    container.querySelectorAll('[data-check-now]').forEach((button) => {
      button.addEventListener('click', () => {
        const item = button.dataset.checkNow
        showCheckGuide(item)
      })
    })
    renderCustom()
  }

  function renderCustom() {
    const container = dialog.querySelector('.a11y-custom-list')
    container.innerHTML = record.customConsiderations.length ? `
      <ul class="govuk-task-list a11y-task-list">
        ${record.customConsiderations.map((item, index) => `
          <li class="govuk-task-list__item">
            <div class="govuk-task-list__name-and-hint">
              <details class="a11y-task-details"${item.status === 'Needs attention' ? ' open' : ''}>
                <summary class="a11y-task-summary" aria-describedby="custom-task-status-${index}">${escapeHtml(item.question)}</summary>
                <div class="a11y-task-guidance">
                  <label class="govuk-label" for="custom-status-${index}">Status</label>
                  <select class="govuk-select a11y-custom-status" id="custom-status-${index}" data-custom-index="${index}">
                    ${['Not checked', 'Checked', 'Needs attention', 'Not applicable'].map((status) =>
                      `<option${item.status === status ? ' selected' : ''}>${status}</option>`
                    ).join('')}
                  </select>
                  <label class="govuk-label" for="custom-notes-${index}">Evidence or notes</label>
                  <textarea class="govuk-textarea a11y-custom-notes" id="custom-notes-${index}" rows="3" data-custom-index="${index}">${escapeHtml(item.notes)}</textarea>
                  <button type="button" class="govuk-button govuk-button--warning a11y-remove-custom" data-custom-index="${index}">Remove</button>
                </div>
              </details>
            </div>
            <div class="govuk-task-list__status" id="custom-task-status-${index}">
              <strong class="govuk-tag ${checklistTagClass(item.status)}" data-custom-status-badge="${index}">${escapeHtml(item.status)}</strong>
            </div>
          </li>
        `).join('')}
      </ul>
    ` : ''
    container.querySelectorAll('.a11y-custom-status').forEach((select) => {
      select.addEventListener('change', () => {
        record.customConsiderations[Number(select.dataset.customIndex)].status = select.value
        save()
        markInProgress()
        const badge = select.closest('li').querySelector('.govuk-tag')
        if (badge) {
          badge.textContent = select.value
          badge.className = 'govuk-tag ' + checklistTagClass(select.value)
        }
        renderHandover()
      })
    })
    container.querySelectorAll('.a11y-custom-notes').forEach((textarea) => {
      textarea.addEventListener('change', () => {
        record.customConsiderations[Number(textarea.dataset.customIndex)].notes = textarea.value
        save()
        markInProgress()
        renderHandover()
      })
    })
    container.querySelectorAll('.a11y-remove-custom').forEach((button) => {
      button.addEventListener('click', () => {
        record.customConsiderations.splice(Number(button.dataset.customIndex), 1)
        save()
        renderCustom()
        renderHandover()
      })
    })
  }

  dialog.querySelector('.a11y-add-custom').addEventListener('click', () => {
    const question = window.prompt('Describe the custom accessibility consideration')
    if (!question || !question.trim()) return
    record.customConsiderations.push({ question: question.trim(), status: 'Not checked', notes: '' })
    markInProgress()
    save()
    renderCustom()
    renderHandover()
  })

  function readinessIsPossible() {
    const checklistReviewed = CHECKLIST.every((item) => {
      const result = record.checklist[item.id]
      if (!result || result.status === 'Not checked') return false
      if (result.status === 'Not applicable') return Boolean(result.notes && result.notes.trim())
      return true
    }) && record.customConsiderations.every((item) => item.status !== 'Not checked')
    const findingsReviewed = record.findings.length === 0 || record.findings.every((finding) => Boolean(finding.actionStatus))
    const outstandingResolved = !record.outstandingIssues.trim() || record.outstandingAccepted
    const decisionsRecorded = Boolean(record.decisions.trim())
    return checklistReviewed && findingsReviewed && outstandingResolved && decisionsRecorded
  }

  function renderHandover() {
    const container = dialog.querySelector('.a11y-page-fields')
    container.innerHTML = `
      <dl class="govuk-summary-list">
        <div class="govuk-summary-list__row"><dt class="govuk-summary-list__key">Page name</dt><dd class="govuk-summary-list__value"><input class="govuk-input" id="a11y-page-name" value="${escapeHtml(record.name)}"></dd></div>
        <div class="govuk-summary-list__row"><dt class="govuk-summary-list__key">Page identifier</dt><dd class="govuk-summary-list__value"><code>${escapeHtml(record.identifier)}</code></dd></div>
        <div class="govuk-summary-list__row"><dt class="govuk-summary-list__key">Readiness status</dt><dd class="govuk-summary-list__value">${escapeHtml(record.status)}</dd></div>
      </dl>
      ${field('Accessibility decisions', 'decisions', record.decisions)}
      ${field('Expected keyboard behaviour', 'keyboardBehaviour', record.keyboardBehaviour)}
      ${field('Expected focus behaviour', 'focusBehaviour', record.focusBehaviour)}
      ${field('Screen reader considerations', 'screenReader', record.screenReader)}
      ${field('Error handling requirements', 'errorHandling', record.errorHandling)}
      ${field('Outstanding accessibility issues', 'outstandingIssues', record.outstandingIssues)}
      <label class="govuk-label" for="outstandingAccepted">
        <input type="checkbox" id="outstandingAccepted" ${record.outstandingAccepted ? 'checked' : ''}>
        Outstanding issues are resolved or explicitly accepted for handover
      </label>
      ${field('Testing notes', 'testingNotes', record.testingNotes)}
      ${field('Additional developer requirements', 'additionalRequirements', record.additionalRequirements)}
      <button type="button" class="govuk-button a11y-mark-ready" ${readinessIsPossible() ? '' : 'disabled'}>Mark page ready for development</button>
      ${record.status === 'Ready for development' || record.status === 'Needs re-review' ? '<button type="button" class="govuk-button govuk-button--secondary a11y-reopen">Reopen for review</button>' : ''}
    `

    container.querySelectorAll('[data-record-field]').forEach((element) => {
      element.addEventListener('change', () => {
        record[element.dataset.recordField] = element.value
        markInProgress()
        save()
        renderHandover()
      })
    })
    container.querySelector('#a11y-page-name').addEventListener('change', (event) => {
      record.name = event.target.value || pageName()
      save()
      renderHandover()
    })
    container.querySelector('#outstandingAccepted').addEventListener('change', (event) => {
      record.outstandingAccepted = event.target.checked
      save()
      renderHandover()
    })
    container.querySelector('.a11y-mark-ready').addEventListener('click', () => {
      if (!readinessIsPossible()) return
      record.status = 'Ready for development'
      record.lastReadyDate = new Date().toISOString()
      record.lastReviewedDate = new Date().toISOString()
      record.fingerprint = STORAGE.fingerprint()
      record.needsReReview = false
      save()
      renderHandover()
      renderOverview()
    })
    const reopen = container.querySelector('.a11y-reopen')
    if (reopen) reopen.addEventListener('click', () => {
      record.status = 'In progress'
      record.needsReReview = false
      save()
      renderHandover()
      renderOverview()
    })
    dialog.querySelector('.a11y-handover-preview').value = HANDOVER.pageMarkdown(record)
    renderFixesReport()
  }

  function renderFixesReport() {
    const preview = dialog.querySelector('.a11y-fixes-preview')
    if (preview) preview.value = HANDOVER.fixesMarkdown(record)
  }

  function field(label, key, value) {
    return `
      <label class="govuk-label" for="a11y-field-${key}">${escapeHtml(label)}</label>
      <textarea class="govuk-textarea" id="a11y-field-${key}" rows="3" data-record-field="${key}">${escapeHtml(value)}</textarea>
    `
  }

  dialog.querySelector('.a11y-copy-page').addEventListener('click', (event) => copyText(dialog.querySelector('.a11y-handover-preview').value, event.currentTarget))
  dialog.querySelector('.a11y-download-page').addEventListener('click', () => downloadMarkdown(dialog.querySelector('.a11y-handover-preview').value, 'accessibility-handover-' + identifier.replace(/[^a-z0-9]+/gi, '-') + '.md'))
  dialog.querySelector('.a11y-edit-page').addEventListener('click', (event) => {
    record.handoverMarkdown = dialog.querySelector('.a11y-handover-preview').value
    save()
    event.currentTarget.textContent = 'Edited notes saved'
  })

  function renderOverview() {
    const data = STORAGE.loadAll()
    const records = Object.values(data.pages)
    const counts = { 'Not started': 0, 'In progress': 0, 'Ready for development': 0, 'Needs re-review': 0 }
    records.forEach((item) => { counts[item.status] = (counts[item.status] || 0) + 1 })
    dialog.querySelector('.a11y-overview-summary').innerHTML = `
      <ul class="govuk-list">
        <li>Total registered pages: <strong>${records.length}</strong></li>
        <li>Not started: <strong>${counts['Not started']}</strong></li>
        <li>In progress: <strong>${counts['In progress']}</strong></li>
        <li>Ready for development: <strong>${counts['Ready for development']}</strong></li>
        <li>Needs re-review: <strong>${counts['Needs re-review']}</strong></li>
      </ul>
    `
    dialog.querySelector('.a11y-overview-list').innerHTML = records.length ? `
      <table class="govuk-table">
        <caption class="govuk-table__caption govuk-table__caption--m">Registered prototype pages</caption>
        <thead class="govuk-table__head"><tr class="govuk-table__row"><th class="govuk-table__header">Page</th><th class="govuk-table__header">Status</th><th class="govuk-table__header">Outstanding considerations</th><th class="govuk-table__header">Last reviewed</th></tr></thead>
        <tbody class="govuk-table__body">${records.map((item) => `
          <tr class="govuk-table__row">
            <td class="govuk-table__cell"><button type="button" class="govuk-link a11y-open-page" data-page-id="${escapeHtml(item.identifier)}">${escapeHtml(item.name)}</button><br><code>${escapeHtml(item.url)}</code></td>
            <td class="govuk-table__cell">${escapeHtml(item.status)}</td>
            <td class="govuk-table__cell">${outstandingCount(item)}</td>
            <td class="govuk-table__cell">${escapeHtml(item.lastReviewedDate ? new Date(item.lastReviewedDate).toLocaleDateString('en-GB') : 'Not recorded')}</td>
          </tr>
        `).join('')}</tbody>
      </table>
    ` : '<p class="govuk-body">No pages are registered yet.</p>'
    dialog.querySelectorAll('.a11y-open-page').forEach((button) => {
      button.addEventListener('click', () => {
        const target = data.pages[button.dataset.pageId]
        if (target.url) window.location.assign(target.url)
      })
    })
  }

  function outstandingCount(item) {
    let count = 0
    CHECKLIST.forEach((check) => {
      const result = item.checklist[check.id]
      if (!result || result.status === 'Not checked' || result.status === 'Needs attention') count += 1
    })
    count += (item.findings || []).filter((finding) => !finding.actionStatus).length
    if (item.outstandingIssues && !item.outstandingAccepted) count += 1
    return count
  }

  dialog.querySelector('.a11y-combined-copy').addEventListener('click', (event) => copyText(HANDOVER.combinedMarkdown(STORAGE.loadAll()), event.currentTarget))
  dialog.querySelector('.a11y-combined-download').addEventListener('click', () => downloadMarkdown(HANDOVER.combinedMarkdown(STORAGE.loadAll()), 'combined-accessibility-handover.md'))
  dialog.querySelector('.a11y-combined-fixes-download').addEventListener('click', () => downloadMarkdown(HANDOVER.combinedFixesMarkdown(STORAGE.loadAll()), 'combined-accessibility-fixes-report.md'))
  dialog.querySelector('.a11y-export-json').addEventListener('click', () => downloadMarkdown(JSON.stringify(STORAGE.loadAll(), null, 2), 'accessibility-review-data.json'))
  dialog.querySelector('.a11y-copy-fixes').addEventListener('click', (event) => copyText(dialog.querySelector('.a11y-fixes-preview').value, event.currentTarget))
  dialog.querySelector('.a11y-download-fixes').addEventListener('click', () => downloadMarkdown(dialog.querySelector('.a11y-fixes-preview').value, 'accessibility-fixes-report-' + identifier.replace(/[^a-z0-9]+/gi, '-') + '.md'))

  dialog.querySelector('.govuk-file-upload').addEventListener('change', (event) => {
    const file = event.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const incoming = STORAGE.importData(String(reader.result))
        const existing = STORAGE.loadAll()
        const conflicts = Object.keys(incoming.pages).filter((identifierToImport) => existing.pages[identifierToImport])
        if (conflicts.length && !window.confirm('Existing review records will be replaced for ' + conflicts.length + ' page(s). Continue?')) return
        Object.keys(incoming.pages).forEach((identifierToImport) => { existing.pages[identifierToImport] = incoming.pages[identifierToImport] })
        if (!STORAGE.saveAll(existing)) throw new Error('The browser could not save the imported data.')
        if (incoming.pages[identifier]) record = incoming.pages[identifier]
        window.alert('Accessibility review data imported.')
        renderOverview()
        renderHandover()
      } catch (error) {
        window.alert(error.message)
      }
    }
    reader.readAsText(file)
  })

  // Set an initial fingerprint once a record is first created.
  if (!record.fingerprint) {
    record.fingerprint = STORAGE.fingerprint()
    save()
  }
  renderCheck()
  renderChecklist()
  renderHandover()
  renderOverview()
})()
