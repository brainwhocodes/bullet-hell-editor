/**
 * Validation panel component for displaying project validation results.
 *
 * @module components/ValidationPanel
 */

import { useState, useEffect, useCallback, type CSSProperties } from 'react'
import { ValidationService, type ValidationResult, type ValidationIssue } from '../services/ValidationService'

/**
 * Props for the ValidationPanel component.
 */
export interface ValidationPanelProps {
  projectId: string
  onValidationComplete?: (result: ValidationResult) => void
  autoValidate?: boolean
  compact?: boolean
}

const colors = {
  base: '#1e1e2e',
  mantle: '#181825',
  surface0: '#313244',
  surface1: '#45475a',
  text: '#cdd6f4',
  subtext: '#a6adc8',
  overlay: '#6c7086',
  blue: '#89b4fa',
  red: '#f38ba8',
  yellow: '#f9e2af',
  green: '#a6e3a1',
  teal: '#94e2d5',
}

const styles: Record<string, CSSProperties> = {
  container: {
    backgroundColor: colors.mantle,
    borderRadius: '8px',
    border: `1px solid ${colors.surface0}`,
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.surface0}`,
    backgroundColor: colors.base,
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  title: {
    fontSize: '13px',
    fontWeight: 600,
    color: colors.text,
    margin: 0,
  },
  statusBadge: {
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 600,
  },
  validBadge: {
    backgroundColor: colors.green + '20',
    color: colors.green,
  },
  invalidBadge: {
    backgroundColor: colors.red + '20',
    color: colors.red,
  },
  validateButton: {
    padding: '6px 12px',
    backgroundColor: colors.blue,
    border: 'none',
    borderRadius: '6px',
    color: colors.base,
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background-color 0.15s ease',
  },
  summary: {
    display: 'flex',
    gap: '16px',
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.surface0}`,
  },
  summaryItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  summaryIcon: {
    fontSize: '14px',
  },
  summaryCount: {
    fontSize: '14px',
    fontWeight: 600,
    color: colors.text,
  },
  summaryLabel: {
    fontSize: '12px',
    color: colors.subtext,
  },
  issueList: {
    maxHeight: '300px',
    overflowY: 'auto',
  },
  issueItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '12px 16px',
    borderBottom: `1px solid ${colors.surface0}`,
    transition: 'background-color 0.1s ease',
  },
  issueItemHover: {
    backgroundColor: '#252536',
  },
  issueIcon: {
    fontSize: '16px',
    marginTop: '2px',
  },
  issueContent: {
    flex: 1,
  },
  issueMessage: {
    fontSize: '13px',
    color: colors.text,
    marginBottom: '4px',
  },
  issueMeta: {
    display: 'flex',
    gap: '8px',
    fontSize: '11px',
    color: colors.overlay,
  },
  issueType: {
    padding: '1px 6px',
    borderRadius: '4px',
    backgroundColor: colors.surface0,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '32px 16px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '32px',
    marginBottom: '12px',
  },
  emptyText: {
    fontSize: '13px',
    color: colors.subtext,
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    color: colors.subtext,
    fontSize: '13px',
  },
  compactContainer: {
    padding: '12px 16px',
  },
  compactSummary: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
}

const SEVERITY_ICONS: Record<string, string> = {
  error: '❌',
  warning: '⚠️',
  info: 'ℹ️',
}

const SEVERITY_COLORS: Record<string, string> = {
  error: colors.red,
  warning: colors.yellow,
  info: colors.teal,
}

