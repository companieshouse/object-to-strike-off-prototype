(function (window) {
  const CATEGORY_PATTERNS = 'Patterns and components'
  const CATEGORY_HANDOVER = 'Prototyping and handover'

  window.AccessibilityChecklist = [
    {
      id: 'components', category: CATEGORY_PATTERNS, question: 'GOV.UK Design System components and patterns used where appropriate.',
      why: 'Standard components have established interaction and accessibility behaviour.',
      guidance: 'Compare the design with the GOV.UK Design System and use the closest matching pattern where it meets the user need.',
      steps: ['Identify what the person needs to do, such as choose one option or enter an address.', 'Search the GOV.UK Design System for a component or service pattern that supports that task.', 'Compare your prototype with its guidance, including labels, hints, errors and expected behaviour. If you choose not to use it, note why.']
    },
    {
      id: 'custom', category: CATEGORY_PATTERNS, question: 'Where a new or custom interaction is necessary, accessibility has been considered and documented.',
      why: 'Custom interactions do not inherit the tested behaviour of GOV.UK components.',
      guidance: 'Write down how the interaction works for keyboard and assistive technology users, as well as what happens visually.',
      steps: ['Describe what the interaction does and why an existing GOV.UK component does not meet the need.', 'Specify how to reach, operate and leave it with a keyboard, and where focus goes after each action.', 'Describe its name, role, state and any changes that need announcing to screen readers. Ask another designer or accessibility specialist to review it.']
    },
    {
      id: 'no-pointer', category: CATEGORY_PATTERNS, question: 'Interaction works without relying on mouse or touch.',
      why: 'People use keyboards, switches and assistive technologies instead of a pointer.',
      guidance: 'Complete the task using only the keyboard; do not use a mouse, trackpad or touchscreen.',
      steps: ['Reload the page, then put your mouse aside. Use Tab and Shift+Tab to move between controls.', 'Use Enter or Space to activate buttons and links; use arrow keys for radio buttons and select menus where appropriate.', 'Complete the whole task, including any reveals, dialogs and error recovery. Record anything you cannot reach or operate.']
    },
    {
      id: 'focus-behaviour', category: CATEGORY_PATTERNS, question: 'Keyboard focus behaviour considered.',
      why: 'Predictable focus helps people understand where they are and what happens next.',
      guidance: 'Check where focus starts, where it moves after actions, and whether it returns when temporary content closes.',
      steps: ['Use the keyboard to open each menu, reveal, dialog or other changing content.', 'After each action, check whether focus stays put or moves to a useful place. Decide what should happen and record it.', 'Close or finish the interaction and check focus returns to a sensible location, rather than disappearing or jumping to the start of the page.']
    },
    {
      id: 'focus-order', category: CATEGORY_PATTERNS, question: 'Logical focus order.',
      why: 'A focus order that follows visual and reading order is easier to use.',
      guidance: 'Tab through the page from the top and check that focus follows the same meaningful order as the content.',
      steps: ['Start at the top of the page and press Tab repeatedly; use Shift+Tab to move backwards.', 'Watch the focus indicator and say which item receives focus each time. Check that related items are reached in a sensible order.', 'Look for skipped controls, unexpected jumps or focus moving behind an open panel. Note the place and expected order.']
    },
    {
      id: 'visible-focus', category: CATEGORY_PATTERNS, question: 'Visible focus retained.',
      why: 'People need to see which control or element currently has keyboard focus.',
      guidance: 'Tab to every interactive element and make sure you can clearly see which one is focused.',
      steps: ['Use Tab to visit links, buttons, fields and other controls on the page.', 'For each one, check that a visible outline or other clear marker appears and is not hidden under another element.', 'Check the focus marker against the background and when content is zoomed. Record any control where it is hard to see.']
    },
    {
      id: 'error-states', category: CATEGORY_PATTERNS, question: 'Error states designed accessibly.',
      why: 'People need to identify and recover from errors without repeated effort.',
      guidance: 'Submit the form with required information missing and follow the error messages through to correcting them.',
      steps: ['Submit the form empty or with an invalid answer, using test data only.', 'Check that an error summary explains the problem and links to the affected field; check the field also has a clear inline message.', 'Follow an error link with the keyboard. Confirm focus and reading position make sense, then correct the answer and check the error clears.']
    },
    {
      id: 'labels-validation', category: CATEGORY_PATTERNS, question: 'Labels, instructions and validation positioned appropriately.',
      why: 'People need to understand what information to enter before and after making a mistake.',
      guidance: 'Inspect each form field and check its label, help text and any required format or error instructions.',
      steps: ['For each field, check there is a visible label that says what information is needed; do not rely on placeholder text alone.', 'Check instructions appear before the person needs them and explain formats or choices using a short example where useful.', 'Trigger an error and check the message identifies the field and explains how to fix it. Ask whether the label and error would still make sense when read aloud.']
    },
    {
      id: 'timing', category: CATEGORY_PATTERNS, question: 'Users are given enough time to complete interactions.',
      why: 'People may need more time because of disability, access needs or assistive technology.',
      guidance: 'Find any timeout, countdown or automatically changing content and decide what happens if someone needs more time.',
      steps: ['Look for session timeouts, countdowns, timed questions, carousels or content that disappears automatically.', 'Ask whether the time limit is essential. If it is, specify a warning and a way to extend time or continue without losing work.', 'Check any timeout message is clear and the person can return to their task. Record what the design should do; do not assume a timeout is acceptable because it is not visible in the prototype.']
    },
    {
      id: 'not-colour', category: CATEGORY_PATTERNS, question: 'Information communicated without relying solely on colour, position or visual appearance.',
      why: 'Visual cues may not be perceivable to people with low vision or colour blindness.',
      guidance: 'Check whether someone can understand each message if they cannot distinguish the colours or see the layout.',
      steps: ['Look for meaning shown by colour, such as a red error, green success or highlighted required field.', 'Check the same meaning is also written in text or conveyed through a programmatic label or structure.', 'Check instructions do not say only “use the button on the right” or “choose the green option”; identify the control by its name or text instead.']
    },
    {
      id: 'keyboard-checked', category: CATEGORY_HANDOVER, question: 'Prototype has been checked using a keyboard.',
      why: 'Keyboard testing reveals blocked, missing or unexpected focus behaviour.',
      guidance: 'Do a complete keyboard-only journey and record what you actually tested and what happened.',
      steps: ['Reload the prototype and avoid using the mouse. Start at the first page and use Tab, Shift+Tab, Enter, Space and arrow keys as needed.', 'Follow the main journey, including errors, conditional content and confirmation pages. Check focus remains visible and moves in a useful order.', 'Write down the pages and steps you tested, what worked, and any issues. Only mark this checked after you have done the test; do not treat this guide as evidence of completion.']
    },
    {
      id: 'zoom-400', category: CATEGORY_HANDOVER, question: 'Prototype has been checked at 400% zoom.',
      why: 'Zoom can expose horizontal scrolling, clipped content and layout failures.',
      guidance: 'Increase browser zoom to 400% and make sure the page can still be read and used without losing content.',
      steps: ['At a desktop-sized browser window, use the browser zoom menu or Ctrl/Cmd and + until zoom reaches 400%.', 'Read from top to bottom. Check text is not clipped, controls do not overlap and you can reach every action.', 'Check whether ordinary content needs scrolling in two directions. Record the browser, page and any layout problems. If your setup cannot represent 400%, note the limitation rather than marking it tested.']
    },
    {
      id: 'screen-reader', category: CATEGORY_HANDOVER, question: 'Important screen reader behaviours have been considered.',
      why: 'People need meaningful names, structure and announcements to understand and use the page.',
      guidance: 'Think through what a screen reader user hears as they navigate the page and when its content changes.',
      steps: ['Check that headings describe the page and form sections, and that reading order makes sense without seeing the layout.', 'Check controls have useful names and group labels; a screen reader should identify what each field or button is for.', 'For changing content, errors and dialogs, decide what should be announced and where focus should go. If possible, try a screen reader such as VoiceOver, NVDA or JAWS and record the actual result separately.']
    },
    {
      id: 'requirements-docs', category: CATEGORY_HANDOVER, question: 'Accessibility requirements and behaviours documented for developers.',
      why: 'Developer handover prevents assumptions and missing accessible behaviour.',
      guidance: 'Write implementation-independent requirements that explain expected keyboard, focus, announcement and error behaviour.',
      steps: ['For each important interaction, describe how it should work with a keyboard and what happens to focus.', 'Record what assistive technology users should hear when content changes, and how labels, errors and instructions relate to fields.', 'Put requirements in the page handover and link them to the relevant design. Keep confirmed design decisions separate from suggestions that still need agreement.']
    },
    {
      id: 'peer-review', category: CATEGORY_HANDOVER, question: 'Complex or novel interactions had an accessibility peer review before development.',
      why: 'Peer review helps identify missed interaction and assistive technology concerns.',
      guidance: 'Ask a colleague with accessibility knowledge to review the design before it is built, then capture the outcome.',
      steps: ['Identify interactions that are custom, complex or have significant focus or announcement behaviour.', 'Share the prototype and explain the intended keyboard, screen reader and error behaviour with a peer reviewer.', 'Record who reviewed it, the date, questions raised and decisions or follow-up actions. If no suitable reviewer was available, record that as outstanding rather than implying review happened.']
    },
    {
      id: 'user-testing', category: CATEGORY_HANDOVER, question: 'Any accessibility assumptions have been tested with users.',
      why: 'Assumptions can hide barriers that only user testing reveals.',
      guidance: 'List assumptions about how people with access needs will use the service and decide which need testing with users.',
      steps: ['Write down assumptions, for example that an instruction is understandable or a task can be completed using a keyboard.', 'Where possible, plan research with people who have relevant access needs, using an appropriate accessible research setup.', 'Record the research method, what was observed and what changed as a result. Do not mark an assumption tested unless research with users actually took place.']
    }
  ]

  window.AccessibilityContextChecks = function () {
    const result = []
    const pageHas = function (selector) {
      return Array.from(document.querySelectorAll(selector)).some((element) => !element.closest('[data-accessibility-tool]'))
    }

    if (pageHas('input, textarea, select')) {
      result.push({ title: 'Form controls', text: 'Check control labels, instructions, hint text and error associations.' })
    }
    if (pageHas('input[type="radio"], input[type="checkbox"]')) {
      result.push({ title: 'Radio buttons and checkboxes', text: 'Check fieldset legends, focus order and conditional reveal behaviour.' })
    }
    if (pageHas('[role="alert"], .govuk-error-summary')) {
      result.push({ title: 'Errors and alerts', text: 'Check summary links, inline associations, focus and screen reader announcements.' })
    }
    if (pageHas('[aria-live], [role="status"], [role="alert"], dialog')) {
      result.push({ title: 'Dynamic or announced content', text: 'Check live region wording, timing and whether focus changes where appropriate.' })
    }
    if (pageHas('[role="tab"], [role="dialog"], [role="menu"], [role="combobox"], [aria-expanded]')) {
      result.push({ title: 'Custom interaction', text: 'Check keyboard operation, semantics, focus management and accessibility peer review.' })
    }
    return result
  }
})(window)
