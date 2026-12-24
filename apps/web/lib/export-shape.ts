export function toExportReport(bundle: {
  report: any;
  steps: any[];
  consoleEvents: any[];
  networkEvents: any[];
}) {
  return {
    title: bundle.report.title,
    description: bundle.report.description,
    expected: bundle.report.expected,
    actual: bundle.report.actual,
    severity: bundle.report.severity,
    status: bundle.report.status,
    pageUrl: bundle.report.page_url,
    createdAt: bundle.report.created_at,
    browserMetadata: bundle.report.browser_metadata || {},
    steps: bundle.steps.map((step) => ({
      position: step.position,
      action: step.action,
      selector: step.selector,
      label: step.label,
      url: step.url,
      timestamp: step.timestamp,
    })),
    consoleEvents: bundle.consoleEvents.map((event) => ({
      level: event.level,
      message: event.message,
      timestamp: event.timestamp,
      source: event.source,
    })),
    networkEvents: bundle.networkEvents.map((event) => ({
      method: event.method,
      url: event.url,
      status: event.status,
      durationMs: event.duration_ms,
      timestamp: event.timestamp,
      failed: event.failed,
    })),
  };
}