export function ValidationPanel({
  projectId,
  onValidationComplete,
  autoValidate = false,
  compact = false,
}: ValidationPanelProps) {
  const [result, setResult] = useState<ValidationResult | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [hoveredIssueId, setHoveredIssueId] = useState<string | null>(null)

  const runValidation = useCallback(async () => {
    setIsValidating(true)
    try {
      const validationResult = await ValidationService.validateProject(projectId)
      setResult(validationResult)
      onValidationComplete?.(validationResult)
    } catch (error) {
      console.error('Validation error:', error)
    } finally {
      setIsValidating(false)
    }
  }, [projectId, onValidationComplete])

  useEffect(() => {
    if (autoValidate) {
      runValidation()
    }
  }, [autoValidate, runValidation])

  if (compact) {
    return (
      <div data-testid="validation-panel-compact" style={styles.compactContainer}>
        <div style={styles.compactSummary}>
          {isValidating ? (
            <span style={{ color: colors.subtext }}>Validating...</span>
          ) : result ? (
            <>
              <span
                style={{
                  ...styles.statusBadge,
                  ...(result.valid ? styles.validBadge : styles.invalidBadge),
                }}
              >
                {result.valid ? '✓ Valid' : '✗ Invalid'}
              </span>
              {result.errorCount > 0 && (
                <span style={{ color: colors.red }}>
                  {result.errorCount} error{result.errorCount !== 1 ? 's' : ''}
                </span>
              )}
              {result.warningCount > 0 && (
                <span style={{ color: colors.yellow }}>
                  {result.warningCount} warning{result.warningCount !== 1 ? 's' : ''}
                </span>
              )}
            </>
          ) : (
            <button
              type="button"
              onClick={runValidation}
              style={styles.validateButton}
            >
              Validate
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div data-testid="validation-panel" style={styles.container}>
      <div style={styles.header}>
        <div style={styles.headerTitle}>
          <h3 style={styles.title}>Project Validation</h3>
          {result && (
            <span
              style={{
                ...styles.statusBadge,
                ...(result.valid ? styles.validBadge : styles.invalidBadge),
              }}
            >
              {result.valid ? '✓ Valid' : '✗ Issues Found'}
            </span>
          )}
        </div>
        <button
          type="button"
          data-testid="validate-button"
          onClick={runValidation}
          disabled={isValidating}
          style={{
            ...styles.validateButton,
            opacity: isValidating ? 0.6 : 1,
            cursor: isValidating ? 'not-allowed' : 'pointer',
          }}
        >
          {isValidating ? 'Validating...' : 'Validate'}
        </button>
      </div>

      {isValidating ? (
        <div style={styles.loading}>
          <span>Validating project...</span>
        </div>
      ) : result ? (
        <>
          <div style={styles.summary}>
            <div style={styles.summaryItem}>
              <span style={{ ...styles.summaryIcon, color: colors.red }}>❌</span>
              <span style={styles.summaryCount}>{result.errorCount}</span>
              <span style={styles.summaryLabel}>Errors</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={{ ...styles.summaryIcon, color: colors.yellow }}>⚠️</span>
              <span style={styles.summaryCount}>{result.warningCount}</span>
              <span style={styles.summaryLabel}>Warnings</span>
            </div>
            <div style={styles.summaryItem}>
              <span style={{ ...styles.summaryIcon, color: colors.teal }}>ℹ️</span>
              <span style={styles.summaryCount}>
                {result.issueCount - result.errorCount - result.warningCount}
              </span>
              <span style={styles.summaryLabel}>Info</span>
            </div>
          </div>

          {result.issues.length === 0 ? (
            <div style={styles.emptyState}>
              <div style={styles.emptyIcon}>✅</div>
              <div style={styles.emptyText}>
                No issues found. Your project is ready for export!
              </div>
            </div>
          ) : (
            <div style={styles.issueList}>
              {result.issues.map((issue) => (
                <div
                  key={issue.id}
                  data-testid={`validation-issue-${issue.id}`}
                  style={{
                    ...styles.issueItem,
                    ...(hoveredIssueId === issue.id ? styles.issueItemHover : {}),
                  }}
                  onMouseEnter={() => setHoveredIssueId(issue.id)}
                  onMouseLeave={() => setHoveredIssueId(null)}
                >
                  <span
                    style={{
                      ...styles.issueIcon,
                      color: SEVERITY_COLORS[issue.severity],
                    }}
                  >
                    {SEVERITY_ICONS[issue.severity]}
                  </span>
                  <div style={styles.issueContent}>
                    <div style={styles.issueMessage}>{issue.message}</div>
                    <div style={styles.issueMeta}>
                      <span style={styles.issueType}>{issue.type.replace('_', ' ')}</span>
                      <span>{issue.entityType}: {issue.entityName}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>🔍</div>
          <div style={styles.emptyText}>
            Click Validate to check your project for issues
          </div>
        </div>
      )}
    </div>
  )
}

export default ValidationPanel
