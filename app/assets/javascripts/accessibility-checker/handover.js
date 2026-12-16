(function (window) {
  function checklistLines(record) {
    const lines = []
    window.AccessibilityChecklist.forEach((item) => {
      const result = record.checklist[item.id] || { status: 'Not checked', notes: '' }
      lines.push('- ' + item.question)
      lines.push('  Status: ' + result.status)
      if (result.notes) lines.push('  Notes: ' + result.notes)
    })
    return lines.join('\n')
  }

  function findingsLines(record) {
    if (!record.findings.length) return '- No automated findings have been recorded.'
    return record.findings.map((finding) => {
      return '- ' + (finding.impact || 'Unknown impact') + ': ' + (finding.description || finding.id) +
        '\n  Element: ' + (finding.html || 'Not recorded') +
        '\n  Action status: ' + (finding.actionStatus || 'No action recorded')
    }).join('\n')
  }

  function fixActionLines(record) {
    if (!record.fixes || !record.fixes.length) return '- No fixes or follow-up actions have been recorded.'
    return record.fixes.map((action) => {
      const date = action.date ? new Date(action.date) : null
      const recorded = date && !Number.isNaN(date.getTime()) ? date.toLocaleString('en-GB') : 'Date not recorded'
      return '- ' + (action.title || action.findingId || 'Accessibility finding') +
        '\n  Status: ' + action.status +
        '\n  Recorded: ' + recorded +
        (action.target ? '\n  Affected element: ' + action.target : '') +
        (action.notes ? '\n  Notes: ' + action.notes : '')
    }).join('\n')
  }

  function section(title, value) {
    return '### ' + title + '\n\n' + (value && value.trim() ? value.trim() : 'None recorded.')
  }

  window.AccessibilityHandover = {
    pageMarkdown: function (record) {
      const lines = [
        '# Accessibility handover: ' + record.name,
        '',
        '**Page URL:** ' + record.url,
        '**Page identifier:** ' + record.identifier,
        '**Accessibility review status:** ' + record.status,
        '',
        '## Recorded in the designer review',
        '',
        '- Requirements recorded by the designer are separated from suggested checks and outstanding issues.',
        '- Automated checks do not certify the page as accessible.',
        '- This document records prototype design decisions, not implemented or tested service behaviour.',
        '',
        section('Accessibility decisions', record.decisions),
        '',
        section('Expected keyboard behaviour', record.keyboardBehaviour),
        '',
        section('Expected focus behaviour', record.focusBehaviour),
        '',
        section('Screen reader considerations', record.screenReader),
        '',
        section('Error handling requirements', record.errorHandling),
        '',
        section('Outstanding accessibility issues', record.outstandingIssues),
        record.outstandingAccepted ? '\nAccepted for handover: Yes\n' : '\nAccepted for handover: No or not recorded\n',
        '',
        section('Testing notes', record.testingNotes),
        '',
        section('Additional developer requirements', record.additionalRequirements),
        '',
        '## Checklist results',
        '',
        checklistLines(record),
        '',
        '## Automated findings',
        '',
        findingsLines(record),
        '',
        '## Fixes and actions recorded',
        '',
        fixActionLines(record),
        '',
        '**Actions recorded for all current findings:** ' + (record.automatedReviewed ? 'Yes' : 'No'),
        '**Last reviewed:** ' + (record.lastReviewedDate || 'Not recorded'),
        '**Last marked ready:** ' + (record.lastReadyDate || 'Not recorded'),
        '',
        '## Suggested requirements needing confirmation',
        '',
        '- Context guidance and automated findings above are suggestions unless the designer has recorded them as decisions.',
        ''
      ]
      if (record.customConsiderations.length) {
        lines.push('## Custom accessibility considerations', '')
        record.customConsiderations.forEach((item) => {
          lines.push('- ' + item.question + '\n  Status: ' + item.status + '\n  Notes: ' + (item.notes || ''))
        })
      }
      return lines.join('\n')
    },
    fixesMarkdown: function (record) {
      return [
        '# Accessibility fixes report: ' + record.name,
        '',
        '**Page URL:** ' + record.url,
        '**Page identifier:** ' + record.identifier,
        '',
        'This report records actions chosen by the reviewer. “Fixed” is a reviewer report and does not confirm that the change was independently tested.',
        '',
        '## Actions',
        '',
        fixActionLines(record),
        ''
      ].join('\n')
    },
    combinedFixesMarkdown: function (data) {
      const pages = Object.values(data.pages)
      const lines = ['# Combined accessibility fixes report', '']
      if (!pages.length) lines.push('No prototype pages have been registered.', '')
      pages.forEach((record) => {
        lines.push('## ' + record.name, '', '**Page URL:** ' + record.url, '', fixActionLines(record), '', '---', '')
      })
      return lines.join('\n')
    },
    combinedMarkdown: function (data) {
      const pages = Object.values(data.pages)
      const counts = { 'Not started': 0, 'In progress': 0, 'Ready for development': 0, 'Needs re-review': 0 }
      pages.forEach((record) => { counts[record.status] = (counts[record.status] || 0) + 1 })
      const lines = [
        '# Combined accessibility handover',
        '',
        '## Service overview',
        '',
        '- Registered pages: ' + pages.length,
        '- Not started: ' + counts['Not started'],
        '- In progress: ' + counts['In progress'],
        '- Ready for development: ' + counts['Ready for development'],
        '- Needs re-review: ' + counts['Needs re-review'],
        '',
        'This list contains browser-registered pages only. It does not imply that it contains every possible prototype page.',
        '',
        'Automated checks do not certify that a page or the implemented service is accessible.',
        '',
        '## Accessibility review summary',
        '',
        '### Shared accessibility considerations',
        '',
        '- Use GOV.UK Design System components and patterns where appropriate.',
        '- Support keyboard use, visible focus and a logical focus order.',
        '- Do not communicate essential information by colour, position or appearance alone.',
        '- Document keyboard, focus, error and screen reader behaviour for development.',
        '- Record manual testing and accessibility assumptions separately from automated findings.',
        '',
        '## Page-specific requirements',
        ''
      ]
      if (!pages.length) lines.push('No prototype pages have been registered.')
      pages.forEach((record) => {
        lines.push(window.AccessibilityHandover.pageMarkdown(record), '')
        lines.push('---', '')
      })
      lines.push('## Development and testing considerations', '',
        '- Confirm recorded requirements against the implemented service.',
        '- Test keyboard interaction, zoom, reflow and screen reader behaviour.',
        '- Re-test dynamic content, validation and focus management.',
        '- Completed design review status means design review is complete, not that implementation is certified accessible.',
        '')
      return lines.join('\n')
    }
  }
})(window)
