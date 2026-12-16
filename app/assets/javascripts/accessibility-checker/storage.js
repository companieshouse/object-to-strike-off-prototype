(function (window) {
  const NAMESPACE = 'govukPrototypeAccessibility'
  const SCHEMA_VERSION = 1

  function defaultRecord(identifier, name, url) {
    return {
      schemaVersion: SCHEMA_VERSION,
      identifier,
      name,
      url,
      status: 'Not started',
      checklist: {},
      findings: [],
      fixes: [],
      automatedReviewed: false,
      automatedRunDate: null,
      decisions: '',
      keyboardBehaviour: '',
      focusBehaviour: '',
      screenReader: '',
      errorHandling: '',
      outstandingIssues: '',
      outstandingAccepted: false,
      testingNotes: '',
      additionalRequirements: '',
      handoverMarkdown: '',
      customConsiderations: [],
      lastReviewedDate: null,
      lastReadyDate: null,
      fingerprint: null,
      needsReReview: false
    }
  }

  function normalizeRecord(value, identifier) {
    if (!value || typeof value !== 'object') return null
    const record = defaultRecord(identifier, value.name || document.title || identifier, value.url || location.href)
    if (typeof value.identifier === 'string' && value.identifier === identifier) record.identifier = value.identifier
    else return null
    Object.keys(record).forEach((key) => {
      if (Object.prototype.hasOwnProperty.call(value, key)) record[key] = value[key]
    })
    if (!record.checklist || typeof record.checklist !== 'object') record.checklist = {}
    if (!Array.isArray(record.findings)) record.findings = []
    if (!Array.isArray(record.fixes)) record.fixes = []
    if (!Array.isArray(record.customConsiderations)) record.customConsiderations = []
    if (!['Not started', 'In progress', 'Ready for development', 'Needs re-review'].includes(record.status)) record.status = 'Not started'
    record.schemaVersion = SCHEMA_VERSION
    return record
  }

  function contentFingerprint() {
    const clone = document.documentElement.cloneNode(true)
    clone.querySelectorAll('[data-accessibility-tool], script, style').forEach((element) => element.remove())
    clone.querySelectorAll('input, textarea, select').forEach((element) => {
      if (element.tagName === 'SELECT') return
      if (element.type === 'checkbox' || element.type === 'radio') {
        element.setAttribute('checked', element.checked ? 'true' : 'false')
      } else {
        element.setAttribute('value', element.value || '')
      }
    })
    const text = clone.innerHTML
    let hash = 2166136261
    for (let index = 0; index < text.length; index += 1) {
      hash ^= text.charCodeAt(index)
      hash = Math.imul(hash, 16777619)
    }
    return (hash >>> 0).toString(16)
  }

  window.AccessibilityStorage = {
    namespace: NAMESPACE,
    schemaVersion: SCHEMA_VERSION,
    fingerprint: contentFingerprint,
    getPageIdentifier: function () {
      return location.pathname + location.hash
    },
    createRecord: defaultRecord,
    loadAll: function () {
      try {
        const raw = localStorage.getItem(NAMESPACE)
        if (!raw) return { schemaVersion: SCHEMA_VERSION, pages: {} }
        const parsed = JSON.parse(raw)
        if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION || !parsed.pages || typeof parsed.pages !== 'object') {
          return { schemaVersion: SCHEMA_VERSION, pages: {} }
        }
        const pages = {}
        Object.keys(parsed.pages).forEach((identifier) => {
          const record = normalizeRecord(parsed.pages[identifier], identifier)
          if (record) pages[identifier] = record
        })
        return { schemaVersion: SCHEMA_VERSION, pages }
      } catch (error) {
        return { schemaVersion: SCHEMA_VERSION, pages: {} }
      }
    },
    saveAll: function (data) {
      try {
        localStorage.setItem(NAMESPACE, JSON.stringify({ schemaVersion: SCHEMA_VERSION, pages: data.pages }))
        return true
      } catch (error) {
        return false
      }
    },
    loadPage: function (identifier, name) {
      const data = this.loadAll()
      if (!data.pages[identifier]) {
        data.pages[identifier] = defaultRecord(identifier, name, location.href)
        this.saveAll(data)
      }
      return { data, record: data.pages[identifier] }
    },
    savePage: function (identifier, record) {
      const data = this.loadAll()
      data.pages[identifier] = normalizeRecord(record, identifier) || record
      return this.saveAll(data)
    },
    importData: function (text) {
      let parsed
      try {
        parsed = JSON.parse(text)
      } catch (error) {
        throw new Error('This file is not valid JSON.')
      }
      if (!parsed || parsed.schemaVersion !== SCHEMA_VERSION || !parsed.pages || typeof parsed.pages !== 'object') {
        throw new Error('This file is not a supported accessibility review export.')
      }
      const pages = {}
      Object.keys(parsed.pages).forEach((identifier) => {
        if (typeof identifier !== 'string') return
        const record = normalizeRecord(parsed.pages[identifier], identifier)
        if (record) pages[identifier] = record
      })
      if (Object.keys(pages).length !== Object.keys(parsed.pages).length) {
        throw new Error('Some records in this file were invalid and could not be imported.')
      }
      return { schemaVersion: SCHEMA_VERSION, pages }
    }
  }
})(window)
